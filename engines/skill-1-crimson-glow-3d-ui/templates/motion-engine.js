/**
 * Skill 1 Motion Engine — Crimson Glow 3D Dark-to-Light Contrast UI Reel
 * Deterministic 60fps spring & cubic-bezier timeline controller.
 * Exposes window.renderFrame(timeSeconds) for headless Playwright rendering.
 */
(function (root) {
  const SPRING = { stiffness: 320, damping: 22, mass: 0.9 };

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function norm(t, start, end) {
    if (end <= start) return t >= end ? 1 : 0;
    return clamp((t - start) / (end - start), 0, 1);
  }

  function easeOutCubic(x) {
    return 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  }

  function easeInOutCubic(x) {
    const t = clamp(x, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutQuint(x) {
    return 1 - Math.pow(1 - clamp(x, 0, 1), 5);
  }

  /**
   * Closed-form underdamped spring response for 0 -> 1 over elapsed seconds.
   * Uses the exact Skill 1 physics: stiffness 320, damping 22, mass 0.9.
   */
  function springProgress(elapsedSeconds, opts) {
    if (elapsedSeconds <= 0) return 0;
    const cfg = opts || SPRING;
    const w0 = Math.sqrt(cfg.stiffness / cfg.mass);
    const zeta = cfg.damping / (2 * Math.sqrt(cfg.stiffness * cfg.mass));
    if (zeta < 1) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      const decay = Math.exp(-zeta * w0 * elapsedSeconds);
      return 1 - decay * (Math.cos(wd * elapsedSeconds) + ((zeta * w0) / wd) * Math.sin(wd * elapsedSeconds));
    }
    const decay = Math.exp(-w0 * elapsedSeconds);
    return 1 - decay * (1 + w0 * elapsedSeconds);
  }

  const DEFAULT_STORYBOARD = {
    meta: { title: 'حزمة حركات نصوص مجانية', width: 1080, height: 1920, fps: 60, duration: 8.0, direction: 'rtl', lang: 'ar', targetLufs: -14.0 },
    brand: { displayNameAr: 'عيسى الفارس', displayNameLat: 'Isa Alfares', handle: 'isafares.tech', monogram: 'IF' },
    scenes: [
      { id: 'beat-1-hook', type: 'extruded_title_3d', phase: 'dark', start: 0.0, end: 1.05, text: { primary: 'حرّك' } },
      {
        id: 'beat-2-features',
        type: 'floating_glass_cards',
        phase: 'dark',
        start: 1.05,
        end: 3.05,
        text: { primary: 'حركات نصوص', badge: 'مجاناً' },
        cards: [
          { slot: 'right', iconType: 'kinetic_glyphs', label: 'إيقاع عربي' },
          { slot: 'center', iconType: 'text_crop', label: 'عناوين ثلاثية الأبعاد' },
          { slot: 'left', iconType: 'bezier_curve', label: 'منحنيات ناعمة' }
        ]
      },
      {
        id: 'beat-3-cta',
        type: 'interactive_cursor_cta',
        phase: 'light',
        start: 3.05,
        end: 5.25,
        clickAt: 4.28,
        text: { primary: 'اكتب', highlight: '«حرّكة»', secondary: 'بالتعليقات', tertiary: 'وببعتلك الحزمة عالخاص' }
      },
      {
        id: 'beat-4-outro',
        type: 'profile_end_card',
        phase: 'light',
        start: 5.25,
        switchAt: 6.65,
        end: 8.0,
        text: { primary: 'عيسى الفارس', secondary: 'Isa Alfares', tertiary: 'isafares.tech' }
      }
    ]
  };

  function generateEmbers(container, count) {
    if (!container) return [];
    container.innerHTML = '';
    const embers = [];
    for (let i = 0; i < count; i++) {
      const seed = (i + 1) * 9301 % 49297;
      const rx = ((seed * 37) % 1000) / 1000;
      const ry = ((seed * 73) % 1000) / 1000;
      const size = 5 + ((i * 19) % 18);
      const speed = 32 + ((i * 11) % 68);
      const baseAlpha = 0.28 + ((i * 13) % 58) / 100;
      const el = document.createElement('div');
      el.className = 'ember';
      el.style.width = size + 'px';
      el.style.height = size + 'px';
      el.style.left = (rx * 100).toFixed(2) + '%';
      el.style.top = (ry * 100).toFixed(2) + '%';
      container.appendChild(el);
      embers.push({ el, rx, ry, speed, baseAlpha, driftPhase: i * 0.9 });
    }
    return embers;
  }

  function createEngine(storyboard) {
    const sb = storyboard || DEFAULT_STORYBOARD;
    const comps = root.Skill1Components;
    const beat1 = sb.scenes[0];
    const beat2 = sb.scenes[1];
    const beat3 = sb.scenes[2];
    const beat4 = sb.scenes[3];

    const sceneHook = document.getElementById('scene-hook');
    const sceneFeatures = document.getElementById('scene-features');
    const sceneCta = document.getElementById('scene-cta');
    const sceneOutro = document.getElementById('scene-outro');
    const bgLight = document.getElementById('bg-light');
    const ribbonMount = document.getElementById('ribbon-mount');
    const embersLayer = document.getElementById('embers-layer');
    const wmPath = document.getElementById('watermark-dark-path');

    if (sceneHook) sceneHook.innerHTML = comps.renderExtrudedTitle3D(beat1.text.primary);
    if (sceneFeatures) {
      sceneFeatures.innerHTML =
        comps.renderFloatingGlassCards(beat2.cards) +
        '<div class="features-copy" id="features-copy">' +
        '  <div class="features-headline" id="features-headline">' + (beat2.text.primary || 'حركات نصوص') + '</div>' +
        '  <div class="features-badge" id="features-badge">' + (beat2.text.badge || 'مجاناً') + '</div>' +
        '</div>';
    }
    if (sceneCta) sceneCta.innerHTML = comps.renderInteractiveCursorCTA(beat3.text);
    if (sceneOutro) sceneOutro.innerHTML = comps.renderProfileEndCard(sb.brand);
    if (ribbonMount) ribbonMount.innerHTML = comps.renderCrimsonRibbons();

    const embers = generateEmbers(embersLayer, 26);

    const els = {
      titleWrap: document.getElementById('extruded-title-wrap'),
      cardLeft: document.querySelector('.glass-card-left'),
      cardCenter: document.querySelector('.glass-card-center'),
      cardRight: document.querySelector('.glass-card-right'),
      orbitalArcs: document.querySelector('.orbital-arcs-svg'),
      featuresHeadline: document.getElementById('features-headline'),
      featuresBadge: document.getElementById('features-badge'),
      ribbonLayer: document.getElementById('ribbon-layer'),
      ribbonTop: document.querySelector('.ribbon-top'),
      ribbonBottom: document.querySelector('.ribbon-bottom'),
      ctaPill: document.getElementById('cta-pill'),
      ctaSubtext: document.getElementById('cta-subtext'),
      ctaCaption: document.getElementById('cta-caption'),
      ctaCursor: document.getElementById('cta-cursor'),
      ctaBtn: document.getElementById('cta-arrow-btn'),
      ripple1: document.getElementById('cta-ripple-1'),
      ripple2: document.getElementById('cta-ripple-2'),
      ripple3: document.getElementById('cta-ripple-3'),
      outroProfile: document.getElementById('outro-profile'),
      outroEmblem: document.getElementById('outro-emblem')
    };

    function renderFrame(rawTime) {
      const dur = sb.meta.duration || 8.0;
      const t = clamp(rawTime, 0, dur);

      // Embers drift during dark phase
      const darkVisible = t < beat3.start + 0.35;
      if (embersLayer) embersLayer.style.opacity = darkVisible ? String(1 - norm(t, beat3.start - 0.1, beat3.start + 0.3)) : '0';
      embers.forEach(function (e) {
        const y = -e.speed * t;
        const x = Math.sin(t * 1.4 + e.driftPhase) * 18;
        const twinkle = 0.65 + 0.35 * Math.sin(t * 3.8 + e.driftPhase);
        e.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
        e.el.style.opacity = (e.baseAlpha * twinkle).toFixed(3);
      });

      // ── BEAT 1: 3D Extruded Title ─────────────────────────────
      const b1In = springProgress(t - beat1.start);
      const b1Out = easeInOutCubic(norm(t, beat1.end - 0.22, beat1.end));
      const b1Opacity = t <= beat1.end ? clamp(norm(t, 0, 0.12) * (1 - b1Out), 0, 1) : 0;
      sceneHook.style.opacity = b1Opacity.toFixed(3);
      if (els.titleWrap) {
        const scale = lerp(0.58, 1.0, b1In) * lerp(1.0, 1.18, b1Out);
        const rotY = lerp(-14, 0, clamp(b1In, 0, 1.2)) + Math.sin(t * 2.2) * 2.5;
        const rotX = lerp(12, 0, clamp(b1In, 0, 1.2));
        els.titleWrap.style.transform =
          'scale(' + scale.toFixed(4) + ') rotateY(' + rotY.toFixed(2) + 'deg) rotateX(' + rotX.toFixed(2) + 'deg)';
      }

      // ── BEAT 2: 3D Floating Glassmorphic Cards ────────────────
      const b2Start = beat2.start;
      const b2End = beat2.end;
      const b2Out = easeInOutCubic(norm(t, b2End - 0.24, b2End + 0.06));
      const b2Opacity = t >= b2Start - 0.08 && t <= b2End + 0.1 ? clamp(norm(t, b2Start - 0.06, b2Start + 0.12) * (1 - b2Out), 0, 1) : 0;
      sceneFeatures.style.opacity = b2Opacity.toFixed(3);

      const sCenter = springProgress(t - b2Start);
      const sLeft = springProgress(t - (b2Start + 0.09));
      const sRight = springProgress(t - (b2Start + 0.14));
      const floatWave = Math.sin((t - b2Start) * 2.8) * 10;

      if (els.cardCenter) {
        els.cardCenter.style.transform =
          'translate3d(0,' + (lerp(160, 0, sCenter) + floatWave * 0.7).toFixed(1) + 'px,' + lerp(-120, 45, sCenter).toFixed(1) + 'px) ' +
          'rotateZ(' + lerp(-8, -2, sCenter).toFixed(2) + 'deg) scale(' + lerp(0.7, 1.0, sCenter).toFixed(3) + ')';
      }
      if (els.cardLeft) {
        els.cardLeft.style.transform =
          'translate3d(' + lerp(160, 0, sLeft).toFixed(1) + 'px,' + (lerp(120, 0, sLeft) - floatWave).toFixed(1) + 'px,-40px) ' +
          'rotateY(18deg) rotateZ(' + lerp(-4, -13, sLeft).toFixed(2) + 'deg) scale(' + lerp(0.65, 1.0, sLeft).toFixed(3) + ')';
      }
      if (els.cardRight) {
        els.cardRight.style.transform =
          'translate3d(' + lerp(-160, 0, sRight).toFixed(1) + 'px,' + (lerp(120, 0, sRight) + floatWave * 0.9).toFixed(1) + 'px,-40px) ' +
          'rotateY(-18deg) rotateZ(' + lerp(4, 13, sRight).toFixed(2) + 'deg) scale(' + lerp(0.65, 1.0, sRight).toFixed(3) + ')';
      }
      if (els.orbitalArcs) {
        els.orbitalArcs.style.transform =
          'translate(-50%, -50%) rotate(' + lerp(-12, 8, norm(t, b2Start, b2End)).toFixed(2) + 'deg) scale(' + lerp(0.84, 1.04, easeOutCubic(norm(t, b2Start, b2Start + 0.55))).toFixed(3) + ')';
      }
      if (els.featuresHeadline) {
        const sHead = springProgress(t - (b2Start + 0.2));
        els.featuresHeadline.style.opacity = clamp(norm(t, b2Start + 0.16, b2Start + 0.34), 0, 1).toFixed(3);
        els.featuresHeadline.style.transform = 'translateY(' + lerp(48, 0, sHead).toFixed(1) + 'px)';
      }
      if (els.featuresBadge) {
        const sBadge = springProgress(t - (b2Start + 0.33));
        els.featuresBadge.style.opacity = clamp(norm(t, b2Start + 0.3, b2Start + 0.45), 0, 1).toFixed(3);
        els.featuresBadge.style.transform = 'scale(' + lerp(0.55, 1.0, sBadge).toFixed(3) + ')';
      }

      // ── DARK-TO-LIGHT RIBBON WIPE (Beat 3 entry) ─────────────
      const wipeP = easeOutQuint(norm(t, beat3.start - 0.18, beat3.start + 0.46));
      if (bgLight) {
        bgLight.style.opacity = wipeP > 0 ? '1' : '0';
        const topEdge = lerp(100, 0, wipeP);
        bgLight.style.clipPath = 'polygon(0 ' + topEdge.toFixed(2) + '%, 100% ' + Math.max(0, topEdge - 14).toFixed(2) + '%, 100% 100%, 0 100%)';
      }
      if (wmPath) {
        wmPath.setAttribute('fill', wipeP > 0.55 ? '#121212' : '#FFFFFF');
      }
      if (els.ribbonLayer) {
        els.ribbonLayer.style.opacity = clamp(norm(t, beat3.start - 0.18, beat3.start + 0.12), 0, 1).toFixed(3);
        const rSlide = easeOutQuint(norm(t, beat3.start - 0.18, beat3.start + 0.55));
        const rDrift = Math.sin(t * 1.4) * 14;
        if (els.ribbonTop) {
          els.ribbonTop.style.transform = 'translate3d(' + (lerp(-180, 0, rSlide) + rDrift).toFixed(1) + 'px,' + lerp(-90, 0, rSlide).toFixed(1) + 'px,0)';
        }
        if (els.ribbonBottom) {
          els.ribbonBottom.style.transform = 'translate3d(' + (lerp(180, 0, rSlide) - rDrift).toFixed(1) + 'px,' + lerp(90, 0, rSlide).toFixed(1) + 'px,0)';
        }
      }

      // ── BEAT 3: Interactive Cursor CTA ────────────────────────
      const b3Start = beat3.start;
      const b3End = beat3.end;
      const clickAt = beat3.clickAt || 4.28;
      const b3Out = easeInOutCubic(norm(t, b3End - 0.25, b3End));
      const b3Opacity = t >= b3Start - 0.05 && t <= b3End ? clamp(norm(t, b3Start + 0.05, b3Start + 0.28) * (1 - b3Out), 0, 1) : 0;
      sceneCta.style.opacity = b3Opacity.toFixed(3);

      const sPill = springProgress(t - (b3Start + 0.1));
      if (els.ctaPill) {
        els.ctaPill.style.transform = 'translateY(' + lerp(70, 0, sPill).toFixed(1) + 'px) scale(' + lerp(0.84, 1.0, sPill).toFixed(3) + ')';
      }
      if (els.ctaSubtext) {
        const sSub = springProgress(t - (b3Start + 0.24));
        els.ctaSubtext.style.transform = 'translateY(' + lerp(44, 0, sSub).toFixed(1) + 'px)';
        els.ctaSubtext.style.opacity = clamp(norm(t, b3Start + 0.22, b3Start + 0.42), 0, 1).toFixed(3);
      }
      if (els.ctaCaption) {
        const sCap = springProgress(t - (b3Start + 0.34));
        els.ctaCaption.style.transform = 'translateY(' + lerp(36, 0, sCap).toFixed(1) + 'px)';
        els.ctaCaption.style.opacity = clamp(norm(t, b3Start + 0.32, b3Start + 0.54), 0, 1).toFixed(3);
      }

      // Cursor approach & press
      if (els.ctaCursor) {
        const cIn = easeOutCubic(norm(t, b3Start + 0.42, clickAt - 0.08));
        const press = t >= clickAt && t < clickAt + 0.16 ? Math.sin(norm(t, clickAt, clickAt + 0.16) * Math.PI) : 0;
        const cx = lerp(390, 26, cIn);
        const cy = lerp(290, 24, cIn);
        els.ctaCursor.style.opacity = clamp(norm(t, b3Start + 0.42, b3Start + 0.58) * (1 - b3Out), 0, 1).toFixed(3);
        els.ctaCursor.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) scale(' + (1 - press * 0.16).toFixed(3) + ')';
      }

      // Button elastic press & radial ripples
      if (els.ctaBtn) {
        const pressAmt = t >= clickAt && t < clickAt + 0.2 ? Math.sin(norm(t, clickAt, clickAt + 0.2) * Math.PI) : 0;
        const rebound = t >= clickAt + 0.18 ? (springProgress(t - (clickAt + 0.18)) - 1) * 0.18 : 0;
        els.ctaBtn.style.transform = 'scale(' + (1 - pressAmt * 0.18 + rebound).toFixed(3) + ')';
      }

      [
        { el: els.ripple1, delay: 0.0 },
        { el: els.ripple2, delay: 0.11 },
        { el: els.ripple3, delay: 0.22 }
      ].forEach(function (r) {
        if (!r.el) return;
        const rp = norm(t, clickAt + r.delay, clickAt + r.delay + 0.72);
        if (rp <= 0 || rp >= 1) {
          r.el.style.opacity = '0';
        } else {
          r.el.style.opacity = ((1 - rp) * 0.85).toFixed(3);
          r.el.style.transform = 'scale(' + lerp(0.9, 3.8, easeOutCubic(rp)).toFixed(3) + ')';
        }
      });

      // ── BEAT 4: Profile & Emblem Outro ────────────────────────
      const b4Start = beat4.start;
      const b4Switch = beat4.switchAt || 6.65;
      const b4Active = t >= b4Start - 0.06;
      sceneOutro.style.opacity = b4Active ? '1' : '0';

      if (els.outroProfile) {
        const pIn = springProgress(t - b4Start);
        const pOut = easeInOutCubic(norm(t, b4Switch - 0.2, b4Switch + 0.04));
        const pOp = b4Active && t <= b4Switch + 0.05 ? clamp(norm(t, b4Start, b4Start + 0.18) * (1 - pOut), 0, 1) : 0;
        els.outroProfile.style.opacity = pOp.toFixed(3);
        els.outroProfile.style.transform = 'scale(' + (lerp(0.76, 1.0, pIn) * lerp(1.0, 0.88, pOut)).toFixed(3) + ')';
      }

      if (els.outroEmblem) {
        const eIn = springProgress(t - b4Switch);
        const eOp = t >= b4Switch - 0.04 ? clamp(norm(t, b4Switch - 0.02, b4Switch + 0.18), 0, 1) : 0;
        els.outroEmblem.style.opacity = eOp.toFixed(3);
        els.outroEmblem.style.transform = 'scale(' + lerp(0.72, 1.0, eIn).toFixed(3) + ')';
      }
    }

    return { renderFrame, duration: sb.meta.duration || 8.0 };
  }

  const api = { createEngine, springProgress, DEFAULT_STORYBOARD };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Skill1MotionEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
