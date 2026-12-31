# Muse Motion Render Farm

Public, video-only heavy-render engine on GitHub Actions (ubuntu-latest, 4 vCPU / 16 GB RAM).
Muse keeps all publishing accounts and credentials locally; this repo only receives
public motion templates, public assets and `job.json`, and returns rendered MP4 artifacts.

## Zero-secrets lock
Never commit API keys, tokens, cookies, passwords, `.env`, databases, memory/identity
files, chats or private credentials. `.gitignore` blocks them and the bridge script
runs a pre-push secret scan that aborts on any match.

## Job format
`jobs/<job_id>/job.json`:
```json
{"title":"...","lines":["..."],"duration":10,"zero_music":true,
 "bg":["#07101d","#0b2a3a"],"accent":"#1ad1c5","voice_text":"...","voice":"ar-SA-HamedNeural"}
```
Pushing a job or dispatching the workflow renders 1080x1920@30fps living motion,
masters audio to -15.0 LUFS / TP <= -1.2 dBTP (two-pass loudnorm), extracts
hook/middle/end QA stills and uploads `final.mp4` + stills + `probe.json` as an artifact (14 days).
