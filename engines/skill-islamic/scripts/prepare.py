#!/usr/bin/env python3
"""Cut one reel's voice out of a source (audio or video) and get its word timings.

  python prepare.py --source SRC --out projects/x/reel01 --start 3903.2 --end 3948.7
  python prepare.py --source SRC --out projects/x/reel01 --ranges "3895.1-3902.1,3903.3-3910.3,..."
         [--transcript work/transcript.json] [--prompt "names"] [--gap 0.12] [--no-clean]

--ranges joins several pieces of the source (seconds, cut inside pauses) into one voice: it drops
repetitions and side remarks while keeping the speaker's own words. Writes into --out:
voice.wav (48 kHz, cleaned, -15 LUFS), words.json ({duration, words:[{w,start,end,p}]}), script.txt.
Without --transcript the cut voice is transcribed here (faster-whisper).
"""
import argparse
import os
import subprocess
import sys

from common import eprint, ffprobe, load_json, run, save_json

HERE = os.path.dirname(os.path.abspath(__file__))


def transcript_words(path):
    """Words in source seconds, from transcribe.py output or from another reel's words.json."""
    tr = load_json(path)
    if "segments" in tr:
        return [w for s in tr["segments"] for w in s["words"]]
    off = float(tr.get("source_start", 0))
    return [dict(w, start=w["start"] + off, end=w["end"] + off) for w in tr["words"]]


def pauses(wav, db=-38, min_d=0.09):
    p = subprocess.run(["ffmpeg", "-v", "info", "-i", wav, "-af", f"silencedetect=n={db}dB:d={min_d}", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    out, start = [], None
    for line in p.stderr.splitlines():
        if "silence_start:" in line:
            start = float(line.split("silence_start:")[1].split()[0])
        elif "silence_end:" in line and start is not None:
            out.append((max(0.0, start), float(line.split("silence_end:")[1].split()[0])))
            start = None
    return out


def snap_to_pauses(wav, words):
    """Whisper often starts a word at the beginning of the pause before it. Move such starts to the end of
    the pause (and ends to its beginning), so a word appears on screen when it is actually heard."""
    sil, moved = pauses(wav), 0
    for w in words:
        for s0, s1 in sil:
            if s0 - 0.12 <= w["start"] < s1 - 0.03 and w["end"] > s1:
                w["start"] = round(s1 - 0.02, 3)
                moved += 1
            if s0 + 0.03 < w["end"] <= s1 + 0.02 and w["start"] < s0:
                w["end"] = round(s0 + 0.02, 3)
    return words, moved


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--source", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--start", type=float, default=None)
    ap.add_argument("--end", type=float, default=None)
    ap.add_argument("--ranges", default=None, help='"a-b,c-d" in source seconds')
    ap.add_argument("--pad", type=float, default=0.12, help="seconds kept around --start/--end")
    ap.add_argument("--gap", type=float, default=0.12, help="silence inserted between joined ranges")
    ap.add_argument("--transcript", default=None, help="word-level transcript of the source (skips re-transcribing)")
    ap.add_argument("--model", default="large-v3")
    ap.add_argument("--prompt", default=None)
    ap.add_argument("--no-clean", action="store_true", help="skip de-noise (keep the raw voice, only loudness)")
    a = ap.parse_args()

    os.makedirs(a.out, exist_ok=True)
    total = float(ffprobe(a.source).get("format", {}).get("duration") or 0)
    if a.ranges:
        ranges = [tuple(float(x) for x in r.split("-")) for r in a.ranges.split(",") if r.strip()]
    else:
        ranges = [(max(0.0, (a.start or 0.0) - a.pad), min(total, (a.end if a.end is not None else total) + a.pad))]
    gap = a.gap if len(ranges) > 1 else 0.0

    # one ffmpeg call: each range trimmed with 12 ms fades, short silences between, then clean + loudness
    inputs, parts, fc = [], [], []
    for i, (s0, s1) in enumerate(ranges):
        d = s1 - s0
        inputs += ["-ss", f"{s0:.3f}", "-t", f"{d:.3f}", "-i", a.source]
        fc.append(f"[{i}:a]aformat=sample_rates=48000:channel_layouts=mono,afade=t=in:d=0.012,afade=t=out:st={max(0, d - 0.012):.3f}:d=0.012[p{i}]")
        parts.append(f"[p{i}]")
        if gap and i < len(ranges) - 1:
            fc.append(f"anullsrc=r=48000:cl=mono,atrim=0:{gap:.3f}[g{i}]")
            parts.append(f"[g{i}]")
    dur = sum(s1 - s0 for s0, s1 in ranges) + gap * (len(ranges) - 1)
    clean = "highpass=f=70,lowpass=f=15000," + ("" if a.no_clean else "afftdn=nf=-28:tn=1,") + \
            "loudnorm=I=-15:TP=-1.5:LRA=9,afade=t=in:d=0.04,afade=t=out:st=%.3f:d=0.25" % max(0, dur - 0.25)
    fc.append(f"{''.join(parts)}concat=n={len(parts)}:v=0:a=1,{clean},aresample=48000[out]")
    voice = os.path.join(a.out, "voice.wav")
    eprint(f"cutting {len(ranges)} range(s), {dur:.1f} s ...")
    run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(fc), "-map", "[out]",
         "-ac", "1", "-c:a", "pcm_s16le", voice])

    if a.transcript:
        src = transcript_words(a.transcript)
        words, shift = [], 0.0
        for s0, s1 in ranges:
            for w in src:
                mid = (w["start"] + min(w["end"], w["start"] + 0.4)) / 2
                if s0 <= mid <= s1:
                    words.append(dict(w, start=round(max(0, w["start"] - s0) + shift, 3), end=round(min(w["end"], s1) - s0 + shift, 3)))
            shift += (s1 - s0) + gap
    else:
        tmp = os.path.join(a.out, "_tr.json")
        cmd = [sys.executable, os.path.join(HERE, "transcribe.py"), voice, "--out", tmp, "--model", a.model, "--lang", "ar"]
        if a.prompt:
            cmd += ["--prompt", a.prompt]
        subprocess.run(cmd, check=True)
        words = [w for s in load_json(tmp)["segments"] for w in s["words"]]
        os.remove(tmp)
        a16 = os.path.join(a.out, "audio16k.wav")
        if os.path.exists(a16):
            os.remove(a16)

    words, moved = snap_to_pauses(voice, words)
    eprint(f"snapped {moved} word edges out of pauses")
    meta = {"duration": round(dur, 3), "source": os.path.abspath(a.source), "ranges": ranges, "gap": gap}
    if len(ranges) == 1:
        meta["source_start"] = round(ranges[0][0], 3)
    save_json(os.path.join(a.out, "words.json"), dict(meta, words=words))
    lines, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        nxt_gap = words[i + 1]["start"] - w["end"] if i + 1 < len(words) else 9
        if nxt_gap > 0.35 or w["w"].endswith((".", "؟", "?", "!", "،")) or len(cur) >= 14:
            lines.append(f"[{cur[0]['start']:6.2f}] " + " ".join(x["w"] for x in cur))
            cur = []
    with open(os.path.join(a.out, "script.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    eprint(f"done: {len(words)} words, {dur:.1f} s -> {a.out}")


if __name__ == "__main__":
    main()
