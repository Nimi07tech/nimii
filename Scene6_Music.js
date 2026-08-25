import { CONFIG } from '../config.js';
import { sound } from '../audio.js';

/* ─────────────────────────────────────────────
   CUSTOMISATION VARIABLES  (edit here freely)
───────────────────────────────────────────── */
const RECIPIENT   = CONFIG.recipientName || 'Princess';
const ACCENT      = '#ff6b9d';   // main pink accent
const ACCENT2     = '#c94b8c';   // deeper pink

export class Scene6_Music {
  constructor(manager) {
    this.manager        = manager;
    this.container      = null;
    this.songs          = CONFIG.scene6.songs;
    this.currentIdx     = sound.currentTrackIndex;
    this.heartLiked     = false;
    this._raf           = null;
    this._marqueeTimer  = null;
    this._particleTimer = null;
  }

  /* ══════════════════════════════════════════
     RENDER
  ══════════════════════════════════════════ */
  render() {
    this._injectStyles();

    const wrapper = document.createElement('div');
    wrapper.className = 'scene-wrapper active';
    wrapper.id = 'scene-6';

    wrapper.innerHTML = `
      <div class="mp-root" id="mp-root">

        <!-- ✦ BACKGROUND PARTICLES ✦ -->
        <div class="mp-bg" id="mp-bg">
          <div class="mp-moon">🌙</div>
        </div>

        <!-- ✦ GLASSMORPHISM CARD ✦ -->
        <div class="mp-card" id="mp-card">

          <!-- Heart like button -->
          <button class="mp-heart-btn" id="mp-heart-btn" aria-label="Like">
            <span class="mp-heart-icon" id="mp-heart-icon">🤍</span>
          </button>

          <!-- ── TOP SECTION ── -->
          <div class="mp-top">

            <!-- Album art -->
            <div class="mp-art-wrap" id="mp-art-wrap">
              <div class="mp-art" id="mp-art" style="background:${this.songs[this.currentIdx].coverColor}">
                <span class="mp-art-note">♫</span>
              </div>
              <div class="mp-art-ring"></div>
            </div>

            <!-- Info -->
            <div class="mp-info">
              <div class="mp-badge">💗 Playing for ${RECIPIENT} ✨</div>
              <h2 class="mp-song-title" id="mp-song-title">${this.songs[this.currentIdx].title}</h2>
              <p class="mp-song-artist" id="mp-song-artist">${this.songs[this.currentIdx].artist} • Handcrafted with love 🌙</p>

              <!-- Equalizer -->
              <div class="mp-eq-row">
                <div class="mp-eq" aria-hidden="true">
                  ${[1,2,3,4,5].map((_,i)=>`<div class="mp-eq-bar" style="animation-delay:${i*0.12}s"></div>`).join('')}
                </div>
                <span class="mp-eq-label">Romantic Mood ✨</span>
              </div>
            </div>
          </div>

          <!-- ── MARQUEE ── -->
          <div class="mp-marquee-wrap">
            <div class="mp-marquee" id="mp-marquee">
              🎵 Happy Birthday ${RECIPIENT} 🎵 &nbsp;&nbsp;&nbsp; 🎵 Happy Birthday ${RECIPIENT} 🎵 &nbsp;&nbsp;&nbsp;
            </div>
          </div>

          <!-- ── PROGRESS BAR ── -->
          <div class="mp-progress-section">
            <div class="mp-times">
              <span class="mp-time-cur" id="mp-time-cur">0:00</span>
              <span class="mp-time-dur" id="mp-time-dur">${this.songs[this.currentIdx].duration}</span>
            </div>
            <div class="mp-seek-wrap" id="mp-seek-wrap">
              <div class="mp-seek-track">
                <div class="mp-seek-fill" id="mp-seek-fill" style="width:0%"></div>
                <div class="mp-seek-thumb" id="mp-seek-thumb" style="left:0%"></div>
              </div>
            </div>
          </div>

          <!-- ── CONTROLS ── -->
          <div class="mp-controls">
            <button class="mp-ctrl mp-ctrl-sm" id="mp-prev" aria-label="Previous">⏮</button>
            <button class="mp-ctrl mp-ctrl-sm mp-skip" id="mp-rew" aria-label="Rewind 10s">
              <span style="font-size:0.7em;position:absolute;top:4px;right:6px;font-family:sans-serif;font-weight:700">10</span>
              ⏪
            </button>
            <button class="mp-ctrl mp-ctrl-main" id="mp-play" aria-label="Play / Pause">
              <span id="mp-play-icon">${sound.isPlaying ? '⏸' : '▶'}</span>
            </button>
            <button class="mp-ctrl mp-ctrl-sm mp-skip" id="mp-fwd" aria-label="Forward 10s">
              <span style="font-size:0.7em;position:absolute;top:4px;left:6px;font-family:sans-serif;font-weight:700">10</span>
              ⏩
            </button>
            <button class="mp-ctrl mp-ctrl-sm" id="mp-next" aria-label="Next">⏭</button>
          </div>

          <!-- ── VOLUME ── -->
          <div class="mp-volume-row">
            <span class="mp-vol-icon" id="mp-vol-icon">🔊</span>
            <input type="range" class="mp-vol-slider" id="mp-vol-slider"
              min="0" max="1" step="0.01" value="1" aria-label="Volume">
          </div>

          <!-- ── PLAYLIST ── -->
          <div class="mp-playlist" id="mp-playlist">
            ${this.songs.map((s, i) => `
              <div class="mp-pl-item ${i === this.currentIdx ? 'mp-pl-active' : ''}" data-i="${i}">
                <div class="mp-pl-art" style="background:${s.coverColor}">♪</div>
                <div class="mp-pl-info">
                  <div class="mp-pl-title">${s.title}</div>
                  <div class="mp-pl-artist">${s.artist}</div>
                </div>
                <div class="mp-pl-dur">${s.duration}</div>
                ${i === this.currentIdx ? '<div class="mp-pl-playing"><span>♪</span><span>♪</span><span>♪</span></div>' : ''}
              </div>
            `).join('')}
          </div>

          <!-- next scene -->
          <div class="mp-next-hint">
            <p>scroll to continue ✨</p>
            <button id="go-to-canteen-btn" class="mp-next-arrow" aria-label="Next scene">↓</button>
          </div>

        </div><!-- /mp-card -->
      </div><!-- /mp-root -->
    `;

    this.container = wrapper;
    this._spawnParticles(wrapper.querySelector('#mp-bg'));
    this._setupInteractions(wrapper);
    this._startProgressLoop();
    return wrapper;
  }

