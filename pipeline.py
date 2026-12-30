"""Daily civic reel: vetted script -> Gemini voice -> Pixabay clips -> FFmpeg -> Buffer.
Nothing is written by AI at night: every spoken line comes from facts.json."""
import base64, json, os, pathlib, subprocess, textwrap, time
import requests

ROOT = pathlib.Path(__file__).parent
OUT = ROOT / "out"
STATE = ROOT / "posted.json"
FONT = os.getenv("FONT", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
PUBLISH = os.getenv("PUBLISH", "false") == "true"


def run(*cmd):
    return subprocess.run(cmd, check=True, capture_output=True, text=True).stdout


def next_topic():
    facts = json.loads((ROOT / "facts.json").read_text())
    done = json.loads(STATE.read_text()) if STATE.exists() else []
    for f in facts:
        if f["id"] not in done:
            if not f.get("source", "").startswith("https://"):
                raise SystemExit(f"{f['id']}: no source, not posting")
            return f, done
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


def clips(query, n):
    r = requests.get("https://pixabay.com/api/videos/",
                     params={"key": os.environ["PIXABAY_API_KEY"], "q": query,
                             "safesearch": "true", "per_page": max(n, 3)}, timeout=60)
    if not r.ok:  # not raise_for_status(): its message would include the key in the URL
        raise SystemExit(f"Pixabay error {r.status_code}, not posting")
    paths = []
    for i, v in enumerate(r.json()["hits"][:n]):
        # Videos are mostly landscape and get centre-cropped, so take the largest useful size.
        sizes = v["videos"]
        best = next(sizes[k] for k in ("large", "medium", "small") if sizes.get(k, {}).get("url"))
        p = OUT / f"clip{i}.mp4"
        d = requests.get(best["url"], timeout=300)
        d.raise_for_status()
        p.write_bytes(d.content)
        paths.append(p)
    if not paths:
        raise SystemExit(f"No Pixabay clips for '{query}', not posting")
    return paths


def render(topic, paths):
    audio = OUT / "voice.wav"
    total = float(run("ffprobe", "-v", "error", "-show_entries", "format=duration",
                      "-of", "csv=p=0", str(audio)))
    each = total / len(paths)
    parts = []
    for i, p in enumerate(paths):
        part = OUT / f"part{i}.mp4"
        run("ffmpeg", "-y", "-stream_loop", "-1", "-i", str(p), "-t", f"{each:.3f}", "-an",
            "-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", str(part))
        parts.append(part)
    (OUT / "list.txt").write_text("".join(f"file '{p.name}'\n" for p in parts))

    # Caption timing is estimated from the length of each line.
    size = sum(len(l) for l in topic["lines"])
    start, draws = 0.0, []
    for i, line in enumerate(topic["lines"]):
        end = start + total * len(line) / size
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


def host(video):
    """Puts the video at a public URL (a GitHub release asset) for Buffer to fetch."""
    tag = f"v-{int(time.time())}"
    run("gh", "release", "create", tag, str(video), "--title", tag, "--notes", "daily video")
    return f"https://github.com/{os.environ['GITHUB_REPOSITORY']}/releases/download/{tag}/{video.name}"


def buffer(query, variables=None):
    r = requests.post("https://api.buffer.com", json={"query": query, "variables": variables or {}},
                      headers={"Authorization": f"Bearer {os.environ['BUFFER_API_KEY']}"}, timeout=120)
    r.raise_for_status()
    data = r.json()
    if data.get("errors"):
        raise RuntimeError(data["errors"])
    return data["data"]


def publish(topic, url):
    org = buffer("query { account { organizations { id } } }")["account"]["organizations"][0]["id"]
    channels = buffer("query($i: ChannelsInput!) { channels(input: $i) { id service } }",
                      {"i": {"organizationId": org}})["channels"]
    targets = [c for c in channels if c["service"] in ("instagram", "youtube")]
    if not targets:
        raise RuntimeError("No Instagram or YouTube channel connected in Buffer")
    text = topic["lines"][-1] + "\n\nSource: " + topic["source"] + "\nAI voice. #civicsense"
    for c in targets:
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


def main():
    OUT.mkdir(exist_ok=True)
    topic, done = next_topic()
    voice(topic["lines"])
    video = render(topic, clips(topic["query"], 4))
    if not PUBLISH:
        print("Test run: video made, nothing posted:", video.name)
        return
    url = host(video)
    # Recorded before posting, so a half-failed run never posts the same topic twice.
    STATE.write_text(json.dumps(done + [topic["id"]], indent=1))
    publish(topic, url)


if __name__ == "__main__":
    main()
