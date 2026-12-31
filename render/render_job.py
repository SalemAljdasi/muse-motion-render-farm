# DEPRECATED FALLBACK ONLY — never route production jobs here.
#!/usr/bin/env python3
import json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import arabic_reshaper
from bidi.algorithm import get_display

job_dir, out_dir = sys.argv[1], sys.argv[2]
job = json.load(open(os.path.join(job_dir, "job.json"), encoding="utf-8"))
W, H, FPS = 1080, 1920, 30
dur = float(job.get("duration", 10)); frames = int(dur * FPS)
def hx(c): return tuple(int(c[i:i+2], 16) for i in (1, 3, 5))
bg1, bg2, acc = hx(job["bg"][0]), hx(job["bg"][1]), hx(job.get("accent", "#1ad1c5"))
FONT = "/usr/share/fonts/truetype/noto/NotoNaskhArabic-Bold.ttf"
def font(s): return ImageFont.truetype(FONT, s)
def ar(t): return t  # Pillow libraqm shapes RTL; reshaper double-reverses
def ease(x): return 1 - (1 - max(0, min(1, x))) ** 3

os.makedirs(out_dir, exist_ok=True)
proc = subprocess.Popen(["ffmpeg", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
    "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-an",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium",
    os.path.join(out_dir, "video.mp4")], stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)

lines = job.get("lines", [])
for f in range(frames):
    t = f / FPS
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img, "RGBA")
    for y in range(0, H, 4):
        k = y / H
        d.rectangle([0, y, W, y + 4], fill=tuple(int(bg1[i] + (bg2[i] - bg1[i]) * k) for i in range(3)))
    for i in range(5):  # living light orbs
        x = W/2 + math.sin(t*0.5 + i*1.7) * 380; y = 350 + i*300 + math.cos(t*0.4 + i) * 90
        r = 130 + 40*math.sin(t + i)
        d.ellipse([x-r, y-r, x+r, y+r], fill=acc + (26,))
    img = img.filter(ImageFilter.GaussianBlur(2)); d = ImageDraw.Draw(img, "RGBA")
    # glass card with spring-in
    k = ease(t / 0.8); cw, ch = 880, 980
    x0, y0 = (W-cw)//2, int(430 + (1-k)*260)
    d.rounded_rectangle([x0, y0, x0+cw, y0+ch], 56, fill=(255,255,255,18), outline=acc+(200,), width=3)
    # shield icon (vector) pulsing
    cx, cy, s = W//2, y0+210, 92 + 6*math.sin(t*2.4)
    d.polygon([(cx, cy-s), (cx+s*0.82, cy-s*0.55), (cx+s*0.82, cy+s*0.25),
               (cx, cy+s), (cx-s*0.82, cy+s*0.25), (cx-s*0.82, cy-s*0.55)],
              outline=acc+(255,), width=10)
    d.line([(cx-38, cy), (cx-10, cy+34), (cx+46, cy-38)], fill=(255,255,255,255), width=13, joint="curve")
    title = ar(job.get("title", ""))
    d.text((W//2, y0+430), title, font=font(76), fill=(255,255,255,255), anchor="mm", direction="rtl", language="ar")
    for i, line in enumerate(lines):  # word-synced reveal, one line per segment
        seg = dur / max(1, len(lines)); lt = t - i*seg
        if lt < 0: continue
        a = int(255 * ease(lt / 0.5)); yy = y0 + 580 + i*130 + int((1-ease(lt/0.5))*40)
        d.ellipse([x0+cw-120, yy-16, x0+cw-88, yy+16], fill=acc+(a,))
        d.text((x0+cw-150, yy), ar(line), font=font(58), fill=(255,255,255,a), anchor="rm", direction="rtl", language="ar")
    d.rounded_rectangle([140, H-170, W-140, H-150], 10, fill=(255,255,255,40))
    d.rounded_rectangle([140, H-170, 140 + (W-280)*t/dur, H-150], 10, fill=acc+(255,))
    proc.stdin.write(img.tobytes())
proc.stdin.close(); proc.wait()
print("video done", frames, "frames")