  /* ══════════════════════════════════════════
     SPAWN BACKGROUND PARTICLES
  ══════════════════════════════════════════ */
  _spawnParticles(bg) {
    const stars   = 55;
    const hearts  = 8;
    const flowers = 6;

    for (let i = 0; i < stars; i++) {
      const s = document.createElement('div');
      s.className = 'mp-star';
      s.style.cssText = `
        left:${Math.random()*100}%;
        top:${Math.random()*100}%;
        width:${1 + Math.random()*2.5}px;
        height:${1 + Math.random()*2.5}px;
        animation-delay:${Math.random()*5}s;
        animation-duration:${2 + Math.random()*3}s;
      `;
      bg.appendChild(s);
    }

    const heartChars = ['💕','💗','🩷','💓','💖'];
    for (let i = 0; i < hearts; i++) {
      const h = document.createElement('div');
      h.className = 'mp-float-heart';
      h.textContent = heartChars[i % heartChars.length];
      h.style.cssText = `
        left:${5 + Math.random()*90}%;
        top:${5 + Math.random()*90}%;
        font-size:${14 + Math.random()*14}px;
        animation-delay:${Math.random()*6}s;
        animation-duration:${5 + Math.random()*5}s;
      `;
      bg.appendChild(h);
    }

    const flowerChars = ['🌸','🌺','✿','❀'];
    for (let i = 0; i < flowers; i++) {
      const f = document.createElement('div');
      f.className = 'mp-float-flower';
      f.textContent = flowerChars[i % flowerChars.length];
      f.style.cssText = `
        left:${Math.random()*100}%;
        top:${10 + Math.random()*80}%;
        font-size:${12 + Math.random()*10}px;
        animation-delay:${Math.random()*7}s;
        animation-duration:${6 + Math.random()*6}s;
        opacity:0.35;
      `;
      bg.appendChild(f);
    }
  }

