#!/usr/bin/env python3
"""Transcribe an audio/video file to word-level JSON with faster-whisper.

Output: transcript.json = {language, duration, segments:[{start,end,text,words:[{w,start,end,p}]}]}
Runs fully on the user's machine. No API keys.
"""
import argparse
import os
import sys

from common import eprint, ffprobe, run, save_json

# Phrases Whisper invents over silence/music in Arabic and English.
HALLUCINATIONS = [
    "اشتركوا في القناة", "اشترك في القناة", "اشتركوا بالقناة", "لا تنسوا الاشتراك",
    "ترجمة نانسي قنقر", "ترجمة اسراء", "شكرا للمشاهدة", "شكراً للمشاهدة", "شكرا على المشاهدة",
    "thanks for watching", "thank you for watching", "subscribe to the channel", "please subscribe",
]


def is_hallucination(text, no_speech_prob, dur):
    t = text.strip().lower().strip(" .!؟?،,")
    if any(t == h or (h in t and len(t) < len(h) + 6) for h in HALLUCINATIONS):
        return True
    return no_speech_prob > 0.8 and dur < 4


def pick_model(requested):
    if requested != "auto":
        return requested
    try:
        import ctranslate2
        if ctranslate2.get_cuda_device_count() > 0:
            return "large-v3"
    except Exception:
        pass
    return "medium"


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("source")
    ap.add_argument("--out", default="work/transcript.json")
    ap.add_argument("--model", default="auto", help="auto | tiny | small | medium | large-v3 ...")
    ap.add_argument("--lang", default="ar", help="ar | en | auto")
    ap.add_argument("--prompt", default=None,
                    help="names/brands/terms that appear in the video (helps with Arabic+English mixes)")
    ap.add_argument("--device", default="auto")
    args = ap.parse_args()

    try:
        from faster_whisper import WhisperModel
    except ImportError:
        eprint("faster-whisper is missing. Install it with:  pip install faster-whisper")
        sys.exit(2)

    outdir = os.path.dirname(os.path.abspath(args.out))
    os.makedirs(outdir, exist_ok=True)
    wav = os.path.join(outdir, "audio16k.wav")
    eprint("extracting audio ...")
    run(["ffmpeg", "-y", "-v", "error", "-i", args.source, "-vn", "-ac", "1", "-ar", "16000",
         "-c:a", "pcm_s16le", wav])

    info = {"duration": float(ffprobe(args.source).get("format", {}).get("duration") or 0)}  # audio-only sources are fine
    model_name = pick_model(args.model)
    eprint(f"loading model '{model_name}' (first run downloads it once) ...")
    model = WhisperModel(model_name, device=args.device, compute_type="auto")

    segments_iter, tinfo = model.transcribe(
        wav,
        language=None if args.lang == "auto" else args.lang,
        word_timestamps=True,
        vad_filter=True,
        vad_parameters={"min_silence_duration_ms": 300},
        beam_size=5,
        condition_on_previous_text=False,  # avoids repetition loops on long videos
        initial_prompt=args.prompt,
    )
    total = float(info.get("duration") or tinfo.duration or 1)

    segments = []
    for seg in segments_iter:
        pct = min(100, int(100 * seg.end / total))
        sys.stderr.write(f"\r  {pct:3d}%  {seg.end:7.1f}s / {total:.1f}s")
        sys.stderr.flush()
        if is_hallucination(seg.text, getattr(seg, "no_speech_prob", 0.0), seg.end - seg.start):
            continue
        words = []
        for w in (seg.words or []):
            token = w.word.strip()
            if token:
                words.append({"w": token, "start": round(w.start, 3), "end": round(w.end, 3),
                              "p": round(getattr(w, "probability", 1.0), 3)})
        if not words:  # rare: no word timings -> spread evenly
            toks = seg.text.split()
            if not toks:
                continue
            step = (seg.end - seg.start) / len(toks)
            words = [{"w": t, "start": round(seg.start + i * step, 3),
                      "end": round(seg.start + (i + 1) * step, 3), "p": 0.5} for i, t in enumerate(toks)]
        segments.append({"start": round(seg.start, 3), "end": round(seg.end, 3),
                         "text": seg.text.strip(), "words": words})

    save_json(args.out, {"language": tinfo.language, "duration": round(total, 2),
                         "model": model_name, "segments": segments})
    n_words = sum(len(s["words"]) for s in segments)
    eprint(f"\ndone: {len(segments)} segments, {n_words} words -> {args.out}")


if __name__ == "__main__":
    main()
