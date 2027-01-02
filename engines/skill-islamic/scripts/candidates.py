#!/usr/bin/env python3
"""Find clip candidates in a transcript and give each a cheap heuristic pre-score.

The pre-score only looks at structure (clean start/end, speech density, silence,
hook words in the first 3 seconds). It cannot judge meaning. Claude reads the
shortlist and does the real judging using references/scoring-rubric.md.
"""
import argparse
import re

from common import (ARABIC_DIGITS, HOOK_WORDS, TERMINAL, VALUE_MARKERS, load_json, save_json)


def flatten_words(tr):
    words = []
    for seg in tr["segments"]:
        words.extend(seg["words"])
    return words


def build_units(words, gap_break=0.45, max_unit=12.0):
    """Group words into sentence-like units (break on pauses and end punctuation)."""
    units, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        nxt = words[i + 1] if i + 1 < len(words) else None
        gap = (nxt["start"] - w["end"]) if nxt else 99
        ended = w["w"].rstrip().endswith(TERMINAL)
        too_long = (w["end"] - cur[0]["start"]) > max_unit and gap > 0.15
        if nxt is None or gap >= gap_break or ended or too_long:
            units.append(cur)
            cur = []
    merged = []  # fold tiny fragments into the previous unit when the pause is short
    for u in units:
        if merged and (u[-1]["end"] - u[0]["start"]) < 1.0 and (u[0]["start"] - merged[-1][-1]["end"]) < 0.8:
            merged[-1].extend(u)
        else:
            merged.append(u)
    return merged


def unit_text(u):
    return " ".join(w["w"] for w in u)


def has_digit(text):
    return bool(re.search(r"\d", text)) or any(c in text for c in ARABIC_DIGITS)


def clamp(x, lo, hi):
    return max(lo, min(hi, x))


def taper(x, lo_ok, hi_ok, lo_zero, hi_zero):
    """1.0 inside [lo_ok, hi_ok], linearly down to 0 at lo_zero / hi_zero."""
    if lo_ok <= x <= hi_ok:
        return 1.0
    if x < lo_ok:
        return clamp((x - lo_zero) / (lo_ok - lo_zero), 0, 1)
    return clamp((hi_zero - x) / (hi_zero - hi_ok), 0, 1)


