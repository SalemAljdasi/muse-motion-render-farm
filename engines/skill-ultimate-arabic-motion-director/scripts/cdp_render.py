#!/usr/bin/env python3
"""
cdp_render.py — Deterministic headless Chromium CDP frame renderer.
Drives /usr/bin/chromium (or google-chrome) over Chrome DevTools Protocol
using Python `websockets`, navigating via file:// URL (zero proxy/network
issues), calling window.UAMD.setTime(t) frame-by-frame, asserting live scene
initialization, and encoding straight to H.264 MP4 via FFmpeg.
"""
import argparse
import asyncio
import base64
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request

try:
    import websockets
except ImportError:
    print("ERROR: Python 'websockets' package is required.", file=sys.stderr)
    sys.exit(1)


def find_chromium():
    for cand in ("chromium", "google-chrome", "chromium-browser"):
        p = shutil.which(cand)
        if p:
            return p
    raise RuntimeError("No Chromium/Chrome binary found on PATH.")


async def cdp_call(ws, msg_id, method, params=None):
    payload = {"id": msg_id, "method": method}
    if params:
        payload["params"] = params
    await ws.send(json.dumps(payload))
    while True:
        raw = await ws.recv()
        msg = json.loads(raw)
        if msg.get("id") == msg_id:
            if "error" in msg:
                raise RuntimeError(f"CDP error in {method}: {msg['error']}")
            return msg.get("result", {})


async def render_video(skill_dir, storyboard_path, out_mp4, fps_override=None, max_duration=None):
    with open(storyboard_path, "r", encoding="utf-8") as f:
        sb = json.load(f)

    width = int(sb.get("width", 1080))
    height = int(sb.get("height", 1920))
    fps = int(fps_override or sb.get("fps", 30))
    duration = float(max_duration or sb.get("duration", 10.0))
    total_frames = int(round(duration * fps))

    chrome_bin = find_chromium()
    user_data = tempfile.mkdtemp(prefix="uamd_chrome_")
    debug_port = 9222 + (os.getpid() % 500)

    chrome_cmd = [
        chrome_bin,
        "--headless=new",
        f"--remote-debugging-port={debug_port}",
        f"--window-size={width},{height}",
        f"--user-data-dir={user_data}",
        "--no-sandbox",
        "--disable-gpu-sandbox",
        "--disable-dev-shm-usage",
        "--allow-file-access-from-files",
        "--disable-background-networking",
        "--disable-extensions",
        "--disable-sync",
        "--mute-audio",
        "--hide-scrollbars",
        "about:blank",
    ]
    chrome_proc = subprocess.Popen(chrome_cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    frames_dir = tempfile.mkdtemp(prefix="uamd_frames_")
    try:
        ws_url = None
        for _ in range(50):
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{debug_port}/json/list", timeout=1) as resp:
                    tabs = json.loads(resp.read().decode("utf-8"))
                    for tab in tabs:
                        if tab.get("type") == "page" and tab.get("webSocketDebuggerUrl"):
                            ws_url = tab["webSocketDebuggerUrl"]
                            break
                if ws_url:
                    break
            except Exception:
                time.sleep(0.15)
        if not ws_url:
            raise RuntimeError("Failed to connect to Chromium CDP endpoint.")

        index_html = os.path.abspath(os.path.join(skill_dir, "templates", "index.html"))
        file_url = pathlib.Path(index_html).as_uri()

        async with websockets.connect(ws_url, max_size=25 * 1024 * 1024) as ws:
            mid = 1
            await cdp_call(ws, mid, "Emulation.setDeviceMetricsOverride", {
                "width": width, "height": height, "deviceScaleFactor": 1, "mobile": False
            })
            mid += 1
            await cdp_call(ws, mid, "Page.enable")
            mid += 1
            sb_json = json.dumps(sb, ensure_ascii=False)
            await cdp_call(ws, mid, "Page.addScriptToEvaluateOnNewDocument", {
                "source": f"window.__UAMD_STORYBOARD__ = {sb_json};"
            })
            mid += 1
            await cdp_call(ws, mid, "Page.navigate", {"url": file_url})
            mid += 1

            # Wait for DOM + fonts + engine initialization and strictly assert
            state = None
            for _ in range(30):
                await asyncio.sleep(0.15)
                chk = await cdp_call(ws, mid, "Runtime.evaluate", {
                    "expression": "JSON.stringify({hasUAMD: !!(window.UAMD && window.UAMD.getDuration() > 0), scenes: document.querySelectorAll('.scene-layer').length, href: location.href})",
                    "returnByValue": True
                })
                mid += 1
                state = json.loads(chk["result"]["value"])
                if state["hasUAMD"] and state["scenes"] > 0:
                    break
            if not state or not state.get("hasUAMD") or state.get("scenes", 0) == 0:
                raise RuntimeError(f"Motion engine failed to initialize! State={state}")

            print(f"Engine ready: {state['scenes']} scenes loaded from {state['href']}")
            await cdp_call(ws, mid, "Runtime.evaluate", {
                "expression": "document.fonts.ready.then(() => true)",
                "awaitPromise": True,
                "returnByValue": True
            })
            mid += 1

            print(f"Rendering {total_frames} frames ({duration:.2f}s @ {fps}fps, {width}x{height})...")
            t_start = time.time()
            for i in range(total_frames):
                t = i / fps
                await cdp_call(ws, mid, "Runtime.evaluate", {
                    "expression": f"window.UAMD.setTime({t:.5f});"
                })
                mid += 1
                shot = await cdp_call(ws, mid, "Page.captureScreenshot", {
                    "format": "png",
                    "fromSurface": True
                })
                mid += 1
                png_bytes = base64.b64decode(shot["data"])
                frame_path = os.path.join(frames_dir, f"frame_{i:05d}.png")
                with open(frame_path, "wb") as fp:
                    fp.write(png_bytes)
                if (i + 1) % max(1, fps * 2) == 0 or i == total_frames - 1:
                    elapsed = time.time() - t_start
                    print(f"  frame {i+1}/{total_frames} ({(i+1)/total_frames*100:.0f}%)  [{elapsed:.1f}s]")

        os.makedirs(os.path.dirname(os.path.abspath(out_mp4)), exist_ok=True)
        ff_cmd = [
            "ffmpeg", "-y",
            "-framerate", str(fps),
            "-i", os.path.join(frames_dir, "frame_%05d.png"),
            "-c:v", "libx264",
            "-preset", "medium",
            "-crf", "18",
            "-pix_fmt", "yuv420p",
            "-movflags", "+faststart",
            out_mp4
        ]
        subprocess.run(ff_cmd, check=True)
        print(f"Video encoded: {out_mp4}")
    finally:
        chrome_proc.terminate()
        try:
            chrome_proc.wait(timeout=3)
        except Exception:
            chrome_proc.kill()
        shutil.rmtree(user_data, ignore_errors=True)
        shutil.rmtree(frames_dir, ignore_errors=True)


def main():
    ap = argparse.ArgumentParser(description="Render Arabic Motion storyboard via headless Chromium CDP")
    ap.add_argument("--storyboard", required=True, help="Path to storyboard JSON")
    ap.add_argument("--out", required=True, help="Output silent MP4 path")
    ap.add_argument("--skill-dir", default=None, help="Root of skill directory")
    ap.add_argument("--fps", type=int, default=None, help="Override FPS")
    ap.add_argument("--duration", type=float, default=None, help="Override duration seconds")
    args = ap.parse_args()

    skill_dir = args.skill_dir or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    asyncio.run(render_video(skill_dir, args.storyboard, args.out, args.fps, args.duration))


if __name__ == "__main__":
    main()
