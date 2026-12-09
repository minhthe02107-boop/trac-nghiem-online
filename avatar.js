/**
 * Kugutu-inspired Rigged 2D SVG Character & Fireworks Engine
 * Detailed anime/Avatar-Musik style with selectable Face, Hair, Outfits, Accessories, Wings & Pets.
 */
(() => {
  const DEFAULT_AVATAR = {
    skin: '#fbd3b6',
    faceStyle: 'cute',
    hairStyle: 'short',
    hairColor: '#2d2424',
    outfit: 'hoodie',
    outfitColor: '#4f46e5',
    accessory: 'headphones',
    wing: 'none',
    pet: 'none',
    fireworks: true,
  };

  const CHEER_MESSAGES = [
    'Cố lên bạn ơi! 💪',
    'Bạn làm tốt lắm, tiếp tục nhé! ✨',
    'Bình tĩnh đọc kỹ đề nha 📚',
    'Sắp xong rồi, giữ vững phong độ! 🔥',
  ];

  const HAPPY_MESSAGES = [
    'Tuyệt vời! Chính xác luôn! 🎉',
    'Quá đỉnh! Tiếp tục phát huy! ✨',
    'Chuẩn không cần chỉnh! 👏',
    'Xuất sắc! +1 điểm tự tin! 🌟',
  ];

  const SAD_MESSAGES = [
    'Tiếc quá! Nhớ đáp án đúng nha 💙',
    'Không sao đâu, câu sau lấy lại phong độ! 💪',
    'Suýt nữa đúng rồi, cố lên nhé! 🌱',
  ];

  function loadAvatarConfig(username) {
    const key = `quiz_avatar_v1_${username || 'default'}`;
    try {
      const raw = localStorage.getItem(key);
      if (raw) return { ...DEFAULT_AVATAR, ...JSON.parse(raw) };
    } catch {
      // ignore
    }
    return { ...DEFAULT_AVATAR };
  }

  function saveAvatarConfig(username, cfg) {
    const key = `quiz_avatar_v1_${username || 'default'}`;
    try {
      localStorage.setItem(key, JSON.stringify(cfg));
    } catch {
      // ignore
    }
  }

  function renderAvatarSVG(cfg, mood = 'idle') {
    const c = { ...DEFAULT_AVATAR, ...cfg };

    // 1. Back Wings (9 detailed styles)
    let wingSvg = '';
    if (c.wing === 'angel') {
      wingSvg = `
        <g class="av-rig-wings">
          <path d="M56,144 Q10,98 18,66 Q44,82 62,122 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" />
          <path d="M52,148 Q18,128 24,104 Q44,114 60,136 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
          <path d="M54,158 Q28,150 32,132 Q48,136 62,148 Z" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.2" />
          <path d="M144,144 Q190,98 182,66 Q156,82 138,122 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" />
          <path d="M148,148 Q182,128 176,104 Q156,114 140,136 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
          <path d="M146,158 Q172,150 168,132 Q152,136 138,148 Z" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.2" />
        </g>
      `;
    } else if (c.wing === 'devil') {
      wingSvg = `
        <g class="av-rig-wings">
          <path d="M58,144 L12,92 L30,122 L18,138 L46,144 L36,156 L58,150 Z" fill="#334155" stroke="#0f172a" stroke-width="2" />
          <path d="M56,144 L24,108" stroke="#64748b" stroke-width="1.5" />
          <path d="M142,144 L188,92 L170,122 L182,138 L154,144 L164,156 L142,150 Z" fill="#334155" stroke="#0f172a" stroke-width="2" />
          <path d="M144,144 L176,108" stroke="#64748b" stroke-width="1.5" />
        </g>
      `;
    } else if (c.wing === 'butterfly') {
      wingSvg = `
        <g class="av-rig-wings" opacity="0.92">
          <ellipse cx="36" cy="110" rx="22" ry="28" transform="rotate(-22 36 110)" fill="#f472b6" stroke="#db2777" stroke-width="2" />
          <circle cx="34" cy="106" r="7" fill="#fbcfe8" opacity="0.7" />
          <ellipse cx="42" cy="146" rx="16" ry="18" transform="rotate(15 42 146)" fill="#c084fc" stroke="#9333ea" stroke-width="2" />
          <ellipse cx="164" cy="110" rx="22" ry="28" transform="rotate(22 164 110)" fill="#f472b6" stroke="#db2777" stroke-width="2" />
          <circle cx="166" cy="106" r="7" fill="#fbcfe8" opacity="0.7" />
          <ellipse cx="158" cy="146" rx="16" ry="18" transform="rotate(-15 158 146)" fill="#c084fc" stroke="#9333ea" stroke-width="2" />
        </g>
      `;
    } else if (c.wing === 'dragon') {
      wingSvg = `
        <g class="av-rig-wings">
          <path d="M58,144 L10,82 L26,118 L14,142 L44,146 L34,162 L60,152 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2" />
          <path d="M56,142 L18,96 M56,146 L26,136" stroke="#fbbf24" stroke-width="2" />
          <path d="M142,144 L190,82 L174,118 L186,142 L156,146 L166,162 L140,152 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2" />
          <path d="M144,142 L182,96 M144,146 L174,136" stroke="#fbbf24" stroke-width="2" />
        </g>
      `;
    } else if (c.wing === 'fairy') {
      wingSvg = `
        <g class="av-rig-wings" opacity="0.82">
          <path d="M60,136 Q10,80 22,68 Q46,72 64,126 Z" fill="#67e8f9" stroke="#06b6d4" stroke-width="2" />
          <path d="M58,144 Q18,140 26,162 Q46,160 62,148 Z" fill="#a5b4fc" stroke="#6366f1" stroke-width="1.8" />
          <path d="M140,136 Q190,80 178,68 Q154,72 136,126 Z" fill="#67e8f9" stroke="#06b6d4" stroke-width="2" />
          <path d="M142,144 Q182,140 174,162 Q154,160 138,148 Z" fill="#a5b4fc" stroke="#6366f1" stroke-width="1.8" />
        </g>
      `;
    } else if (c.wing === 'cyber') {
      wingSvg = `
        <g class="av-rig-wings">
          <polygon points="60,136 14,94 24,110 56,144" fill="#0f172a" stroke="#22d3ee" stroke-width="2" />
          <polygon points="56,146 18,130 26,144 58,154" fill="#0f172a" stroke="#a855f7" stroke-width="2" />
          <polygon points="140,136 186,94 176,110 144,144" fill="#0f172a" stroke="#22d3ee" stroke-width="2" />
          <polygon points="144,146 182,130 174,144 142,154" fill="#0f172a" stroke="#a855f7" stroke-width="2" />
        </g>
      `;
    } else if (c.wing === 'cape') {
      wingSvg = `
        <g class="av-rig-wings">
          <path d="M60,136 L22,188 L178,188 L140,136 Z" fill="#dc2626" stroke="#991b1b" stroke-width="2" />
          <path d="M74,136 L58,188" stroke="#991b1b" stroke-width="1.5" opacity="0.4" />
          <path d="M126,136 L142,188" stroke="#991b1b" stroke-width="1.5" opacity="0.4" />
          <circle cx="72" cy="140" r="4" fill="#fbbf24" />
          <circle cx="128" cy="140" r="4" fill="#fbbf24" />
        </g>
      `;
    } else if (c.wing === 'cloak') {
      wingSvg = `
        <g class="av-rig-wings">
          <path d="M58,134 L18,188 L182,188 L142,134 Z" fill="#4c1d95" stroke="#2e1065" stroke-width="2" />
          <text x="36" y="176" font-size="11" fill="#fde047">✦</text>
          <text x="152" y="172" font-size="11" fill="#fde047">✦</text>
        </g>
      `;
    }

    // 2. Hair back layer + side locks
    let hairBack = '';
    if (c.hairStyle === 'long') {
      hairBack = `
        <path d="M48,62 Q40,118 50,152 Q72,146 76,134 L124,134 Q128,146 150,152 Q160,118 152,62 Z" fill="${c.hairColor}" />
        <path d="M52,110 Q48,132 54,146" fill="none" stroke="#000000" stroke-width="2" opacity="0.15" />
        <path d="M148,110 Q152,132 146,146" fill="none" stroke="#000000" stroke-width="2" opacity="0.15" />
      `;
    } else if (c.hairStyle === 'bob') {
      hairBack = `
        <path d="M50,60 Q44,104 58,124 Q74,122 80,114 L120,114 Q126,122 142,124 Q156,104 150,60 Z" fill="${c.hairColor}" />
      `;
    } else if (c.hairStyle === 'ponytail') {
      hairBack = `
        <path d="M138,52 Q176,56 168,118 Q154,122 144,96 Z" fill="${c.hairColor}" />
        <circle cx="140" cy="58" r="5" fill="#f43f5e" />
      `;
    } else if (c.hairStyle === 'twintails') {
      hairBack = `
        <path d="M58,54 Q24,78 32,132 Q48,134 56,96 Z" fill="${c.hairColor}" />
        <path d="M142,54 Q176,78 168,132 Q152,134 144,96 Z" fill="${c.hairColor}" />
        <circle cx="54" cy="60" r="6" fill="#f43f5e" stroke="#ffffff" stroke-width="1.5" />
        <circle cx="146" cy="60" r="6" fill="#f43f5e" stroke="#ffffff" stroke-width="1.5" />
      `;
    } else if (c.hairStyle === 'curly') {
      hairBack = `
        <circle cx="50" cy="84" r="16" fill="${c.hairColor}" />
        <circle cx="150" cy="84" r="16" fill="${c.hairColor}" />
        <circle cx="54" cy="108" r="15" fill="${c.hairColor}" />
        <circle cx="146" cy="108" r="15" fill="${c.hairColor}" />
        <circle cx="62" cy="126" r="11" fill="${c.hairColor}" />
        <circle cx="138" cy="126" r="11" fill="${c.hairColor}" />
      `;
    } else if (c.hairStyle === 'wolfcut') {
      hairBack = `
        <path d="M50,66 L42,114 L56,108 L52,138 L74,124 L126,124 L148,138 L144,108 L158,114 L150,66 Z" fill="${c.hairColor}" />
      `;
    }

    // 3. Hair front layer (layered bangs + side strands + cel highlight)
    let hairFront = '';
    if (c.hairStyle === 'short') {
      hairFront = `
        <path d="M55,78 Q56,30 100,28 Q144,30 145,78 Q136,56 122,62 Q112,48 100,60 Q88,48 78,62 Q64,56 55,78 Z" fill="${c.hairColor}" />
        <path d="M72,44 Q100,36 128,44" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.24" />
      `;
    } else if (c.hairStyle === 'spiky') {
      hairFront = `
        <path d="M55,76 L58,42 L74,52 L86,24 L100,48 L116,24 L128,50 L144,42 L145,76 Q130,56 116,62 L100,48 L84,62 Q70,56 55,76 Z" fill="${c.hairColor}" />
      `;
    } else if (c.hairStyle === 'undercut') {
      hairFront = `
        <path d="M58,72 Q60,26 104,24 Q144,28 142,68 Q126,42 104,46 L94,58 Q74,48 58,72 Z" fill="${c.hairColor}" />
        <path d="M78,38 Q106,30 128,40" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.22" />
      `;
    } else if (c.hairStyle === 'curly') {
      hairFront = `
        <circle cx="70" cy="46" r="16" fill="${c.hairColor}" />
        <circle cx="100" cy="38" r="19" fill="${c.hairColor}" />
        <circle cx="130" cy="46" r="16" fill="${c.hairColor}" />
        <circle cx="58" cy="62" r="11" fill="${c.hairColor}" />
        <circle cx="142" cy="62" r="11" fill="${c.hairColor}" />
      `;
    } else if (c.hairStyle === 'wolfcut') {
      hairFront = `
        <path d="M54,82 Q58,30 100,28 Q142,30 146,82 Q134,54 120,64 L104,46 L88,64 Q70,52 54,82 Z" fill="${c.hairColor}" />
        <path d="M54,76 Q52,102 62,114 Q62,92 60,76 Z" fill="${c.hairColor}" />
        <path d="M146,76 Q148,102 138,114 Q138,92 140,76 Z" fill="${c.hairColor}" />
      `;
    } else {
      hairFront = `
        <path d="M54,78 Q56,30 100,28 Q144,30 146,78 Q132,54 116,60 Q100,50 84,60 Q68,54 54,78 Z" fill="${c.hairColor}" />
        <path d="M55,74 Q54,96 62,108 Q62,88 60,74 Z" fill="${c.hairColor}" />
        <path d="M145,74 Q146,96 138,108 Q138,88 140,74 Z" fill="${c.hairColor}" />
        <path d="M74,43 Q100,35 126,43" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.24" />
      `;
    }

    // 4. Detailed Outfits
    let outfitSvg = '';
    if (c.outfit === 'hoodie') {
      outfitSvg = `
        <path d="M50,188 Q54,134 100,134 Q146,134 150,188 Z" fill="${c.outfitColor}" />
        <path d="M68,138 Q100,158 132,138 L124,154 Q100,166 76,154 Z" fill="#000000" opacity="0.16" />
        <path d="M74,172 L126,172 L130,188 L70,188 Z" fill="#ffffff" opacity="0.15" />
        <line x1="90" y1="154" x2="90" y2="176" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" />
        <line x1="110" y1="154" x2="110" y2="176" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" />
        <circle cx="90" cy="177" r="2.2" fill="#e2e8f0" />
        <circle cx="110" cy="177" r="2.2" fill="#e2e8f0" />
      `;
    } else if (c.outfit === 'suit') {
      outfitSvg = `
        <path d="M48,188 Q54,134 100,134 Q146,134 152,188 Z" fill="${c.outfitColor}" />
        <polygon points="82,136 100,176 118,136" fill="#ffffff" />
        <polygon points="74,136 86,158 80,162 88,176 70,148" fill="#000000" opacity="0.14" />
        <polygon points="126,136 114,158 120,162 112,176 130,148" fill="#000000" opacity="0.14" />
        <polygon points="96,142 104,142 102,176 98,176" fill="#ef4444" />
        <rect x="118" y="164" width="14" height="4" rx="1" fill="#ffffff" opacity="0.85" />
      `;
    } else if (c.outfit === 'tshirt') {
      outfitSvg = `
        <path d="M52,188 Q56,136 100,136 Q144,136 148,188 Z" fill="${c.outfitColor}" />
        <path d="M80,136 Q100,152 120,136" fill="none" stroke="#ffffff" stroke-width="3.5" opacity="0.8" />
        <path d="M54,162 L66,156" stroke="#ffffff" stroke-width="3" opacity="0.5" />
        <path d="M146,162 L134,156" stroke="#ffffff" stroke-width="3" opacity="0.5" />
        <circle cx="100" cy="166" r="8" fill="#ffffff" opacity="0.28" />
        <text x="95" y="170" font-size="10" fill="#ffffff" font-weight="bold">★</text>
      `;
    } else if (c.outfit === 'astro') {
      outfitSvg = `
        <path d="M48,188 Q52,134 100,134 Q148,134 152,188 Z" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2" />
        <ellipse cx="100" cy="140" rx="28" ry="8" fill="none" stroke="#94a3b8" stroke-width="3" />
        <rect x="78" y="152" width="44" height="22" rx="5" fill="${c.outfitColor}" />
        <circle cx="88" cy="163" r="3" fill="#ffffff" />
        <circle cx="100" cy="163" r="3" fill="#fde047" />
        <circle cx="112" cy="163" r="3" fill="#34d399" />
      `;
    } else if (c.outfit === 'idol') {
      outfitSvg = `
        <path d="M50,188 Q54,134 100,134 Q146,134 150,188 Z" fill="${c.outfitColor}" />
        <polygon points="100,144 104,154 114,154 106,160 109,170 100,164 91,170 94,160 86,154 96,154" fill="#fde047" />
        <path d="M70,138 Q100,156 130,138" fill="none" stroke="#fde047" stroke-width="3" />
        <circle cx="72" cy="146" r="3" fill="#fde047" />
        <circle cx="128" cy="146" r="3" fill="#fde047" />
      `;
    } else if (c.outfit === 'uniform') {
      outfitSvg = `
        <path d="M50,188 Q54,134 100,134 Q146,134 150,188 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" />
        <polygon points="72,134 100,164 128,134" fill="${c.outfitColor}" />
        <polyline points="76,136 100,160 124,136" fill="none" stroke="#ffffff" stroke-width="2" />
        <path d="M90,158 L100,174 L110,158 L100,162 Z" fill="#ef4444" />
      `;
    } else if (c.outfit === 'ninja') {
      outfitSvg = `
        <path d="M48,188 Q54,134 100,134 Q146,134 152,188 Z" fill="#1e293b" />
        <path d="M74,136 Q100,152 126,136 L122,148 Q100,158 78,148 Z" fill="${c.outfitColor}" />
        <line x1="68" y1="146" x2="132" y2="184" stroke="${c.outfitColor}" stroke-width="6" />
        <line x1="132" y1="146" x2="68" y2="184" stroke="${c.outfitColor}" stroke-width="6" />
        <circle cx="100" cy="165" r="5" fill="#cbd5e1" />
      `;
    } else if (c.outfit === 'kimono') {
      outfitSvg = `
        <path d="M50,188 Q54,134 100,134 Q146,134 150,188 Z" fill="${c.outfitColor}" />
        <polygon points="76,136 100,168 124,136" fill="#ffffff" />
        <line x1="78" y1="136" x2="106" y2="172" stroke="${c.outfitColor}" stroke-width="4" />
        <rect x="64" y="168" width="72" height="14" rx="3" fill="#fde047" stroke="#eab308" stroke-width="1.5" />
      `;
    } else if (c.outfit === 'jacket') {
      outfitSvg = `
        <path d="M48,188 Q52,134 100,134 Q148,134 152,188 Z" fill="${c.outfitColor}" />
        <polygon points="82,136 100,188 118,136" fill="#ffffff" />
        <line x1="82" y1="136" x2="82" y2="188" stroke="#1e293b" stroke-width="2" opacity="0.25" />
        <line x1="118" y1="136" x2="118" y2="188" stroke="#1e293b" stroke-width="2" opacity="0.25" />
        <rect x="64" y="162" width="12" height="16" rx="3" fill="#000000" opacity="0.18" />
        <rect x="124" y="162" width="12" height="16" rx="3" fill="#000000" opacity="0.18" />
      `;
    }

    // 5. Accessories
    let accSvg = '';
    if (c.accessory === 'glasses') {
      accSvg = `
        <g stroke="#1e293b" stroke-width="2.6" fill="rgba(255,255,255,0.2)">
          <rect x="68" y="74" width="27" height="20" rx="6" />
          <rect x="105" y="74" width="27" height="20" rx="6" />
          <line x1="95" y1="84" x2="105" y2="84" />
        </g>
      `;
    } else if (c.accessory === 'sunglasses') {
      accSvg = `
        <g stroke="#0f172a" stroke-width="2.5" fill="#0f172a">
          <rect x="67" y="74" width="28" height="20" rx="6" />
          <rect x="105" y="74" width="28" height="20" rx="6" />
          <line x1="95" y1="83" x2="105" y2="83" stroke-width="3" />
          <line x1="73" y1="79" x2="81" y2="88" stroke="#ffffff" stroke-width="2" opacity="0.55" />
          <line x1="111" y1="79" x2="119" y2="88" stroke="#ffffff" stroke-width="2" opacity="0.55" />
        </g>
      `;
    } else if (c.accessory === 'cap') {
      accSvg = `
        <path d="M56,56 Q62,22 100,22 Q138,22 144,56 Z" fill="${c.outfitColor}" />
        <path d="M52,56 Q100,46 156,58 Q132,64 52,56 Z" fill="#1e293b" opacity="0.88" />
        <circle cx="100" cy="39" r="5" fill="#fde047" />
      `;
    } else if (c.accessory === 'beanie') {
      accSvg = `
        <path d="M56,58 Q62,20 100,20 Q138,20 144,58 Z" fill="${c.outfitColor}" />
        <rect x="54" y="50" width="92" height="14" rx="7" fill="#1e293b" opacity="0.25" />
        <circle cx="100" cy="18" r="8" fill="${c.outfitColor}" />
      `;
    } else if (c.accessory === 'headphones') {
      accSvg = `
        <path d="M52,84 Q50,24 100,24 Q150,24 148,84" fill="none" stroke="#334155" stroke-width="6" stroke-linecap="round" />
        <rect x="43" y="70" width="13" height="30" rx="6" fill="${c.outfitColor}" />
        <rect x="144" y="70" width="13" height="30" rx="6" fill="${c.outfitColor}" />
        <circle cx="49" cy="85" r="3" fill="#ffffff" opacity="0.7" />
        <circle cx="151" cy="85" r="3" fill="#ffffff" opacity="0.7" />
      `;
    } else if (c.accessory === 'catears') {
      accSvg = `
        <polygon points="62,48 68,18 88,40" fill="#1e293b" />
        <polygon points="66,44 70,24 83,39" fill="#f472b6" />
        <polygon points="138,48 132,18 112,40" fill="#1e293b" />
        <polygon points="134,44 130,24 117,39" fill="#f472b6" />
      `;
    } else if (c.accessory === 'crown') {
      accSvg = `
        <polygon points="74,40 80,18 92,31 100,14 108,31 120,18 126,40" fill="#fbbf24" stroke="#d97706" stroke-width="2" />
        <circle cx="100" cy="31" r="3" fill="#ef4444" />
        <circle cx="85" cy="33" r="2.2" fill="#3b82f6" />
        <circle cx="115" cy="33" r="2.2" fill="#3b82f6" />
      `;
    } else if (c.accessory === 'halo') {
      accSvg = `<ellipse cx="100" cy="18" rx="28" ry="7" fill="none" stroke="#fbbf24" stroke-width="4" />`;
    } else if (c.accessory === 'mask') {
      accSvg = `
        <path d="M72,96 Q100,92 128,96 L124,120 Q100,128 76,120 Z" fill="#1e293b" />
        <line x1="60" y1="92" x2="74" y2="100" stroke="#475569" stroke-width="2" />
        <line x1="140" y1="92" x2="126" y2="100" stroke="#475569" stroke-width="2" />
      `;
    } else if (c.accessory === 'flower') {
      accSvg = `<text x="126" y="54" font-size="24">🌸</text>`;
    } else if (c.accessory === 'ribbon') {
      accSvg = `<text x="84" y="34" font-size="26">🎀</text>`;
    } else if (c.accessory === 'bandaid') {
      accSvg = `
        <rect x="116" y="94" width="16" height="7" rx="3" transform="rotate(-15 124 97)" fill="#fed7aa" stroke="#ea580c" stroke-width="1" />
      `;
    } else if (c.accessory === 'witch') {
      accSvg = `
        <g>
          <ellipse cx="100" cy="48" rx="46" ry="9" fill="#312e81" stroke="#1e1b4b" stroke-width="2" />
          <polygon points="74,46 102,4 126,46" fill="#312e81" stroke="#1e1b4b" stroke-width="2" />
          <rect x="78" y="38" width="44" height="6" rx="2" fill="#f59e0b" />
        </g>
      `;
    } else if (c.accessory === 'bunny_ears') {
      accSvg = `
        <g>
          <ellipse cx="78" cy="24" rx="8" ry="22" transform="rotate(-10 78 24)" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" />
          <ellipse cx="78" cy="24" rx="4" ry="14" transform="rotate(-10 78 24)" fill="#fbcfe8" />
          <ellipse cx="122" cy="24" rx="8" ry="22" transform="rotate(10 122 24)" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" />
          <ellipse cx="122" cy="24" rx="4" ry="14" transform="rotate(10 122 24)" fill="#fbcfe8" />
        </g>
      `;
    } else if (c.accessory === 'monocle') {
      accSvg = `
        <g>
          <circle cx="118" cy="85" r="13" fill="rgba(255,255,255,0.2)" stroke="#d97706" stroke-width="2.6" />
          <path d="M130,90 Q136,112 130,134" fill="none" stroke="#d97706" stroke-width="1.6" stroke-dasharray="2,2" />
        </g>
      `;
    } else if (c.accessory === 'scouter') {
      accSvg = `
        <g>
          <rect x="104" y="75" width="30" height="18" rx="4" fill="rgba(34,211,238,0.35)" stroke="#06b6d4" stroke-width="2" />
          <rect x="134" y="78" width="10" height="14" rx="2" fill="#334155" />
          <line x1="108" y1="84" x2="128" y2="84" stroke="#67e8f9" stroke-width="1.5" />
        </g>
      `;
    }

    // 6. Face styles + Mood reactions
    let faceSvg = '';
    let moodOverlay = '';
    if (mood === 'happy') {
      faceSvg = `
        <path d="M72,85 Q82,72 92,85" fill="none" stroke="#1e293b" stroke-width="3.6" stroke-linecap="round" />
        <path d="M108,85 Q118,72 128,85" fill="none" stroke="#1e293b" stroke-width="3.6" stroke-linecap="round" />
        <ellipse cx="68" cy="96" rx="8" ry="4.5" fill="#fb7185" opacity="0.65" />
        <ellipse cx="132" cy="96" rx="8" ry="4.5" fill="#fb7185" opacity="0.65" />
        <path class="av-rig-mouth" d="M82,102 Q100,124 118,102 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2" />
        <path d="M89,110 Q100,118 111,110" fill="#fda4af" />
      `;
      moodOverlay = `
        <text x="16" y="48" font-size="22">🎉</text>
        <text x="158" y="44" font-size="22">✨</text>
        <text x="162" y="96" font-size="18">💖</text>
      `;
    } else if (mood === 'sad') {
      faceSvg = `
        <line x1="70" y1="78" x2="88" y2="70" stroke="#1e293b" stroke-width="3" stroke-linecap="round" />
        <line x1="130" y1="78" x2="112" y2="70" stroke="#1e293b" stroke-width="3" stroke-linecap="round" />
        <ellipse cx="82" cy="86" rx="7.5" ry="8" fill="#ffffff" stroke="#1e293b" stroke-width="1.8" />
        <ellipse cx="118" cy="86" rx="7.5" ry="8" fill="#ffffff" stroke="#1e293b" stroke-width="1.8" />
        <g class="av-rig-pupils">
          <circle cx="82" cy="88" r="4.6" fill="#1e293b" />
          <circle cx="84" cy="86" r="1.6" fill="#ffffff" />
          <circle cx="118" cy="88" r="4.6" fill="#1e293b" />
          <circle cx="120" cy="86" r="1.6" fill="#ffffff" />
        </g>
        <path d="M74,95 Q68,108 74,114 Q80,108 74,95 Z" fill="#38bdf8" />
        <path d="M126,95 Q120,108 126,114 Q132,108 126,95 Z" fill="#38bdf8" />
        <path class="av-rig-mouth" d="M85,114 Q100,100 115,114" fill="none" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round" />
      `;
      moodOverlay = `
        <text x="18" y="44" font-size="22">🌧️</text>
        <text x="156" y="54" font-size="20">💧</text>
      `;
    } else {
      // Idle face customized by faceStyle
      const f = c.faceStyle || 'cute';
      if (f === 'cool') {
        faceSvg = `
          <line x1="72" y1="72" x2="91" y2="75" stroke="#1e293b" stroke-width="2.8" stroke-linecap="round" />
          <line x1="128" y1="72" x2="109" y2="75" stroke="#1e293b" stroke-width="2.8" stroke-linecap="round" />
          <g class="av-eyes">
            <rect x="73" y="79" width="18" height="10" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.8" />
            <rect x="109" y="79" width="18" height="10" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.8" />
            <g class="av-rig-pupils">
              <circle cx="82" cy="84" r="3.8" fill="#1e293b" />
              <circle cx="83.5" cy="82.5" r="1.3" fill="#ffffff" />
              <circle cx="118" cy="84" r="3.8" fill="#1e293b" />
              <circle cx="119.5" cy="82.5" r="1.3" fill="#ffffff" />
            </g>
          </g>
          <path class="av-rig-mouth" d="M90,108 Q103,112 113,103" fill="none" stroke="#1e293b" stroke-width="2.8" stroke-linecap="round" />
        `;
      } else if (f === 'wink') {
        faceSvg = `
          <g class="av-eyes">
            <ellipse cx="82" cy="85" rx="7.8" ry="8.8" fill="#ffffff" stroke="#1e293b" stroke-width="1.8" />
            <g class="av-rig-pupils">
              <circle cx="82" cy="85" r="4.8" fill="#1e293b" />
              <circle cx="84" cy="82.5" r="1.9" fill="#ffffff" />
            </g>
            <path d="M110,86 Q118,77 126,86" fill="none" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round" />
          </g>
          <ellipse cx="70" cy="96" rx="6.5" ry="3.5" fill="#fb7185" opacity="0.45" />
          <ellipse cx="130" cy="96" rx="6.5" ry="3.5" fill="#fb7185" opacity="0.45" />
          <path class="av-rig-mouth" d="M88,105 Q100,117 112,105" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round" />
        `;
      } else if (f === 'sparkle') {
        faceSvg = `
          <g class="av-eyes">
            <ellipse cx="82" cy="85" rx="8.2" ry="9.2" fill="#ffffff" stroke="#1e293b" stroke-width="1.8" />
            <ellipse cx="118" cy="85" rx="8.2" ry="9.2" fill="#ffffff" stroke="#1e293b" stroke-width="1.8" />
            <g class="av-rig-pupils">
              <circle cx="82" cy="85" r="5" fill="#4f46e5" />
              <circle cx="84" cy="82" r="2.2" fill="#ffffff" />
              <text x="78" y="88" font-size="6" fill="#fde047">✦</text>
              <circle cx="118" cy="85" r="5" fill="#4f46e5" />
              <circle cx="120" cy="82" r="2.2" fill="#ffffff" />
              <text x="114" y="88" font-size="6" fill="#fde047">✦</text>
            </g>
          </g>
          <ellipse cx="69" cy="96" rx="7" ry="4" fill="#fb7185" opacity="0.5" />
          <ellipse cx="131" cy="96" rx="7" ry="4" fill="#fb7185" opacity="0.5" />
          <path class="av-rig-mouth" d="M89,105 Q100,118 111,105 Z" fill="#fb7185" stroke="#1e293b" stroke-width="2" />
        `;
      } else if (f === 'catface') {
        faceSvg = `
          <g class="av-eyes">
            <ellipse cx="82" cy="85" rx="7.8" ry="8.8" fill="#ffffff" stroke="#1e293b" stroke-width="1.8" />
            <ellipse cx="118" cy="85" rx="7.8" ry="8.8" fill="#ffffff" stroke="#1e293b" stroke-width="1.8" />
            <g class="av-rig-pupils">
              <circle cx="82" cy="85" r="4.8" fill="#1e293b" />
              <circle cx="84" cy="82.5" r="1.9" fill="#ffffff" />
              <circle cx="118" cy="85" r="4.8" fill="#1e293b" />
              <circle cx="120" cy="82.5" r="1.9" fill="#ffffff" />
            </g>
          </g>
          <ellipse cx="70" cy="96" rx="6" ry="3.5" fill="#fb7185" opacity="0.4" />
          <ellipse cx="130" cy="96" rx="6" ry="3.5" fill="#fb7185" opacity="0.4" />
          <!-- :3 cat mouth -->
          <path class="av-rig-mouth" d="M88,106 Q94,113 100,106 Q106,113 112,106" fill="none" stroke="#1e293b" stroke-width="2.8" stroke-linecap="round" />
        `;
      } else {
        faceSvg = `
          <g class="av-eyes">
            <ellipse cx="82" cy="85" rx="7.8" ry="8.8" fill="#ffffff" stroke="#1e293b" stroke-width="1.8" />
            <ellipse cx="118" cy="85" rx="7.8" ry="8.8" fill="#ffffff" stroke="#1e293b" stroke-width="1.8" />
            <g class="av-rig-pupils">
              <circle cx="82" cy="85" r="4.8" fill="#1e293b" />
              <circle cx="84" cy="82.5" r="1.9" fill="#ffffff" />
              <circle cx="80" cy="87.5" r="1" fill="#ffffff" opacity="0.7" />
              <circle cx="118" cy="85" r="4.8" fill="#1e293b" />
              <circle cx="120" cy="82.5" r="1.9" fill="#ffffff" />
              <circle cx="116" cy="87.5" r="1" fill="#ffffff" opacity="0.7" />
            </g>
          </g>
          <ellipse cx="70" cy="96" rx="6" ry="3.5" fill="#fb7185" opacity="0.38" />
          <ellipse cx="130" cy="96" rx="6" ry="3.5" fill="#fb7185" opacity="0.38" />
          <path class="av-rig-mouth" d="M88,106 Q100,116 112,106" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round" />
        `;
      }
    }

    // 7. Arms
    const armsSvg =
      mood === 'happy'
        ? `
          <path d="M56,148 Q32,122 40,98" fill="none" stroke="${c.outfitColor}" stroke-width="12" stroke-linecap="round" />
          <circle cx="40" cy="96" r="7" fill="${c.skin}" />
          <path d="M144,148 Q168,122 160,98" fill="none" stroke="${c.outfitColor}" stroke-width="12" stroke-linecap="round" />
          <circle cx="160" cy="96" r="7" fill="${c.skin}" />
        `
        : '';

    // 8. Detailed SVG Mini Pets (animated .av-pet-group!)
    let petInner = '';
    if (c.pet === 'cat') {
      petInner = `
        <g transform="translate(148, 140)">
          <path d="M22,26 Q34,18 30,8" fill="none" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" />
          <ellipse cx="16" cy="30" rx="13" ry="11" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5" />
          <polygon points="6,14 9,3 15,11" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5" />
          <polygon points="26,14 23,3 17,11" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5" />
          <polygon points="8,12 10,6 13,11" fill="#fbcfe8" />
          <polygon points="24,12 22,6 19,11" fill="#fbcfe8" />
          <circle cx="16" cy="18" r="11" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5" />
          <circle cx="12" cy="17" r="1.9" fill="#1e293b" />
          <circle cx="20" cy="17" r="1.9" fill="#1e293b" />
          <ellipse cx="10" cy="20" rx="2" ry="1.2" fill="#fb7185" opacity="0.6" />
          <ellipse cx="22" cy="20" rx="2" ry="1.2" fill="#fb7185" opacity="0.6" />
          <path d="M14,21 Q16,23 18,21" fill="none" stroke="#1e293b" stroke-width="1.2" />
        </g>
      `;
    } else if (c.pet === 'dog') {
      petInner = `
        <g transform="translate(148, 140)">
          <ellipse cx="16" cy="30" rx="13" ry="11" fill="#f59e0b" stroke="#b45309" stroke-width="1.2" />
          <ellipse cx="5" cy="18" rx="4" ry="8" fill="#b45309" />
          <ellipse cx="27" cy="18" rx="4" ry="8" fill="#b45309" />
          <circle cx="16" cy="18" r="11" fill="#fbbf24" stroke="#b45309" stroke-width="1.2" />
          <ellipse cx="16" cy="22" rx="7" ry="5" fill="#fef3c7" />
          <circle cx="12" cy="16" r="1.8" fill="#1e293b" />
          <circle cx="20" cy="16" r="1.8" fill="#1e293b" />
          <circle cx="16" cy="20" r="2" fill="#1e293b" />
        </g>
      `;
    } else if (c.pet === 'rabbit') {
      petInner = `
        <g transform="translate(148, 136)">
          <ellipse cx="11" cy="10" rx="4" ry="10" fill="#ffffff" stroke="#94a3b8" stroke-width="1.4" />
          <ellipse cx="21" cy="10" rx="4" ry="10" fill="#ffffff" stroke="#94a3b8" stroke-width="1.4" />
          <ellipse cx="11" cy="10" rx="2" ry="6" fill="#fbcfe8" />
          <ellipse cx="21" cy="10" rx="2" ry="6" fill="#fbcfe8" />
          <ellipse cx="16" cy="34" rx="12" ry="10" fill="#ffffff" stroke="#94a3b8" stroke-width="1.4" />
          <circle cx="16" cy="23" r="10.5" fill="#ffffff" stroke="#94a3b8" stroke-width="1.4" />
          <circle cx="12" cy="22" r="1.7" fill="#ef4444" />
          <circle cx="20" cy="22" r="1.7" fill="#ef4444" />
          <ellipse cx="10" cy="25" rx="2" ry="1.2" fill="#fb7185" opacity="0.6" />
          <ellipse cx="22" cy="25" rx="2" ry="1.2" fill="#fb7185" opacity="0.6" />
        </g>
      `;
    } else if (c.pet === 'fox') {
      petInner = `
        <g transform="translate(146, 140)">
          <path d="M24,32 Q38,24 34,12 Q26,18 22,28 Z" fill="#f97316" />
          <circle cx="32" cy="14" r="4" fill="#ffffff" />
          <ellipse cx="16" cy="30" rx="12" ry="10" fill="#f97316" />
          <polygon points="6,14 9,2 15,12" fill="#f97316" />
          <polygon points="26,14 23,2 17,12" fill="#f97316" />
          <circle cx="16" cy="19" r="11" fill="#f97316" />
          <ellipse cx="16" cy="23" rx="8" ry="5" fill="#ffffff" />
          <circle cx="12" cy="17" r="1.7" fill="#1e293b" />
          <circle cx="20" cy="17" r="1.7" fill="#1e293b" />
          <circle cx="16" cy="21" r="1.8" fill="#1e293b" />
        </g>
      `;
    } else if (c.pet === 'panda') {
      petInner = `
        <g transform="translate(148, 140)">
          <circle cx="7" cy="10" r="4.5" fill="#1e293b" />
          <circle cx="25" cy="10" r="4.5" fill="#1e293b" />
          <ellipse cx="16" cy="30" rx="12" ry="10" fill="#ffffff" stroke="#94a3b8" stroke-width="1.4" />
          <circle cx="16" cy="18" r="11" fill="#ffffff" stroke="#94a3b8" stroke-width="1.4" />
          <ellipse cx="11" cy="17" rx="3.2" ry="4" fill="#1e293b" />
          <ellipse cx="21" cy="17" rx="3.2" ry="4" fill="#1e293b" />
          <circle cx="11.5" cy="16.5" r="1.2" fill="#ffffff" />
          <circle cx="20.5" cy="16.5" r="1.2" fill="#ffffff" />
          <circle cx="16" cy="21" r="1.8" fill="#1e293b" />
        </g>
      `;
    } else if (c.pet === 'dragon_pet') {
      petInner = `
        <g transform="translate(148, 138)">
          <polygon points="24,22 36,14 30,28" fill="#fbbf24" />
          <ellipse cx="16" cy="31" rx="12" ry="10" fill="#10b981" />
          <polygon points="9,10 11,2 14,9" fill="#fbbf24" />
          <polygon points="23,10 21,2 18,9" fill="#fbbf24" />
          <circle cx="16" cy="19" r="11" fill="#10b981" />
          <circle cx="12" cy="17" r="2" fill="#fef08a" />
          <circle cx="20" cy="17" r="2" fill="#fef08a" />
          <circle cx="12" cy="17" r="1" fill="#1e293b" />
          <circle cx="20" cy="17" r="1" fill="#1e293b" />
        </g>
      `;
    } else if (c.pet === 'ghost') {
      petInner = `
        <g transform="translate(148, 138)">
          <path d="M5,36 L5,20 Q5,6 16,6 Q27,6 27,20 L27,36 L22,32 L16,36 L10,32 Z" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5" />
          <circle cx="12" cy="18" r="2" fill="#1e293b" />
          <circle cx="20" cy="18" r="2" fill="#1e293b" />
          <ellipse cx="9.5" cy="22" rx="2" ry="1.2" fill="#fb7185" opacity="0.6" />
          <ellipse cx="22.5" cy="22" rx="2" ry="1.2" fill="#fb7185" opacity="0.6" />
        </g>
      `;
    } else if (c.pet === 'owl') {
      petInner = `
        <g transform="translate(148, 140)">
          <ellipse cx="16" cy="24" rx="12" ry="14" fill="#92400e" />
          <circle cx="11.5" cy="18" r="4.5" fill="#ffffff" />
          <circle cx="20.5" cy="18" r="4.5" fill="#ffffff" />
          <circle cx="11.5" cy="18" r="2" fill="#1e293b" />
          <circle cx="20.5" cy="18" r="2" fill="#1e293b" />
          <polygon points="14,22 18,22 16,26" fill="#fbbf24" />
        </g>
      `;
    } else if (c.pet === 'robot') {
      petInner = `
        <g transform="translate(148, 138)">
          <line x1="16" y1="8" x2="16" y2="2" stroke="#64748b" stroke-width="2" />
          <circle cx="16" cy="2" r="2.5" fill="#22d3ee" />
          <rect x="6" y="8" width="20" height="18" rx="5" fill="#cbd5e1" stroke="#475569" stroke-width="1.5" />
          <rect x="9" y="12" width="14" height="8" rx="2" fill="#0f172a" />
          <circle cx="13" cy="16" r="1.8" fill="#22d3ee" />
          <circle cx="19" cy="16" r="1.8" fill="#22d3ee" />
          <rect x="10" y="27" width="12" height="10" rx="3" fill="#94a3b8" />
        </g>
      `;
    }
    const petSvg = petInner ? `<g class="av-pet-group">${petInner}</g>` : '';

    const bgStart = mood === 'happy' ? '#dcfce7' : mood === 'sad' ? '#e2e8f0' : '#eef2ff';
    const bgEnd = mood === 'happy' ? '#bbf7d0' : mood === 'sad' ? '#cbd5e1' : '#e0e7ff';

    return `
      <svg viewBox="0 0 200 190" class="avatar-svg mood-${mood}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="avBgGrad-${mood}" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stop-color="${bgStart}" />
            <stop offset="100%" stop-color="${bgEnd}" />
          </radialGradient>
        </defs>
        <circle cx="100" cy="98" r="88" fill="url(#avBgGrad-${mood})" />
        <g class="av-body-group">
          ${wingSvg}
          ${armsSvg}
          ${outfitSvg}
          <rect x="88" y="122" width="24" height="20" rx="8" fill="${c.skin}" />
          <path d="M88,128 Q100,135 112,128 L112,122 L88,122 Z" fill="#000000" opacity="0.1" />
          <g class="av-rig-head">
            ${hairBack}
            <circle cx="58" cy="88" r="9" fill="${c.skin}" stroke="#1e293b" stroke-width="1.2" />
            <path d="M55,86 Q58,88 57,92" fill="none" stroke="#000000" stroke-width="1.2" opacity="0.22" />
            <circle cx="142" cy="88" r="9" fill="${c.skin}" stroke="#1e293b" stroke-width="1.2" />
            <path d="M145,86 Q142,88 143,92" fill="none" stroke="#000000" stroke-width="1.2" opacity="0.22" />
            <rect x="60" y="42" width="80" height="86" rx="38" fill="${c.skin}" stroke="#1e293b" stroke-width="1.4" />
            <path d="M98,95 Q100,98 102,96" fill="none" stroke="#000000" stroke-width="1.4" stroke-linecap="round" opacity="0.22" />
            ${faceSvg}
            ${hairFront}
            ${accSvg}
          </g>
        </g>
        ${petSvg}
        ${moodOverlay}
      </svg>
    `;
  }

  let gazeAttached = false;
  function attachGazeTracker() {
    if (gazeAttached) return;
    gazeAttached = true;
    document.addEventListener('pointermove', (e) => {
      const svgs = document.querySelectorAll('.avatar-svg');
      svgs.forEach((svg) => {
        const rect = svg.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / 360));
        const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / 360));
        svg.style.setProperty('--gaze-x', `${(nx * 3.2).toFixed(2)}px`);
        svg.style.setProperty('--gaze-y', `${(ny * 2.5).toFixed(2)}px`);
        svg.style.setProperty('--head-tilt', `${(nx * 4.5).toFixed(2)}deg`);
      });
    });
  }

  function launchFireworks() {
    let canvas = document.getElementById('fireworks-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'fireworks-canvas';
      canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;';
      document.body.appendChild(canvas);
    }
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#f43f5e'];
    const particles = [];

    const bursts = [
      { x: canvas.width * 0.3, y: canvas.height * 0.35 },
      { x: canvas.width * 0.68, y: canvas.height * 0.3 },
      { x: canvas.width * 0.5, y: canvas.height * 0.45 },
    ];

    bursts.forEach((b) => {
      for (let i = 0; i < 34; i++) {
        const angle = (Math.PI * 2 * i) / 34 + Math.random() * 0.2;
        const speed = 2.5 + Math.random() * 5.5;
        particles.push({
          x: b.x,
          y: b.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 2.5 + Math.random() * 3,
        });
      }
    });

    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.alpha -= 0.018;
        if (p.alpha > 0) {
          alive++;
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      if (alive > 0) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(frame);
  }

  function showFeedbackEffect(isCorrect, cardEl) {
    if (cardEl) {
      cardEl.classList.remove('fx-correct', 'fx-wrong');
      void cardEl.offsetWidth;
      cardEl.classList.add(isCorrect ? 'fx-correct' : 'fx-wrong');
    }

    const toast = document.createElement('div');
    toast.className = 'fx-floating-toast ' + (isCorrect ? 'is-happy' : 'is-sad');
    toast.textContent = isCorrect ? '🎉 Chính xác! Tuyệt vời!' : '😢 Tiếc quá, sai mất rồi!';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 1000);
  }

  attachGazeTracker();

  window.QuizAvatar = {
    DEFAULT_AVATAR,
    CHEER_MESSAGES,
    HAPPY_MESSAGES,
    SAD_MESSAGES,
    loadAvatarConfig,
    saveAvatarConfig,
    renderAvatarSVG,
    launchFireworks,
    showFeedbackEffect,
  };
})();
