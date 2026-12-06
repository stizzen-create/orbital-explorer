/* ==========================================================================
   NO-PURPOSE DEMO // 001 — 4 Live Interactive Browser Apps
   01 Orbital Explorer | 02 Market Terminal (Gemma 4 engine) | 03 Synth Lab | 04 Type Studio
   ========================================================================== */
(function () {
  'use strict';

  const THEME_COPY = {
    swiss: {
      headline: 'THIS SITE HAS NO PURPOSE.',
      sub: 'Built locally with a full-precision 31B model on a single 12 GB consumer GPU. No startup pitch, no waitlist — switch tabs below and test four live browser apps.'
    },
    gallery: {
      headline: 'NO PURPOSE. JUST PROOF.',
      sub: 'An interactive exhibition of four local browser applications generated on a single 12 GB GPU. Switch between apps or flip the visual architecture in real time.'
    },
    instrument: {
      headline: 'THIS SITE HAS NO PURPOSE.',
      sub: 'Zero-purpose hardware-style browser bench proving full-precision 31B local code generation on 12 GB VRAM. Four live instruments ready to operate.'
    }
  };

  function getThemeColors() {
    const cs = getComputedStyle(document.documentElement);
    return {
      bg: cs.getPropertyValue('--bg').trim(),
      surface: cs.getPropertyValue('--surface').trim(),
      ink: cs.getPropertyValue('--ink').trim(),
      muted: cs.getPropertyValue('--muted').trim(),
      line: cs.getPropertyValue('--line').trim(),
      accent: cs.getPropertyValue('--accent').trim()
    };
  }

  /* ------------------------------------------------------------------------
     Theme & Tab Controller
     ------------------------------------------------------------------------ */
  let activeApp = 'orbital';

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('np_theme', theme);
    document.querySelectorAll('.theme-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.theme === theme);
    });
    const copy = THEME_COPY[theme] || THEME_COPY.swiss;
    const h = document.getElementById('hero-headline');
    const s = document.getElementById('hero-sub');
    if (h) h.innerHTML = theme === 'gallery' ? 'NO PURPOSE.<br />JUST PROOF.' : copy.headline;
    if (s) s.textContent = copy.sub;
    if (window._redrawTypeStudio) window._redrawTypeStudio();
    if (window._redrawMarketChart) window._redrawMarketChart();
  }

  function setApp(appId) {
    activeApp = appId;
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.app === appId));
    document.querySelectorAll('.index-card').forEach(c => c.classList.toggle('active', c.dataset.app === appId));
    document.querySelectorAll('.app-panel').forEach(p => p.classList.toggle('active', p.id === `app-${appId}`));
    if (appId === 'market' && window._refreshMarketOnce) window._refreshMarketOnce();
    if (appId === 'type' && window._redrawTypeStudio) window._redrawTypeStudio();
  }

  /* ------------------------------------------------------------------------
     APP 01 — ORBITAL EXPLORER (Interactive 3D Wireframe Mechanics)
     ------------------------------------------------------------------------ */
  function initOrbital() {
    const canvas = document.getElementById('orbital-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let rotY = 0.45, rotX = 0.32;
    let dragging = false, lastX = 0, lastY = 0;
    let t = 0;

    const elIncl = document.getElementById('orb-incl');
    const elEcc = document.getElementById('orb-ecc');
    const elSpd = document.getElementById('orb-spd');
    const elSats = document.getElementById('orb-sats');
    const elTel = document.getElementById('orb-telemetry');

    canvas.addEventListener('pointerdown', e => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });
    window.addEventListener('pointerup', () => (dragging = false));
    window.addEventListener('pointermove', e => {
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.007;
      rotX = Math.max(-1.3, Math.min(1.3, rotX + (e.clientY - lastY) * 0.007));
      lastX = e.clientX;
      lastY = e.clientY;
    });

    function project(x, y, z, cx, cy, scale) {
      const cy1 = Math.cos(rotY), sy1 = Math.sin(rotY);
      const x1 = x * cy1 - z * sy1;
      const z1 = x * sy1 + z * cy1;
      const cx1 = Math.cos(rotX), sx1 = Math.sin(rotX);
      const y2 = y * cx1 - z1 * sx1;
      const z2 = y * sx1 + z1 * cx1;
      const persp = 3.6 / (3.6 - z2);
      return { sx: cx + x1 * scale * persp, sy: cy + y2 * scale * persp, z: z2 };
    }

    function draw() {
      requestAnimationFrame(draw);
      if (activeApp !== 'orbital') return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }

      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const c = getThemeColors();
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const R = Math.min(w, h) * 0.27;

      const incl = (parseFloat(elIncl.value) * Math.PI) / 180;
      const ecc = parseFloat(elEcc.value);
      const spd = parseFloat(elSpd.value);
      const nSats = parseInt(elSats.value, 10);

      document.getElementById('orb-incl-v').textContent = `${elIncl.value}°`;
      document.getElementById('orb-ecc-v').textContent = ecc.toFixed(2);
      document.getElementById('orb-spd-v').textContent = `${spd.toFixed(1)}x`;
      document.getElementById('orb-sats-v').textContent = String(nSats);

      if (!dragging) rotY += 0.0025 * spd;
      t += 0.014 * spd;

      // Crosshair reference circle
      ctx.strokeStyle = c.line;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - R * 1.7, cy);
      ctx.lineTo(cx + R * 1.7, cy);
      ctx.moveTo(cx, cy - R * 1.7);
      ctx.lineTo(cx, cy + R * 1.7);
      ctx.stroke();

      // Wireframe sphere (latitudes & longitudes)
      ctx.strokeStyle = c.ink;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 0.85;
      for (let lat = -60; lat <= 60; lat += 20) {
        const phi = (lat * Math.PI) / 180;
        const rLat = Math.cos(phi);
        const yLat = Math.sin(phi);
        ctx.beginPath();
        for (let lon = 0; lon <= 360; lon += 10) {
          const th = (lon * Math.PI) / 180;
          const p = project(rLat * Math.cos(th), yLat, rLat * Math.sin(th), cx, cy, R);
          if (lon === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      }
      for (let lon = 0; lon < 180; lon += 20) {
        const th = (lon * Math.PI) / 180;
        ctx.beginPath();
        for (let lat = 0; lat <= 360; lat += 10) {
          const phi = (lat * Math.PI) / 180;
          const p = project(Math.cos(phi) * Math.cos(th), Math.sin(phi), Math.cos(phi) * Math.sin(th), cx, cy, R);
          if (lat === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      }

      // Orbital ring + satellites
      const a = 1.48;
      const b = a * Math.sqrt(Math.max(0.15, 1 - ecc * ecc));
      const focus = a * ecc;
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const ang = (i / 120) * Math.PI * 2;
        const ox = a * Math.cos(ang) - focus;
        const oz = b * Math.sin(ang);
        const oy = oz * Math.sin(incl);
        const ozr = oz * Math.cos(incl);
        const p = project(ox, oy, ozr, cx, cy, R);
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();

      let leadPos = { x: 0, y: 0, z: 0 };
      for (let s = 0; s < nSats; s++) {
        const ang = t + (s * Math.PI * 2) / nSats;
        const ox = a * Math.cos(ang) - focus;
        const oz = b * Math.sin(ang);
        const oy = oz * Math.sin(incl);
        const ozr = oz * Math.cos(incl);
        if (s === 0) leadPos = { x: ox, y: oy, z: ozr };
        const p = project(ox, oy, ozr, cx, cy, R);

        ctx.globalAlpha = 1;
        ctx.fillStyle = s === 0 ? c.accent : c.ink;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, s === 0 ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (elTel) {
        const alt = (Math.hypot(leadPos.x, leadPos.y, leadPos.z) * 6371 - 6371).toFixed(0);
        elTel.innerHTML =
          `<span>SAT-01 X: <strong>${leadPos.x.toFixed(3)}</strong></span>` +
          `<span>Y: <strong>${leadPos.y.toFixed(3)}</strong></span>` +
          `<span>Z: <strong>${leadPos.z.toFixed(3)}</strong></span>` +
          `<span>ALT: <strong>${alt} km</strong></span>` +
          `<span>AZIMUTH: <strong>${(((rotY * 180) / Math.PI) % 360 + 360).toFixed(1) % 360}°</strong></span>`;
      }
    }
    requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     APP 02 — MARKET TERMINAL (Powered by Gemma 4 31B market-engine.js)
     ------------------------------------------------------------------------ */
  function initMarket() {
    const canvas = document.getElementById('market-canvas');
    if (!canvas || !window.KronosMarketEngine) return;
    const ctx = canvas.getContext('2d');
    const engine = window.KronosMarketEngine;

    let state = null;
    let loadedOnce = false;

    const selSym = document.getElementById('mkt-symbol');
    const selInt = document.getElementById('mkt-interval');
    const btnRef = document.getElementById('mkt-refresh');
    const elAcc = document.getElementById('rr-acc');
    const elRisk = document.getElementById('rr-risk');
    const elSl = document.getElementById('rr-sl');
    const elTp = document.getElementById('rr-tp');

    function updateRR() {
      if (!state) return;
      const entry = state.ticker.price;
      const slPct = parseFloat(elSl.value) || 2;
      const tpPct = parseFloat(elTp.value) || 5;
      const res = engine.computeRiskReward(
        parseFloat(elAcc.value) || 10000,
        parseFloat(elRisk.value) || 1.5,
        entry,
        entry * (1 - slPct / 100),
        entry * (1 + tpPct / 100)
      );
      document.getElementById('rr-out').innerHTML =
        `<div class="spec-row"><span class="spec-k">Side / R:R</span><span class="spec-v accent">${res.side} · ${res.rrRatio.toFixed(2)}R</span></div>` +
        `<div class="spec-row"><span class="spec-k">Risk / Reward</span><span class="spec-v">-$${res.riskUsd.toFixed(0)} / +$${res.rewardUsd.toFixed(0)}</span></div>` +
        `<div class="spec-row"><span class="spec-k">Position Size</span><span class="spec-v">${res.positionUnits.toFixed(4)} ($${res.positionNotional.toFixed(0)})</span></div>`;
    }

    function drawChart() {
      if (!state) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const c = getThemeColors();
      ctx.clearRect(0, 0, w, h);

      const candles = state.candles;
      const ema9 = engine.computeEMA(candles, 9);
      const ema21 = engine.computeEMA(candles, 21);

      const padL = 16, padR = 64, padT = 20, padB = 26;
      const minP = Math.min(...candles.map(k => k.l));
      const maxP = Math.max(...candles.map(k => k.h));
      const range = Math.max(maxP - minP, 1e-6);

      const xOf = i => padL + (i / (candles.length - 1)) * (w - padL - padR);
      const yOf = p => padT + (1 - (p - minP) / range) * (h - padT - padB);

      // Horizontal price grid
      ctx.strokeStyle = c.line;
      ctx.globalAlpha = 0.14;
      ctx.lineWidth = 1;
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillStyle = c.muted;
      for (let g = 0; g <= 4; g++) {
        const p = minP + (g / 4) * range;
        const y = yOf(p);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
        ctx.globalAlpha = 0.85;
        ctx.fillText(p >= 100 ? p.toFixed(1) : p.toFixed(3), w - padR + 6, y + 3);
        ctx.globalAlpha = 0.14;
      }

      // Candles
      const cw = Math.max(2, ((w - padL - padR) / candles.length) * 0.58);
      ctx.globalAlpha = 1;
      candles.forEach((k, i) => {
        const x = xOf(i);
        const up = k.c >= k.o;
        ctx.strokeStyle = up ? c.ink : c.accent;
        ctx.fillStyle = up ? c.ink : c.accent;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, yOf(k.h));
        ctx.lineTo(x, yOf(k.l));
        ctx.stroke();
        const top = yOf(Math.max(k.o, k.c));
        const bot = yOf(Math.min(k.o, k.c));
        ctx.fillRect(x - cw / 2, top, cw, Math.max(1.5, bot - top));
      });

      // EMA 9 & 21
      const plotLine = (arr, color, dash) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.setLineDash(dash);
        ctx.beginPath();
        arr.forEach((v, i) => {
          const x = xOf(i), y = yOf(v);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.setLineDash([]);
      };
      plotLine(ema9, c.accent, []);
      plotLine(ema21, c.muted, [4, 4]);
    }

    window._redrawMarketChart = drawChart;

    async function load() {
      const sym = selSym.value;
      const iv = selInt.value;
      document.getElementById('mkt-status').textContent = 'FETCHING...';
      state = await engine.fetchMarketData(sym, iv);
      document.getElementById('mkt-status').textContent = state.live ? 'BINANCE LIVE REST' : 'OFFLINE SIM FALLBACK';
      document.getElementById('mkt-price').textContent = `$${state.ticker.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
      const chg = document.getElementById('mkt-chg');
      chg.textContent = `${state.ticker.changePct >= 0 ? '+' : ''}${state.ticker.changePct.toFixed(2)}%`;
      chg.className = `kpi-val ${state.ticker.changePct >= 0 ? 'pos-up' : 'pos-dn'}`;
      document.getElementById('mkt-hi').textContent = `$${state.ticker.high24h.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
      document.getElementById('mkt-spread').textContent = `$${state.spread.toFixed(2)}`;

      const obEl = document.getElementById('mkt-orderbook');
      const bidsHtml = state.bids.slice(0, 5).map(b => `<div class="ob-row"><span class="pos-up">${b[0].toFixed(1)}</span><span>${b[1].toFixed(3)}</span></div>`).join('');
      const asksHtml = state.asks.slice(0, 5).map(a => `<div class="ob-row"><span class="pos-dn">${a[0].toFixed(1)}</span><span>${a[1].toFixed(3)}</span></div>`).join('');
      obEl.innerHTML = `<div><div class="kpi-label">BIDS</div>${bidsHtml}</div><div><div class="kpi-label">ASKS</div>${asksHtml}</div>`;

      updateRR();
      drawChart();
    }

    window._refreshMarketOnce = () => {
      if (!loadedOnce) {
        loadedOnce = true;
        load();
      } else {
        drawChart();
      }
    };

    selSym.addEventListener('change', load);
    selInt.addEventListener('change', load);
    btnRef.addEventListener('click', load);
    [elAcc, elRisk, elSl, elTp].forEach(el => el.addEventListener('input', updateRR));
  }

  /* ------------------------------------------------------------------------
     APP 03 — SYNTH LAB (WebAudio Polyphonic Synth + 16-Step Sequencer + Scope)
     ------------------------------------------------------------------------ */
  function initSynth() {
    const canvas = document.getElementById('synth-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let audioCtx = null;
    let analyser = null;
    let masterGain = null;
    let filter = null;

    const NOTES = [
      { name: 'C4', key: 'a', freq: 261.63 },
      { name: 'D4', key: 's', freq: 293.66 },
      { name: 'E4', key: 'd', freq: 329.63 },
      { name: 'F4', key: 'f', freq: 349.23 },
      { name: 'G4', key: 'g', freq: 392.00 },
      { name: 'A4', key: 'h', freq: 440.00 },
      { name: 'B4', key: 'j', freq: 493.88 },
      { name: 'C5', key: 'k', freq: 523.25 }
    ];

    const pattern = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1];
    const seqNotes = [0, 2, 4, 5, 4, 2, 7, 4, 0, 3, 5, 4, 2, 4, 6, 7];
    let seqRunning = false;
    let seqTimer = null;
    let curStep = -1;

    const elWave = document.getElementById('syn-wave');
    const elCut = document.getElementById('syn-cut');
    const elRes = document.getElementById('syn-res');
    const elBpm = document.getElementById('syn-bpm');
    const btnPlay = document.getElementById('syn-play');
    const btnRand = document.getElementById('syn-rand');

    function ensureAudio() {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AC();
        filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = parseFloat(elCut.value);
        filter.Q.value = parseFloat(elRes.value);

        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.28;

        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 1024;

        filter.connect(masterGain);
        masterGain.connect(analyser);
        analyser.connect(audioCtx.destination);
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
    }

    function triggerNote(freq, dur = 0.24) {
      ensureAudio();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = elWave.value;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.45, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    // Build 16-step sequencer grid
    const seqGrid = document.getElementById('seq-grid');
    const stepEls = [];
    for (let i = 0; i < 16; i++) {
      const btn = document.createElement('button');
      btn.className = `seq-step ${pattern[i] ? 'on' : ''}`;
      btn.innerHTML = `<span>${String(i + 1).padStart(2, '0')}</span><strong>${NOTES[seqNotes[i]].name}</strong>`;
      btn.addEventListener('click', () => {
        pattern[i] = pattern[i] ? 0 : 1;
        btn.classList.toggle('on', !!pattern[i]);
      });
      seqGrid.appendChild(btn);
      stepEls.push(btn);
    }

    // Build piano keys
    const keysWrap = document.getElementById('piano-keys');
    NOTES.forEach(n => {
      const b = document.createElement('button');
      b.className = 'piano-key';
      b.dataset.key = n.key;
      b.innerHTML = `<div>${n.name}</div><small style="opacity:.55">[${n.key.toUpperCase()}]</small>`;
      b.addEventListener('pointerdown', () => triggerNote(n.freq, 0.35));
      keysWrap.appendChild(b);
    });

    window.addEventListener('keydown', e => {
      if (activeApp !== 'synth' || ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
      const n = NOTES.find(x => x.key === e.key.toLowerCase());
      if (n && !e.repeat) {
        triggerNote(n.freq, 0.35);
        const kEl = keysWrap.querySelector(`[data-key="${n.key}"]`);
        if (kEl) {
          kEl.classList.add('pressed');
          setTimeout(() => kEl.classList.remove('pressed'), 140);
        }
      }
    });

    function tickSeq() {
      if (!seqRunning) return;
      curStep = (curStep + 1) % 16;
      stepEls.forEach((el, idx) => el.classList.toggle('playing', idx === curStep));
      if (pattern[curStep]) {
        triggerNote(NOTES[seqNotes[curStep]].freq, 0.19);
      }
      const stepMs = (60 / parseFloat(elBpm.value)) * 250;
      seqTimer = setTimeout(tickSeq, stepMs);
    }

    btnPlay.addEventListener('click', () => {
      ensureAudio();
      seqRunning = !seqRunning;
      btnPlay.textContent = seqRunning ? 'STOP SEQUENCER' : 'PLAY SEQUENCER';
      btnPlay.classList.toggle('primary', seqRunning);
      if (seqRunning) {
        curStep = -1;
        tickSeq();
      } else {
        clearTimeout(seqTimer);
        stepEls.forEach(el => el.classList.remove('playing'));
      }
    });

    btnRand.addEventListener('click', () => {
      for (let i = 0; i < 16; i++) {
        pattern[i] = Math.random() > 0.45 ? 1 : 0;
        seqNotes[i] = Math.floor(Math.random() * NOTES.length);
        stepEls[i].classList.toggle('on', !!pattern[i]);
        stepEls[i].querySelector('strong').textContent = NOTES[seqNotes[i]].name;
      }
    });

    elCut.addEventListener('input', () => {
      document.getElementById('syn-cut-v').textContent = `${elCut.value} Hz`;
      if (filter) filter.frequency.value = parseFloat(elCut.value);
    });
    elRes.addEventListener('input', () => {
      document.getElementById('syn-res-v').textContent = parseFloat(elRes.value).toFixed(1);
      if (filter) filter.Q.value = parseFloat(elRes.value);
    });
    elBpm.addEventListener('input', () => {
      document.getElementById('syn-bpm-v').textContent = `${elBpm.value} BPM`;
    });

    // Live Oscilloscope Canvas
    let phase = 0;
    function drawScope() {
      requestAnimationFrame(drawScope);
      if (activeApp !== 'synth') return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10) return;
      if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const c = getThemeColors();
      ctx.clearRect(0, 0, w, h);

      // Center grid
      ctx.strokeStyle = c.line;
      ctx.globalAlpha = 0.18;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();

      if (analyser) {
        const buf = new Uint8Array(analyser.fftSize);
        analyser.getByteTimeDomainData(buf);
        for (let i = 0; i < buf.length; i++) {
          const x = (i / (buf.length - 1)) * w;
          const v = (buf[i] - 128) / 128;
          const y = h / 2 + v * (h * 0.42);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      } else {
        phase += 0.04;
        for (let i = 0; i <= 160; i++) {
          const x = (i / 160) * w;
          const y = h / 2 + Math.sin(i * 0.12 + phase) * Math.sin(i * 0.025) * (h * 0.22);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    }
    requestAnimationFrame(drawScope);
  }

  /* ------------------------------------------------------------------------
     APP 04 — TYPE STUDIO (Swiss Kinetic Editorial Poster Generator + PNG/SVG Export)
     ------------------------------------------------------------------------ */
  function initTypeStudio() {
    const canvas = document.getElementById('type-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const elTitle = document.getElementById('typ-title');
    const elSub = document.getElementById('typ-sub');
    const elLayout = document.getElementById('typ-layout');
    const elScale = document.getElementById('typ-scale');
    const elGrid = document.getElementById('typ-grid');
    const elInv = document.getElementById('typ-invert');
    const btnPng = document.getElementById('typ-png');
    const btnSvg = document.getElementById('typ-svg');

    function renderPoster(targetCtx, w, h) {
      const c = getThemeColors();
      const inv = elInv.checked;
      const bg = inv ? c.ink : c.bg;
      const fg = inv ? c.bg : c.ink;
      const acc = c.accent;

      targetCtx.fillStyle = bg;
      targetCtx.fillRect(0, 0, w, h);

      // Swiss grid
      if (elGrid.checked) {
        targetCtx.strokeStyle = fg;
        targetCtx.globalAlpha = 0.16;
        targetCtx.lineWidth = 1;
        const cols = 6, rows = 8;
        for (let i = 1; i < cols; i++) {
          targetCtx.beginPath();
          targetCtx.moveTo((w / cols) * i, 0);
          targetCtx.lineTo((w / cols) * i, h);
          targetCtx.stroke();
        }
        for (let j = 1; j < rows; j++) {
          targetCtx.beginPath();
          targetCtx.moveTo(0, (h / rows) * j);
          targetCtx.lineTo(w, (h / rows) * j);
          targetCtx.stroke();
        }
        targetCtx.globalAlpha = 1;
      }

      const title = (elTitle.value || 'NO PURPOSE').toUpperCase();
      const sub = elSub.value || 'LOCAL 31B FULL PRECISION · EDITION 001';
      const scale = parseFloat(elScale.value);
      const layout = elLayout.value;

      document.getElementById('typ-scale-v').textContent = `${Math.round(scale * 100)}%`;

      // Accent geometric block
      targetCtx.fillStyle = acc;
      if (layout === 'split') {
        targetCtx.fillRect(w * 0.68, h * 0.12, w * 0.24, h * 0.24);
      } else if (layout === 'radial') {
        targetCtx.beginPath();
        targetCtx.arc(w * 0.72, h * 0.62, Math.min(w, h) * 0.19, 0, Math.PI * 2);
        targetCtx.fill();
      } else {
        targetCtx.fillRect(w * 0.08, h * 0.72, w * 0.84, 14);
      }

      // Main typography
      const words = title.split(/\s+/).filter(Boolean);
      const baseSize = Math.round(Math.min(w, h) * 0.18 * scale);
      targetCtx.fillStyle = fg;
      targetCtx.font = `700 ${baseSize}px "Antonio", "Space Grotesk", sans-serif`;
      targetCtx.textBaseline = 'top';

      let y = h * 0.1;
      words.forEach((word, idx) => {
        const x = layout === 'columns' ? w * (0.08 + (idx % 2) * 0.18) : w * 0.08;
        targetCtx.fillText(word, x, y);
        y += baseSize * 0.94;
      });

      // Footer metadata
      targetCtx.font = `500 ${Math.max(11, Math.round(w * 0.022))}px "IBM Plex Mono", monospace`;
      targetCtx.fillStyle = fg;
      targetCtx.globalAlpha = 0.78;
      targetCtx.fillText(sub.toUpperCase(), w * 0.08, h * 0.88);
      targetCtx.globalAlpha = 1;
    }

    function redraw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderPoster(ctx, rect.width, rect.height);
    }

    window._redrawTypeStudio = redraw;
    [elTitle, elSub, elLayout, elScale, elGrid, elInv].forEach(el => el.addEventListener('input', redraw));

    btnPng.addEventListener('click', () => {
      const exp = document.createElement('canvas');
      exp.width = 1200;
      exp.height = 1600;
      renderPoster(exp.getContext('2d'), 1200, 1600);
      const a = document.createElement('a');
      a.download = 'no-purpose-poster.png';
      a.href = exp.toDataURL('image/png');
      a.click();
    });

    btnSvg.addEventListener('click', () => {
      const c = getThemeColors();
      const inv = elInv.checked;
      const bg = inv ? c.ink : c.bg;
      const fg = inv ? c.bg : c.ink;
      const words = (elTitle.value || 'NO PURPOSE').toUpperCase().split(/\s+/).filter(Boolean);
      const textEls = words.map((w, i) => `<text x="96" y="${260 + i * 195}" fill="${fg}" font-family="Arial Narrow, sans-serif" font-weight="700" font-size="190">${w.replace(/&/g, '&amp;')}</text>`).join('');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1600" viewBox="0 0 1200 1600"><rect width="1200" height="1600" fill="${bg}"/><rect x="820" y="190" width="280" height="280" fill="${c.accent}"/>${textEls}<text x="96" y="1440" fill="${fg}" font-family="monospace" font-size="26">${(elSub.value || '').toUpperCase()}</text></svg>`;
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      const a = document.createElement('a');
      a.download = 'no-purpose-poster.svg';
      a.href = URL.createObjectURL(blob);
      a.click();
    });

    redraw();
  }

  /* ------------------------------------------------------------------------
     HERO 3D SCULPTURE (Gallery Direction B: Wireframe Torus + Faceted Metallic Prism)
     ------------------------------------------------------------------------ */
  function initHeroSculpture() {
    const canvas = document.getElementById('hero-sculpture-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const readout = document.getElementById('hero-cam-readout');

    let rotY = 0.55, rotX = 0.38;
    let dragging = false, lastX = 0, lastY = 0;
    let lastTs = performance.now();

    canvas.addEventListener('pointerdown', e => {
      dragging = true; lastX = e.clientX; lastY = e.clientY;
    });
    window.addEventListener('pointerup', () => (dragging = false));
    window.addEventListener('pointermove', e => {
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.008;
      rotX = Math.max(-1.25, Math.min(1.25, rotX + (e.clientY - lastY) * 0.008));
      lastX = e.clientX; lastY = e.clientY;
    });

    function project(x, y, z, cx, cy, scale) {
      const cy1 = Math.cos(rotY), sy1 = Math.sin(rotY);
      const x1 = x * cy1 - z * sy1;
      const z1 = x * sy1 + z * cy1;
      const cx1 = Math.cos(rotX), sx1 = Math.sin(rotX);
      const y2 = y * cx1 - z1 * sx1;
      const z2 = y * sx1 + z1 * cx1;
      const p = 4.2 / (4.2 - z2);
      return { sx: cx + x1 * scale * p, sy: cy + y2 * scale * p, z: z2 };
    }

    function draw(ts) {
      requestAnimationFrame(draw);
      if (document.documentElement.getAttribute('data-theme') !== 'gallery') return;
      const dtMs = Math.max(8, Math.min(50, ts - lastTs));
      lastTs = ts;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
      const w = canvas.width / dpr, h = canvas.height / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (!dragging) rotY += 0.0035;

      const cx = w * 0.5, cy = h * 0.5;
      const scale = Math.min(w, h) * 0.34;

      // Calibration outer ring & axes
      ctx.strokeStyle = 'rgba(237, 234, 228, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 1.38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - scale * 1.48, cy); ctx.lineTo(cx + scale * 1.48, cy);
      ctx.moveTo(cx, cy - scale * 1.48); ctx.lineTo(cx, cy + scale * 1.48);
      ctx.stroke();

      // Fine monochrome wireframe torus
      const R = 0.82, r = 0.31;
      const uSteps = 44, vSteps = 18;
      ctx.lineWidth = 0.7;
      for (let i = 0; i < uSteps; i++) {
        const u = (i / uSteps) * Math.PI * 2;
        ctx.beginPath();
        for (let j = 0; j <= vSteps; j++) {
          const v = (j / vSteps) * Math.PI * 2;
          const x = (R + r * Math.cos(v)) * Math.cos(u);
          const y = (R + r * Math.cos(v)) * Math.sin(u);
          const z = r * Math.sin(v);
          const pt = project(x, y, z, cx, cy, scale);
          if (j === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.strokeStyle = 'rgba(237, 234, 228, 0.24)';
        ctx.stroke();
      }
      for (let j = 0; j < vSteps; j += 2) {
        const v = (j / vSteps) * Math.PI * 2;
        ctx.beginPath();
        for (let i = 0; i <= uSteps; i++) {
          const u = (i / uSteps) * Math.PI * 2;
          const x = (R + r * Math.cos(v)) * Math.cos(u);
          const y = (R + r * Math.cos(v)) * Math.sin(u);
          const z = r * Math.sin(v);
          const pt = project(x, y, z, cx, cy, scale);
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.strokeStyle = 'rgba(237, 234, 228, 0.19)';
        ctx.stroke();
      }

      // Piercing faceted brushed-silver metallic prism
      const verts = [
        [0.12, -0.18, -0.45], [0.58, -0.42, 0.15], [0.85, -0.08, 0.45], [0.38, 0.18, -0.15],
        [0.02, 0.24, -0.25],  [0.48, 0.02, 0.35],  [0.72, 0.34, 0.65],  [0.25, 0.56, 0.05]
      ].map(v => project(v[0], v[1], v[2], cx, cy, scale));

      const faces = [
        { idx: [0, 1, 2, 3], shade: 'rgba(210, 208, 202, 0.88)' },
        { idx: [4, 5, 6, 7], shade: 'rgba(62, 62, 66, 0.92)' },
        { idx: [1, 2, 6, 5], shade: 'rgba(135, 134, 130, 0.92)' },
        { idx: [0, 3, 7, 4], shade: 'rgba(42, 42, 46, 0.94)' },
        { idx: [2, 3, 7, 6], shade: 'rgba(175, 173, 168, 0.9)' }
      ].sort((a, b) => {
        const za = a.idx.reduce((s, k) => s + verts[k].z, 0) / 4;
        const zb = b.idx.reduce((s, k) => s + verts[k].z, 0) / 4;
        return za - zb;
      });

      faces.forEach(f => {
        ctx.beginPath();
        f.idx.forEach((k, ii) => (ii === 0 ? ctx.moveTo(verts[k].sx, verts[k].sy) : ctx.lineTo(verts[k].sx, verts[k].sy)));
        ctx.closePath();
        ctx.fillStyle = f.shade;
        ctx.fill();
        ctx.strokeStyle = 'rgba(237, 234, 228, 0.55)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      if (readout) {
        const az = (((rotY * 180) / Math.PI) % 360 + 360) % 360;
        readout.textContent = `CAM [${Math.sin(rotY).toFixed(2)}, ${rotX.toFixed(2)}, 4.20] | SHADER: WIRE-PBR | FRAME: ${dtMs.toFixed(1)}MS | AZIMUTH: ${az.toFixed(1)}°`;
      }
    }
    requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.theme-btn').forEach(b => b.addEventListener('click', () => setTheme(b.dataset.theme)));
    document.querySelectorAll('.nav-tab, .index-card').forEach(b => b.addEventListener('click', () => setApp(b.dataset.app)));

    window.addEventListener('keydown', e => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.key === '1') setApp('orbital');
      if (e.key === '2') setApp('market');
      if (e.key === '3') setApp('synth');
      if (e.key === '4') setApp('type');
    });

    initHeroSculpture();
    initOrbital();
    initMarket();
    initSynth();
    initTypeStudio();

    const saved = localStorage.getItem('np_theme') || 'gallery';
    setTheme(saved);
    setApp('orbital');
  });
})();
