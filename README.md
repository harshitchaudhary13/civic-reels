# civic-reels
Makes civic sense videos from vetted scripts in `facts.json`. Every video needs approval before posting.

Secrets (Settings > Secrets and variables > Actions): `GEMINI_API_KEY`, `PIXABAY_API_KEY`, `BUFFER_API_KEY`.

1. **Make:** Actions > daily-reel > Run workflow. The video is saved as a draft under Releases. Nothing is posted.
2. **Watch:** open the draft under Releases, or download the `video` artifact from the run.
3. **Approve:** Actions > post-approved-video > Run workflow, and type the topic id (for example `train-litter`).

To reject a video, leave the draft alone. To make it again, delete the draft.
To pause, disable the daily-reel workflow.
