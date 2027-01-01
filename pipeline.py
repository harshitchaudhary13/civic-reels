"""Civic reels:
  python pipeline.py daily         makes the next video, and posts it only if the owner has
                                   already approved a first video. Before that it stays a draft.
  python pipeline.py post <topic>  posts one approved video. The first use turns on daily posting.
Nothing is written by AI at night: every spoken line comes from facts.json."""
import base64, json, os, pathlib, subprocess, sys, textwrap
import requests

ROOT = pathlib.Path(__file__).parent
OUT = ROOT / "out"
FONT = os.getenv("FONT", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")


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
            if len(f.get("clips", [])) != len(f["lines"]):
                raise SystemExit(f"{f['id']}: needs one chosen clip per line, not making a video")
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


def clips(ids):
    """Downloads the clips chosen by eye in facts.json, one per line. Never searches for others."""
    got = {}
    for i in dict.fromkeys(ids):
        r = requests.get("https://pixabay.com/api/videos/",
                         params={"key": os.environ["PIXABAY_API_KEY"], "id": i}, timeout=60)
        hits = r.json()["hits"] if r.ok else []  # not raise_for_status(): it would print the key
        if not hits:
            print(f"Clip {i} is not available ({r.status_code}), using another chosen clip")
            continue
        sizes = hits[0]["videos"]
        best = next(sizes[k] for k in ("large", "medium", "small") if sizes.get(k, {}).get("url"))
        d = requests.get(best["url"], timeout=300)
        d.raise_for_status()
        got[i] = OUT / f"clip{i}.mp4"
        got[i].write_bytes(d.content)
    if not got:
        raise SystemExit("None of the chosen clips are available, not making a video")
    spare = list(got.values())
    return [got.get(i, spare[n % len(spare)]) for n, i in enumerate(ids)]


def render(topic, paths):
    audio = OUT / "voice.wav"
    total = float(run("ffprobe", "-v", "error", "-show_entries", "format=duration",
                      "-of", "csv=p=0", str(audio)))
    # Each line gets its own clip and caption. Timing is estimated from the length of the line.
    size = sum(len(l) for l in topic["lines"])
    times = [total * len(l) / size for l in topic["lines"]]
    parts = []
    for i, p in enumerate(paths):
        part = OUT / f"part{i}.mp4"
        run("ffmpeg", "-y", "-stream_loop", "-1", "-i", str(p), "-t", f"{times[i]:.3f}", "-an",
            "-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", str(part))
        parts.append(part)
    (OUT / "list.txt").write_text("".join(f"file '{p.name}'\n" for p in parts))

    start, draws = 0.0, []
    for i, line in enumerate(topic["lines"]):
        end = start + times[i]
        rows = textwrap.wrap(line, 24)
        for j, row in enumerate(rows):
            t = OUT / f"cap{i}_{j}.txt"
            t.write_text(row)
            draws.append(f"drawtext=fontfile={FONT}:textfile={t}:fontsize=58:fontcolor=white:"
                         f"box=1:boxcolor=black@0.65:boxborderw=16:x=(w-text_w)/2:y=h*0.62+{j*90}:"
                         f"enable='between(t,{start:.2f},{end:.2f})'")
        start = end
    video = OUT / f"{topic['id']}.mp4"
    run("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(OUT / "list.txt"), "-i", str(audio),
        "-vf", ",".join(draws), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac",
        "-shortest", "-movflags", "+faststart", str(video))
    return video


def buffer(query, variables=None):
    r = requests.post("https://api.buffer.com", json={"query": query, "variables": variables or {}},
                      headers={"Authorization": f"Bearer {os.environ['BUFFER_API_KEY']}"}, timeout=120)
    r.raise_for_status()
    data = r.json()
    if data.get("errors"):
        raise RuntimeError(data["errors"])
    return data["data"]


def targets():
    org = buffer("query { account { organizations { id } } }")["account"]["organizations"][0]["id"]
    channels = buffer("query($i: ChannelsInput!) { channels(input: $i) { id service } }",
                      {"i": {"organizationId": org}})["channels"]
    found = [c for c in channels if c["service"] in ("instagram", "youtube")]
    if not found:
        raise SystemExit("No Instagram or YouTube channel connected in Buffer")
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
    video = render(topic, clips(topic["clips"]))
    run("gh", "release", "create", f"video-{topic['id']}", str(video), "--draft",
        "--title", topic["title"], "--notes", "Not posted.")
    print("Video made and saved as a draft:", topic["id"])
    return topic["id"]


def daily():
    first_approved = False in releases().values()  # a non-draft release is an approved video
    topic_id = make()
    if first_approved:
        post(topic_id)
    else:
        print("The first video is not approved yet, so nothing was posted.")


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
