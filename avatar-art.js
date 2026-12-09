/**
 * Detailed 2D avatar artwork (pure SVG, no external assets).
 * Style: soft cel-shading, gradients, outlines, highlights.
 * Public API: window.AvatarArt.build(config, mood, uid) -> { defs, bg, wings, arms, neck, outfit, head, pet, overlay }
 */
(() => {
  const OL = '#2a1f3d';

  function parseHex(h) {
    let s = String(h || '#888888').replace('#', '');
    if (s.length === 3) s = s.split('').map((x) => x + x).join('');
    const n = parseInt(s, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function shade(hex, amt) {
    const [r, g, b] = parseHex(hex);
    const t = amt < 0 ? 0 : 255;
    const p = Math.abs(amt);
    const f = (v) => Math.round(v + (t - v) * p);
    return `#${[f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  }

  const strokeOf = (extra) => {
    const m = /stroke="([^"]+)"/.exec(extra || '');
    return { st: m ? m[1] : OL, ex: (extra || '').replace(/stroke="[^"]+"/, '') };
  };
  const P = (d, fill, sw = 1.6, extra = '') => {
    const { st, ex } = strokeOf(extra);
    return `<path d="${d}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
  };
  const N = (d, fill, op = 1, extra = '') => `<path d="${d}" fill="${fill}" opacity="${op}" ${extra}/>`;
  const L = (d, stroke, w = 1.4, op = 1, extra = '') =>
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}" ${extra}/>`;
  const C = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
  const E = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
  const PG = (pts, fill, sw = 1.4, extra = '') => {
    const { st, ex } = strokeOf(extra);
    return `<polygon points="${pts}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" ${ex}/>`;
  };
  const mirror = (s) => `<g transform="translate(200,0) scale(-1,1)">${s}</g>`;
  const both = (s) => s + mirror(s);
  const star = (cx, cy, r, fill, extra = '') => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rr = i % 2 === 0 ? r : r * 0.45;
      pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
    }
    return `<polygon points="${pts.join(' ')}" fill="${fill}" ${extra}/>`;
  };

  const FACE =
    'M60,84 Q59,42 100,41 Q141,42 140,84 Q140,106 127,119 Q114,131 100,131 Q86,131 73,119 Q60,106 60,84 Z';
  const BODY =
    'M40,192 Q42,152 76,141 L88,138 Q100,152 112,138 L124,141 Q158,152 160,192 Z';

  function makeCtx(c, uid) {
    const defs = [];
    let n = 0;
    const id = (p) => `${p}${n++}-${uid}`;
    const lin = (a, b, dir = 'v') => {
      const gid = id('lg');
      defs.push(
        `<linearGradient id="${gid}" x1="0" y1="0" x2="${dir === 'v' ? 0 : 1}" y2="${dir === 'v' ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
      );
      return `url(#${gid})`;
    };
    const rad = (a, b, cx = 0.5, cy = 0.4, r = 0.7) => {
      const gid = id('rg');
      defs.push(
        `<radialGradient id="${gid}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`
      );
      return `url(#${gid})`;
    };
    const clip = (shapeMarkup) => {
      const cid = id('cp');
      defs.push(`<clipPath id="${cid}">${shapeMarkup}</clipPath>`);
      return `url(#${cid})`;
    };
    return { c, uid, defs, lin, rad, id, clip };
  }

  /* ───────────────────────── SKIN / HEAD BASE ───────────────────────── */
  function skinBase(K) {
    const s = K.c.skin;
    const sd = shade(s, -0.2);
    const sdd = shade(s, -0.36);
    const faceGrad = K.rad(shade(s, 0.2), s, 0.5, 0.38, 0.8);
    const fc = K.clip(`<path d="${FACE}"/>`);
    const neck =
      P('M89,110 L89,144 Q100,152 111,144 L111,110 Z', s, 1.5) +
      N('M89,124 Q100,138 111,124 L111,110 L89,110 Z', sd, 0.6) +
      N('M89,134 Q100,146 111,134 L111,144 Q100,152 89,144Z', sdd, 0.25);
    const ear = P('M61,80 Q48,78 48,92 Q48,106 63,103 Z', s, 1.5) + L('M57,86 Q52,88 54,97 Q58,99 61,96', sdd, 1.3, 0.7);
    const ears = both(ear);
    const face =
      P(FACE, faceGrad, 1.8) +
      `<g clip-path="${fc}">` +
      N('M60,60 Q100,50 140,60 L140,75 Q100,64 60,75 Z', sdd, 0.22) +
      N('M60,100 Q72,125 100,131 Q128,125 140,100 L140,140 L60,140 Z', sd, 0.2) +
      N('M118,60 Q140,70 140,100 Q138,116 126,121 Q134,100 128,76 Z', sd, 0.28) +
      N('M70,56 Q82,48 94,50 Q84,56 74,66 Z', '#ffffff', 0.18) +
      `</g>`;
    return { neck, ears, face, fc, sd, sdd };
  }

  /* ───────────────────────────── EYES ───────────────────────────── */
  function eye(K, cx, cy, o = {}) {
    const { rx = 8, ry = 9, iris = '#5b4bd5', slit = false, starPupil = false, lidTop = 0, side = 1, look = 0, small = false, glow = false, lash = false, upperW = 2.6 } = o;
    const cid = K.clip(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`);
    const ig = K.rad(shade(iris, 0.5), shade(iris, -0.32), 0.5, 0.3, 0.85);
    const ir = ry * (small ? 0.5 : 0.7);
    const px = cx + look;
    const py = cy + 1;
    const pupil = slit ? E(px, py, ir * 0.26, ir * 0.98, '#140f24') : C(px, py, ir * 0.46, '#140f24');
    const irisShape = starPupil ? star(px, py, ir * 1.15, ig) : C(px, py, ir, ig);
    const hl =
      C(px + 2.4, cy - 2.6, 2.1, '#fff') + C(px - 2.2, cy + 3.4, 1.0, '#fff', 'opacity=".8"') + (starPupil ? star(px, py, ir * 0.5, '#fff7d6') : '');
    const lidY = cy - ry + 2 * ry * lidTop;
    const lid =
      lidTop > 0
        ? `<path d="M${cx - rx - 1},${cy - ry - 2} L${cx + rx + 1},${cy - ry - 2} L${cx + rx + 1},${lidY} Q${cx},${lidY + 2.4} ${cx - rx - 1},${lidY} Z" fill="${K.c.skin}"/>` +
          L(`M${cx - rx},${lidY} Q${cx},${lidY + 2.4} ${cx + rx},${lidY}`, OL, 2.2)
        : '';
    return (
      (glow ? C(cx, cy, rx + 5, iris, 'opacity=".2"') : '') +
      E(cx, cy, rx, ry, '#ffffff', `stroke="${OL}" stroke-width="1.4"`) +
      `<g clip-path="${cid}">` +
      E(cx, cy - ry * 0.55, rx, ry * 0.7, '#4c3a7a', 'opacity=".16"') +
      `<g class="av-rig-pupils">${irisShape}${pupil}${hl}</g>${lid}</g>` +
      L(`M${cx - rx - 0.5},${cy + 0.4} Q${cx},${cy - ry * 1.32} ${cx + rx + 0.5},${cy + 0.4}`, OL, upperW) +
      (lash ? L(`M${cx + side * rx},${cy - 0.4} L${cx + side * (rx + 3.2)},${cy - 3.2}`, OL, 1.8) : '') +
      L(`M${cx - rx * 0.5},${cy + ry - 0.2} Q${cx},${cy + ry + 1.1} ${cx + rx * 0.5},${cy + ry - 0.2}`, OL, 1, 0.3)
    );
  }
  const closedEye = (cx, cy, up = true, w = 3.2, lash = false) => {
    const d = up ? `M${cx - 10},${cy + 2} Q${cx},${cy - 10} ${cx + 10},${cy + 2}` : `M${cx - 10},${cy - 2} Q${cx},${cy + 7} ${cx + 10},${cy - 2}`;
    const s = up ? 1 : -1;
    return L(d, OL, w) + (lash ? L(`M${cx + 10},${cy + 2 * s} L${cx + 13},${cy - 0.8 * s}`, OL, 1.8) + L(`M${cx - 10},${cy + 2 * s} L${cx - 13},${cy - 0.8 * s}`, OL, 1.8) : '');
  };

  /* ───────────────────────────── FACES ───────────────────────────── */
  function faceSvg(K, mood) {
    const c = K.c;
    const f = c.faceStyle || 'cute';
    const bc = c.hairStyle === 'bald' ? shade(c.skin, -0.45) : shade(c.hairColor, -0.2);
    const skinD = shade(c.skin, -0.34);
    const brow = (x1, y1, qx, qy, x2, y2, w = 2.7) => L(`M${x1},${y1} Q${qx},${qy} ${x2},${y2}`, bc, w);
    const mbrow = (x1, y1, qx, qy, x2, y2) => L(`M${x1},${y1} Q${qx},${qy} ${x2},${y2}`, bc, 3.8);
    const isBoy = f.startsWith('boy_') || ['cool', 'determined', 'smirk', 'red_eyes'].includes(f);
    const nose = L('M98.6,100 Q100,102.6 101.4,100', skinD, 1.6, 0.95);
    const mNose = L('M100,92 L98.5,100 Q100,102 102,100', skinD, 1.5, 0.85);
    const blush = (op = 0.45, r = 1, col = '#ff6f91') => E(69, 99, 7.5 * r, 4 * r, col, `opacity="${op}"`) + E(131, 99, 7.5 * r, 4 * r, col, `opacity="${op}"`);
    const mouthLine = (d, w = 2.3) => `<g class="av-rig-mouth">${L(d, OL, w)}</g>`;
    const open = (w = 12, h = 14) =>
      `<g class="av-rig-mouth">` +
      P(`M${100 - w},106 Q100,109 ${100 + w},106 Q${100 + w * 0.8},${106 + h} 100,${106 + h} Q${100 - w * 0.8},${106 + h} ${100 - w},106 Z`, '#7a1030', 1.8) +
      N(`M${100 - w * 0.55},${106 + h * 0.78} Q100,${106 + h * 0.42} ${100 + w * 0.55},${106 + h * 0.78} Q100,${106 + h * 1.02} ${100 - w * 0.55},${106 + h * 0.78} Z`, '#ff6b8a') +
      N(`M${100 - w + 1.5},106.8 Q100,109.8 ${100 + w - 1.5},106.8 L${100 + w - 2.5},${106 + h * 0.3} Q100,${106 + h * 0.3 + 2} ${100 - w + 2.5},${106 + h * 0.3} Z`, '#ffffff') +
      `</g>`;
    const E1 = (o) => eye(K, 82, 86, { side: -1, ...o });
    const E2 = (o) => eye(K, 118, 86, { side: 1, ...o });
    const eyes = (g) => `<g class="av-eyes">${g}</g>`;

    if (mood === 'happy') {
      const bFn = isBoy ? mbrow : brow;
      return (
        bFn(72, 68, 82, 62, 92, 66) + bFn(108, 66, 118, 62, 128, 68) +
        eyes(closedEye(82, 87, true, 3.2, !isBoy) + closedEye(118, 87, true, 3.2, !isBoy)) +
        blush(isBoy ? 0.25 : 0.65, isBoy ? 0.85 : 1.1) + (isBoy ? mNose : nose) + open(12, 15) +
        star(52, 70, 5, '#fde047') + star(148, 66, 4, '#fde047') + C(60, 56, 1.8, '#fff') + C(142, 54, 1.8, '#fff')
      );
    }
    if (mood === 'sad') {
      const tear = (x) =>
        P(`M${x},96 Q${x - 5},106 ${x},112 Q${x + 5},106 ${x},96 Z`, '#7dd3fc', 1.1) + N(`M${x - 1.6},102 Q${x - 2.4},106 ${x - 0.8},108`, '#ffffff', 0.8);
      const bFn = isBoy ? mbrow : brow;
      return (
        bFn(71, 73, 82, 68, 92, 62) + bFn(129, 73, 118, 68, 108, 62) +
        eyes(E1({ iris: '#3b5bdb', ry: isBoy ? 8.2 : 9.4 }) + E2({ iris: '#3b5bdb', ry: isBoy ? 8.2 : 9.4 })) +
        L('M74,98 Q72,106 75,114', '#7dd3fc', 2.2, 0.7) + L('M126,98 Q128,106 125,114', '#7dd3fc', 2.2, 0.7) +
        tear(76) + tear(124) + blush(0.22, 1, '#93c5fd') + (isBoy ? mNose : nose) + mouthLine('M89,116 Q100,105 111,116', 2.6)
      );
    }

    switch (f) {
      case 'boy_cool':
        return mbrow(69, 73, 82, 69, 95, 73) + mbrow(105, 73, 118, 69, 131, 73) +
          eyes(E1({ iris: '#1e3a5f', rx: 8.2, ry: 7.4, lidTop: 0.36, upperW: 2.8 }) + E2({ iris: '#1e3a5f', rx: 8.2, ry: 7.4, lidTop: 0.36, upperW: 2.8 })) +
          mNose + mouthLine('M91,111 Q101,113 111,107', 2.5);
      case 'boy_smile':
        return mbrow(70, 71, 82, 66, 94, 70) + mbrow(106, 70, 118, 66, 130, 71) +
          eyes(E1({ iris: '#334155', rx: 8, ry: 7.8, upperW: 2.4 }) + E2({ iris: '#334155', rx: 8, ry: 7.8, upperW: 2.4 })) +
          mNose + open(11, 10) + blush(0.16, 0.8);
      case 'boy_confident':
        return mbrow(70, 73, 82, 70, 94, 74) + mbrow(106, 70, 118, 61, 130, 67) +
          eyes(E1({ iris: '#0f766e', rx: 8.2, ry: 7.6, lidTop: 0.25, upperW: 2.8 }) + E2({ iris: '#0f766e', rx: 8.2, ry: 7.6, upperW: 2.8 })) +
          mNose + mouthLine('M90,111 Q104,116 115,104', 2.6) + L('M114,102 L117,106', OL, 1.4, 0.65);
      case 'boy_anime':
        return mbrow(68, 69, 82, 71, 95, 76) + mbrow(132, 69, 118, 71, 105, 76) +
          eyes(E1({ iris: '#1d4ed8', rx: 8.6, ry: 7.2, lidTop: 0.22, upperW: 3 }) + E2({ iris: '#1d4ed8', rx: 8.6, ry: 7.2, lidTop: 0.22, upperW: 3 })) +
          mNose + mouthLine('M92,110 Q101,112 110,108', 2.5);
      case 'boy_stubble':
        return mbrow(69, 71, 82, 67, 94, 71) + mbrow(106, 71, 118, 67, 131, 71) +
          eyes(E1({ iris: '#3f3f46', rx: 7.8, ry: 7.2, lidTop: 0.24, upperW: 2.6 }) + E2({ iris: '#3f3f46', rx: 7.8, ry: 7.2, lidTop: 0.24, upperW: 2.6 })) +
          N('M66,104 Q72,126 100,130 Q128,126 134,104 L132,114 Q122,127 100,129 Q78,127 68,114 Z', bc, 0.32) +
          L('M90,105 Q100,102 110,105', bc, 2.2, 0.55) +
          mNose + mouthLine('M92,111 Q100,115 109,110', 2.4);
      case 'boy_calm':
        return mbrow(71, 71, 82, 68, 93, 71) + mbrow(107, 71, 118, 68, 129, 71) +
          eyes(E1({ iris: '#475569', rx: 7.8, ry: 7.5, upperW: 2.2 }) + E2({ iris: '#475569', rx: 7.8, ry: 7.5, upperW: 2.2 })) +
          mNose + mouthLine('M92,110 Q100,114 108,110', 2.2);
      case 'boy_scar':
        return mbrow(68, 68, 82, 70, 95, 76) + mbrow(132, 68, 118, 70, 105, 76) +
          eyes(E1({ iris: '#b45309', rx: 8.2, ry: 7.4, lidTop: 0.26, upperW: 2.8 }) + E2({ iris: '#b45309', rx: 8.2, ry: 7.4, lidTop: 0.26, upperW: 2.8 })) +
          L('M124,72 L114,98', '#be123c', 2.2, 0.78) + L('M116,80 L123,82 M114,88 L121,90', '#be123c', 1.2, 0.65) +
          mNose + mouthLine('M90,110 Q102,113 112,107', 2.5);
      case 'boy_chill':
        return mbrow(70, 72, 82, 69, 94, 72) + mbrow(106, 72, 118, 69, 130, 72) +
          eyes(E1({ iris: '#0d9488', rx: 8.2, ry: 7.4, lidTop: 0.45, upperW: 2.5 }) + E2({ iris: '#0d9488', rx: 8.2, ry: 7.4, lidTop: 0.45, upperW: 2.5 })) +
          mNose + mouthLine('M90,109 Q100,117 111,108', 2.4);
      case 'cool':
        return mbrow(70, 73, 82, 68, 94, 72) + mbrow(106, 72, 118, 68, 130, 73) +
          eyes(E1({ iris: '#0e7490', lidTop: 0.4, ry: 8.0 }) + E2({ iris: '#0e7490', lidTop: 0.4, ry: 8.0 })) +
          nose + mouthLine('M91,110 Q101,114 111,106') + blush(0.14);
      case 'sparkle':
        return brow(72, 68, 82, 63, 92, 67) + brow(108, 67, 118, 63, 128, 68) +
          eyes(E1({ iris: '#c026d3', rx: 9, ry: 10.2, lash: true }) + E2({ iris: '#c026d3', rx: 9, ry: 10.2, lash: true })) +
          star(66, 74, 3.2, '#fde047') + star(136, 74, 3.2, '#fde047') + blush(0.5) + nose + open(9, 9);
      case 'wink':
        return brow(72, 70, 82, 65, 92, 69) + brow(108, 67, 118, 62, 128, 66) +
          eyes(E1({ iris: '#2563eb', lash: true }) + closedEye(118, 87, true, 3.2, true)) + blush(0.5) + nose +
          mouthLine('M91,108 Q100,116 109,108') +
          `<g class="av-rig-mouth">${P('M95,111.5 Q100,123 106,112 Z', '#ff6b8a', 1.4)}</g>`;
      case 'catface':
        return brow(72, 70, 82, 66, 92, 70) + brow(108, 70, 118, 66, 128, 70) +
          eyes(E1({ iris: '#a3e635', slit: true, rx: 8.6 }) + E2({ iris: '#a3e635', slit: true, rx: 8.6 })) +
          PG('97,99 103,99 100,103', '#fb7185', 1) + L('M100,103 L100,106 M100,106 Q94,112 88,107 M100,106 Q106,112 112,107', OL, 2) +
          L('M62,100 L46,97 M62,104 L46,106 M138,100 L154,97 M138,104 L154,106', OL, 1.2, 0.6) + blush(0.45);
      case 'determined':
        return mbrow(70, 65, 82, 68, 94, 77) + mbrow(130, 65, 118, 68, 106, 77) +
          eyes(E1({ iris: '#ea580c', ry: 7.8 }) + E2({ iris: '#ea580c', ry: 7.8 })) +
          nose + mouthLine('M91,110 Q100,113 109,108') + L('M112,107 L115,105', OL, 1.4, 0.6);
      case 'shy':
        return brow(72, 68, 82, 62, 92, 66) + brow(108, 66, 118, 62, 128, 68) +
          eyes(E1({ iris: '#7c3aed', look: -2.4, lash: true }) + E2({ iris: '#7c3aed', look: -2.4, lash: true })) +
          blush(0.8, 1.15) + L('M63,98 L67,102 M67,97 L71,101 M129,97 L133,101 M133,98 L137,102', '#f43f5e', 1, 0.55) + nose +
          mouthLine('M92,110 Q96,106 100,110 Q104,114 108,109') + P('M137,60 Q132,68 137,73 Q142,68 137,60Z', '#7dd3fc', 1);
      case 'sleepy':
        return brow(72, 72, 82, 70, 92, 73) + brow(108, 73, 118, 70, 128, 72) +
          eyes(closedEye(82, 86, false, 2.8) + closedEye(118, 86, false, 2.8)) +
          E(82, 97, 8, 2.4, '#7c3aed', 'opacity=".2"') + E(118, 97, 8, 2.4, '#7c3aed', 'opacity=".2"') +
          nose + `<g class="av-rig-mouth">${P('M96,108 Q100,106 104,108 Q104,115 100,115 Q96,115 96,108Z', '#7a1030', 1.6)}</g>` +
          `<text x="138" y="58" font-size="13" font-weight="800" fill="#6366f1" stroke="#fff" stroke-width=".6">z</text><text x="147" y="46" font-size="17" font-weight="800" fill="#6366f1" stroke="#fff" stroke-width=".6">Z</text>`;
      case 'starry':
        return brow(72, 68, 82, 63, 92, 67) + brow(108, 67, 118, 63, 128, 68) +
          eyes(E1({ iris: '#f59e0b', starPupil: true, rx: 9, ry: 10 }) + E2({ iris: '#f59e0b', starPupil: true, rx: 9, ry: 10 })) +
          blush(0.5) + nose + open(10, 10);
      case 'red_eyes':
        return mbrow(70, 68, 82, 68, 94, 76) + mbrow(130, 68, 118, 68, 106, 76) +
          eyes(E1({ iris: '#dc2626', glow: true, ry: 7.8 }) + E2({ iris: '#dc2626', glow: true, ry: 7.8 })) +
          nose + mouthLine('M91,109 Q101,113 111,107') + PG('96,110.5 98.6,117 101,111.5', '#ffffff', 0.9);
      case 'heterochromia':
        return brow(72, 70, 82, 65, 92, 69) + brow(108, 69, 118, 65, 128, 70) +
          eyes(E1({ iris: '#06b6d4' }) + E2({ iris: '#f59e0b' })) + blush(0.32) + nose + mouthLine('M91,108 Q100,115 109,108');
      case 'smirk':
        return mbrow(72, 72, 82, 70, 92, 72) + mbrow(108, 68, 118, 59, 128, 65) +
          eyes(E1({ iris: '#16a34a', lidTop: 0.28 }) + E2({ iris: '#16a34a' })) +
          nose + mouthLine('M91,111 Q104,114 113,103') + blush(0.2);
      case 'surprised':
        return brow(72, 63, 82, 56, 92, 60) + brow(108, 60, 118, 56, 128, 63) +
          eyes(E1({ iris: '#0284c7', rx: 9.6, ry: 10.6, small: true }) + E2({ iris: '#0284c7', rx: 9.6, ry: 10.6, small: true })) +
          nose + open(5.4, 10) + blush(0.3);
      case 'vampire':
        return brow(70, 68, 82, 66, 94, 74) + brow(130, 68, 118, 66, 106, 74) +
          E(82, 96, 9, 3, '#6d28d9', 'opacity=".25"') + E(118, 96, 9, 3, '#6d28d9', 'opacity=".25"') +
          eyes(E1({ iris: '#a21caf', glow: true }) + E2({ iris: '#a21caf', glow: true })) + nose +
          mouthLine('M89,108 Q100,115 111,108') + PG('92.4,110 95,117 97.6,111.4', '#fff', 0.9) + PG('102.4,111.4 105,117 107.6,110', '#fff', 0.9);
      case 'chibi_happy':
        return brow(72, 68, 82, 62, 92, 66) + brow(108, 66, 118, 62, 128, 68) +
          eyes(closedEye(82, 87, true, 3.2, true) + closedEye(118, 87, true, 3.2, true)) + blush(0.65, 1.1) + nose + open(10, 11);
      default:
        return brow(72, 70, 82, 65, 92, 69) + brow(108, 69, 118, 65, 128, 70) +
          eyes(E1({ iris: '#6d5bd8' }) + E2({ iris: '#6d5bd8' })) + blush(0.35) + nose + mouthLine('M91,108.5 Q100,116 109,108.5');
    }
  }

  window.AvatarArt = window.AvatarArt || {};
  Object.assign(window.AvatarArt, { OL, shade, P, N, L, C, E, PG, star, mirror, both, FACE, BODY, makeCtx, skinBase, faceSvg });
})();
