/** Avatar artwork: wings / capes / back items, pets, backgrounds, build */
(() => {
  const A = window.AvatarArt;
  const { OL, shade, P, N, L, C, E, PG, star, mirror, both } = A;

  /* ───────────────────────── WINGS & BACK ITEMS ───────────────────────── */
  const FEATHER = 'M0,0 C-9,-10 -9,-30 0,-42 C9,-30 9,-10 0,0 Z';
  function fan(K, { bx = 62, by = 140, angles, len, w = 1, a, b, sw = 1.3, op = 1 }) {
    const g = K.lin(a, b);
    return angles
      .map((ang) => `<path d="${FEATHER}" transform="translate(${bx},${by}) rotate(${ang}) scale(${w},${len / 42})" fill="${g}" stroke="${OL}" stroke-width="${sw}" vector-effect="non-scaling-stroke" stroke-linejoin="round" opacity="${op}"/>`)
      .join('');
  }
  const featherWing = (K, cols, o = {}) => {
    const w = o.w || 1;
    const k = o.k || 1;
    return both(
      fan(K, { angles: [-88, -74, -60, -46, -32, -18], len: 62 * k, w, a: cols[0][0], b: cols[0][1] }) +
        fan(K, { bx: 64, by: 146, angles: [-82, -66, -50, -34, -18], len: 44 * k, w: w * 0.95, a: cols[1][0], b: cols[1][1] }) +
        fan(K, { bx: 66, by: 150, angles: [-76, -58, -40, -22], len: 28 * k, w: w * 0.9, a: cols[2][0], b: cols[2][1] })
    );
  };
  const batWing = (K, fill, bone, tips) => {
    const g = K.lin(shade(fill, 0.2), shade(fill, -0.3));
    const [t1, t2, t3, t4] = tips;
    const d = `M64,140 L${t1[0]},${t1[1]} Q${(t1[0] + t2[0]) / 2 + 6},${(t1[1] + t2[1]) / 2 + 12} ${t2[0]},${t2[1]} Q${(t2[0] + t3[0]) / 2 + 6},${(t2[1] + t3[1]) / 2 + 12} ${t3[0]},${t3[1]} Q${(t3[0] + t4[0]) / 2 + 6},${(t3[1] + t4[1]) / 2 + 10} ${t4[0]},${t4[1]} Z`;
    return both(
      P(d, g, 1.8) + tips.map((t) => L(`M64,140 L${t[0]},${t[1]}`, bone, 2.4)).join('') + tips.map((t) => C(t[0], t[1], 2.4, bone, `stroke="${OL}" stroke-width="1"`)).join('')
    );
  };

  function wingsSvg(K) {
    const c = K.c;
    const wc = c.wingColor || '#ffffff';
    const isDef = wc === '#ffffff';
    const pick = (def) => (isDef ? def : wc);
    switch (c.wing) {
      case 'angel': {
        return featherWing(K, isDef ? [['#ffffff', '#cfe8ff'], ['#ffffff', '#dbeafe'], ['#ffffff', '#f1f5f9']] : [[wc, shade(wc, -0.2)], [shade(wc, 0.2), wc], [shade(wc, 0.4), shade(wc, 0.1)]]);
      }
      case 'feather_white': {
        const m = pick('#f8fafc');
        return featherWing(K, isDef ? [['#ffffff', '#c7d2fe'], ['#ffffff', '#ddd6fe'], ['#ffffff', '#f5f3ff']] : [[m, shade(m, -0.2)], [shade(m, 0.2), m], [shade(m, 0.4), shade(m, 0.1)]], { w: 1.2, k: 1.15 });
      }
      case 'phoenix_wing': {
        const m = pick('#ef4444');
        return featherWing(K, [[m, shade(m, 0.25)], ['#f97316', '#fde047'], ['#fde047', '#fffbeb']], { w: 1.1, k: 1.1 });
      }
      case 'fairy': {
        const m = pick('#67e8f9');
        const g = K.lin(shade(m, 0.4), shade(m, -0.05));
        return both(
          P('M62,142 Q8,96 14,48 Q52,46 70,118 Z', g, 1.5, 'opacity=".72"') + P('M62,148 Q18,150 20,118 Q50,118 66,142 Z', g, 1.5, 'opacity=".72"') +
            L('M62,142 Q30,100 20,58 M62,138 Q38,108 30,70 M62,146 Q36,138 28,124', '#ffffff', 1, 0.7) + star(26, 66, 3, '#fff') + C(32, 128, 1.6, '#fff')
        );
      }
      case 'butterfly': {
        const m = pick('#f472b6');
        const g1 = K.lin(shade(m, 0.3), shade(m, -0.1));
        const g2 = K.lin('#e9d5ff', '#a855f7');
        return both(
          P('M62,140 Q6,84 18,50 Q56,44 68,114 Z', g1, 1.8) + P('M62,146 Q16,164 28,128 Q50,116 66,138 Z', g2, 1.8) +
            C(30, 74, 6, '#fff', 'opacity=".85"') + C(24, 62, 3, '#fff', 'opacity=".7"') + C(34, 134, 4, '#fff', 'opacity=".8"') + L('M62,140 Q32,92 22,56', shade(m, -0.4), 1.2, 0.6)
        );
      }
      case 'devil': {
        const m = pick('#7f1d1d');
        return batWing(K, m, '#1f2937', [[10, 60], [16, 96], [32, 120], [50, 136]]);
      }
      case 'dragon': {
        const m = pick('#dc2626');
        return batWing(K, m, shade(m, -0.5), [[6, 52], [12, 92], [30, 120], [50, 138]]);
      }
      case 'cyber': {
        const m = pick('#22d3ee');
        return both(
          PG('64,134 8,56 22,72 70,126', '#0b1220', 1.6, `stroke="${m}"`) + PG('64,141 6,88 22,96 70,136', '#0b1220', 1.6, `stroke="${m}"`) + PG('64,148 14,116 28,122 70,146', '#0b1220', 1.6, `stroke="${m}"`) +
            L('M62,134 L14,64 M62,141 L14,92 M62,148 L22,120', m, 1.2, 0.9) + L('M24,72 L58,122', '#ffffff', 0.9, 0.6) + C(8, 56, 2.4, m) + C(6, 88, 2.4, m) + C(14, 116, 2.4, m)
        );
      }
      case 'mecha': {
        const m = pick('#38bdf8');
        const g = K.lin('#cbd5e1', '#475569');
        return both(
          PG('62,134 20,70 34,66 74,120', g, 1.7) + PG('62,142 14,100 28,96 70,134', K.lin('#94a3b8', '#334155'), 1.7) + PG('64,150 24,134 34,132 72,146', g, 1.6) +
            L('M30,72 L66,124 M24,102 L62,138', m, 1.6) + E(24, 66, 4, 6, m, 'opacity=".75"') + E(18, 98, 4, 6, m, 'opacity=".7"')
        );
      }
      case 'cape': {
        const m = pick('#dc2626');
        return (
          P('M64,138 Q38,170 24,194 L176,194 Q162,170 136,138 Z', K.lin(shade(m, 0.15), shade(m, -0.3)), 1.8) +
          L('M60,150 Q56,176 50,194 M80,146 Q78,172 76,194 M120,146 Q122,172 124,194 M140,150 Q144,176 150,194', shade(m, -0.5), 1.2, 0.5) + N('M64,138 Q38,170 24,194 L40,194 Q54,166 70,142Z', '#fff', 0.14)
        );
      }
      case 'cloak': {
        const m = pick('#5b21b6');
        return (
          P('M62,136 Q32,166 18,194 L182,194 Q168,166 138,136 Z', K.lin(shade(m, 0.1), shade(m, -0.4)), 1.8) +
          N('M62,136 Q32,166 18,194 L34,194 Q50,168 70,142Z', '#fff', 0.1) + L('M24,186 Q100,176 176,186', '#fbbf24', 2, 0.8) +
          [[40, 178], [160, 176], [60, 160], [142, 160], [28, 190], [172, 190]].map(([x, y], i) => star(x, y, 3.4 + (i % 2), '#fde047')).join('')
        );
      }
      case 'scarf_long': {
        const m = pick('#ef4444');
        const g = K.lin(shade(m, 0.2), shade(m, -0.2));
        return both(
          P('M70,138 Q26,142 14,172 Q10,186 24,184 Q46,172 66,156 Z', g, 1.7) + L('M24,170 L40,152 M18,178 L36,164', '#fff', 2.2, 0.55) + L('M10,184 L26,184 M12,178 L28,178', shade(m, -0.5), 1, 0.5)
        );
      }
      case 'katana_back': {
        const sword = `<g transform="rotate(-30 64 142)">${P('M60,40 L68,40 L68,66 L60,66 Z', '#1f2937', 1.4)}${[44, 52, 60].map((y) => `<polygon points="64,${y} 68,${y + 4} 64,${y + 8} 60,${y + 4}" fill="#9ca3af" opacity=".8"/>`).join('')}${E(64, 69, 8, 3.2, '#fbbf24', `stroke="${OL}" stroke-width="1.3"`)}${P('M61,71 L67,71 L67,182 L61,182 Z', '#111827', 1.4)}${P('M60,178 L68,178 L68,184 L60,184 Z', '#fbbf24', 1.2)}${L('M62.5,76 L62.5,174', '#ffffff', 1, 0.28)}</g>`;
        return both(sword);
      }
      case 'shield_back': {
        const m = pick('#3b82f6');
        return (
          C(100, 120, 54, K.rad(shade(m, 0.3), shade(m, -0.35), 0.4, 0.35, 0.8), `stroke="${OL}" stroke-width="2"`) + C(100, 120, 46, 'none', `stroke="#fbbf24" stroke-width="3"`) +
          L('M100,74 L100,166 M54,120 L146,120', '#fbbf24', 2.6, 0.8) + C(100, 120, 9, '#fbbf24', `stroke="${OL}" stroke-width="1.5"`) + C(100, 120, 4, '#fde68a') +
          [0, 60, 120, 180, 240, 300].map((a) => C(100 + 46 * Math.cos((a * Math.PI) / 180), 120 + 46 * Math.sin((a * Math.PI) / 180), 2, '#e2e8f0', `stroke="${OL}" stroke-width=".7"`)).join('')
        );
      }
      case 'backpack': {
        const m = pick('#f59e0b');
        const g = K.lin(shade(m, 0.2), shade(m, -0.2));
        return both(
          P('M34,128 Q34,118 44,118 L62,118 L62,176 L44,176 Q34,176 34,166 Z', g, 1.8) + P('M38,150 L58,150 L58,168 L38,168 Z', shade(m, -0.2), 1.3) + L('M38,158 L58,158', '#fff', 1.2, 0.5) + L('M38,130 L58,130', OL, 1, 0.4) + C(48, 142, 2.2, '#fde047', `stroke="${OL}" stroke-width=".8"`)
        );
      }
      case 'guitar_back': {
        const m = pick('#d97706');
        return `<g transform="rotate(-24 100 140)">${P('M95,30 L105,30 L105,114 L95,114 Z', '#451a03', 1.4)}${[40, 52, 64, 76, 88, 100].map((y) => L(`M95,${y} L105,${y}`, '#e5e7eb', 1, 0.7)).join('')}${P('M92,14 L108,14 L108,32 L92,32 Z', '#292524', 1.4)}${[18, 24, 30].map((y) => C(90, y, 1.6, '#e5e7eb') + C(110, y, 1.6, '#e5e7eb')).join('')}${P('M100,108 Q70,104 70,130 Q70,146 80,152 Q66,158 68,174 Q70,190 100,190 Q130,190 132,174 Q134,158 120,152 Q130,146 130,130 Q130,104 100,108 Z', K.lin(shade(m, 0.2), shade(m, -0.3)), 1.8)}${C(100, 140, 9, '#1c1917', `stroke="${OL}" stroke-width="1.2"`)}${L('M86,166 L114,166', '#451a03', 3)}</g>`;
      }
      case 'fox_tails': {
        const m = pick('#f97316');
        const g = K.lin(shade(m, 0.25), shade(m, -0.15));
        const tail = (ang) => `<g transform="translate(62,152) rotate(${ang})">${P('M0,0 Q-16,-20 -8,-48 Q2,-60 12,-44 Q22,-22 0,0 Z', g, 1.7)}${P('M-8,-48 Q2,-60 12,-44 Q4,-46 -2,-40 Q-6,-42 -8,-48Z', '#fff', 1.2)}${L('M-2,-12 Q-6,-28 -2,-40', shade(m, -0.4), 1, 0.4)}</g>`;
        return both(tail(-72) + tail(-48) + tail(-24));
      }
      case 'raijin_drums': {
        const m = pick('#eab308');
        const drum = (x, y) => C(x, y, 11, '#fef3c7', `stroke="${m}" stroke-width="3"`) + C(x, y, 11, 'none', `stroke="${OL}" stroke-width=".8"`) + `<path d="M${x - 5},${y} A5,5 0 1,1 ${x},${y + 5} A3,3 0 1,0 ${x - 5},${y}Z" fill="#dc2626" stroke="${OL}" stroke-width=".8"/>`;
        return (
          C(100, 104, 70, 'none', `stroke="${m}" stroke-width="3.6" opacity=".9"`) + C(100, 104, 70, 'none', 'stroke="#fff" stroke-width="1" opacity=".5"') +
          drum(100, 34) + drum(51, 54) + drum(149, 54) + drum(31, 104) + drum(169, 104) +
          L('M30,150 Q65,132 100,150 Q135,168 170,150', '#ef4444', 3.2, 0.95)
        );
      }
      default:
        return '';
    }
  }

  /* ───────────────────────────── PETS ───────────────────────────── */
  function petSvg(K) {
    const c = K.c;
    const eye = (x, y, r = 2.2) => C(x, y, r, '#1b1230') + C(x + r * 0.35, y - r * 0.35, r * 0.4, '#fff');
    const shadow = E(20, 51, 14, 3, '#000', 'opacity=".16"');
    const body = (cx, cy, rx, ry, a, b) => E(cx, cy, rx, ry, K.lin(a, b), `stroke="${OL}" stroke-width="1.5"`);
    const head = (cx, cy, r, a, b) => C(cx, cy, r, K.rad(a, b, 0.4, 0.35, 0.8), `stroke="${OL}" stroke-width="1.5"`);
    const blush = (y = 26) => E(11, y, 2.6, 1.6, '#fb7185', 'opacity=".5"') + E(29, y, 2.6, 1.6, '#fb7185', 'opacity=".5"');
    let g = '';
    switch (c.pet) {
      case 'cat':
        g = L('M31,44 Q44,40 38,28', OL, 6) + L('M31,44 Q44,40 38,28', '#f8fafc', 3.8) + body(20, 40, 11, 10, '#ffffff', '#e2e8f0') + body(14, 49, 4, 2.6, '#fff', '#e2e8f0') + body(26, 49, 4, 2.6, '#fff', '#e2e8f0') +
          PG('9,22 10,6 21,15', '#fff', 1.5) + PG('31,22 30,6 19,15', '#fff', 1.5) + PG('11,19 12,10 18,15', '#fda4af', 0) + PG('29,19 28,10 22,15', '#fda4af', 0) +
          head(20, 24, 12, '#ffffff', '#e2e8f0') + L('M14,14 L15,19 M20,12 L20,17 M26,14 L25,19', '#94a3b8', 1.4) + eye(15, 25) + eye(25, 25) + PG('18.6,29 21.4,29 20,30.8', '#fb7185', 0.6) + L('M20,31 Q17,34 14.5,32 M20,31 Q23,34 25.5,32', OL, 1) + L('M7,28 L2,27 M7,31 L2,32 M33,28 L38,27 M33,31 L38,32', '#64748b', 0.9) + blush(29);
        break;
      case 'dog':
        g = L('M30,42 Q42,38 36,28 Q34,34 30,34', OL, 6) + L('M30,42 Q42,38 36,28', '#f59e0b', 3.8) + body(20, 40, 11, 10, '#fbbf24', '#d97706') + E(20, 43, 6, 6, '#fff7ed') + body(14, 49, 4, 2.6, '#fff', '#fde68a') + body(26, 49, 4, 2.6, '#fff', '#fde68a') +
          P('M8,18 Q4,30 12,32 L14,18 Z', '#b45309', 1.5) + P('M32,18 Q36,30 28,32 L26,18 Z', '#b45309', 1.5) + head(20, 24, 12, '#fcd34d', '#f59e0b') + E(20, 29, 7, 5.4, '#fff7ed') + eye(15, 23) + eye(25, 23) + E(20, 27, 2.6, 1.8, '#1b1230') + L('M20,28.5 L20,31 M20,31 Q17,34 15,32 M20,31 Q23,34 25,32', OL, 1) + P('M18,33 Q20,38 22,33 Z', '#fb7185', 0.9) + E(14, 20, 2.6, 1.6, '#fff7ed') + E(26, 20, 2.6, 1.6, '#fff7ed');
        break;
      case 'rabbit':
        g = C(30, 44, 4.4, '#fff', `stroke="${OL}" stroke-width="1.4"`) + body(20, 40, 11, 10, '#ffffff', '#e5e7eb') + body(14, 49, 4, 2.6, '#fff', '#e5e7eb') + body(26, 49, 4, 2.6, '#fff', '#e5e7eb') +
          P('M11,16 Q6,-6 14,-6 Q20,0 17,16 Z', '#fff', 1.5) + P('M29,16 Q34,-6 26,-6 Q20,0 23,16 Z', '#fff', 1.5) + N('M12,12 Q10,-2 14,-2 Q17,2 16,12Z', '#fbcfe8') + N('M28,12 Q30,-2 26,-2 Q23,2 24,12Z', '#fbcfe8') +
          head(20, 24, 11.5, '#ffffff', '#e5e7eb') + eye(15, 24) + eye(25, 24) + PG('18.6,28 21.4,28 20,29.8', '#fb7185', 0.6) + L('M20,30 Q17,33 15,31 M20,30 Q23,33 25,31', OL, 1) + blush(28);
        break;
      case 'fox':
        g = P('M30,44 Q48,44 44,24 Q36,32 30,34 Z', '#f97316', 1.6) + P('M44,24 Q40,26 38,32 Q42,32 44,24Z', '#fff', 1) + body(20, 40, 11, 10, '#fb923c', '#ea580c') + E(20, 44, 5.4, 5.4, '#fff7ed') + body(14, 49, 4, 2.6, '#431407', '#431407') + body(26, 49, 4, 2.6, '#431407', '#431407') +
          PG('8,22 8,4 20,14', '#f97316', 1.5) + PG('32,22 32,4 20,14', '#f97316', 1.5) + PG('9.5,10 9.2,4 14,8', '#1b1230', 0) + PG('30.5,10 30.8,4 26,8', '#1b1230', 0) +
          head(20, 24, 12, '#fb923c', '#ea580c') + P('M8,28 Q20,38 32,28 Q26,26 20,29 Q14,26 8,28 Z', '#fff7ed', 1.2) + eye(15, 23) + eye(25, 23) + C(20, 29, 1.8, '#1b1230');
        break;
      case 'panda':
        g = body(20, 40, 11, 10, '#ffffff', '#e5e7eb') + body(11, 46, 4.4, 5.4, '#1f2937', '#111827') + body(29, 46, 4.4, 5.4, '#1f2937', '#111827') + body(14, 49, 4, 2.6, '#1f2937', '#111827') + body(26, 49, 4, 2.6, '#1f2937', '#111827') +
          C(9, 13, 5, '#1f2937', `stroke="${OL}" stroke-width="1.4"`) + C(31, 13, 5, '#1f2937', `stroke="${OL}" stroke-width="1.4"`) + head(20, 24, 12, '#ffffff', '#e5e7eb') +
          E(14.4, 23.6, 3.8, 4.6, '#1f2937', 'transform="rotate(20 14.4 23.6)"') + E(25.6, 23.6, 3.8, 4.6, '#1f2937', 'transform="rotate(-20 25.6 23.6)"') + C(14.4, 23.4, 1.5, '#fff') + C(25.6, 23.4, 1.5, '#fff') + C(14.8, 23.2, 0.7, '#111') + C(25.2, 23.2, 0.7, '#111') + E(20, 29, 2.4, 1.7, '#1f2937') + L('M20,30 Q17.4,33 15.4,31 M20,30 Q22.6,33 24.6,31', OL, 1) + blush(29);
        break;
      case 'dragon_pet':
        g = L('M30,44 Q46,46 44,32', OL, 6) + L('M30,44 Q46,46 44,32', '#10b981', 3.8) + PG('44,32 48,26 46,36', '#fde047', 1) +
          P('M10,36 Q-4,30 0,20 Q8,26 14,32 Z', '#34d399', 1.5) + P('M30,36 Q44,30 40,20 Q32,26 26,32 Z', '#34d399', 1.5) +
          body(20, 40, 11, 10, '#10b981', '#047857') + E(20, 43, 6, 6.4, '#fef3c7') + [38, 44].map((y) => L(`M16,${y} Q20,${y + 2} 24,${y}`, '#d6b25e', 1, 0.7)).join('') + body(14, 49, 4, 2.6, '#10b981', '#047857') + body(26, 49, 4, 2.6, '#10b981', '#047857') +
          PG('11,18 8,5 16,14', '#fde047', 1.4) + PG('29,18 32,5 24,14', '#fde047', 1.4) + head(20, 24, 12, '#34d399', '#059669') + PG('17,13 20,7 23,13', '#fde047', 1) +
          E(20, 30, 6, 4, '#a7f3d0', `stroke="${OL}" stroke-width="1"`) + C(18.4, 29.6, 0.9, '#065f46') + C(21.6, 29.6, 0.9, '#065f46') + C(14.4, 22.4, 2.5, '#fef08a') + C(25.6, 22.4, 2.5, '#fef08a') + C(14.4, 22.4, 1.1, '#1b1230') + C(25.6, 22.4, 1.1, '#1b1230');
        break;
      case 'owl':
        g = body(20, 32, 13, 17, '#a16207', '#78350f') + E(20, 36, 8.4, 11, '#fde68a') + [30, 35, 40, 45].map((y) => L(`M15,${y} Q20,${y + 3} 25,${y}`, '#b45309', 1.2, 0.8)).join('') +
          P('M7,34 Q2,40 8,48 Q12,42 11,34Z', '#92400e', 1.4) + P('M33,34 Q38,40 32,48 Q28,42 29,34Z', '#92400e', 1.4) + PG('9,14 8,4 17,12', '#92400e', 1.4) + PG('31,14 32,4 23,12', '#92400e', 1.4) +
          C(14, 22, 7, '#fff7ed', `stroke="${OL}" stroke-width="1.4"`) + C(26, 22, 7, '#fff7ed', `stroke="${OL}" stroke-width="1.4"`) + C(14, 22, 4, '#f59e0b') + C(26, 22, 4, '#f59e0b') + C(14, 22, 2, '#1b1230') + C(26, 22, 2, '#1b1230') + C(15, 20.8, 0.8, '#fff') + C(27, 20.8, 0.8, '#fff') + PG('17.4,26 22.6,26 20,31', '#f97316', 1.2) + L('M13,48 L13,51 M17,48 L17,51 M23,48 L23,51 M27,48 L27,51', '#f59e0b', 1.6);
        break;
      case 'ghost':
        g = `<g opacity=".95">${C(20, 28, 20, '#ffffff', 'opacity=".18"')}${P('M6,50 L6,24 Q6,6 20,6 Q34,6 34,24 L34,50 L29,45 L24,50 L20,45 L16,50 L11,45 Z', K.lin('#ffffff', '#e0e7ff'), 1.6)}${eye(14, 24, 2.6)}${eye(26, 24, 2.6)}${E(20, 31, 2.2, 2.8, '#1b1230')}${blush(29)}${P('M6,32 Q-1,34 2,40 Q6,38 8,36Z', '#fff', 1.2)}${P('M34,32 Q41,34 38,40 Q34,38 32,36Z', '#fff', 1.2)}</g>`;
        break;
      case 'robot':
        g = L('M20,6 L20,-2', OL, 4) + L('M20,6 L20,-2', '#94a3b8', 2) + C(20, -4, 3, '#ef4444', `stroke="${OL}" stroke-width="1.2"`) +
          P('M9,34 L31,34 L33,48 L7,48 Z', K.lin('#e2e8f0', '#94a3b8'), 1.6) + C(20, 41, 3.2, '#22d3ee', `stroke="${OL}" stroke-width="1"`) + P('M2,34 L8,34 L8,44 L4,44 Z', '#94a3b8', 1.3) + P('M38,34 L32,34 L32,44 L36,44 Z', '#94a3b8', 1.3) +
          P('M8,8 L32,8 Q36,8 36,12 L36,28 Q36,32 32,32 L8,32 Q4,32 4,28 L4,12 Q4,8 8,8Z', K.lin('#f1f5f9', '#94a3b8'), 1.7) + P('M9,13 L31,13 L31,27 L9,27 Z', '#0f172a', 1.4) +
          E(15, 20, 3, 3.4, '#22d3ee') + E(25, 20, 3, 3.4, '#22d3ee') + C(16, 18.8, 0.9, '#fff') + C(26, 18.8, 0.9, '#fff') + L('M17,25 Q20,27 23,25', '#22d3ee', 1.2) + L('M8,10 L14,10', '#fff', 1.2, 0.6) + C(7, 20, 2, '#64748b') + C(33, 20, 2, '#64748b');
        break;
      case 'phoenix':
        g = P('M28,40 Q44,48 46,30 Q40,38 34,34 Z', K.lin('#ef4444', '#fde047'), 1.4) + P('M28,44 Q38,56 48,44 Q40,46 34,40Z', K.lin('#f97316', '#fde68a'), 1.4) +
          body(20, 38, 11, 11, '#f97316', '#dc2626') + E(20, 42, 6, 7, '#fde68a') + P('M28,32 Q44,22 40,40 Q34,40 28,38 Z', K.lin('#ef4444', '#f97316'), 1.5) + L('M32,34 Q38,32 38,38', '#fde047', 1.2, 0.8) +
          P('M16,14 Q14,2 20,-4 Q18,6 22,10 Q24,2 30,0 Q26,8 24,14 Z', K.lin('#fde047', '#ef4444'), 1.4) + head(19, 24, 10.5, '#fb923c', '#dc2626') +
          PG('7,24 1,26 7,29', '#fde047', 1.3) + C(14, 22, 2.2, '#1b1230') + C(14.8, 21.2, 0.8, '#fff') + L('M12,18 L16,19', OL, 1.2) + L('M16,49 L16,53 M24,49 L24,53', '#f59e0b', 1.8);
        break;
      case 'thunder_fox':
        g = P('M29,44 L36,38 L33,32 L42,28 L38,20 L48,14 L46,30 L40,32 L44,38 L36,42 Z', '#facc15', 1.5) + L('M33,40 L38,34', '#92400e', 1.2, 0.8) +
          body(20, 40, 11, 10, '#fde047', '#eab308') + body(14, 49, 4, 2.6, '#facc15', '#ca8a04') + body(26, 49, 4, 2.6, '#facc15', '#ca8a04') +
          PG('7,22 6,2 19,14', '#fde047', 1.5) + PG('33,22 34,2 21,14', '#fde047', 1.5) + PG('6.4,8 6.2,2 11,6', '#1b1230', 0) + PG('33.6,8 33.8,2 29,6', '#1b1230', 0) +
          head(20, 24, 12, '#fef08a', '#facc15') + eye(14.4, 23) + eye(25.6, 23) + E(20, 28, 1.8, 1.2, '#1b1230') + L('M20,29 Q17,32 14.5,30.5 M20,29 Q23,32 25.5,30.5', OL, 1) + C(9.6, 28, 3, '#ef4444', 'opacity=".9"') + C(30.4, 28, 3, '#ef4444', 'opacity=".9"') + PG('18,13 21,6 21,11 24,11 20,19 20,14', '#f59e0b', 0.8);
        break;
      case 'cyber_drone':
        g = L('M2,8 L38,8', OL, 3.6) + L('M2,8 L38,8', '#94a3b8', 1.8) + E(4, 6, 6, 1.6, '#22d3ee', 'opacity=".5"') + E(36, 6, 6, 1.6, '#22d3ee', 'opacity=".5"') +
          L('M12,32 L8,46 M28,32 L32,46', OL, 3) + L('M12,32 L8,46 M28,32 L32,46', '#64748b', 1.6) +
          P('M8,16 Q8,10 14,10 L26,10 Q32,10 32,16 L32,30 Q32,36 26,36 L14,36 Q8,36 8,30 Z', K.lin('#334155', '#0b1220'), 1.8, 'stroke="#22d3ee"') + C(20, 23, 8, '#0b1220', `stroke="#22d3ee" stroke-width="1.6"`) + C(20, 23, 4.6, '#22d3ee') + C(18.4, 21.4, 1.4, '#fff') + L('M10,15 L16,15 M24,15 L30,15', '#22d3ee', 1.2, 0.9) + C(14, 32, 1.1, '#34d399') + C(26, 32, 1.1, '#f43f5e');
        break;
      case 'unicorn':
        g = P('M30,40 Q48,42 44,56 Q38,50 30,48Z', K.lin('#f472b6', '#a78bfa'), 1.4) + body(20, 40, 11, 10, '#ffffff', '#e5e7eb') + body(14, 49, 4, 2.6, '#fff', '#e5e7eb') + body(26, 49, 4, 2.6, '#fff', '#e5e7eb') +
          P('M17,12 L20,-6 L23,12 Z', K.lin('#fde68a', '#f59e0b'), 1.3) + L('M18,8 L22,6 M18,3 L21,1', '#fff', 0.9, 0.7) +
          PG('9,20 8,8 17,14', '#fff', 1.4) + PG('31,20 32,8 23,14', '#fff', 1.4) + P('M28,10 Q40,16 34,36 Q30,28 26,22Z', K.lin('#f472b6', '#38bdf8'), 1.4) + head(20, 24, 11.5, '#ffffff', '#f1f5f9') + P('M14,14 Q20,8 28,13 Q24,18 20,16 Q16,20 14,14Z', K.lin('#f9a8d4', '#a78bfa'), 1.2) + eye(15, 25) + eye(25, 25) + blush(29) + L('M20,30 Q17,33 15,31 M20,30 Q23,33 25,31', OL, 1);
        break;
      case 'penguin':
        g = P('M7,36 Q0,42 6,48 Q10,42 11,36 Z', '#1f2937', 1.3) + P('M33,36 Q40,42 34,48 Q30,42 29,36 Z', '#1f2937', 1.3) + body(20, 30, 13, 18, '#334155', '#0f172a') + E(20, 34, 8.6, 13, '#ffffff') +
          E(14, 22, 4.4, 5, '#fff') + E(26, 22, 4.4, 5, '#fff') + eye(14.6, 22.4) + eye(25.4, 22.4) + P('M16,27 L24,27 L20,32 Z', '#fb923c', 1.2) + blush(28) + P('M7,38 L1,42 L7,44 Z', '#fb923c', 0) + P('M12,49 L7,52 L16,52 Z', '#fb923c', 1.1) + P('M28,49 L24,52 L33,52 Z', '#fb923c', 1.1) +
          P('M8,36 Q20,42 32,36 L32,40 Q20,46 8,40 Z', '#ef4444', 1.3) + P('M28,38 L33,48 L28,46 Z', '#ef4444', 1.2);
        break;
      case 'slime':
        g = P('M3,50 Q0,22 20,18 Q40,22 37,50 Q20,54 3,50 Z', K.rad('#bae6fd', '#0284c7', 0.4, 0.3, 0.9), 1.7) + E(11, 28, 4, 6, '#fff', 'opacity=".5" transform="rotate(20 11 28)"') + eye(14, 36, 2.6) + eye(26, 36, 2.6) + E(20, 42, 3, 2, '#1b1230') + blush(41) +
          P('M10,20 L12,10 L16,16 L20,6 L24,16 L28,10 L30,20 Z', K.lin('#fde68a', '#f59e0b'), 1.4) + C(20, 8, 1.8, '#ef4444') + C(12, 12, 1.2, '#38bdf8') + C(28, 12, 1.2, '#34d399');
        break;
      default:
        return '';
    }
    return `<g class="av-pet-group"><g transform="translate(134,112) scale(1.45)">${shadow}${g}</g></g>`;
  }

  /* ───────────────────────────── BACKGROUND ───────────────────────────── */
  function bgSvg(K, mood) {
    const id = K.id('bgc');
    const style = K.c.bgStyle || 'default';
    const multi = (stops) => {
      const gid = K.id('bgg');
      K.defs.push(`<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, col]) => `<stop offset="${o}" stop-color="${col}"/>`).join('')}</linearGradient>`);
      return `url(#${gid})`;
    };
    const clipId = K.clip('<circle cx="100" cy="98" r="88"/>');
    let scene = '';
    const dots = (list, col, r = 1.4, op = 0.9) => list.map(([x, y, rr]) => C(x, y, rr || r, col, `opacity="${op}"`)).join('');
    switch (style) {
      case 'sunset':
        scene = `<rect width="200" height="200" fill="${multi([[0, '#fde68a'], [0.5, '#fb923c'], [1, '#c026d3']])}"/>` + C(100, 120, 36, K.rad('#fff7ad', '#fb923c', 0.5, 0.5, 0.7), 'opacity=".92"') +
          N('M0,150 Q40,126 80,146 Q120,126 160,142 Q184,134 200,144 L200,200 L0,200Z', '#6d28d9', 0.85) + N('M0,166 Q50,150 100,164 Q150,150 200,166 L200,200 L0,200Z', '#4c1d95', 0.9) +
          L('M44,52 Q48,46 52,52 Q56,46 60,52', '#4c1d95', 1.4) + L('M140,44 Q143,40 146,44 Q149,40 152,44', '#4c1d95', 1.2);
        break;
      case 'galaxy':
        scene = `<rect width="200" height="200" fill="${multi([[0, '#1e1b4b'], [1, '#050816']])}"/>` + C(60, 64, 56, K.rad('#a855f7', '#1e1b4b', 0.5, 0.5, 1), 'opacity=".5"') + C(150, 130, 50, K.rad('#ec4899', '#1e1b4b', 0.5, 0.5, 1), 'opacity=".38"') +
          dots([[30, 40], [54, 24], [88, 36], [128, 24], [162, 44], [176, 72], [24, 90], [150, 22], [110, 52], [40, 150], [170, 150], [70, 170], [140, 170]], '#fff', 1.3) + star(46, 70, 3, '#fde047') + star(156, 90, 2.6, '#a5f3fc') +
          C(158, 40, 11, K.rad('#fde68a', '#f97316', 0.35, 0.3, 0.9)) + E(158, 40, 19, 4.4, 'none', 'stroke="#fed7aa" stroke-width="1.8" opacity=".85" transform="rotate(-20 158 40)"') + L('M30,60 L58,48', '#fff', 1.6, 0.8);
        break;
      case 'forest':
        scene = `<rect width="200" height="200" fill="${multi([[0, '#d9f99d'], [1, '#34d399']])}"/>` + [[-10, 150, 1.2], [30, 140, 1.5], [150, 140, 1.5], [186, 150, 1.2]].map(([x, y, s]) => `<g transform="translate(${x},${y}) scale(${s})">${PG('0,-70 -22,-26 22,-26', '#059669', 0, 'opacity=".7"')}${PG('0,-52 -26,-4 26,-4', '#047857', 0, 'opacity=".78"')}${PG('0,-30 -30,24 30,24', '#065f46', 0, 'opacity=".85"')}</g>`).join('') +
          N('M70,0 L100,0 L70,200 L20,200Z', '#fffbe0', 0.22) + N('M120,0 L140,0 L160,200 L110,200Z', '#fffbe0', 0.16) + dots([[50, 120], [90, 90], [140, 110], [120, 150], [60, 60]], '#fef08a', 2, 0.95) + N('M0,168 Q100,150 200,168 L200,200 L0,200Z', '#064e3b', 0.9);
        break;
      case 'cyber':
        scene = `<rect width="200" height="200" fill="${multi([[0, '#1e1b4b'], [0.6, '#581c87'], [1, '#0f172a']])}"/>` + C(100, 96, 40, K.lin('#fde047', '#ec4899'), 'opacity=".92"') + [78, 86, 94, 102, 110].map((y, i) => `<rect x="56" y="${y}" width="88" height="${1.2 + i * 0.5}" fill="#581c87"/>`).join('') +
          [[20, 100, 16], [40, 92, 22], [150, 96, 18], [168, 88, 26]].map(([x, y, h]) => `<rect x="${x - 7}" y="${y + 30 - h}" width="14" height="${h + 80}" fill="#0b1020" stroke="#22d3ee" stroke-width=".8" opacity=".9"/>`).join('') +
          `<rect x="0" y="136" width="200" height="70" fill="#0b1020"/>` + [-80, -40, 0, 40, 80, 120, 160, 200, 240, 280].map((x) => L(`M${100 + (x - 100) * 0.12},136 L${x},200`, '#22d3ee', 0.9, 0.55)).join('') + [144, 152, 164, 180].map((y) => L(`M0,${y} L200,${y}`, '#ec4899', 0.9, 0.5)).join('');
        break;
      case 'sakura_bg':
        scene = `<rect width="200" height="200" fill="${multi([[0, '#fff1f2'], [1, '#fbcfe8']])}"/>` + L('M210,20 Q150,34 120,24 Q96,16 70,26', '#7c2d12', 5) + L('M150,28 Q140,50 120,56', '#7c2d12', 3) +
          [[70, 26], [96, 18], [120, 24], [140, 30], [118, 54], [160, 28], [182, 22]].map(([x, y], i) => `<g transform="translate(${x},${y}) rotate(${i * 40}) scale(${0.9 + (i % 3) * 0.2})">${[0, 72, 144, 216, 288].map((a) => `<path d="M0,0 Q-5,-5 -3,-9 L0,-7 L3,-9 Q5,-5 0,0Z" transform="rotate(${a})" fill="#fbcfe8" stroke="#ec4899" stroke-width=".6"/>`).join('')}<circle r="1.6" fill="#fde047"/></g>`).join('') +
          [[40, 110, 5], [60, 150, 4], [150, 120, 5], [170, 160, 4], [100, 170, 3], [30, 70, 4]].map(([x, y, r], i) => E(x, y, r, r * 0.6, '#f9a8d4', `opacity=".85" transform="rotate(${i * 50} ${x} ${y})"`)).join('');
        break;
      case 'gold': {
        const rays = Array.from({ length: 12 }, (_, i) => `<polygon points="100,98 ${100 + 150 * Math.cos((i * 30 - 6) * Math.PI / 180)},${98 + 150 * Math.sin((i * 30 - 6) * Math.PI / 180)} ${100 + 150 * Math.cos((i * 30 + 6) * Math.PI / 180)},${98 + 150 * Math.sin((i * 30 + 6) * Math.PI / 180)}" fill="#fff7ad" opacity=".38"/>`).join('');
        scene = `<rect width="200" height="200" fill="${K.rad('#fffbeb', '#f59e0b', 0.5, 0.45, 0.8)}"/>` + rays + star(36, 50, 5, '#fff') + star(166, 60, 4, '#fff') + star(150, 150, 5, '#fff') + star(42, 140, 4, '#fff') + dots([[70, 30], [130, 34], [180, 110], [20, 100]], '#fff', 2);
        break;
      }
      default:
        scene = `<rect width="200" height="200" fill="${multi([[0, '#eef2ff'], [1, '#c7d2fe']])}"/>` + [[50, 50, 22], [150, 40, 18], [160, 130, 24], [34, 140, 18]].map(([x, y, r]) => E(x, y, r, r * 0.46, '#fff', 'opacity=".75"') + E(x + r * 0.5, y - r * 0.2, r * 0.6, r * 0.4, '#fff', 'opacity=".75"')).join('') +
          dots([[100, 30], [70, 80], [130, 70]], '#fff', 1.6, 0.8);
    }
    let moodLayer = '';
    if (mood === 'happy') moodLayer = N('M0,0 H200 V200 H0Z', '#bbf7d0', 0.32);
    if (mood === 'sad') moodLayer = N('M0,0 H200 V200 H0Z', '#334155', 0.42) + [20, 50, 80, 110, 140, 170].map((x, i) => L(`M${x},${10 + (i % 3) * 14} L${x - 6},${30 + (i % 3) * 14}`, '#bae6fd', 1.2, 0.7)).join('');
    return `<g clip-path="${clipId}">${scene}${moodLayer}</g>` + C(100, 98, 88, 'none', 'stroke="rgba(255,255,255,0.75)" stroke-width="2.5"');
  }

  function overlaySvg(mood) {
    if (mood === 'happy') {
      const conf = [[22, 40, '#f43f5e'], [170, 36, '#22d3ee'], [34, 128, '#fde047'], [166, 120, '#a78bfa'], [14, 82, '#34d399'], [186, 84, '#fb923c']];
      return conf.map(([x, y, col], i) => `<rect x="${x}" y="${y}" width="6" height="3" rx="1" fill="${col}" transform="rotate(${i * 37} ${x + 3} ${y + 1.5})"/>`).join('') + star(26, 62, 5, '#fde047') + star(176, 58, 4.4, '#f9a8d4');
    }
    if (mood === 'sad') {
      return `<g>${E(38, 30, 22, 9, '#94a3b8')}${C(28, 26, 9, '#94a3b8')}${C(44, 24, 11, '#a3b1c6')}${[26, 38, 50].map((x) => L(`M${x},44 L${x - 3},54`, '#7dd3fc', 2)).join('')}</g>`;
    }
    return '';
  }

  function build(c, mood, uid) {
    const K = A.makeCtx(c, uid);
    const skin = A.skinBase(K);
    const hr = A.hair(K);
    const acc = A.accessories(K);
    const out = A.outfit(K, mood);
    const head = acc.behind + hr.back + skin.ears + skin.face + A.faceSvg(K, mood) + hr.front + acc.top;
    const parts = {
      bg: bgSvg(K, mood),
      wings: wingsSvg(K),
      arms: out.arms,
      neck: skin.neck,
      outfit: out.outfit,
      head,
      pet: petSvg(K),
      overlay: overlaySvg(mood),
    };
    return { defs: K.defs.join(''), ...parts };
  }

  Object.assign(A, { build });
})();