  /* ══════════════════════════════════════════
     INTERACTIONS
  ══════════════════════════════════════════ */
  _setupInteractions(wrapper) {
    const $ = (id) => wrapper.querySelector(id);

    const artEl       = $('#mp-art');
    const artWrap     = $('#mp-art-wrap');
    const titleEl     = $('#mp-song-title');
    const artistEl    = $('#mp-song-artist');
    const durEl       = $('#mp-time-dur');
    const playBtn     = $('#mp-play');
    const playIcon    = $('#mp-play-icon');
    const heartBtn    = $('#mp-heart-btn');
    const heartIcon   = $('#mp-heart-icon');
    const seekWrap    = $('#mp-seek-wrap');
    const seekFill    = $('#mp-seek-fill');
    const seekThumb   = $('#mp-seek-thumb');
    const volSlider   = $('#mp-vol-slider');
    const volIcon     = $('#mp-vol-icon');
    const playlist    = $('#mp-playlist');
    const nextBtn     = $('#go-to-canteen-btn');
    const bg          = $('#mp-bg');

    /* ── Play / Pause ── */
    playBtn.addEventListener('click', () => {
      sound.togglePlay(this.songs);
    });

    /* ── Prev / Next ── */
    $('#mp-prev').addEventListener('click', () => sound.playPrevTrack(this.songs));
    $('#mp-next').addEventListener('click', () => sound.playNextTrack(this.songs));

    /* ── Rewind / Forward 10s ── */
    $('#mp-rew').addEventListener('click', () => {
      sound.audioElement.currentTime = Math.max(0, sound.audioElement.currentTime - 10);
    });
    $('#mp-fwd').addEventListener('click', () => {
      const dur = sound.audioElement.duration || 0;
      sound.audioElement.currentTime = Math.min(dur, sound.audioElement.currentTime + 10);
    });

    /* ── Volume ── */
    volSlider.addEventListener('input', () => {
      const v = parseFloat(volSlider.value);
      sound.audioElement.volume = v;
      volIcon.textContent = v === 0 ? '🔇' : v < 0.4 ? '🔉' : '🔊';
    });

    /* ── Seek bar (click + drag) ── */
    let seeking = false;
    const getSeekPct = (e) => {
      const rect = seekWrap.querySelector('.mp-seek-track').getBoundingClientRect();
      const clientX = (e.touches ? e.touches[0].clientX : e.clientX);
      return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    };
    const doSeek = (e) => {
      const pct = getSeekPct(e);
      const dur = sound.audioElement.duration || 0;
      if (dur) sound.audioElement.currentTime = pct * dur;
      seekFill.style.width  = `${pct * 100}%`;
      seekThumb.style.left  = `${pct * 100}%`;
    };
    seekWrap.addEventListener('mousedown',  (e) => { seeking = true; doSeek(e); });
    seekWrap.addEventListener('touchstart', (e) => { seeking = true; doSeek(e); }, { passive: true });
    window.addEventListener('mousemove',  (e) => { if (seeking) doSeek(e); });
    window.addEventListener('touchmove',  (e) => { if (seeking) doSeek(e); }, { passive: true });
    window.addEventListener('mouseup',   () => { seeking = false; });
    window.addEventListener('touchend',  () => { seeking = false; });
    this._seekingRef = () => seeking;

    /* ── Heart button ── */
    heartBtn.addEventListener('click', () => {
      this.heartLiked = !this.heartLiked;
      heartIcon.textContent = this.heartLiked ? '❤️' : '🤍';
      heartBtn.classList.add('mp-heart-pop');
      setTimeout(() => heartBtn.classList.remove('mp-heart-pop'), 500);
      if (this.heartLiked) this._burstHearts(bg);
    });

    /* ── Playlist click ── */
    playlist.addEventListener('click', (e) => {
      const item = e.target.closest('.mp-pl-item');
      if (!item) return;
      const i = parseInt(item.getAttribute('data-i'), 10);
      sound.playTrack(i, this.songs);
    });

    /* ── Sound state callbacks ── */
    sound.onPlayStateChange((isPlaying) => {
      playIcon.textContent = isPlaying ? '⏸' : '▶';
      if (isPlaying) artWrap.classList.add('mp-art-spin');
      else           artWrap.classList.remove('mp-art-spin');
    });

    sound.onTrackChange((i) => {
      this.currentIdx = i;
      const song = this.songs[i];

      // Flip art
      artWrap.classList.add('mp-art-flip');
      setTimeout(() => {
        artEl.style.background = song.coverColor;
        artWrap.classList.remove('mp-art-flip');
      }, 350);

      titleEl.textContent  = song.title;
      artistEl.textContent = `${song.artist} • Handcrafted with love 🌙`;
      durEl.textContent    = song.duration;

      // Update playlist
      wrapper.querySelectorAll('.mp-pl-item').forEach((el, j) => {
        el.classList.toggle('mp-pl-active', j === i);
        const existing = el.querySelector('.mp-pl-playing');
        if (j === i && !existing) {
          const ind = document.createElement('div');
          ind.className = 'mp-pl-playing';
          ind.innerHTML = '<span>♪</span><span>♪</span><span>♪</span>';
          el.appendChild(ind);
        } else if (j !== i && existing) {
          existing.remove();
        }
      });
    });

    /* ── Next scene ── */
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.manager.triggerLightSweep(() => this.manager.goToScene(7));
      });
    }
  }

  /* ══════════════════════════════════════════
     HEART BURST CONFETTI
  ══════════════════════════════════════════ */
  _burstHearts(bg) {
    const chars = ['💗','💕','💖','❤️','🩷','✨'];
    for (let i = 0; i < 18; i++) {
      const h = document.createElement('div');
      h.className = 'mp-burst-heart';
      h.textContent = chars[i % chars.length];
      const angle = Math.random() * 360;
      const dist  = 60 + Math.random() * 120;
      h.style.cssText = `
        left:50%; top:50%;
        font-size:${14 + Math.random()*14}px;
        --bx:${Math.cos(angle * Math.PI/180) * dist}px;
        --by:${Math.sin(angle * Math.PI/180) * dist}px;
        animation-delay:${Math.random()*0.25}s;
      `;
      bg.appendChild(h);
      setTimeout(() => h.remove(), 1400);
    }
  }

  /* ══════════════════════════════════════════
     LIVE PROGRESS BAR LOOP
  ══════════════════════════════════════════ */
  _startProgressLoop() {
    const update = () => {
      if (!this.container) return;
      const audio  = sound.audioElement;
      const cur    = audio.currentTime || 0;
      const dur    = audio.duration    || 0;
      const pct    = dur ? (cur / dur) * 100 : 0;

      const fillEl  = this.container.querySelector('#mp-seek-fill');
      const thumbEl = this.container.querySelector('#mp-seek-thumb');
      const curEl   = this.container.querySelector('#mp-time-cur');

      if (fillEl && thumbEl && curEl && !this._seekingRef?.()) {
        fillEl.style.width = `${pct}%`;
        thumbEl.style.left = `${pct}%`;
        curEl.textContent  = this._fmt(cur);
      }

      this._raf = requestAnimationFrame(update);
    };
    this._raf = requestAnimationFrame(update);
  }

  _fmt(secs) {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  /* ══════════════════════════════════════════
     CLEANUP
  ══════════════════════════════════════════ */
  destroy() {
    if (this._raf) cancelAnimationFrame(this._raf);
    if (this._marqueeTimer) clearInterval(this._marqueeTimer);
    if (this._particleTimer) clearTimeout(this._particleTimer);
  }

  /* ══════════════════════════════════════════
     INJECTED STYLES  (scoped to .mp-*)
  ══════════════════════════════════════════ */
  _injectStyles() {
    if (document.getElementById('mp-styles')) return;
    const style = document.createElement('style');
    style.id = 'mp-styles';
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&family=Dancing+Script:wght@600;700&display=swap');

      /* ─── ROOT ─── */
      .mp-root {
        position: relative;
        min-height: 100vh;
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem 1rem;
        box-sizing: border-box;
        font-family: 'Quicksand', sans-serif;
        overflow: hidden;
      }

      /* ─── BACKGROUND ─── */
      .mp-bg {
        position: fixed;
        inset: 0;
        background: radial-gradient(ellipse at 30% 20%, #3a0030 0%, #1a0025 40%, #0a0010 70%, #000 100%);
        z-index: 0;
        overflow: hidden;
        pointer-events: none;
      }

      /* Stars */
      .mp-star {
        position: absolute;
        border-radius: 50%;
        background: #fff;
        animation: mpTwinkle var(--dur, 3s) ease-in-out var(--dly, 0s) infinite;
      }
      @keyframes mpTwinkle {
        0%,100% { opacity:0.15; transform:scale(1); }
        50%      { opacity:1;    transform:scale(1.6); }
      }

      /* Floating hearts */
      .mp-float-heart {
        position: absolute;
        animation: mpDrift var(--dur,7s) ease-in-out var(--dly,0s) infinite;
        pointer-events: none;
        filter: drop-shadow(0 0 4px rgba(255,107,157,0.5));
      }
      .mp-float-flower {
        position: absolute;
        animation: mpDriftSlow var(--dur,8s) ease-in-out var(--dly,0s) infinite;
        pointer-events: none;
      }
      @keyframes mpDrift {
        0%,100% { transform: translateY(0) rotate(-8deg); }
        50%      { transform: translateY(-22px) rotate(8deg); }
      }
      @keyframes mpDriftSlow {
        0%,100% { transform: translateY(0) rotate(5deg); opacity:0.35; }
        50%      { transform: translateY(-16px) rotate(-5deg); opacity:0.5; }
      }

      /* Moon */
      .mp-moon {
        position: absolute;
        top: 3%;
        right: 6%;
        font-size: clamp(2.5rem, 5vw, 4rem);
        animation: mpMoonGlow 4s ease-in-out infinite;
        filter: drop-shadow(0 0 16px rgba(255,220,150,0.7));
        pointer-events: none;
      }
      @keyframes mpMoonGlow {
        0%,100% { filter: drop-shadow(0 0 14px rgba(255,210,100,0.6)); }
        50%      { filter: drop-shadow(0 0 28px rgba(255,210,100,1)); }
      }

      /* ─── CARD ─── */
      .mp-card {
        position: relative;
        z-index: 10;
        width: 100%;
        max-width: 860px;
        background: rgba(20, 0, 35, 0.72);
        backdrop-filter: blur(22px);
        -webkit-backdrop-filter: blur(22px);
        border: 1.5px solid rgba(255,107,157,0.25);
        border-radius: 28px;
        padding: 2.2rem 2.4rem 1.8rem;
        box-shadow:
          0 0 0 1px rgba(255,107,157,0.08),
          0 8px 32px rgba(0,0,0,0.6),
          0 0 60px rgba(180,0,80,0.15);
        animation: mpCardIn 0.9s cubic-bezier(0.22,1,0.36,1) both;
      }
      @keyframes mpCardIn {
        from { opacity:0; transform:translateY(40px) scale(0.96); }
        to   { opacity:1; transform:translateY(0) scale(1); }
      }

      /* ─── HEART BTN ─── */
      .mp-heart-btn {
        position: absolute;
        top: 1.2rem;
        right: 1.4rem;
        background: rgba(255,107,157,0.12);
        border: 1.5px solid rgba(255,107,157,0.3);
        border-radius: 50%;
        width: 44px; height: 44px;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer;
        font-size: 1.3rem;
        transition: background 0.2s, transform 0.2s;
        z-index: 5;
      }
      .mp-heart-btn:hover { background: rgba(255,107,157,0.22); }
      .mp-heart-pop { animation: mpHeartPop 0.5s cubic-bezier(0.36,0.07,0.19,0.97); }
      @keyframes mpHeartPop {
        0%   { transform: scale(1); }
        30%  { transform: scale(1.55); }
        60%  { transform: scale(0.88); }
        100% { transform: scale(1); }
      }

      /* ─── TOP SECTION ─── */
      .mp-top {
        display: flex;
        gap: 1.6rem;
        align-items: flex-start;
        margin-bottom: 1.4rem;
      }

      /* Album art */
      .mp-art-wrap {
        position: relative;
        flex-shrink: 0;
        transition: transform 0.35s ease-in;
      }
      .mp-art-wrap.mp-art-flip { transform: rotateY(90deg) scale(0.9); }
      .mp-art-wrap.mp-art-spin .mp-art { animation: mpSpin 8s linear infinite; }
      .mp-art {
        width: clamp(110px, 16vw, 148px);
        height: clamp(110px, 16vw, 148px);
        border-radius: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 2.8rem;
        box-shadow: 0 8px 28px rgba(0,0,0,0.5), 0 0 0 2px rgba(255,107,157,0.3);
        transition: background 0.4s ease;
      }
      .mp-art-note { opacity: 0.5; font-size: 2.4rem; filter: drop-shadow(0 0 8px #fff); }
      .mp-art-ring {
        position: absolute;
        inset: -7px;
        border-radius: 24px;
        border: 2px solid rgba(255,107,157,0.2);
        animation: mpRingPulse 2.5s ease-in-out infinite;
        pointer-events: none;
      }
      @keyframes mpRingPulse {
        0%,100% { border-color: rgba(255,107,157,0.15); box-shadow: 0 0 0 0 rgba(255,107,157,0); }
        50%      { border-color: rgba(255,107,157,0.5);  box-shadow: 0 0 16px 4px rgba(255,107,157,0.2); }
      }
      @keyframes mpSpin {
        from { transform: rotate(0deg); }
        to   { transform: rotate(360deg); }
      }

      /* Info */
      .mp-info { flex: 1; min-width: 0; padding-top: 0.2rem; }
      .mp-badge {
        display: inline-block;
        background: rgba(255,107,157,0.15);
        border: 1px solid rgba(255,107,157,0.3);
        color: ${ACCENT};
        font-size: 0.72rem;
        font-weight: 600;
        letter-spacing: 0.04em;
        padding: 4px 12px;
        border-radius: 20px;
        margin-bottom: 0.6rem;
      }
      .mp-song-title {
        font-family: 'Dancing Script', cursive;
        font-size: clamp(1.6rem, 4vw, 2.3rem);
        color: #fff;
        margin: 0 0 0.25rem;
        line-height: 1.1;
        text-shadow: 0 0 20px rgba(255,107,157,0.4);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .mp-song-artist {
        font-size: 0.83rem;
        color: #c9a0d4;
        font-style: italic;
        margin: 0 0 0.9rem;
      }

      /* Equalizer */
      .mp-eq-row { display: flex; align-items: center; gap: 0.5rem; }
      .mp-eq { display: flex; align-items: flex-end; gap: 3px; height: 20px; }
      .mp-eq-bar {
        width: 4px;
        border-radius: 2px;
        background: linear-gradient(to top, ${ACCENT}, #ffb347);
        animation: mpEqBounce 0.7s ease-in-out infinite alternate;
      }
      .mp-eq-bar:nth-child(1) { height: 10px; animation-duration: 0.55s; }
      .mp-eq-bar:nth-child(2) { height: 18px; animation-duration: 0.70s; }
      .mp-eq-bar:nth-child(3) { height: 14px; animation-duration: 0.60s; }
      .mp-eq-bar:nth-child(4) { height: 20px; animation-duration: 0.80s; }
      .mp-eq-bar:nth-child(5) { height: 12px; animation-duration: 0.65s; }
      @keyframes mpEqBounce {
        from { transform: scaleY(0.25); opacity:0.6; }
        to   { transform: scaleY(1);    opacity:1; }
      }
      .mp-eq-label { font-size: 0.75rem; color: #c9a0d4; font-style: italic; }

      /* ─── MARQUEE ─── */
      .mp-marquee-wrap {
        overflow: hidden;
        background: rgba(255,107,157,0.07);
        border-radius: 8px;
        padding: 6px 0;
        margin-bottom: 1.1rem;
        border: 1px solid rgba(255,107,157,0.12);
      }
      .mp-marquee {
        display: inline-block;
        white-space: nowrap;
        font-size: 0.82rem;
        color: ${ACCENT};
        font-style: italic;
        font-weight: 600;
        animation: mpMarqueeScroll 18s linear infinite;
        padding-left: 100%;
      }
      @keyframes mpMarqueeScroll {
        from { transform: translateX(0); }
        to   { transform: translateX(-100%); }
      }

      /* ─── PROGRESS ─── */
      .mp-progress-section { margin-bottom: 1.2rem; }
      .mp-times {
        display: flex;
        justify-content: space-between;
        font-size: 0.75rem;
        color: rgba(255,255,255,0.5);
        margin-bottom: 6px;
        font-weight: 600;
      }
      .mp-seek-wrap { cursor: pointer; padding: 8px 0; }
      .mp-seek-track {
        position: relative;
        height: 5px;
        background: rgba(255,255,255,0.1);
        border-radius: 10px;
        overflow: visible;
      }
      .mp-seek-fill {
        position: absolute;
        left: 0; top: 0;
        height: 100%;
        border-radius: 10px;
        background: linear-gradient(90deg, ${ACCENT2}, ${ACCENT}, #ffb347);
        box-shadow: 0 0 8px rgba(255,107,157,0.6);
        transition: width 0.25s linear;
      }
      .mp-seek-thumb {
        position: absolute;
        top: 50%;
        transform: translate(-50%, -50%);
        width: 14px; height: 14px;
        background: #fff;
        border-radius: 50%;
        box-shadow: 0 0 0 3px ${ACCENT}, 0 0 10px rgba(255,107,157,0.7);
        transition: left 0.25s linear;
        z-index: 2;
      }
      .mp-seek-wrap:hover .mp-seek-thumb { width:18px; height:18px; }

      /* ─── CONTROLS ─── */
      .mp-controls {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.9rem;
        margin-bottom: 1.1rem;
      }
      .mp-ctrl {
        background: none;
        border: none;
        cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        border-radius: 50%;
        transition: transform 0.15s, background 0.15s;
        position: relative;
      }
      .mp-ctrl-sm {
        width: 44px; height: 44px;
        font-size: 1.2rem;
        color: rgba(255,255,255,0.75);
        background: rgba(255,255,255,0.06);
        border: 1px solid rgba(255,255,255,0.1);
      }
      .mp-ctrl-sm:hover {
        background: rgba(255,107,157,0.18);
        color: ${ACCENT};
        transform: scale(1.08);
      }
      .mp-ctrl-main {
        width: 62px; height: 62px;
        font-size: 1.5rem;
        color: #fff;
        background: linear-gradient(135deg, ${ACCENT2}, ${ACCENT});
        box-shadow: 0 4px 20px rgba(255,107,157,0.55), 0 0 0 3px rgba(255,107,157,0.18);
        border: none;
      }
      .mp-ctrl-main:hover { transform: scale(1.1); box-shadow: 0 6px 28px rgba(255,107,157,0.7); }
      .mp-ctrl-main:active { transform: scale(0.96); }

      /* ─── VOLUME ─── */
      .mp-volume-row {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        margin-bottom: 1.4rem;
        padding: 0 0.3rem;
      }
      .mp-vol-icon { font-size: 1.1rem; cursor: pointer; }
      .mp-vol-slider {
        flex: 1;
        -webkit-appearance: none;
        appearance: none;
        height: 4px;
        border-radius: 4px;
        background: rgba(255,255,255,0.12);
        outline: none;
        cursor: pointer;
      }
      .mp-vol-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 14px; height: 14px;
        border-radius: 50%;
        background: ${ACCENT};
        box-shadow: 0 0 6px rgba(255,107,157,0.6);
        cursor: pointer;
      }
      .mp-vol-slider::-moz-range-thumb {
        width: 14px; height: 14px;
        border-radius: 50%;
        background: ${ACCENT};
        border: none;
        cursor: pointer;
      }

      /* ─── PLAYLIST ─── */
      .mp-playlist {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        margin-bottom: 1.2rem;
      }
      .mp-pl-item {
        display: flex;
        align-items: center;
        gap: 0.8rem;
        padding: 0.65rem 0.9rem;
        border-radius: 14px;
        cursor: pointer;
        border: 1px solid transparent;
        transition: background 0.2s, border-color 0.2s;
        position: relative;
        overflow: hidden;
      }
      .mp-pl-item:hover {
        background: rgba(255,107,157,0.08);
        border-color: rgba(255,107,157,0.18);
      }
      .mp-pl-item.mp-pl-active {
        background: rgba(255,107,157,0.13);
        border-color: rgba(255,107,157,0.32);
        box-shadow: 0 0 12px rgba(255,107,157,0.1);
      }
      .mp-pl-art {
        width: 42px; height: 42px;
        border-radius: 10px;
        display: flex; align-items: center; justify-content: center;
        font-size: 1.1rem;
        color: rgba(255,255,255,0.6);
        flex-shrink: 0;
        box-shadow: 0 3px 10px rgba(0,0,0,0.3);
      }
      .mp-pl-info { flex: 1; min-width: 0; }
      .mp-pl-title {
        font-size: 0.88rem;
        font-weight: 700;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .mp-pl-artist {
        font-size: 0.74rem;
        color: rgba(255,255,255,0.45);
        margin-top: 1px;
      }
      .mp-pl-dur {
        font-size: 0.75rem;
        color: rgba(255,255,255,0.35);
        font-weight: 600;
        flex-shrink: 0;
      }
      .mp-pl-playing {
        display: flex;
        align-items: flex-end;
        gap: 2px;
        height: 16px;
        margin-left: 0.4rem;
        flex-shrink: 0;
      }
      .mp-pl-playing span {
        color: ${ACCENT};
        font-size: 0.9rem;
        animation: mpPlNote 0.8s ease-in-out infinite alternate;
      }
      .mp-pl-playing span:nth-child(2) { animation-delay: 0.25s; }
      .mp-pl-playing span:nth-child(3) { animation-delay: 0.5s; }
      @keyframes mpPlNote {
        from { opacity: 0.3; transform: translateY(3px); }
        to   { opacity: 1;   transform: translateY(-3px); }
      }

      /* ─── NEXT HINT ─── */
      .mp-next-hint {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.3rem;
        padding-top: 0.4rem;
        border-top: 1px solid rgba(255,255,255,0.07);
      }
      .mp-next-hint p {
        font-style: italic;
        color: rgba(255,255,255,0.35);
        font-size: 0.8rem;
        margin: 0;
      }
      .mp-next-arrow {
        background: none;
        border: none;
        cursor: pointer;
        font-size: 1.6rem;
        color: ${ACCENT};
        animation: mpBounceDown 1.8s ease-in-out infinite;
        filter: drop-shadow(0 0 8px rgba(255,107,157,0.6));
      }
      @keyframes mpBounceDown {
        0%,100% { transform: translateY(0); }
        50%      { transform: translateY(6px); }
      }

      /* ─── BURST HEARTS ─── */
      .mp-burst-heart {
        position: absolute;
        pointer-events: none;
        z-index: 99;
        animation: mpBurstFly 1.2s ease-out forwards;
      }
      @keyframes mpBurstFly {
        0%   { transform: translate(-50%,-50%) translate(0,0) scale(0.5); opacity:1; }
        100% { transform: translate(-50%,-50%) translate(var(--bx),var(--by)) scale(1.3); opacity:0; }
      }

      /* ─── RESPONSIVE ─── */
      @media (max-width: 600px) {
        .mp-card { padding: 1.6rem 1.2rem 1.4rem; border-radius: 20px; }
        .mp-top  { flex-direction: column; align-items: center; text-align: center; }
        .mp-info { width: 100%; }
        .mp-eq-row { justify-content: center; }
        .mp-song-title { font-size: 1.7rem; }
        .mp-ctrl-main  { width: 56px; height: 56px; font-size: 1.3rem; }
        .mp-ctrl-sm    { width: 40px; height: 40px; font-size: 1.05rem; }
      }
    `;
    document.head.appendChild(style);
  }
}
