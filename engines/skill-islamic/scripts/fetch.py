#!/usr/bin/env python3
"""Fetch real, clean Islamic audio (YouTube links, YouTube search, local files, or direct Qur'an ayah audio).

Examples:
  # Direct link or local file (backward compatible)
  python fetch.py "https://www.youtube.com/watch?v=..." --project projects/my_reel

  # Search YouTube for clean lectures / sermons / dhikr (ranks & flags possible music keywords)
  python fetch.py --search "موعظة مؤثرة عن الصبر بدون موسيقى" --max-results 5 --project projects/my_reel
  python fetch.py --search "موعظة عن حسن الظن بالله" --pick 1 --project projects/my_reel

  # Download verified clean human Qur'an recitation (EveryAyah, zero music, zero AI voice)
  python fetch.py --ayah 94:5-6 --reciter alafasy --project projects/my_reel
  python fetch.py --list-reciters
"""
import argparse
import json
import os
import re
import shutil
import sys
import urllib.request
from pathlib import Path

from common import ffprobe, run, save_json

UA = "Mozilla/5.0 (compatible; Google-Agent; +https://developers.google.com/crawling/docs/crawlers-fetchers/google-agent)"

# Verified public EveryAyah folders (100% real human recitation, zero music)
RECITERS = {
    "alafasy": ("Alafasy_128kbps", "مشاري راشد العفاسي"),
    "husary": ("Husary_128kbps", "محمود خليل الحصري"),
    "minshawi": ("Minshawy_Murattal_128kbps", "محمد صديق المنشاوي (مرتل)"),
    "minshawi_mujawwad": ("Minshawy_Mujawwad_192kbps", "محمد صديق المنشاوي (مجود)"),
    "sudais": ("Abdurrahmaan_As-Sudais_192kbps", "عبد الرحمن السديس"),
    "maher": ("MaherAlMuaiqly128kbps", "ماهر المعيقلي"),
    "abdulbasit": ("Abdul_Basit_Murattal_192kbps", "عبد الباسط عبد الصمد (مرتل)"),
    "dosari": ("Yasser_Ad-Dussary_128kbps", "ياسر الدوسري"),
    "qatami": ("Nasser_Alqatami_128kbps", "ناصر القطامي"),
    "shuraim": ("Saood_ash-Shuraym_128kbps", "سعود الشريم"),
}

MUSIC_RISK_PATTERNS = re.compile(
    r"(music|instrumental|remix|lofi|beat|piano|violin|drums|background music|"
    r"موسيقى|موسيقي|معزوفة|أغنية|اغنية|ريمكس|إيقاع|ايقاع|ناي|عود|بيانو)",
    re.IGNORECASE,
)
SAFE_HINT_PATTERNS = re.compile(
    r"(بدون موسيقى|بلا موسيقى|بدون ايقاع|بدون إيقاع|صوت فقط|خاشعة|تلاوة|خطبة|موعظة|no music|pure voice)",
    re.IGNORECASE,
)


def music_risk_label(title: str, desc: str = "") -> str:
    txt = f"{title} {desc}"
    has_risk = bool(MUSIC_RISK_PATTERNS.search(txt))
    has_safe = bool(SAFE_HINT_PATTERNS.search(txt))
    if has_risk and not re.search(r"(بدون|بلا|no)\s+(موسيقى|موسيقي|ايقاع|إيقاع|music)", txt, re.IGNORECASE):
        return "HIGH_RISK_MUSIC"
    if has_safe:
        return "LIKELY_CLEAN"
    return "CHECK_MANUALLY"


def parse_ayah_spec(spec: str):
    """Parse '94:5' or '94:5-6' into (surah, start_ayah, end_ayah)."""
    m = re.fullmatch(r"\s*(\d{1,3})\s*:\s*(\d{1,3})(?:\s*-\s*(\d{1,3}))?\s*", spec)
    if not m:
        raise ValueError(f"Invalid --ayah format '{spec}'. Use S:A or S:A-B (e.g., 94:5-6).")
    s = int(m.group(1))
    a1 = int(m.group(2))
    a2 = int(m.group(3) or a1)
    if not (1 <= s <= 114) or a1 < 1 or a2 < a1:
        raise ValueError(f"Out-of-range ayah specification: {spec}")
    return s, a1, a2


