# civic-reels
Makes one civic sense video a day from vetted scripts in `facts.json`.

Secrets (Settings > Secrets and variables > Actions): `GEMINI_API_KEY`, `PIXABAY_API_KEY`, `BUFFER_API_KEY`.
Posting is OFF until the repository variable `PUBLISH` is set to `true`.
Test: Actions > daily-reel > Run workflow, then download the `video` artifact.
To pause: set `PUBLISH` to `false`, or disable the workflow.
