---
name: collage-cinematic
description: "@collage-cinematic — cinematic paper collage assistant: @collage-world identity + Dayword torn-paper/halftone/sticker craft + Darkshanu RK4 spring motion. Use for advanced cinematic paper-collage requests; plain collage stays @collage-world alone."
---
# @collage-cinematic
Independent integration, never replaces or edits @collage-world.
- Identity/composition: @collage-world pieces, fonts, voice rules (Charon for Salem, Leda for Soso).
- Craft: Dayword vendor template components PaperBg/TornBand/torn (imported, MIT).
- Motion: Darkshanu RK4 springs via tools/spring_frames.py -> benchmark-b/src/springs.json.
- Film project: benchmark-b/ (Remotion 4.0.529, React 19, 1080x1920@30).
- Render: GitHub Actions workflow render-collage-cinematic-b.yml, 20 shards.
- Audio: mix.py, all Ihsan CC0 SFX files on spoken words, zero music, loudnorm -15.0 LUFS TP<=-1.2.
- Captions: phrases <=5 words from Whisper timings, reserved bottom safe zone.
- Icons appear exactly on their spoken word; one service icon at a time.
