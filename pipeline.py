"""Civic reels:
  python pipeline.py daily         makes the next video, and posts it only if the owner has
                                   already approved a first video. Before that it stays a draft.
  python pipeline.py post <topic>  posts one approved video. The first use turns on daily posting.
Nothing is written by AI at night: every spoken line comes from facts.json."""
import base64, itertools, json, math, os, pathlib, re, subprocess, sys
import requests
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).parent
OUT = ROOT / "out"
FPS = 30
PLATFORMS = ("instagram",)
# The one Instagram username that reels may go to, as the owner named it. If this is empty,
# nothing can be posted. Never put instamaster13 here: the owner does not want it used.
INSTAGRAM_ACCOUNT = "civic_seekho"
BLOCKED = "instamaster"


def run(*cmd):
    return subprocess.run(cmd, check=True, capture_output=True, text=True).stdout


def releases():
    """Every video made so far: {topic id: True while still a draft (not approved)}."""
    rows = json.loads(run("gh", "release", "list", "--limit", "1000", "--json", "tagName,isDraft"))
    return {r["tagName"].removeprefix("video-"): r["isDraft"] for r in rows
            if r["tagName"].startswith("video-")}


def load_facts():
    return json.loads((ROOT / "facts.json").read_text())


def next_topic():
    made = releases()
    for f in load_facts():
        if f["id"] not in made:
            if not f.get("source", "").startswith("https://"):
                raise SystemExit(f"{f['id']}: no source, not making a video")
            if not (ROOT / "scenes" / f"{f.get('scenes')}.js").exists():
                raise SystemExit(f"{f['id']}: scenes are not drawn yet, not making a video")
            return f
    raise SystemExit("Fact bank is empty. Add new topics to facts.json.")


def voice(lines):
    body = {
        "model": os.getenv("TTS_MODEL", "gemini-3.8-flash-tts"),
        "input": [{"type": "user_input", "content": [{
            "type": "text", "text": " ".join(lines),
            "annotations": [{"type": "speech_metadata",
                             "style": "warm, clear Hinglish, conversational Indian accent"}]}]}],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": os.getenv("VOICE", "Kore")}]},
    }
    r = requests.post("https://generativelanguage.googleapis.com/v1beta/interactions",
                      headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"]}, json=body, timeout=180)
    r.raise_for_status()
    audio = [c["data"] for s in r.json()["steps"] if s.get("type") == "model_output"
             for c in s.get("content", []) if c.get("type") == "audio"]
    (OUT / "voice.wav").write_bytes(base64.b64decode(audio[-1]))


def match_pauses(lines, pauses, begin, end):
    """Picks which pauses in the voice are the gaps between lines. A pause at a comma must not be
    mistaken for the end of a line, so every line has to fit a steady speaking speed and have
    about as many pauses inside it as it has commas and full stops."""
    def spoken_time(a, b):
        return b - a - sum(q - p for p, q in pauses if p > a and q < b)
    speed = spoken_time(begin, end) / sum(map(len, lines))
    options = []
    for gaps in itertools.combinations(pauses, len(lines) - 1):
        starts = [begin] + [q for _, q in gaps]
        ends = [p for p, _ in gaps] + [end]
        cost = -sum(q - p for p, q in gaps)
        for line, a, b in zip(lines, starts, ends):
            inside = sum(p > a and q < b for p, q in pauses)
            commas = len(re.findall(r"[,.?!]", line[:-1]))
            time = max(spoken_time(a, b), 0.01)
            cost += 6 * math.log(time / (len(line) * speed)) ** 2 + 0.25 * abs(inside - commas)
        options.append((cost, list(zip(starts, ends))))
    if not options:
        raise SystemExit("Could not match the voice to the lines, not making a video")
    return min(options)[1]


def timings(lines, audio):
    """Returns the video length, the scene changes, and when the voice starts and ends in each scene."""
    total = float(run("ffprobe", "-v", "error", "-show_entries", "format=duration",
                      "-of", "csv=p=0", str(audio)))
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(audio), "-af",
                          "silencedetect=n=-30dB:d=0.18", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    starts = [max(0.0, float(x)) for x in re.findall(r"silence_start: (-?[\d.]+)", log)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    pauses = []
    for p, q in zip(starts, ends + [total]):
        if pauses and p - pauses[-1][1] < 0.12:  # one pause with a tiny click in it
            pauses[-1] = (pauses[-1][0], q)
        else:
            pauses.append((p, q))
    begin, end = 0.0, total
    if pauses and pauses[0][0] < 0.05:
        begin = pauses.pop(0)[1]
    if pauses and pauses[-1][1] > total - 0.05:
        end = pauses.pop()[0]
    spoken = match_pauses(lines, pauses, begin, end)
    return total, [0.0] + [a - 0.12 for a, _ in spoken[1:]], spoken


def render(topic):
    audio, lines = OUT / "voice.wav", topic["lines"]
    total, cuts, spoken = timings(lines, audio)
    print("Scene changes:", [round(c, 2) for c in cuts], "length:", round(total, 2))
    video = OUT / f"{topic['id']}.mp4"
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": 1080, "height": 1920})
        page.goto((ROOT / "scenes" / "index.html").as_uri())
        page.add_script_tag(path=ROOT / "scenes" / f"{topic['scenes']}.js")
        page.evaluate("document.fonts.load('60px P', 'aक₹')")
        if page.evaluate("id => sceneCount(id)", topic["scenes"]) != len(lines):
            raise SystemExit(f"{topic['id']}: needs one scene per line, not making a video")
        ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg",
                               "-r", str(FPS), "-i", "-", "-i", str(audio), "-c:v", "libx264",
                               "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
                               "-t", f"{total:.3f}", "-movflags", "+faststart", str(video)],
                              stdin=subprocess.PIPE)
        for f in range(math.ceil(total * FPS)):
            t = f / FPS
            n = max(i for i, c in enumerate(cuts) if c <= t)
            end = cuts[n + 1] if n + 1 < len(cuts) else total
            page.evaluate("a => draw(...a)", [topic["scenes"], n, {
                "line": lines[n], "t": t - cuts[n], "dur": end - cuts[n],
                "s0": spoken[n][0] - cuts[n], "s1": spoken[n][1] - cuts[n]}])
            ff.stdin.write(page.screenshot(type="jpeg", quality=93))
        ff.stdin.close()
        browser.close()
        if ff.wait():
            raise SystemExit("Could not save the video")
    return video


