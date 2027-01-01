(function (global) {
  'use strict';

  /**
   * ArchivalMotionEngine
   * Deterministic 60fps camera & physics controller supporting:
   * - 3D Z-axis push-in camera
   * - Organic handheld micro-shake
   * - Taped Polaroid slap-down spring reveal
   * - Whip-zoom blueprint transition
   * - SVG blueprint stroke-dashoffset line-draw animation
   * - Film grain jitter stepping
   */
  function cubicBezierEaseOut(t) {
    const clamped = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - clamped, 3.6);
  }

  function dampedSpring(t, stiffness, damping) {
    const k = stiffness || 280;
    const c = damping || 22;
    const omega = Math.sqrt(k);
    const zeta = c / (2 * omega);
    const decay = Math.exp(-zeta * omega * t);
    return 1 - decay * Math.cos(omega * Math.sqrt(Math.max(0.01, 1 - zeta * zeta)) * t);
  }

  class ArchivalMotionEngine {
    constructor(config) {
      this.cameraRig = config.cameraRig;
      this.grainElement = config.grainElement;
      this.scenes = config.scenes || [];
      this.durationMs = config.durationMs || 16100;
      this.onTimeUpdate = config.onTimeUpdate || function () {};
      this.playing = false;
      this.currentMs = 0;
      this.rafId = null;
      this.lastFrameTs = 0;
      this.prepareBlueprintPaths();
    }

    prepareBlueprintPaths() {
      this.scenes.forEach((entry) => {
        const lines = entry.el.querySelectorAll('.draw-line');
        lines.forEach((shape) => {
          let length = 600;
          try {
            if (typeof shape.getTotalLength === 'function') {
              length = Math.ceil(shape.getTotalLength());
            }
          } catch (_err) {
            length = 600;
          }
          shape.dataset.totalLength = String(length);
          shape.style.strokeDasharray = `${length}`;
          shape.style.strokeDashoffset = `${length}`;
        });
      });
    }

    setTime(ms) {
      this.currentMs = Math.max(0, Math.min(this.durationMs, ms));
      this.renderFrame(this.currentMs);
      this.onTimeUpdate(this.currentMs, this.durationMs);
    }

    renderFrame(ms) {
      let activeEntry = this.scenes[0];
      for (let i = 0; i < this.scenes.length; i += 1) {
        const s = this.scenes[i];
        const isCurrent = ms >= s.data.startMs && (ms < s.data.endMs || i === this.scenes.length - 1);
        s.el.classList.toggle('is-active', isCurrent);
        if (isCurrent) activeEntry = s;
      }

      if (!activeEntry) return;
      const localMs = Math.max(0, ms - activeEntry.data.startMs);
      const sceneDur = Math.max(1, activeEntry.data.endMs - activeEntry.data.startMs);
      const progress = Math.max(0, Math.min(1, localMs / sceneDur));

      // 1. 3D Z-axis camera push + subtle handheld micro-shake
      const cam = activeEntry.data.camera || {};
      const zoomStart = cam.zoomStart || 1.0;
      const zoomEnd = cam.zoomEnd || 1.08;
      const shakeAmt = cam.shakeIntensity != null ? cam.shakeIntensity : 0.8;
      const zScale = zoomStart + (zoomEnd - zoomStart) * cubicBezierEaseOut(progress);

      const sec = ms / 1000;
      const shakeX = (Math.sin(sec * 8.4) + Math.cos(sec * 13.7) * 0.5) * 1.9 * shakeAmt;
      const shakeY = (Math.cos(sec * 7.2) + Math.sin(sec * 11.3) * 0.5) * 1.7 * shakeAmt;
      const shakeRot = Math.sin(sec * 4.9) * 0.24 * shakeAmt;

      // 2. Whip-zoom transition on scene entry
      let whipScale = 1;
      let blurPx = 0;
      if (activeEntry.data.transitionIn === 'whip-zoom' && localMs < 520) {
        const wt = 1 - cubicBezierEaseOut(localMs / 520);
        whipScale = 1 + wt * 0.65;
        blurPx = wt * 12;
      } else if (activeEntry.data.transitionIn === 'stamp-impact' && localMs < 240) {
        const st = 1 - localMs / 240;
        whipScale = 1 + st * 0.12;
      }

      if (this.cameraRig) {
        this.cameraRig.style.transform =
          `translate3d(${shakeX.toFixed(2)}px, ${shakeY.toFixed(2)}px, 0) ` +
          `scale(${(zScale * whipScale).toFixed(4)}) rotate(${shakeRot.toFixed(3)}deg)`;
        this.cameraRig.style.filter = blurPx > 0.2 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
      }

      // 3. Polaroid slap-down damped spring
      const cutouts = activeEntry.el.querySelectorAll('.polaroid-card');
      cutouts.forEach((card) => {
        const delay = Number(card.dataset.slapDelay || 0);
        const tilt = Number(card.dataset.tilt || 0);
        const dt = (localMs - delay) / 1000;
        if (dt <= 0) {
          card.style.opacity = '0';
          card.style.transform = `translate3d(0, -140px, 260px) scale(1.36) rotate(${tilt - 10}deg)`;
        } else {
          const sp = dampedSpring(Math.min(1.2, dt), 280, 22);
          const scale = 1.36 - 0.36 * sp;
          const yOffset = -140 * (1 - sp);
          const zOffset = 260 * (1 - sp);
          const rot = tilt - 10 * (1 - sp);
          card.style.opacity = String(Math.min(1, dt * 8));
          card.style.transform =
            `translate3d(0, ${yOffset.toFixed(2)}px, ${zOffset.toFixed(2)}px) ` +
            `scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
        }
      });

      // 4. SVG blueprint line-draw reveal
      const lines = activeEntry.el.querySelectorAll('.draw-line');
      lines.forEach((shape, idx) => {
        const total = Number(shape.dataset.totalLength || 600);
        const startOffset = idx * 80;
        const drawProgress = Math.max(0, Math.min(1, (localMs - startOffset) / 1200));
        const eased = cubicBezierEaseOut(drawProgress);
        shape.style.strokeDashoffset = `${(total * (1 - eased)).toFixed(2)}`;
      });

      // 5. Film grain stepped jitter (~14fps optical flicker inside 60fps container)
      if (this.grainElement) {
        const step = Math.floor(ms / 72);
        const gx = ((step * 37) % 18) - 9;
        const gy = ((step * 53) % 18) - 9;
        this.grainElement.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      }
    }

    play() {
      if (this.playing) return;
      this.playing = true;
      this.lastFrameTs = performance.now();
      const tick = (now) => {
        if (!this.playing) return;
        const delta = now - this.lastFrameTs;
        this.lastFrameTs = now;
        this.currentMs += delta;
        if (this.currentMs >= this.durationMs) {
          this.currentMs = 0;
        }
        this.renderFrame(this.currentMs);
        this.onTimeUpdate(this.currentMs, this.durationMs);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    pause() {
      this.playing = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    toggle() {
      if (this.playing) this.pause();
      else this.play();
      return this.playing;
    }
  }

  global.ArchivalMotionEngine = ArchivalMotionEngine;
})(window);
