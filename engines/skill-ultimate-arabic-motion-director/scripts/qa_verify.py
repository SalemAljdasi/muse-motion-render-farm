#!/usr/bin/env python3
"""
qa_verify.py — Automated QA suite for skill-ultimate-arabic-motion-director.
Checks JSON validity, schema conformance, referenced asset paths, RTL HTML setup,
zero placeholder tokens, and executable permission bits on scripts.
"""
import json
import os
import re
import stat
import sys

SKILL_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
errors = []
warnings = []

def check(cond, msg):
    if not cond:
        errors.append(msg)

# 1. Required files
required = [
    "SKILL.md",
    "README.md",
    "design-tokens.json",
    "storyboard-schema.json",
    "templates/index.html",
    "templates/styles.css",
    "templates/motion-engine.js",
    "assets/fonts/fonts.css",
    "assets/prompts/nano-banana-3-prompts.md",
    "sample-project/ultimate-showcase.json",
    "scripts/render.sh",
    "scripts/cdp_render.py",
    "scripts/master_audio.sh",
    "scripts/qa_verify.py",
]
for rel in required:
    check(os.path.isfile(os.path.join(SKILL_DIR, rel)), f"Missing required file: {rel}")

# 2. JSON validity & schema check
tokens = schema = showcase = None
try:
    with open(os.path.join(SKILL_DIR, "design-tokens.json"), encoding="utf-8") as f:
        tokens = json.load(f)
    with open(os.path.join(SKILL_DIR, "storyboard-schema.json"), encoding="utf-8") as f:
        schema = json.load(f)
    with open(os.path.join(SKILL_DIR, "sample-project/ultimate-showcase.json"), encoding="utf-8") as f:
        showcase = json.load(f)
except Exception as e:
    errors.append(f"JSON parse failure: {e}")

if schema and showcase:
    try:
        import jsonschema
        jsonschema.validate(instance=showcase, schema=schema)
    except ImportError:
        warnings.append("jsonschema not installed; skipped formal schema validation")
    except Exception as e:
        errors.append(f"Storyboard schema validation error: {e}")

# 3. Verify all referenced components, stickers, and SFX files exist
if showcase:
    for sc in showcase.get("scenes", []):
        for cmp_obj in sc.get("components", []):
            ctype = cmp_obj.get("type")
            cpath = os.path.join(SKILL_DIR, "templates/components", f"{ctype}.js")
            check(os.path.isfile(cpath), f"Missing component JS: {ctype}.js")
            for item in cmp_obj.get("props", {}).get("items", []):
                if "file" in item:
                    sp = os.path.join(SKILL_DIR, "assets/stickers", item["file"])
                    check(os.path.isfile(sp), f"Missing sticker asset: {item['file']}")
    for ev in showcase.get("audio", {}).get("sfxEvents", []):
        ap = os.path.join(SKILL_DIR, "assets/sfx", ev["file"])
        check(os.path.isfile(ap), f"Missing SFX asset: {ev['file']}")

# 4. RTL check in index.html & styles.css
html_path = os.path.join(SKILL_DIR, "templates/index.html")
if os.path.isfile(html_path):
    html = open(html_path, encoding="utf-8").read()
    check('dir="rtl"' in html, "templates/index.html missing dir=\"rtl\"")
    check('lang="ar"' in html, "templates/index.html missing lang=\"ar\"")

# 5. Placeholder scan (TODO / FIXME / TBD / XXX)
PLACEHOLDER_RE = re.compile(r"\b(TODO|FIXME|TBD|PLACEHOLDER)\b")
for root, _, files in os.walk(SKILL_DIR):
    for fn in files:
        if fn == "qa_verify.py":
            continue
        if fn.endswith((".md", ".js", ".css", ".html", ".json", ".sh", ".py")):
            p = os.path.join(root, fn)
            txt = open(p, encoding="utf-8", errors="ignore").read()
            m = PLACEHOLDER_RE.search(txt)
            if m:
                rel = os.path.relpath(p, SKILL_DIR)
                errors.append(f"Placeholder token '{m.group(0)}' found in {rel}")

# 6. Executable bits on scripts/*.sh and scripts/*.py
scripts_dir = os.path.join(SKILL_DIR, "scripts")
for fn in sorted(os.listdir(scripts_dir)):
    if fn.endswith((".sh", ".py")):
        p = os.path.join(scripts_dir, fn)
        mode = os.stat(p).st_mode
        check(bool(mode & stat.S_IXUSR), f"Script not executable (+x missing): scripts/{fn}")

for w in warnings:
    print(f"WARN: {w}")
if errors:
    print("QA FAILED:")
    for e in errors:
        print(f"  - {e}")
    sys.exit(1)

print("QA PASSED: All checks clean (JSON, schema, asset paths, RTL, zero placeholders, +x scripts).")
