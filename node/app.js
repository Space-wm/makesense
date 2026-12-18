'use strict';
/* Node card 9:16 — lays out generation results like a node-editor canvas
   (assets on top, prompt text on the left, the main result large in the middle,
   extra shots below) on a 1080×1920 canvas, and exports PNG or a recorded video.
   Everything stays in the browser. */
(() => {
  const W = 1080, H = 1920, ACCENT = '#ffb38a';
  // Futura where installed (most Macs), else Jost (free Futura-style, bundled), Noto Sans KR for Korean.
  const FONT = 'Futura, "Futura PT", Jost, "Noto Sans KR", system-ui, sans-serif';
  const cv = document.getElementById('cv');
  const ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  let uid = 0;
  const mk = (kind, name = '', text = '') => ({ id: ++uid, kind, name, text, el: null, aspect: kind === 'video' ? 16 / 9 : 1, src: null, fileName: '' });

  const SAMPLE = 'A full body character reference of the same man as the attached reference, standing in a relaxed neutral pose, natural athletic build, short hair, plain black compression shorts and running shoes. Soft even studio light, seamless grey background, no shadows on the floor, 85mm lens, f/8, sharp focus from head to toe.\n\nCamera locked off at knee height, slow motion 120fps, the runner lands mid-stride on a treadmill belt, calf muscles flex, blue shoes catch a rim light from the left.';
  const state = {
    labelTop: 'Assets',
    labelBottom: '',
    anim: true,
    flow: false,
    assets: [mk('image', 'Image Generator #1'), mk('image', 'Image Generator #2'), mk('image', 'Image Generator #3')],
    texts: [mk('text', 'Text #3', SAMPLE)],
    hero: mk('video', 'Video Upscaler #1'),
    extras: [mk('image', 'Image Generator #26')],
  };
  state.assets[2].aspect = 1.6;

  /* ---------- helpers ---------- */
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  function wrap(text, maxW) {
    const out = [];
    for (const para of String(text || '').split('\n')) {
      let line = '';
      for (const ch of para) {
        const t = line + ch;
        if (ctx.measureText(t).width > maxW && line) {
          const sp = line.lastIndexOf(' ');
          if (sp > line.length * 0.5) { out.push(line.slice(0, sp)); line = line.slice(sp + 1) + ch; }
          else { out.push(line); line = ch; }
        } else line = t;
      }
      out.push(line);
    }
    return out;
  }
  function fit(s, maxW) {
    if (ctx.measureText(s).width <= maxW) return s;
    while (s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s + '…';
  }
  const allNodes = () => [...state.assets, ...state.texts, state.hero, ...state.extras].filter(Boolean);
  const allText = () => [state.labelTop, state.labelBottom, ...allNodes().flatMap(n => [n.name, n.text]), '…'].join(' ');
  function loadFonts() {
    const t = allText();
    return Promise.all(['400', '500', '700'].flatMap(w => [document.fonts.load(`${w} 40px "Noto Sans KR"`, t), document.fonts.load(`${w} 40px Jost`, t)])).catch(() => {});
  }

  /* ---------- layout ---------- */
  function layout() {
    const hasText = state.texts.length > 0;
    const heroX0 = hasText ? 372 : 150, heroX1 = 952;
    const heroTop = 540;
    const nExtra = state.extras.length;
    const heroMaxH = nExtra ? 1000 : 1240;
    // hero
    const h = state.hero;
    let hw = heroX1 - heroX0, hh = hw * clamp(h.aspect, 0.4, 2.2);
    if (hh > heroMaxH) { hh = heroMaxH; hw = Math.max(hh / h.aspect, hasText ? 420 : 520); hw = Math.min(hw, heroX1 - heroX0); }
    Object.assign(h, { _x: heroX1 - hw, _y: heroTop, _w: hw, _h: hh });
    // text column, left of the hero
    state.texts.forEach((n, i, a) => {
      const gap = 70, th = (Math.max(hh, 700) - gap * (a.length - 1)) / a.length;
      Object.assign(n, { _x: 40, _y: heroTop + i * (th + gap), _w: h._x - 40 - 32, _h: th });
    });
    // assets band, staggered, right-aligned above the hero
    const nA = state.assets.length;
    const HS = { 1: [330], 2: [280, 360], 3: [250, 285, 385], 4: [215, 245, 280, 340] }[Math.min(nA, 4)] || [];
    let items = state.assets.slice(0, 4).map((n, i) => {
      const ht = HS[i], w = clamp(ht / n.aspect, ht * 0.55, ht * 1.5);
      return { n, w, h: ht };
    });
    const gapA = 36, avail = heroX1 - (state.labelTop ? 340 : 180); // keep the label corner clear
    let total = items.reduce((s, it) => s + it.w, 0) + gapA * Math.max(0, items.length - 1);
    const k = total > avail ? avail / total : 1;
    items.forEach(it => { it.w *= k; it.h *= k; });
    total = items.reduce((s, it) => s + it.w, 0) + gapA * Math.max(0, items.length - 1);
    let x = heroX1 - total;
    items.forEach((it, i) => {
      const bottom = 450 + (i === items.length - 1 && items.length > 1 ? 50 : 0);
      Object.assign(it.n, { _x: x, _y: bottom - it.h, _w: it.w, _h: it.h });
      x += it.w + gapA;
    });
    // extras row below the hero
    const top2 = h._y + hh + 100, maxH2 = Math.min(240, H - 60 - top2);
    let ex = state.extras.slice(0, 3).map((n, i) => {
      const ht = maxH2 * (i % 2 ? 1 : 0.85);
      return { n, w: clamp(ht / n.aspect, ht * 1.3, ht * 2.4), h: ht };
    });
    let tot2 = ex.reduce((s, it) => s + it.w, 0) + 32 * Math.max(0, ex.length - 1);
    const k2 = tot2 > 860 ? 860 / tot2 : 1;
    ex.forEach(it => { it.w *= k2; it.h *= k2; });
    tot2 = ex.reduce((s, it) => s + it.w, 0) + 32 * Math.max(0, ex.length - 1);
    let x2 = heroX1 - tot2;
    ex.forEach(it => { Object.assign(it.n, { _x: x2, _y: top2 + (maxH2 - it.h), _w: it.w, _h: it.h }); x2 += it.w + 32; });
    return { assets: items.map(i => i.n), extras: ex.map(i => i.n) };
  }

  /* ---------- drawing ---------- */
  function bg() {
    ctx.fillStyle = '#0f0f11'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    for (let y = 18; y < H; y += 36) for (let x = 18; x < W; x += 36) ctx.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
  }
  function icon(kind, x, y, s) {
    ctx.save(); ctx.strokeStyle = '#e8e8ea'; ctx.fillStyle = '#e8e8ea'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round';
    if (kind === 'text') {
      ctx.beginPath(); ctx.roundRect(x, y, s, s, 5); ctx.stroke();
      ctx.font = `700 ${s * 0.62}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('T', x + s / 2, y + s / 2 + 1);
    } else if (kind === 'video') {
      ctx.beginPath(); ctx.roundRect(x, y + s * 0.2, s * 0.7, s * 0.6, 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + s * 0.72, y + s * 0.42); ctx.lineTo(x + s, y + s * 0.26); ctx.lineTo(x + s, y + s * 0.74); ctx.lineTo(x + s * 0.72, y + s * 0.58); ctx.closePath(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.roundRect(x, y, s, s, 5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + s * 0.18, y + s * 0.8); ctx.lineTo(x + s * 0.45, y + s * 0.48); ctx.lineTo(x + s * 0.62, y + s * 0.66); ctx.lineTo(x + s * 0.72, y + s * 0.56); ctx.lineTo(x + s * 0.84, y + s * 0.8); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(x + s * 0.7, y + s * 0.3, s * 0.09, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  function port(x, y) {
    ctx.fillStyle = '#1c1c1f'; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,179,138,0.45)'; ctx.stroke();
    ctx.fillStyle = ACCENT; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill();
  }
  function coverDraw(el, iw, ih, x, y, w, h) {
    if (!iw || !ih) return;
    const s = Math.max(w / iw, h / ih), sw = w / s, sh = h / s;
    ctx.drawImage(el, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
  }
  // One shared size for every text card: the largest (15–30px) at which each still fits its card.
  function textSize() {
    let best = 30;
    for (const n of state.texts) {
      let fs = 15;
      for (let f = best; f >= 15; f -= 1) {
        ctx.font = `400 ${f}px ${FONT}`;
        if (wrap(n.text, n._w - 40).length * f * 1.48 <= n._h - 50) { fs = f; break; }
      }
      best = Math.min(best, fs);
    }
    return best;
  }
  function node(n, a, big) {
    if (a <= 0) return;
    const { _x: x, _y: y, _w: w, _h: h } = n;
    ctx.save();
    ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 30);
    // title above the card
    const fs = big ? 34 : n._w < 220 ? 24 : 28, is = big ? 30 : 24;
    icon(n.kind, x + 4, y - fs - 4 - (is - fs) / 2 - 4, is);
    ctx.font = `700 ${fs}px ${FONT}`; ctx.fillStyle = '#f2f2f4'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(fit(n.name || (n.kind === 'text' ? 'Text' : n.fileName || 'Untitled'), w - is - 16 + 30), x + is + 16, y - 16);
    // card
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#1a1a1d'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,0.11)'; ctx.stroke();
    if (n.kind === 'text') {
      ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.clip();
      const fs = textSize(); let lines;
      ctx.font = `400 ${fs}px ${FONT}`; lines = wrap(n.text, w - 40); ctx.fillStyle = 'rgba(255,255,255,0.62)';
      lines.forEach((l, i) => ctx.fillText(l, x + 20, y + 22 + fs + i * fs * 1.48));
      const g = ctx.createLinearGradient(0, y + h - 60, 0, y + h);
      g.addColorStop(0, 'rgba(26,26,29,0)'); g.addColorStop(1, '#1a1a1d'); ctx.fillStyle = g; ctx.fillRect(x, y + h - 60, w, 60);
      ctx.restore();
    } else {
      const p = 5, mx = x + p, my = y + p, mw = w - 2 * p, mh = h - 2 * p;
      ctx.save(); ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 12); ctx.clip();
      const el = n.el;
      if (el && (el.tagName === 'IMG' ? el.complete : el.readyState >= 2)) {
        coverDraw(el, el.naturalWidth || el.videoWidth, el.naturalHeight || el.videoHeight, mx, my, mw, mh);
      } else {
        const g = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
        g.addColorStop(0, '#2a2a2f'); g.addColorStop(1, '#1d1d21'); ctx.fillStyle = g; ctx.fillRect(mx, my, mw, mh);
        ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `500 ${big ? 34 : 22}px ${FONT}`; ctx.fillText(n.kind === 'video' ? '영상 넣기' : '이미지 넣기', mx + mw / 2, my + mh / 2);
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function bezPts(p, q) {
    const dx = Math.max(90, Math.abs(q.x - p.x) * 0.5);
    return [p, { x: p.x + dx * p.d, y: p.y }, { x: q.x + dx * q.d, y: q.y }, q];
  }
  function bpt(b, t) {
    const u = 1 - t;
    return {
      x: u * u * u * b[0].x + 3 * u * u * t * b[1].x + 3 * u * t * t * b[2].x + t * t * t * b[3].x,
      y: u * u * u * b[0].y + 3 * u * u * t * b[1].y + 3 * u * t * t * b[2].y + t * t * t * b[3].y,
    };
  }
  // p.d / q.d: the direction the wire leaves each port (+1 right, -1 left)
  function wire(p, q, prog, t) {
    if (prog <= 0) return;
    const B = bezPts(p, q), steps = 60, upto = Math.round(steps * prog);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(255,179,138,0.38)';
    ctx.beginPath();
    for (let i = 0; i <= upto; i++) { const pt = bpt(B, i / steps); i ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y); }
    ctx.stroke();
    if (state.flow && prog >= 1) {
      const pt = bpt(B, (t * 0.4) % 1);
      ctx.fillStyle = '#fff'; ctx.shadowColor = '#cfe8cf'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(pt.x, pt.y, 4.5, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  // Section label: set in clear space (never over a card), with a small item count.
  function bigLabel(text, x, y, a, count) {
    if (!text || a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = `700 68px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#fff'; ctx.fillText(text, x, y);
    const tw = ctx.measureText(text).width;
    if (count) {
      ctx.font = `500 24px ${FONT}`; ctx.fillStyle = ACCENT;
      ctx.fillText(String(count).padStart(2, '0'), x + tw + 10, y - 40);
    }
    ctx.fillStyle = ACCENT; ctx.fillRect(x + 2, y + 18, 56 * ease(a), 4);
    ctx.restore();
  }

  // reveal timing (seconds)
  const T = { assets: 0.3, texts: 0.9, hero: 1.3, extras: 2.0 };
  const revealEnd = () => 2.9;
  function draw(t) {
    const L = layout();
    const an = state.anim;
    const A = (start, i = 0) => an ? ease((t - start - i * 0.15) / 0.5) : 1;
    bg();
    ctx.save();
    if (an) { const z = 1 + 0.06 * (1 - ease(t / 3.2)); ctx.translate(W / 2, H * 0.45); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.45); }
    const h = state.hero;
    const heroIn = { x: h._x, y: h._y + 30, d: -1 };
    const W_ = (start) => an ? ease((t - start) / 0.6) : 1;
    // wires first, under the cards
    L.assets.forEach((n, i) => wire({ x: n._x + n._w, y: n._y + 30, d: 1 }, { x: h._x + h._w, y: h._y + 30, d: 1 }, W_(T.hero + 0.3 + i * 0.1), t));
    state.texts.forEach(n => wire({ x: n._x + n._w, y: n._y + 30, d: 1 }, heroIn, W_(T.hero + 0.4), t));
    L.extras.forEach((n, i) => wire({ x: h._x, y: h._y + h._h - 30, d: -1 }, { x: n._x, y: n._y + 30, d: -1 }, W_(T.extras + 0.3 + i * 0.1), t));
    wire({ x: h._x + h._w, y: h._y + h._h * 0.35, d: 1 }, { x: W + 60, y: h._y + h._h * 0.55, d: -1 }, W_(T.hero + 0.6), t);
    // cards
    L.assets.forEach((n, i) => node(n, A(T.assets, i), false));
    state.texts.forEach((n, i) => node(n, A(T.texts, i), false));
    node(h, A(T.hero), true);
    L.extras.forEach((n, i) => node(n, A(T.extras, i), false));
    // ports on top
    const pa = A(T.hero);
    if (pa > 0) {
      ctx.globalAlpha = pa;
      L.assets.forEach(n => port(n._x + n._w, n._y + 30));
      state.texts.forEach(n => port(n._x + n._w, n._y + 30));
      port(h._x, h._y + 30); port(h._x + h._w, h._y + 30); port(h._x + h._w, h._y + h._h * 0.35);
      ctx.globalAlpha = 1;
    }
    const pe = A(T.extras);
    if (pe > 0 && L.extras.length) {
      ctx.globalAlpha = pe;
      port(h._x, h._y + h._h - 30);
      L.extras.forEach(n => port(n._x, n._y + 30));
      ctx.globalAlpha = 1;
    }
    // big labels
    if (L.assets.length) bigLabel(state.labelTop, 44, 112, A(T.assets + 0.4), L.assets.length + L.extras.length);
    if (L.extras.length) bigLabel(state.labelBottom, 44, L.extras[0]._y - 70, A(T.extras + 0.3));
    ctx.restore();
  }

  /* ---------- loop ---------- */
  let t0 = performance.now(), frozenT = null;
  function frame() { draw(frozenT ?? (performance.now() - t0) / 1000); requestAnimationFrame(frame); }
  function restart() {
    t0 = performance.now();
    allNodes().forEach(n => { if (n.kind === 'video' && n.el) { n.el.currentTime = 0; n.el.play().catch(() => {}); } });
  }

  /* ---------- media ---------- */
  function setMedia(n, file) {
    if (n.src) URL.revokeObjectURL(n.src);
    n.src = URL.createObjectURL(file); n.fileName = file.name;
    if (!n.name || /^Image Generator #\d+$|^Video Upscaler #\d+$/.test(n.name)) n.name = file.name.replace(/\.[^.]+$/, '');
    const isVid = file.type.startsWith('video');
    n.kind = isVid ? 'video' : 'image';
    if (isVid) {
      const v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.src = n.src;
      v.onloadedmetadata = () => { n.aspect = v.videoHeight / v.videoWidth; v.play().catch(() => {}); };
      n.el = v;
    } else {
      const im = new Image();
      im.onload = () => { n.aspect = im.naturalHeight / im.naturalWidth; };
      im.src = n.src; n.el = im;
    }
  }
  // Main result = the first video (else the last file); the next 3 (4 when there are 7+) go on top, up to 3 more below.
  function fromFiles(files) {
    files = [...files].filter(f => /^(image|video)\//.test(f.type));
    if (!files.length) return;
    let hi = files.findIndex(f => f.type.startsWith('video'));
    if (hi < 0) hi = files.length - 1;
    const rest = files.filter((_, i) => i !== hi);
    state.hero = mk('video', ''); setMedia(state.hero, files[hi]);
    const nTop = rest.length > 6 ? 4 : 3;
    state.assets = rest.slice(0, nTop).map(f => { const n = mk('image'); setMedia(n, f); return n; });
    state.extras = rest.slice(nTop, nTop + 3).map(f => { const n = mk('image'); setMedia(n, f); return n; });
    renderPanel(); loadFonts(); restart();
  }

  /* ---------- panel ---------- */
  function field(label, value, on, area) {
    const box = document.createElement('div');
    const l = document.createElement('label'); l.textContent = label;
    const i = document.createElement(area ? 'textarea' : 'input');
    if (!area) i.type = 'text'; else i.rows = 5;
    i.value = value || ''; i.oninput = () => { on(i.value); loadFonts(); };
    box.append(l, i); return box;
  }
  function btn(txt, fn) { const b = document.createElement('button'); b.className = 'small'; b.textContent = txt; b.onclick = fn; return b; }
  function nodeEditor(n, onDelete) {
    const nd = document.createElement('div'); nd.className = 'node';
    const r = document.createElement('div'); r.className = 'row';
    r.append(field('노드 이름', n.name, v => n.name = v));
    if (onDelete) { const d = btn('삭제', onDelete); d.style.alignSelf = 'end'; r.append(d); }
    nd.append(r);
    if (n.kind === 'text') nd.append(field('프롬프트', n.text, v => n.text = v, true));
    else {
      const l = document.createElement('label'); l.textContent = n.fileName ? `파일: ${n.fileName}` : '파일 (이미지·영상)';
      const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*,video/*';
      f.onchange = () => { if (f.files[0]) { setMedia(n, f.files[0]); renderPanel(); loadFonts(); restart(); } };
      nd.append(l, f);
    }
    return nd;
  }
  function section(title, list, max, kind) {
    const st = document.createElement('div'); st.className = 'stage';
    const hd = document.createElement('div'); hd.className = 'head';
    const nm = document.createElement('span'); nm.textContent = title;
    hd.append(nm);
    if (list.length < max) hd.append(btn('+ 추가', () => { list.push(mk(kind, kind === 'text' ? `Text #${list.length + 1}` : '')); renderPanel(); restart(); }));
    st.append(hd);
    list.forEach((n, i) => st.append(nodeEditor(n, () => { list.splice(i, 1); renderPanel(); restart(); })));
    return st;
  }
  function renderPanel() {
    const box = $('stages'); box.textContent = '';
    box.append(section('상단 에셋 (최대 4)', state.assets, 4, 'image'));
    box.append(section('왼쪽 텍스트 노드 (최대 2)', state.texts, 2, 'text'));
    const hs = document.createElement('div'); hs.className = 'stage';
    const hd = document.createElement('div'); hd.className = 'head'; hd.textContent = '가운데 메인 결과';
    hs.append(hd, nodeEditor(state.hero)); box.append(hs);
    box.append(section('하단 노드 (최대 3)', state.extras, 3, 'image'));
  }

  /* ---------- export ---------- */
  function download(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  async function stillBlob() {
    await loadFonts();
    frozenT = revealEnd() + 1; draw(frozenT);
    const b = await new Promise(r => cv.toBlob(r, 'image/png'));
    frozenT = null; return b;
  }
  function videoMime() {
    for (const m of ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'])
      if (window.MediaRecorder && MediaRecorder.isTypeSupported(m)) return m;
    return '';
  }
  function autoSeconds() {
    const d = state.hero && state.hero.kind === 'video' && state.hero.el && isFinite(state.hero.el.duration) ? state.hero.el.duration : 0;
    return clamp(Math.max(d, (state.anim ? revealEnd() : 0) + 3), 5, 30);
  }
  async function recordBlob(seconds) {
    await loadFonts();
    const mime = videoMime();
    if (!mime) throw new Error('이 브라우저는 영상 녹화를 지원하지 않습니다. Chrome을 써 주세요.');
    const secs = seconds === 'auto' || !seconds ? autoSeconds() : +seconds;
    const rec = new MediaRecorder(cv.captureStream(30), { mimeType: mime, videoBitsPerSecond: 16e6 });
    const chunks = [];
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    const done = new Promise(r => rec.onstop = r);
    restart(); rec.start(250);
    await new Promise(r => setTimeout(r, secs * 1000));
    rec.stop(); await done;
    return { blob: new Blob(chunks, { type: mime.split(';')[0] }), ext: mime.includes('mp4') ? 'mp4' : 'webm' };
  }

  /* ---------- wiring ---------- */
  const bindText = (id, key) => { const i = $(id); i.value = state[key]; i.oninput = () => { state[key] = i.value; loadFonts(); }; };
  bindText('labelTop', 'labelTop'); bindText('labelBottom', 'labelBottom');
  $('anim').checked = state.anim; $('anim').onchange = e => { state.anim = e.target.checked; restart(); };
  $('flow').checked = state.flow; $('flow').onchange = e => { state.flow = e.target.checked; };
  $('replay').onclick = restart;
  $('png').onclick = async () => download(await stillBlob(), 'node_9x16.png');
  $('rec').onclick = async () => {
    const s = $('status'), b = $('rec'); b.disabled = true; s.textContent = '녹화 중… 탭을 그대로 두세요.';
    try { const r = await recordBlob($('secs').value); download(r.blob, `node_9x16.${r.ext}`); s.textContent = r.ext === 'webm' ? 'WebM으로 저장했습니다. 인스타에 올리기 전에 MP4로 바꾸면 안전합니다.' : 'MP4로 저장했습니다.'; }
    catch (e) { s.textContent = e.message; }
    b.disabled = false;
  };
  const drop = $('drop');
  drop.onclick = () => $('files').click();
  $('files').onchange = e => fromFiles(e.target.files);
  addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('on'); });
  addEventListener('dragleave', () => drop.classList.remove('on'));
  addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('on'); fromFiles(e.dataTransfer.files); });

  // Frame-exact render for offline export: seek every video to time t, then draw.
  async function renderAt(t) {
    frozenT = t;
    await Promise.all(allNodes().filter(n => n.kind === 'video' && n.el && isFinite(n.el.duration)).map(n => new Promise(res => {
      const v = n.el; v.pause();
      const target = Math.min((t % v.duration) + 0.02, v.duration - 0.01); // mid-frame, so the seek lands on the intended frame
      if (Math.abs(v.currentTime - target) < 1e-4 && v.readyState >= 2) return res();
      v.addEventListener('seeked', res, { once: true }); v.currentTime = target;
    })));
    draw(t);
  }
  function release() { frozenT = null; restart(); }

  // small API for automated rendering
  window.NodeCard = {
    state, fromFiles, restart, stillBlob, recordBlob, revealEnd, mk, renderAt, release,
    set(patch) { Object.assign(state, patch); $('labelTop').value = state.labelTop; $('labelBottom').value = state.labelBottom; $('anim').checked = state.anim; $('flow').checked = state.flow; renderPanel(); loadFonts(); restart(); },
  };

  renderPanel();
  loadFonts().then(restart);
  requestAnimationFrame(frame);
})();
