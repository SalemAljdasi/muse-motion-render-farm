#!/usr/bin/env python3
"""
Salem Ultimate Motion Suite - Stage #05 Automated Director QA Verifier
Runs real ffprobe, blackdetect, silencedetect, EBU R128 loudness scan, and generates a visual QA contact sheet.
Usage: python3 qa_verify.py VIDEO.mp4 [--sheet OUT_SHEET.jpg] [--json OUT_REPORT.json]
"""
import argparse, json, os, re, subprocess, sys

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)

def probe_video(path):
    r = run([
        "ffprobe", "-v", "error", "-print_format", "json",
        "-show_format", "-show_streams", path
    ])
    if r.returncode != 0:
        raise RuntimeError(f"ffprobe failed: {r.stderr}")
    data = json.loads(r.stdout)
    v = next((s for s in data.get("streams", []) if s.get("codec_type") == "video"), None)
    a = next((s for s in data.get("streams", []) if s.get("codec_type") == "audio"), None)
    if not v or not a:
        raise RuntimeError("Missing video or audio stream!")
    vdur = float(v.get("duration") or data["format"]["duration"])
    adur = float(a.get("duration") or data["format"]["duration"])
    fps_num, fps_den = map(int, v.get("r_frame_rate", "24/1").split("/"))
    return {
        "file": os.path.basename(path),
        "size_mb": round(int(data["format"]["size"]) / (1024 * 1024), 2),
        "duration_s": round(float(data["format"]["duration"]), 3),
        "video_dur_s": round(vdur, 3),
        "audio_dur_s": round(adur, 3),
        "av_sync_delta_s": round(abs(vdur - adur), 4),
        "width": int(v["width"]),
        "height": int(v["height"]),
        "fps": round(fps_num / max(1, fps_den), 3),
        "video_codec": v.get("codec_name"),
        "audio_codec": a.get("codec_name"),
        "sample_rate": int(a.get("sample_rate", 0)),
        "channels": int(a.get("channels", 0)),
        "nb_frames": int(v.get("nb_frames", 0)) if str(v.get("nb_frames", "")).isdigit() else None,
    }

def detect_black(path, min_dur=0.2, pix_th=0.10):
    r = run(["ffmpeg", "-hide_banner", "-i", path, "-vf", f"blackdetect=d={min_dur}:pix_th={pix_th}", "-an", "-f", "null", "-"])
    hits = []
    for m in re.finditer(r"black_start:([\d.]+)\s+black_end:([\d.]+)\s+black_duration:([\d.]+)", r.stderr):
        hits.append({"start": float(m.group(1)), "end": float(m.group(2)), "dur": float(m.group(3))})
    return hits

def detect_silence(path, noise_db=-45, min_dur=1.5):
    r = run(["ffmpeg", "-hide_banner", "-i", path, "-af", f"silencedetect=noise={noise_db}dB:d={min_dur}", "-vn", "-f", "null", "-"])
    hits = []
    starts = re.findall(r"silence_start:\s*([\d.]+)", r.stderr)
    ends = re.findall(r"silence_end:\s*([\d.]+)\s*\|\s*silence_duration:\s*([\d.]+)", r.stderr)
    for idx, (e, d) in enumerate(ends):
        s = float(starts[idx]) if idx < len(starts) else 0.0
        hits.append({"start": round(s, 2), "end": round(float(e), 2), "dur": round(float(d), 2)})
    return hits

def measure_loudness(path):
    r = run(["ffmpeg", "-hide_banner", "-i", path, "-af", "loudnorm=I=-14:TP=-1.5:print_format=json", "-f", "null", "-"])
    m = re.search(r"\{[\s\S]*?\}", r.stderr)
    if not m:
        return {}
    j = json.loads(m.group(0))
    return {
        "integrated_lufs": float(j.get("input_i", 0)),
        "true_peak_dbtp": float(j.get("input_tp", 0)),
        "lra_lu": float(j.get("input_lra", 0)),
        "threshold_lufs": float(j.get("input_thresh", 0)),
    }

def build_sheet(path, dur, out_jpg):
    times = [round(dur * f, 2) for f in (0.04, 0.22, 0.40, 0.58, 0.78, 0.96)]
    imgs = []
    tmp_dir = os.path.dirname(os.path.abspath(out_jpg)) or "."
    for i, t in enumerate(times):
        fp = os.path.join(tmp_dir, f"_qa_tmp_{i}.jpg")
        run(["ffmpeg", "-y", "-v", "error", "-ss", str(t), "-i", path, "-frames:v", "1", "-vf", "scale=360:-1", fp])
        if os.path.exists(fp):
            imgs.append(fp)
    if imgs:
        inputs = []
        for fp in imgs:
            inputs += ["-i", fp]
        fc = f"hstack=inputs={len(imgs)}"
        run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", fc, out_jpg])
        for fp in imgs:
            os.remove(fp)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--sheet", default=None)
    ap.add_argument("--json", default=None)
    args = ap.parse_args()

    meta = probe_video(args.video)
    black = detect_black(args.video)
    silence = detect_silence(args.video)
    loud = measure_loudness(args.video)

    checks = {
        "resolution_1080_vertical_or_hd": (meta["width"] >= 1080 and meta["height"] >= 1080),
        "av_sync_ok": meta["av_sync_delta_s"] <= 0.15,
        "zero_black_frames": len(black) == 0,
        "loudness_in_range": (-16.0 <= loud.get("integrated_lufs", -99) <= -12.5),
        "true_peak_safe": (loud.get("true_peak_dbtp", 99) <= -0.8),
    }
    passed = all(checks.values())

    report = {
        "verdict": "PASS" if passed else "REVIEW",
        "meta": meta,
        "loudness": loud,
        "black_frames": black,
        "long_silences": silence,
        "checks": checks,
    }

    if args.sheet:
        build_sheet(args.video, meta["duration_s"], args.sheet)
        report["sheet"] = os.path.basename(args.sheet)

    if args.json:
        with open(args.json, "w", encoding="utf-8") as f:
            json.dump(report, f, ensure_ascii=False, indent=2)

    print(json.dumps(report, ensure_ascii=False, indent=2))
    sys.exit(0 if passed else 1)

if __name__ == "__main__":
    main()
