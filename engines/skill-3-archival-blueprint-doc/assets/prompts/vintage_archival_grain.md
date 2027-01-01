# Nano Banana 3 Prompt — Vintage Archival Film Grain & Dust Overlay

## Primary Prompt
```
Seamless monochrome 35mm archival film grain texture plate centered at neutral 50% mid-gray (#808080) designed for CSS overlay blending mode. Authentic fine silver-halide emulsion grain, ultra-subtle micro-scratches, occasional tiny pale dust specks, whisper-soft halation falloff around frame perimeter, completely uniform exposure without hot spots or heavy blotches. High-resolution cinema lab scan aesthetic, zero text, zero borders, zero watermarks.
```

## Negative Prompt
```
color noise, RGB chromatic speckles, heavy scratches blocking subject, vignette borders, film sprocket holes, timestamp burn-in, text, logos, blurry bokeh
```

## Composition Notes
- Composite at `opacity: 0.09` with `mix-blend-mode: overlay` inside `FilmGrainOverlay.js` and animate slight sub-frame step jitter at 12–15fps equivalent for authentic analog cinema feel inside the 60fps container.
