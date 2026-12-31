# civic-reels
Makes civic sense videos from vetted scripts in `facts.json`. The first video needs approval. After that, daily videos post by themselves.

Secrets (Settings > Secrets and variables > Actions): `GEMINI_API_KEY`, `PIXABAY_API_KEY`, `BUFFER_API_KEY`.

1. **Make:** Actions > daily-reel > Run workflow. Until the first approval, the video stays a draft under Releases and nothing is posted.
2. **Watch:** open the draft under Releases, or download the `video` artifact from the run.
3. **Approve the first video:** Actions > post-approved-video > Run workflow, and type the topic id (for example `train-litter`).

After that, turn on the `schedule` in `.github/workflows/daily.yml`: one video a day is made and posted.

To make a video again, delete its draft.
To pause, disable the daily-reel workflow.

Every line in `facts.json` has a clip chosen by eye (`clips`, Pixabay ids). To find options, run the `scout-clips` workflow.