def score_window(units, i, j, min_len, max_len, ideal_lo, ideal_hi):
    us = units[i:j + 1]
    words = [w for u in us for w in u]
    s, e = words[0]["start"], words[-1]["end"]
    dur = e - s
    text = " ".join(unit_text(u) for u in us)

    prev_end = units[i - 1][-1]["end"] if i > 0 else None
    next_start = units[j + 1][0]["start"] if j + 1 < len(units) else None
    gap_before = (s - prev_end) if prev_end is not None else 99
    gap_after = (next_start - e) if next_start is not None else 99
    prev_terminal = bool(i > 0 and units[i - 1][-1]["w"].rstrip().endswith(TERMINAL))
    ends_terminal = words[-1]["w"].rstrip().endswith(TERMINAL)

    speech = sum(max(0.0, w["end"] - w["start"]) for w in words)
    sil_ratio = clamp(1 - speech / dur, 0, 1) if dur > 0 else 1
    wps = len(words) / dur if dur > 0 else 0
    gaps = [words[k + 1]["start"] - words[k]["end"] for k in range(len(words) - 1)]
    max_gap = max(gaps) if gaps else 0

    first3 = " ".join(w["w"] for w in words if w["start"] - s < 3.0)
    hook_hits = sum(1 for h in HOOK_WORDS if h in first3)
    if "؟" in first3 or "?" in first3:
        hook_hits += 1
    if has_digit(first3):
        hook_hits += 1
    value_hits = sum(1 for m in VALUE_MARKERS if m in text)

    start_pts = 12 * (1.0 if gap_before >= 0.4 else 0.4) + (3 if prev_terminal else 0)
    start_pts = min(start_pts, 12)
    end_pts = 12 if (ends_terminal or gap_after >= 0.6) else 4
    hook_pts = min(25, 9 * hook_hits)
    dens_pts = 15 * taper(wps, 2.0, 4.0, 0.8, 6.0)
    sil_pts = 10 * taper(sil_ratio, 0.0, 0.12, 0.0, 0.40)
    len_pts = 10 * taper(dur, ideal_lo, ideal_hi, min_len - 5, max_len + 10)
    val_pts = min(10, 3 * value_hits)
    penalty = 8 if max_gap > 1.5 else 0

    score = clamp(start_pts + end_pts + hook_pts + dens_pts + sil_pts + len_pts + val_pts - penalty, 0, 100)

    # snap boundaries to word edges with small pads, never cutting into a neighbour word
    pw_end = prev_end if prev_end is not None else s - 1.0
    nw_start = next_start if next_start is not None else e + 1.0
    start = max(s - 0.2, (pw_end + s) / 2)
    end = min(e + 0.35, (e + nw_start) / 2)

    return {
        "start": round(max(0.0, start), 2), "end": round(end, 2), "duration": round(end - max(0.0, start), 1),
        "heuristic_score": round(score),
        "signals": {
            "clean_start": gap_before >= 0.4, "clean_end": bool(ends_terminal or gap_after >= 0.6),
            "words_per_sec": round(wps, 2), "silence_ratio": round(sil_ratio, 2),
            "max_internal_gap": round(max_gap, 2), "hook_signals_first3s": hook_hits,
            "value_markers": value_hits,
        },
        "first_3s": first3,
        "text": text,
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("transcript")
    ap.add_argument("--out", default="work/candidates.json")
    ap.add_argument("--min-len", type=float, default=20.0)
    ap.add_argument("--max-len", type=float, default=60.0)
    ap.add_argument("--ideal", default="25,45", help="ideal length range in seconds, e.g. 25,45")
    ap.add_argument("--top", type=int, default=15)
    ap.add_argument("--max-overlap", type=float, default=0.15)
    args = ap.parse_args()

    ideal_lo, ideal_hi = [float(x) for x in args.ideal.split(",")]
    tr = load_json(args.transcript)
    words = flatten_words(tr)
    if len(words) < 20:
        raise SystemExit("transcript has too few words to find clips")
    units = build_units(words)

    cands = []
    for i in range(len(units)):
        for j in range(i, len(units)):
            dur = units[j][-1]["end"] - units[i][0]["start"]
            if dur > args.max_len:
                break
            if dur >= args.min_len:
                cands.append(score_window(units, i, j, args.min_len, args.max_len, ideal_lo, ideal_hi))

    cands.sort(key=lambda c: c["heuristic_score"], reverse=True)
    chosen = []
    for c in cands:
        ok = True
        for k in chosen:
            ov = min(c["end"], k["end"]) - max(c["start"], k["start"])
            if ov > args.max_overlap * min(c["duration"], k["duration"]):
                ok = False
                break
        if ok:
            chosen.append(c)
        if len(chosen) >= args.top:
            break

    chosen.sort(key=lambda c: c["start"])
    for n, c in enumerate(chosen, 1):
        c["id"] = f"c{n:02d}"
    save_json(args.out, {"language": tr.get("language"), "source_duration": tr.get("duration"),
                         "note": "heuristic pre-score only; judge meaning with references/scoring-rubric.md",
                         "candidates": chosen})
    print(f"{len(chosen)} candidates (from {len(cands)} windows) -> {args.out}")
    for c in chosen:
        print(f"  {c['id']}  {c['start']:7.1f}-{c['end']:7.1f}s  {c['duration']:4.1f}s  pre-score {c['heuristic_score']:3d}  {c['first_3s'][:50]}")


if __name__ == "__main__":
    main()