def download_url(url: str, dest: Path):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        dest.write_bytes(resp.read())


def fetch_ayahs(spec: str, reciter_key: str, project_dir: str):
    reciter_key = reciter_key.lower().strip()
    if reciter_key not in RECITERS:
        raise ValueError(f"Unknown reciter '{reciter_key}'. Use --list-reciters to view valid IDs.")
    folder, ar_name = RECITERS[reciter_key]
    surah, a1, a2 = parse_ayah_spec(spec)

    d = Path(project_dir) / "source"
    d.mkdir(parents=True, exist_ok=True)
    parts = []
    for ayah in range(a1, a2 + 1):
        fname = f"{surah:03d}{ayah:03d}.mp3"
        url = f"https://everyayah.com/data/{folder}/{fname}"
        part_path = d / f"ayah_{fname}"
        print(f"Downloading {url} ...")
        download_url(url, part_path)
        parts.append(part_path)

    src = d / "source.mp3"
    if len(parts) == 1:
        shutil.copyfile(parts[0], src)
    else:
        lst = d / "concat.txt"
        lst.write_text("\n".join(f"file '{p.name}'" for p in parts), encoding="utf-8")
        run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(src)])

    wav16 = d / "source16k.wav"
    run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-vn", "-ac", "1", "-ar", "16000", str(wav16)])
    dur = float(ffprobe(str(src)).get("format", {}).get("duration") or 0)
    info = {
        "mode": "quran_everyayah",
        "reciter_id": reciter_key,
        "reciter_name_ar": ar_name,
        "ayah_spec": spec,
        "source_urls": [f"https://everyayah.com/data/{folder}/{surah:03d}{a:03d}.mp3" for a in range(a1, a2 + 1)],
        "duration": dur,
        "path": str(src.resolve()),
        "music_risk": "CLEAN_QURAN_RECITATION",
        "ai_tts": False,
    }
    save_json(os.path.join(project_dir, "info.json"), info)
    print(f"QURAN OK | {ar_name} | {spec} | {dur:.2f}s | music_risk=CLEAN_QURAN_RECITATION")


def search_youtube(query: str, max_results: int, pick: int, project_dir: str):
    q = f"ytsearch{max_results}:{query}"
    out = run(["yt-dlp", "-J", "--flat-playlist", "--no-warnings", q]).stdout
    data = json.loads(out)
    entries = data.get("entries") or []
    results = []
    for idx, e in enumerate(entries, start=1):
        vid = e.get("id")
        url = e.get("url") or (f"https://www.youtube.com/watch?v={vid}" if vid else "")
        title = e.get("title") or ""
        chan = e.get("channel") or e.get("uploader") or ""
        dur = e.get("duration") or 0
        risk = music_risk_label(title, e.get("description") or "")
        results.append({"index": idx, "title": title, "channel": chan, "duration": dur, "url": url, "music_risk": risk})

    if not results:
        print("NO_RESULTS")
        return

    print(f"Search results for: {query}")
    for r in results:
        m, s = divmod(int(r["duration"] or 0), 60)
        print(f"  [{r['index']}] {r['music_risk']:15s} | {m}:{s:02d} | {r['channel']} | {r['title']} | {r['url']}")

    if project_dir:
        os.makedirs(project_dir, exist_ok=True)
        save_json(os.path.join(project_dir, "search_results.json"), {"query": query, "results": results})

    if pick:
        if not (1 <= pick <= len(results)):
            raise ValueError(f"--pick {pick} out of range (1..{len(results)})")
        chosen = results[pick - 1]
        if chosen["music_risk"] == "HIGH_RISK_MUSIC":
            print(f"WARNING: Candidate [{pick}] flagged HIGH_RISK_MUSIC. Prefer a cleaner lecture/recitation before final use.")
        fetch_source(chosen["url"], project_dir)


