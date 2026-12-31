#!/usr/bin/env python3
"""Bridge: secret-scan -> push job -> dispatch workflow -> poll -> download MP4
into READY_TO_PUBLISH. Usage: dispatch_and_fetch.py <job_id> [soso|mishkat]"""
import os, re, subprocess, sys, time, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SECRET_RE = re.compile(r"(ghp_|gho_|github_pat_|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY|api[_-]?key\s*[:=]\s*['\"][^'\"]{8,})", re.I)
BAD_NAMES = re.compile(r"(\.env|cookie|token|secret|credential|\.pem$|\.key$|\.db$|sqlite|MEMORY\.md|SOUL\.md|AGENTS\.md|IDENTITY\.md)", re.I)

def run(*a, **k): return subprocess.run(a, cwd=ROOT, text=True, capture_output=True, **k)

def scan(job_id):
    hits = []
    for dp, _, files in os.walk(os.path.join(ROOT, "jobs", job_id)):
        for fn in files:
            p = os.path.join(dp, fn)
            if BAD_NAMES.search(fn): hits.append(p + " (bad name)")
            try:
                if SECRET_RE.search(open(p, encoding="utf-8", errors="ignore").read()):
                    hits.append(p + " (secret pattern)")
            except OSError: pass
    return hits

def main():
    job_id = sys.argv[1]; lane = sys.argv[2] if len(sys.argv) > 2 else "soso"
    hits = scan(job_id)
    if hits:
        print("SECRET SCAN FAILED, aborting:\n" + "\n".join(hits)); sys.exit(1)
    print("secret scan: CLEAN")
    run("git", "add", f"jobs/{job_id}")
    run("git", "commit", "-m", f"job: {job_id}")
    r = run("git", "push")
    if r.returncode: print(r.stdout, r.stderr); sys.exit(1)
    r = run("gh", "workflow", "run", "render-motion.yml", "-f", f"job_id={job_id}")
    if r.returncode: print(r.stdout, r.stderr); sys.exit(1)
    time.sleep(8)
    rid = run("gh", "run", "list", "--workflow", "render-motion.yml", "-L", "1",
              "--json", "databaseId", "-q", ".[0].databaseId").stdout.strip()
    print("run:", rid)
    r = subprocess.run(["gh", "run", "watch", rid, "--exit-status"], cwd=ROOT)
    if r.returncode: print("workflow FAILED"); sys.exit(1)
    dest = os.path.expanduser(f"~/workspace/MUSE-PRODUCTION/READY_TO_PUBLISH/{lane}")
    os.makedirs(dest, exist_ok=True)
    run("gh", "run", "download", rid, "-n", f"render-{job_id}", "-D", dest)
    mp4 = os.path.join(dest, "final.mp4")
    print("downloaded:", mp4, os.path.getsize(mp4), "bytes")
    print(run("ffprobe", "-v", "error", "-show_entries",
              "format=duration,size:stream=width,height,r_frame_rate",
              "-of", "json", mp4).stdout)

if __name__ == "__main__":
    main()