def buffer(query, variables=None):
    r = requests.post("https://api.buffer.com", json={"query": query, "variables": variables or {}},
                      headers={"Authorization": f"Bearer {os.environ['BUFFER_API_KEY']}"}, timeout=120)
    r.raise_for_status()
    data = r.json()
    if data.get("errors"):
        raise RuntimeError(data["errors"])
    return data["data"]


def handle(name):
    return name.strip().lstrip("@").lower()


def targets():
    org = buffer("query { account { organizations { id } } }")["account"]["organizations"][0]["id"]
    channels = buffer("query($i: ChannelsInput!) { channels(input: $i) { id service name } }",
                      {"i": {"organizationId": org}})["channels"]
    wanted = handle(INSTAGRAM_ACCOUNT)
    if not wanted:
        raise SystemExit("The owner has not chosen an Instagram account yet, nothing posted")
    if BLOCKED in wanted.replace("_", "").replace(".", ""):
        raise SystemExit("This Instagram account is blocked by the owner, nothing posted")
    found = [c for c in channels if c["service"] in PLATFORMS and handle(c["name"]) == wanted]
    if not found:
        raise SystemExit("The chosen Instagram account is not connected in Buffer, nothing posted")
    return found


def publish(topic, url, channels):
    text = topic["lines"][-1] + "\n\nSource: " + topic["source"] + "\nAI voice. #civicsense"
    for c in channels:
        meta = ({"instagram": {"type": "reel", "shouldShareToFeed": True}} if c["service"] == "instagram"
                else {"youtube": {"title": topic["title"], "categoryId": "22"}})
        res = buffer(
            "mutation($i: CreatePostInput!) { createPost(input: $i) {"
            " ... on PostActionSuccess { post { id } } ... on MutationError { message } } }",
            {"i": {"channelId": c["id"], "text": text, "schedulingType": "automatic",
                   "mode": "addToQueue", "metadata": meta, "assets": [{"video": {"url": url}}]}})
        if res["createPost"].get("message"):
            raise RuntimeError(f"{c['service']}: {res['createPost']['message']}")
        print("Queued on", c["service"])


def make():
    OUT.mkdir(exist_ok=True)
    topic = next_topic()
    voice(topic["lines"])
    video = render(topic)
    run("gh", "release", "create", f"video-{topic['id']}", str(video), "--draft",
        "--title", topic["title"], "--notes", "Not posted.")
    print("Video made and saved as a draft:", topic["id"])
    return topic["id"]


def daily():
    made = releases()
    if False not in made.values():  # no posted video yet, so the owner has not approved a first one
        make()
        print("The first video is not approved yet, so nothing was posted.")
        return
    waiting = [f["id"] for f in load_facts() if made.get(f["id"])]
    post(waiting[0] if waiting else make())  # videos already made go out first, one a day


def post(topic_id):
    topic = next((f for f in load_facts() if f["id"] == topic_id), None)
    status = releases().get(topic_id)
    if topic is None or status is None:
        raise SystemExit(f"No video found for '{topic_id}', nothing posted")
    if status is False:
        raise SystemExit(f"'{topic_id}' was already sent for posting, not posting it again")
    channels = targets()  # checked first, so a missing account leaves the draft untouched
    # Buffer needs a public link. Publishing the draft also marks it as used, so no double posts.
    tag = f"video-{topic_id}"
    run("gh", "release", "edit", tag, "--draft=false", "--notes", "Sent for posting.")
    repo = os.environ["GITHUB_REPOSITORY"]
    publish(topic, f"https://github.com/{repo}/releases/download/{tag}/{topic_id}.mp4", channels)


if __name__ == "__main__":
    if sys.argv[1:] == ["daily"]:
        daily()
    elif sys.argv[1:] == ["check"]:
        print("Connected in Buffer:", ", ".join(sorted(c["service"] for c in targets())))
    elif len(sys.argv) == 3 and sys.argv[1] == "post":
        post(sys.argv[2])
    else:
        raise SystemExit("Use: pipeline.py daily | pipeline.py check | pipeline.py post <topic>")
