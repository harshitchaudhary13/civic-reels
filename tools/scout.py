"""Makes picture sheets of Pixabay clips so a clip can be chosen by eye for each line.
Usage: python tools/scout.py "query one|query two" """
import io, os, pathlib, sys
import requests
from PIL import Image, ImageDraw

out = pathlib.Path("scout"); out.mkdir(exist_ok=True)
for n, q in enumerate(sys.argv[1].split("|")):
    r = requests.get("https://pixabay.com/api/videos/", timeout=60, params={
        "key": os.environ["PIXABAY_API_KEY"], "q": q, "safesearch": "true",
        "video_type": "film", "per_page": 12})
    if not r.ok:
        print(q, "error", r.status_code); continue
    hits = r.json()["hits"]
    print(f"\n{q}: {r.json()['totalHits']} found")
    sheet = Image.new("RGB", (4 * 320, 3 * 205 + 24), "white")
    d = ImageDraw.Draw(sheet); d.text((5, 5), q, fill="black")
    for i, h in enumerate(hits):
        print(h["id"], h["duration"], h["tags"])
        img = Image.open(io.BytesIO(requests.get(h["videos"]["tiny"]["thumbnail"], timeout=60).content))
        img = img.convert("RGB"); img.thumbnail((316, 180))
        x, y = i % 4 * 320, i // 4 * 205 + 24
        sheet.paste(img, (x, y)); d.text((x + 3, y + 183), f"{h['id']}  {h['duration']}s", fill="red")
    sheet.save(out / f"{n:02d}.jpg", quality=80)
