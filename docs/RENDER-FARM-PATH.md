# Permanent heavy-render path

1. Add a Remotion composition under `remotion/src/` and register it in `Root.tsx`.
2. Add `jobs/<job_id>/job.json` with the composition name. Secret scan before every push: no tokens, emails, phone numbers or private data — this repo is public.
3. Dispatch the `render-motion` workflow explicitly with `job_id` (the push trigger defaults to `luxury-proof`).
4. Download the `render-<job_id>` artifact: native 1080x1920@30 video, QA stills, probe.
5. Approved voice and final audio mastering happen locally; workflow placeholder audio is discarded.

Proven: Phishing 15s rendered in 1m50s on ubuntu-latest (4 vCPU / 16 GB RAM, CPU only).