def fetch_source(source: str, project_dir: str):
    d = os.path.join(project_dir, "source")
    os.makedirs(d, exist_ok=True)
    info = {}
    if source.startswith(("http://", "https://")):
        meta = json.loads(run(["yt-dlp", "-J", "--no-warnings", "--no-playlist", source]).stdout)
        title = meta.get("title") or ""
        desc = meta.get("description") or ""
        info = {
            "url": source,
            "title": title,
            "channel": meta.get("channel") or meta.get("uploader"),
            "duration": meta.get("duration"),
            "chapters": [{"start": c["start_time"], "title": c["title"]} for c in (meta.get("chapters") or [])],
            "music_risk": music_risk_label(title, desc),
            "ai_tts": False,
        }
        run(["yt-dlp", "-q", "--no-warnings", "--no-playlist", "-f", "bestaudio[ext=m4a]/bestaudio",
             "-o", os.path.join(d, "source.%(ext)s"), source])
        src = next(os.path.join(d, f) for f in os.listdir(d) if f.startswith("source.") and not f.endswith(".wav"))
    else:
        ext = os.path.splitext(source)[1] or ".bin"
        src = os.path.join(d, "source" + ext)
        if os.path.abspath(source) != os.path.abspath(src):
            shutil.copyfile(source, src)
        info = {"file": os.path.abspath(source), "title": os.path.basename(source), "music_risk": "LOCAL_FILE", "ai_tts": False}

    info["duration"] = float(ffprobe(src).get("format", {}).get("duration") or info.get("duration") or 0)
    info["path"] = os.path.abspath(src)
    run(["ffmpeg", "-y", "-v", "error", "-i", src, "-vn", "-ac", "1", "-ar", "16000", os.path.join(d, "source16k.wav")])
    save_json(os.path.join(project_dir, "info.json"), info)
    m, s = divmod(int(info["duration"]), 60)
    print(f"{info.get('title')} | {info.get('channel', '')} | {m}:{s:02d} ({info['duration']:.0f} s) | music_risk={info.get('music_risk')}")
    for c in info.get("chapters", []):
        cm, cs = divmod(int(c["start"]), 60)
        print(f"  {cm}:{cs:02d}  {c['title']}")
    print("LONG" if info["duration"] > 180 else "SHORT")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("source", nargs="?", help="YouTube/Instagram/web URL or local audio/video file")
    ap.add_argument("--project", help="Project output folder (e.g., projects/my_reel)")
    ap.add_argument("--search", help="Search YouTube for real lectures, khutbahs, dhikr, or recitations")
    ap.add_argument("--max-results", type=int, default=5, help="Max YouTube search results")
    ap.add_argument("--pick", type=int, default=0, help="1-based index of search result to download immediately")
    ap.add_argument("--ayah", help="Download clean Qur'an ayah(s) from EveryAyah, e.g. 94:5-6")
    ap.add_argument("--reciter", default="alafasy", help="Reciter ID for --ayah (default: alafasy)")
    ap.add_argument("--list-reciters", action="store_true", help="List built-in verified reciter IDs")
    a = ap.parse_args()

    if a.list_reciters:
        for k, (folder, ar_name) in RECITERS.items():
            print(f"  {k:18s} | {ar_name:34s} | everyayah.com/data/{folder}")
        return

    if not a.project and not a.search:
        ap.error("--project is required when downloading audio.")

    if a.ayah:
        fetch_ayahs(a.ayah, a.reciter, a.project)
    elif a.search:
        if a.pick and not a.project:
            ap.error("--project is required with --pick.")
        search_youtube(a.search, a.max_results, a.pick, a.project or "")
    elif a.source:
        fetch_source(a.source, a.project)
    else:
        ap.error("Provide a source URL/file, --search, --ayah, or --list-reciters.")


if __name__ == "__main__":
    main()
