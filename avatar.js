/**
 * 2D Animated Companion Avatar & 45fps Multi-Tech Aura Engine
 * Features: SVG Rigging, real-time mouse gaze tracking (lookAt), CSS 3D tilt,
 *           happy/sad quiz reactions, animated pets, multi-select accessories, and 45fps Aura particles.
 */
(() => {
  const DEFAULT_AVATAR = {
    skin: '#fbd3b6',
    faceStyle: 'cute',
    hairStyle: 'short',
    hairColor: '#2d2424',
    outfit: 'hoodie',
    outfitColor: '#4f46e5',
    accessories: ['headphones'],
    accessoryColor: '#4f46e5',
    wing: 'none',
    wingColor: '#ffffff',
    auras: ['sparkles'],
    auraColor: '#4f46e5',
    bgStyle: 'default',
    pet: 'none',
    animate: true,
    fireworks: true,
    correctFx: 'fireworks',
    wrongFx: 'rain',
  };

  function getAuraList(cfg) {
    if (Array.isArray(cfg?.auras)) return cfg.auras.filter((x) => x && x !== 'none');
    if (cfg?.aura && cfg.aura !== 'none') return [cfg.aura];
    return [];
  }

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
      if (raw) {
        const parsed = { ...DEFAULT_AVATAR, ...JSON.parse(raw) };
        if (!Array.isArray(parsed.accessories)) {
          parsed.accessories = parsed.accessory && parsed.accessory !== 'none' ? [parsed.accessory] : [];
        }
        if (!Array.isArray(parsed.auras)) {
          parsed.auras = parsed.aura && parsed.aura !== 'none' ? [parsed.aura] : [];
        }
        return parsed;
      }
    } catch {
      // ignore
    }
    return { ...DEFAULT_AVATAR, accessories: [...DEFAULT_AVATAR.accessories], auras: [...DEFAULT_AVATAR.auras] };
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

    const uid = `${mood}-${c.bgStyle}-${Math.random().toString(36).slice(2, 7)}`;

    const aCol = c.auraColor || '#4f46e5';
    const auraList = getAuraList(c);
    let auraSvg = '';
    if (auraList.includes('ring')) {
      auraSvg += `
        <g style="filter: drop-shadow(0 0 6px ${aCol});">
          <g class="av-aura-spin">
            <circle cx="100" cy="98" r="82" fill="none" stroke="${aCol}" stroke-width="2" stroke-dasharray="8 5" opacity="0.8" />
            <polygon points="100,16 171,139 29,139" fill="none" stroke="${aCol}" stroke-width="1.6" opacity="0.65" />
            <polygon points="100,180 171,57 29,57" fill="none" stroke="${aCol}" stroke-width="1.6" opacity="0.65" />
          </g>
          <g class="av-aura-spin-rev">
            <circle cx="100" cy="98" r="68" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 9" opacity="0.7" />
          </g>
        </g>
      `;
    }
    if (auraList.includes('magic_lotus')) {
      const petals = [0, 45, 90, 135, 180, 225, 270, 315]
        .map((ang) => `<ellipse cx="100" cy="36" rx="14" ry="32" transform="rotate(${ang} 100 98)" fill="none" stroke="${aCol}" stroke-width="1.6" opacity="0.7" />`)
        .join('');
      auraSvg += `
        <g style="filter: drop-shadow(0 0 6px ${aCol});">
          <g class="av-aura-spin">
            ${petals}
            <circle cx="100" cy="98" r="82" fill="none" stroke="${aCol}" stroke-width="2" opacity="0.65" />
          </g>
          <g class="av-aura-spin-rev">
            <circle cx="100" cy="98" r="56" fill="none" stroke="#fde047" stroke-width="1.6" stroke-dasharray="6 6" opacity="0.75" />
          </g>
        </g>
      `;
    }
    if (auraList.includes('magic_compass')) {
      auraSvg += `
        <g style="filter: drop-shadow(0 0 6px ${aCol});">
          <g class="av-aura-spin">
            <circle cx="100" cy="98" r="82" fill="none" stroke="${aCol}" stroke-width="3" stroke-dasharray="6 6" opacity="0.8" />
            <polygon points="100,12 108,88 186,98 108,108 100,184 92,108 14,98 92,88" fill="none" stroke="${aCol}" stroke-width="1.8" opacity="0.75" />
          </g>
          <g class="av-aura-spin-rev">
            <rect x="44" y="42" width="112" height="112" fill="none" stroke="#fde047" stroke-width="1.4" opacity="0.65" />
            <rect x="44" y="42" width="112" height="112" transform="rotate(45 100 98)" fill="none" stroke="${aCol}" stroke-width="1.4" opacity="0.65" />
          </g>
        </g>
      `;
    }
    if (auraList.includes('magic_moon')) {
      auraSvg += `
        <g style="filter: drop-shadow(0 0 7px ${aCol});">
          <g class="av-aura-spin">
            <circle cx="100" cy="98" r="80" fill="none" stroke="${aCol}" stroke-width="2" opacity="0.75" />
            <path d="M100,24 A56,56 0 1,0 154,98 A42,42 0 1,1 100,24 Z" fill="${aCol}" opacity="0.32" />
            <circle cx="100" cy="18" r="4" fill="#fde047" />
            <circle cx="180" cy="98" r="4" fill="#fde047" />
            <circle cx="20" cy="98" r="3" fill="#ffffff" />
          </g>
        </g>
      `;
    }
    if (auraList.includes('aurora')) {
      auraSvg += `<g class="av-aura-hue"><circle cx="100" cy="98" r="83" fill="none" stroke="#22d3ee" stroke-width="4" opacity="0.55" /><circle cx="100" cy="98" r="76" fill="none" stroke="#a855f7" stroke-width="2.5" stroke-dasharray="18 8" opacity="0.65" class="av-aura-spin" /></g>`;
    }

    const animCls = c.animate === false ? ' no-anim' : '';
    const art = window.AvatarArt.build(c, mood, uid);
    return `
      <svg viewBox="0 0 200 190" class="avatar-svg mood-${mood}${animCls}" xmlns="http://www.w3.org/2000/svg">
        <defs>${art.defs}</defs>
        ${art.bg}
        ${auraSvg}
        <g class="av-body-group">
          ${art.wings}
          ${art.arms}
          ${art.neck}
          ${art.outfit}
          <g class="av-rig-head">${art.head}</g>
        </g>
        ${art.pet}
        ${art.overlay}
      </svg>
    `;
  }

  let gazeAttached = false;
  function attachGazeTracker() {
    if (gazeAttached) return;
    gazeAttached = true;
    document.addEventListener('pointermove', (e) => {
      document.querySelectorAll('.avatar-svg').forEach((svg) => {
        if (svg.classList.contains('no-anim')) return;
        const rect = svg.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const nx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / 360));
        const ny = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / 360));
        svg.style.setProperty('--gaze-x', `${(nx * 3.2).toFixed(2)}px`);
        svg.style.setProperty('--gaze-y', `${(ny * 2.5).toFixed(2)}px`);
        svg.style.setProperty('--head-tilt', `${(nx * 4.5).toFixed(2)}deg`);
        svg.style.setProperty('--tilt-x', `${(-ny * 6).toFixed(2)}deg`);
        svg.style.setProperty('--tilt-y', `${(nx * 7).toFixed(2)}deg`);
      });
    });
  }

  function mountAuraParticles(stageEl, cfg, mood = 'idle') {
    if (!stageEl) return;
    stageEl.querySelectorAll('.av-particle-canvas, .av-css-aura-backdrop, .av-css-orbit-ring').forEach((el) => el.remove());

    const c = { ...DEFAULT_AVATAR, ...cfg };
    if (c.animate === false) return;
    const auraList = getAuraList(c);
    if (auraList.length === 0) return;

    const aCol = c.auraColor || '#4f46e5';
    const cssBackdrop = document.createElement('div');
    cssBackdrop.className = 'av-css-aura-backdrop';
    cssBackdrop.style.background = auraList.includes('aurora')
      ? 'conic-gradient(from 0deg, #22d3ee, #a855f7, #ec4899, #f59e0b, #22d3ee)'
      : `radial-gradient(circle, ${aCol} 0%, transparent 72%)`;
    stageEl.appendChild(cssBackdrop);

    const particleAuras = auraList.filter((a) =>
      ['flames', 'sparkles', 'ring', 'aurora', 'hearts', 'sakura', 'snow', 'leaves', 'fireflies', 'lightning', 'galaxy_vortex'].includes(a)
    );
    if (particleAuras.length === 0) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'av-particle-canvas';
    canvas.width = 240;
    canvas.height = 240;
    stageEl.appendChild(canvas);

    if (typeof stageEl.animate === 'function') {
      const kf = mood === 'happy' ? [{ transform: 'scale(0.92)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }] : [{ transform: 'scale(0.97)' }, { transform: 'scale(1)' }];
      stageEl.animate(kf, { duration: 360, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
    }

    const ctx = canvas.getContext('2d');
    const particles = [];
    const boost = mood === 'happy' ? 1.8 : 1;
    const FRAME_INTERVAL = 1000 / 45;
    const maxParticles = Math.min(72, 34 + particleAuras.length * 14);
    let lastTime = 0;
    let tick = 0;

    function spawnParticle() {
      const cx = 120;
      const cy = 122;
      const angle = Math.random() * Math.PI * 2;
      const picked = particleAuras[Math.floor(Math.random() * particleAuras.length)];
      if (picked === 'flames') {
        const x = cx + (Math.random() - 0.5) * 110;
        particles.push({ glow: true, type: 'flame', x, y: 195 + Math.random() * 20, vx: (cx - x) * 0.012 + (Math.random() - 0.5) * 0.8, vy: -(1.6 + Math.random() * 2.2) * boost, r: 3 + Math.random() * 5, life: 1, decay: 0.018 + Math.random() * 0.015, color: Math.random() > 0.35 ? aCol : '#fde047' });
      } else if (picked === 'sparkles' || picked === 'ring' || picked === 'aurora') {
        const rad = 68 + Math.random() * 34;
        const hue = (tick * 3 + Math.random() * 90) % 360;
        particles.push({ glow: true, type: 'star', x: cx + Math.cos(angle) * rad, y: cy + Math.sin(angle) * rad, vx: (Math.random() - 0.5) * 0.7, vy: -(0.4 + Math.random() * 0.9), r: 1.5 + Math.random() * 3.2, life: 1, decay: 0.015 + Math.random() * 0.015, color: picked === 'aurora' ? `hsl(${hue}, 90%, 65%)` : Math.random() > 0.3 ? aCol : '#ffffff' });
      } else if (picked === 'hearts') {
        particles.push({ type: 'heart', x: cx + (Math.random() - 0.5) * 140, y: 200 + Math.random() * 15, vx: (Math.random() - 0.5) * 0.8, vy: -(1.0 + Math.random() * 1.4) * boost, r: 4 + Math.random() * 4, life: 1, decay: 0.012 + Math.random() * 0.01, color: Math.random() > 0.4 ? aCol : '#fb7185' });
      } else if (picked === 'sakura') {
        particles.push({ type: 'petal', x: Math.random() * 240, y: -10, vx: 0.6 + Math.random() * 0.9, vy: 1.0 + Math.random() * 1.2, rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.08, r: 4 + Math.random() * 3.5, life: 1, decay: 0.007, color: Math.random() > 0.3 ? '#fbcfe8' : '#f472b6' });
      } else if (picked === 'snow') {
        particles.push({ type: 'snow', x: Math.random() * 240, y: -10, vx: (Math.random() - 0.5) * 0.6, vy: 0.8 + Math.random() * 1.0, r: 2 + Math.random() * 2.5, life: 1, decay: 0.006, color: '#ffffff' });
      } else if (picked === 'leaves') {
        particles.push({ type: 'petal', x: Math.random() * 240, y: -10, vx: 0.5 + Math.random() * 0.8, vy: 0.9 + Math.random() * 1.1, rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.07, r: 4.5 + Math.random() * 3.5, life: 1, decay: 0.007, color: Math.random() > 0.4 ? '#f97316' : '#ef4444' });
      } else if (picked === 'fireflies') {
        particles.push({ glow: true, type: 'star', x: 20 + Math.random() * 200, y: 40 + Math.random() * 170, vx: (Math.random() - 0.5) * 0.9, vy: (Math.random() - 0.5) * 0.9, r: 2 + Math.random() * 2.5, life: 1, decay: 0.012, color: Math.random() > 0.3 ? '#fde047' : '#a3e635' });
      } else if (picked === 'lightning') {
        const rad = 72 + Math.random() * 24;
        particles.push({ glow: true, type: 'spark', x: cx + Math.cos(angle) * rad, y: cy + Math.sin(angle) * rad, vx: Math.cos(angle) * (1.2 + Math.random() * 2), vy: Math.sin(angle) * (1.2 + Math.random() * 2), r: 1.5 + Math.random() * 2, life: 1, decay: 0.045, color: Math.random() > 0.4 ? aCol : '#ffffff' });
      } else if (picked === 'galaxy_vortex') {
        particles.push({ glow: true, type: 'vortex', angle, rad: 98, speed: 0.045 * boost, r: 1.8 + Math.random() * 2.5, life: 1, decay: 0.014, color: Math.random() > 0.4 ? aCol : '#67e8f9' });
      }
    }

    function frame(now) {
      if (!canvas.isConnected) return;
      requestAnimationFrame(frame);
      if (now - lastTime < FRAME_INTERVAL) return;
      lastTime = now;
      tick++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (particles.length < maxParticles) spawnParticle();

      ctx.save();
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalCompositeOperation = p.glow ? 'lighter' : 'source-over';
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        if (p.type === 'vortex') {
          p.angle += p.speed;
          p.rad = Math.max(24, p.rad - 0.9);
          ctx.beginPath();
          ctx.arc(120 + Math.cos(p.angle) * p.rad, 120 + Math.sin(p.angle) * p.rad, p.r * p.life, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'heart') {
          p.x += p.vx + Math.sin(tick * 0.08 + i) * 0.4;
          p.y += p.vy;
          ctx.font = `${Math.round(p.r * 2.4)}px sans-serif`;
          ctx.fillText('❤', p.x, p.y);
        } else if (p.type === 'petal') {
          p.x += p.vx + Math.sin(tick * 0.05 + i) * 0.5;
          p.y += p.vy;
          p.rot += p.vrot;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          p.x += p.vx;
          p.y += p.vy;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.5, p.r * p.life), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }

  let fxAnimId = null;

  function launchAnswerEffect(isCorrect, effectType) {
    const type = effectType || (isCorrect ? 'fireworks' : 'rain');
    if (type === 'none') return;

    if (type === 'shake') {
      document.body.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-8px)' },
          { transform: 'translateX(8px)' },
          { transform: 'translateX(-5px)' },
          { transform: 'translateX(5px)' },
          { transform: 'translateX(0)' },
        ],
        { duration: 360, easing: 'ease-out' }
      );
    }

    let canvas = document.getElementById('fireworks-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'fireworks-canvas';
      canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;';
      document.body.appendChild(canvas);
    }
    if (fxAnimId) {
      cancelAnimationFrame(fxAnimId);
      fxAnimId = null;
    }
    const ctx = canvas.getContext('2d');
    const W = (canvas.width = window.innerWidth);
    const H = (canvas.height = window.innerHeight);
    const particles = [];
    let flashAlpha = type === 'shake' ? 0.32 : type === 'thunder_sad' ? 0.45 : type === 'lightning_win' ? 0.25 : 0;
    const flashColor = type === 'shake' ? '#ef4444' : type === 'thunder_sad' ? '#94a3b8' : '#38bdf8';

    const colors = ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#f43f5e'];
    if (type === 'fireworks') {
      [
        { x: W * 0.3, y: H * 0.35 },
        { x: W * 0.68, y: H * 0.3 },
        { x: W * 0.5, y: H * 0.45 },
      ].forEach((b) => {
        for (let i = 0; i < 34; i++) {
          const angle = (Math.PI * 2 * i) / 34 + Math.random() * 0.2;
          const speed = 2.5 + Math.random() * 5.5;
          particles.push({ shape: 'dot', x: b.x, y: b.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, g: 0.12, alpha: 1, decay: 0.018, color: colors[Math.floor(Math.random() * colors.length)], size: 2.5 + Math.random() * 3 });
        }
      });
    } else if (type === 'confetti') {
      for (let i = 0; i < 85; i++) {
        particles.push({ shape: 'rect', x: Math.random() * W, y: -20 - Math.random() * 140, vx: (Math.random() - 0.5) * 4, vy: 3 + Math.random() * 4.5, g: 0.08, rot: Math.random() * 6.28, vrot: (Math.random() - 0.5) * 0.25, alpha: 1, decay: 0.011, color: colors[Math.floor(Math.random() * colors.length)], size: 7 + Math.random() * 6 });
      }
    } else if (type === 'stars') {
      for (let i = 0; i < 55; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 7;
        particles.push({ shape: 'emoji', text: i % 3 === 0 ? '✨' : '⭐', x: W * 0.5, y: H * 0.45, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 2, g: 0.1, alpha: 1, decay: 0.016, size: 16 + Math.random() * 14 });
      }
    } else if (type === 'hearts') {
      for (let i = 0; i < 42; i++) {
        particles.push({ shape: 'emoji', text: i % 2 ? '💖' : '❤️', x: W * 0.15 + Math.random() * W * 0.7, y: H * 0.75 + Math.random() * 120, vx: (Math.random() - 0.5) * 2.2, vy: -(3.5 + Math.random() * 4.5), g: -0.02, alpha: 1, decay: 0.014, size: 18 + Math.random() * 14 });
      }
    } else if (type === 'sakura_burst') {
      for (let i = 0; i < 65; i++) {
        particles.push({ shape: 'petal', x: Math.random() * W, y: -15 - Math.random() * 100, vx: 1.5 + Math.random() * 2.8, vy: 2.2 + Math.random() * 3, g: 0.02, rot: Math.random() * 6.28, vrot: (Math.random() - 0.5) * 0.12, alpha: 1, decay: 0.011, color: Math.random() > 0.35 ? '#fbcfe8' : '#f472b6', size: 7 + Math.random() * 5 });
      }
    } else if (type === 'coins') {
      for (let i = 0; i < 45; i++) {
        particles.push({ shape: 'emoji', text: '🪙', x: W * 0.25 + Math.random() * W * 0.5, y: H * 0.45, vx: (Math.random() - 0.5) * 7, vy: -(4 + Math.random() * 6), g: 0.24, alpha: 1, decay: 0.014, size: 20 + Math.random() * 10 });
      }
    } else if (type === 'lightning_win') {
      for (let i = 0; i < 55; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 8;
        particles.push({ shape: i % 4 === 0 ? 'emoji' : 'dot', text: '⚡', x: W * 0.5, y: H * 0.42, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, g: 0.05, alpha: 1, decay: 0.022, color: Math.random() > 0.4 ? '#38bdf8' : '#fde047', size: i % 4 === 0 ? 22 : 3.5 });
      }
    } else if (type === 'rain' || type === 'thunder_sad') {
      for (let i = 0; i < 85; i++) {
        particles.push({ shape: 'rain', x: Math.random() * W, y: -20 - Math.random() * 180, vx: -1.5, vy: 11 + Math.random() * 7, g: 0.08, alpha: 0.85, decay: 0.014, color: type === 'thunder_sad' ? '#64748b' : '#38bdf8', size: 14 + Math.random() * 10 });
      }
    } else if (type === 'broken_hearts') {
      for (let i = 0; i < 32; i++) {
        particles.push({ shape: 'emoji', text: '💔', x: W * 0.15 + Math.random() * W * 0.7, y: -20 - Math.random() * 100, vx: (Math.random() - 0.5) * 2, vy: 2.5 + Math.random() * 3.5, g: 0.08, alpha: 1, decay: 0.015, size: 20 + Math.random() * 12 });
      }
    } else if (type === 'ghosts') {
      for (let i = 0; i < 28; i++) {
        particles.push({ shape: 'emoji', text: i % 2 ? '👻' : '💧', x: W * 0.15 + Math.random() * W * 0.7, y: H * 0.7 + Math.random() * 100, vx: (Math.random() - 0.5) * 2, vy: -(2.2 + Math.random() * 3), g: 0, alpha: 0.95, decay: 0.015, size: 22 + Math.random() * 10 });
      }
    } else if (type === 'snow_sad') {
      for (let i = 0; i < 70; i++) {
        particles.push({ shape: 'dot', x: Math.random() * W, y: -10 - Math.random() * 140, vx: (Math.random() - 0.5) * 1.5, vy: 1.8 + Math.random() * 2.5, g: 0.01, alpha: 0.9, decay: 0.011, color: '#cbd5e1', size: 3 + Math.random() * 3.5 });
      }
    }

    function frame() {
      ctx.clearRect(0, 0, W, H);
      let alive = 0;
      if (flashAlpha > 0.01) {
        alive++;
        ctx.save();
        ctx.globalAlpha = flashAlpha;
        ctx.fillStyle = flashColor;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
        flashAlpha -= 0.028;
      }
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.g || 0;
        p.alpha -= p.decay;
        if (p.alpha > 0) {
          alive++;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          if (p.shape === 'rect') {
            p.rot += p.vrot;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          } else if (p.shape === 'petal') {
            p.rot += p.vrot;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.shape === 'rain') {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - 3, p.y + p.size);
            ctx.stroke();
          } else if (p.shape === 'emoji') {
            ctx.font = `${Math.round(p.size)}px sans-serif`;
            ctx.fillText(p.text, p.x, p.y);
          } else {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      if (alive > 0) fxAnimId = requestAnimationFrame(frame);
      else {
        ctx.clearRect(0, 0, W, H);
        fxAnimId = null;
      }
    }
    fxAnimId = requestAnimationFrame(frame);
  }

  function launchFireworks() {
    launchAnswerEffect(true, 'fireworks');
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
    mountAuraParticles,
    launchFireworks,
    launchAnswerEffect,
    showFeedbackEffect,
  };
})();
