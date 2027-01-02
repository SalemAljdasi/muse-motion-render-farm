# Gemini design script — investigative v3

Obtained 2027-01-02 via the Gemini connector (custom.gemini, model gemini-3.5-flash-lite, generateContent) with the palette/layout/literal-metaphor brief from Salem. Applied in src/Investigative.tsx.

```yaml
global_settings:
  resolution: [1080, 1920]
  fps: 30
  palette:
    bg: "#0A0F1D"
    red: "#C91C1C"
    white: "#F5F5F5"
    gold: "#E2B714"
    slate: "#1E293B"
  margins:
    sides: 60
    top: 250
    caption_zone_bottom: 350
  depth_layers:
    back: { translateZ: -200, shadow: "none" }
    mid: { translateZ: 0, shadow: "0 20px 40px rgba(0,0,0,.8)" }
    front: { translateZ: 150, shadow: "0 30px 60px rgba(0,0,0,.9)" }
  map_base:
    pitch: 45deg
    rotateZ: -5deg
    zoom: [1.0, 1.3]
  anti_overlap_rules:
    - "Never place counters, pins, or typography in the bottom 350px caption zone."
    - "Pin labels must offset vertically by min 80px if coordinates cluster within 100px."
    - "Counter suffix must be wrapped in a flex container with max-width bound, offset +20px right of primary glyph."
    - "Iran pin top latitude constrained to Y > 320px to prevent top-edge collision."

scenes:
  - id: "scene_1_mines"
    timing: [0.0, 8.3]
    voice_cue: "Charon: 26 drifting mines south Red Sea, coalition says removed, Houthis deny."
    layout:
      map: { center: [540, 700], scale: 1.3, animation: "zoom 1.0->1.15 over 8.3s" }
      counter: { pos: [540, 420], font_size: 140px, color: "#E2B714" }
      title: { pos: [540, 320], font_size: 60px, color: "#F5F5F5" }
      caption: { pos: [540, 1650], max_words: 5 }
    motion:
      map: { pitch: 45deg, rotateZ: -5deg }
      counter_entrance: { type: "count_up", duration: 1.5, from: 0, to: 26 }
    visual_metaphors:
      - literal_element: "26 pulsing red dots (#C91C1C) spawned at exact Red Sea coordinate array, emitting expanding 30px sonar rings every 1.2s."
      - literal_element: "Animated dashed red arrow draws from Bab el-Mandeb (Y: 920) north to Jeddah (Y: 600)."
    anti_overlap_enforcement:
      - "Title at Y:320 sits cleanly above counter at Y:420. Counter suffix 'MINES' stacked vertically below glyph, not inline."

  - id: "scene_2_runway_ports"
    timing: [8.3, 15.5]
    voice_cue: "Charon: July: Sanaa airport runway struck, maritime ban on Saudi."
    layout:
      map: { center: [540, 750], scale: 1.15 }
      marker_sanaa: { pos: [480, 680] }
      title: { pos: [540, 320], font_size: 60px, color: "#F5F5F5" }
      caption: { pos: [540, 1650], max_words: 5 }
    motion:
      camera: { pan: "down 50px", duration: 7.2 }
    visual_metaphors:
      - literal_element: "Sanaa airport pin flashes, bold white X mark (#C91C1C stroke, 80x80px) slams onto runway coordinate at t=8.8s with screen shake."
      - literal_element: "Textured red maritime blockade zone polygon overlays the southern Saudi coastline, pulsing opacity 0.3->0.7."
    anti_overlap_enforcement:
      - "Sanaa X mark offset 40px left of city label text to prevent vector overlap."

  - id: "scene_3_ports_tanker"
    timing: [15.5, 21.7]
    voice_cue: "Charon: 7 ports evacuation demanded, tanker hit at Jazan refinery by unknown projectile."
    layout:
      counter: { pos: [540, 420], font_size: 120px, color: "#E2B714" }
      map: { center: [540, 750] }
      caption: { pos: [540, 1650], max_words: 5 }
    motion:
      counter_entrance: { type: "count_up", duration: 1.0, from: 0, to: 7 }
    visual_metaphors:
      - literal_element: "7 distinct port icons flash simultaneously on map, connected by an urgent red dashed line (#C91C1C)."
      - literal_element: "Vector oil tanker icon moves along coast from South to Jazan; stops abruptly at t=18.5s as a gold/red explosion particle burst triggers."
    anti_overlap_enforcement:
      - "Counter '7' positioned centrally at Y:420; port pins bounded strictly within Y:550 to Y:1100 zone."

  - id: "scene_4_hormuz_oil"
    timing: [21.7, 31.0]
    voice_cue: "Charon: US-Israeli strikes on Iran, Hormuz tanker threat, one fifth of world oil/gas passed there."
    layout:
      iran_pin: { pos: [780, 360] } # Safe: Y > 320px
      counter: { pos: [540, 420], font_size: 160px, color: "#E2B714" }
      caption: { pos: [540, 1650], max_words: 5 }
    motion:
      camera: { zoom: 1.15->1.3, focus: "Persian Gulf / Hormuz" }
    visual_metaphors:
      - literal_element: "Iran map centroid emanates deep orange glow (#C91C1C + #E2B714 gradient); pulsing shockwave lines propagate south toward Strait of Hormuz."
      - literal_element: "Animated dashed energy stream flows through Hormuz strait, feeding a glowing golden donut chart graphic displaying '1/5' (20%)."
      - literal_element: "Animated arrow sweeps from Iran sector directly into Hormuz bottleneck."
    anti_overlap_enforcement:
      - "Iran pin locked at Y:360, clearing the 250px top header zone by 110px. Donut chart anchored at mid-layer X:540, Y:900."

  - id: "scene_5_finale"
    timing: [31.0, 39.9]
    voice_cue: "Charon: Between the two straits 22 million Yemenis need aid, one map, who stops the drift?"
    layout:
      counter: { pos: [540, 400], font_size: 160px, color: "#E2B714" }
      title: { pos: [540, 580], font_size: 60px, color: "#F5F5F5" }
      caption: { pos: [540, 1650], max_words: 5 }
    motion:
      counter_entrance: { type: "count_up", duration: 1.8, from: 0, to: 22, suffix: "M" }
      finale_desaturate: { duration: 2.0, from: "color", to: "slate_monochrome" }
    visual_metaphors:
      - literal_element: "22 million micro-particles (representing lives) swarm across the screen from Bab el-Mandeb to Hormuz, coalescing briefly into the geographic outline of Yemen before shattering."
      - literal_element: "Animated sweeping dashed arrow bridges the two regional straits (Bab el-Mandeb <-> Hormuz)."
      - literal_element: "Entire visual field desaturates to slate/charcoal (#1E293B) over final 2 seconds, leaving only the central question title in stark white."
    anti_overlap_enforcement:
      - "Counter '22M' rendered with explicit flexbox layout: number at font-size 160px, 'M' suffix inline-flexed at font-size 80px baseline-aligned, zero overlap."
      - "Final question title locked at Y:580, completely separated from counter above and caption zone below."
```