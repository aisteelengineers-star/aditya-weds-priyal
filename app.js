(() => {
  'use strict';

  /* -------------------------------------------------------
     TOAST HELPER
     ------------------------------------------------------- */
  const toastEl = document.getElementById('invite-toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2600);
  }

  /* -------------------------------------------------------
     ROSE & LOTUS PETALS HELPER
     ------------------------------------------------------- */
  const petalsLayer = document.getElementById('petals-layer');

  function spawnRoseAndLotusPetals(count = 32) {
    if (!petalsLayer) return;
    petalsLayer.innerHTML = '';

    for (let i = 0; i < count; i++) {
      const petal = document.createElement('span');
      const isLotus = i % 2 === 1;
      petal.className = `petal ${isLotus ? 'petal--lotus' : 'petal--rose'}`;

      const leftPct = 4 + Math.random() * 92;
      const sizePx = (13 + Math.random() * 6).toFixed(1) + 'px';
      const isInstant = i < 12;
      const delayNum = isInstant ? Math.random() * 0.15 : 0.25 + Math.random() * 1.45;
      const durNum = isInstant ? 6.2 + Math.random() * 0.9 : 5.3 + Math.random() * 1.3;

      const swaySign = Math.random() > 0.5 ? 1 : -1;
      const swayA = Math.round(swaySign * (18 + Math.random() * 28)) + 'px';
      const swayB = Math.round(-swaySign * (16 + Math.random() * 26)) + 'px';
      const drift = Math.round(swaySign * (10 + Math.random() * 32)) + 'px';

      const rot0 = Math.round((Math.random() - 0.5) * 40);
      const rot1 = rot0 + Math.round(swaySign * (80 + Math.random() * 70));
      const rot2 = rot1 + Math.round(-swaySign * (70 + Math.random() * 80));
      const rot3 = rot2 + Math.round(swaySign * (90 + Math.random() * 90));

      petal.style.left = `${leftPct}%`;
      petal.style.setProperty('--size', sizePx);
      petal.style.setProperty('--delay', `${delayNum.toFixed(2)}s`);
      petal.style.setProperty('--dur', `${durNum.toFixed(2)}s`);
      petal.style.setProperty('--sway-a', swayA);
      petal.style.setProperty('--sway-b', swayB);
      petal.style.setProperty('--drift', drift);
      petal.style.setProperty('--rot0', `${rot0}deg`);
      petal.style.setProperty('--rot1', `${rot1}deg`);
      petal.style.setProperty('--rot2', `${rot2}deg`);
      petal.style.setProperty('--rot3', `${rot3}deg`);

      petalsLayer.appendChild(petal);
      petal.addEventListener('animationend', () => petal.remove(), { once: true });
    }
  }

  /* -------------------------------------------------------
     0. WEDDING BACKGROUND MUSIC (CUSTOM MP3 OR BUILT-IN INSTRUMENTAL)
     ------------------------------------------------------- */
  const CUSTOM_MUSIC_URL = 'Made-in-Heaven-song.mp3';
  const bgMusicEl = document.getElementById('bg-music');
  const musicToggleBtn = document.getElementById('music-toggle');
  const musicLabelEl = document.getElementById('music-label');

  if (bgMusicEl && CUSTOM_MUSIC_URL && !bgMusicEl.getAttribute('src')) {
    bgMusicEl.src = CUSTOM_MUSIC_URL;
  }

  const musicEngine = (() => {
    let mode = 'none'; // 'audio' | 'synth' | 'none'
    let isPlaying = false;
    let audioCtx = null;
    let masterGain = null;
    let droneOscA = null;
    let droneOscB = null;
    let melodyTimer = null;
    let stepIndex = 0;

    // Gentle Raag Bhupali (C# / Db major pentatonic: Sa Re Ga Pa Dha Sa')
    // Soft santoor/harp-like wedding instrumental sequence
    const MELODY_HZ = [
      277.18, 311.13, 349.23, 415.30, 466.16, 554.37, 466.16, 415.30,
      349.23, 415.30, 311.13, 349.23, 277.18, 0,      415.30, 349.23,
      311.13, 277.18, 311.13, 349.23, 415.30, 466.16, 415.30, 0
    ];

    function updateToggleUI() {
      if (!musicToggleBtn) return;
      musicToggleBtn.classList.toggle('is-playing', isPlaying);
      musicToggleBtn.setAttribute('aria-pressed', String(isPlaying));
      musicToggleBtn.setAttribute('aria-label', isPlaying ? 'Pause wedding music' : 'Play wedding music');
      if (musicLabelEl) {
        musicLabelEl.textContent = isPlaying ? 'Music On' : 'Music Off';
      }
    }

    function playPluckedNote(freq, duration = 1.6) {
      if (!audioCtx || !masterGain || !freq) return;
      const now = audioCtx.currentTime;

      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const noteGain = audioCtx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + duration);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.11, now + 0.04);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      const harmonicGain = audioCtx.createGain();
      harmonicGain.gain.setValueAtTime(0.28, now);

      osc1.connect(filter);
      osc2.connect(harmonicGain);
      harmonicGain.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    }

    function startSynth() {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;

      if (!audioCtx) {
        audioCtx = new AudioContextClass();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.0;
        masterGain.connect(audioCtx.destination);
      }

      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0.65, now + 0.8);

      // Warm tanpura-style soft drone (Sa & Pa)
      if (!droneOscA) {
        const droneGain = audioCtx.createGain();
        droneGain.gain.value = 0.045;
        const droneFilter = audioCtx.createBiquadFilter();
        droneFilter.type = 'lowpass';
        droneFilter.frequency.value = 450;

        droneOscA = audioCtx.createOscillator();
        droneOscA.type = 'sine';
        droneOscA.frequency.value = 138.59; // C#3

        droneOscB = audioCtx.createOscillator();
        droneOscB.type = 'sine';
        droneOscB.frequency.value = 207.65; // G#3

        droneOscA.connect(droneFilter);
        droneOscB.connect(droneFilter);
        droneFilter.connect(droneGain);
        droneGain.connect(masterGain);

        droneOscA.start();
        droneOscB.start();
      }

      if (!melodyTimer) {
        playPluckedNote(MELODY_HZ[stepIndex % MELODY_HZ.length], 1.7);
        stepIndex += 1;
        melodyTimer = setInterval(() => {
          if (!isPlaying) return;
          const freq = MELODY_HZ[stepIndex % MELODY_HZ.length];
          playPluckedNote(freq, 1.7);
          stepIndex += 1;
        }, 720);
      }

      mode = 'synth';
      isPlaying = true;
      updateToggleUI();
      return true;
    }

    function pauseSynth() {
      if (audioCtx && masterGain) {
        const now = audioCtx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(masterGain.gain.value, now);
        masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      }
      if (melodyTimer) {
        clearInterval(melodyTimer);
        melodyTimer = null;
      }
      isPlaying = false;
      updateToggleUI();
    }

    async function start() {
      if (mode === 'audio' && bgMusicEl) {
        try {
          await bgMusicEl.play();
          isPlaying = true;
          updateToggleUI();
          return;
        } catch {
          // Fall back to synth below
        }
      }

      if (mode === 'none' && bgMusicEl && bgMusicEl.getAttribute('src')) {
        try {
          bgMusicEl.volume = 0.45;
          await bgMusicEl.play();
          mode = 'audio';
          isPlaying = true;
          updateToggleUI();
          return;
        } catch {
          // assets/music.mp3 missing or unplayable — use built-in instrumental
        }
      }

      startSynth();
    }

    function toggle() {
      if (isPlaying) {
        if (mode === 'audio' && bgMusicEl) {
          bgMusicEl.pause();
          isPlaying = false;
          updateToggleUI();
        } else {
          pauseSynth();
        }
      } else {
        start();
      }
    }

    return { start, toggle, updateToggleUI };
  })();

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', () => {
      musicEngine.toggle();
    });
  }

  /* -------------------------------------------------------
     1. SCROLL-IN ANIMATIONS & WORD-BY-WORD SHLOKA
     ------------------------------------------------------- */
  const cards = Array.from(document.querySelectorAll('.invite-card'));
  const shlokaWords = Array.from(document.querySelectorAll('.shloka-word'));
  const ganeshCard = document.querySelector('.card-ganesh');
  let shlokaStarted = false;

  function revealShlokaWordByWord() {
    if (shlokaStarted) return;
    shlokaStarted = true;
    shlokaWords.forEach((word, index) => {
      setTimeout(() => {
        word.classList.add('revealed');
      }, 550 + index * 200);
    });
  }

  const cardObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          if (entry.target.classList.contains('card-ganesh') && !document.body.classList.contains('envelope-locked')) {
            revealShlokaWordByWord();
          }
          cardObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  cards.forEach((card) => cardObserver.observe(card));

  /* -------------------------------------------------------
     ROYAL ENVELOPE COVER (TAP TO OPEN)
     ------------------------------------------------------- */
  const envelopeGate = document.getElementById('envelope-gate');
  const openEnvelopeBtn = document.getElementById('open-envelope-btn');
  let envelopeOpened = false;

  function openInvitationEnvelope() {
    if (envelopeOpened) return;
    envelopeOpened = true;

    musicEngine.start();
    if (musicToggleBtn) {
      musicToggleBtn.hidden = false;
    }

    if (envelopeGate) {
      envelopeGate.classList.add('is-opening');
    }
    spawnRoseAndLotusPetals(28);

    // Reveal Shri Ganesh slide smoothly right as the silk veil & bow part
    setTimeout(() => {
      if (ganeshCard) {
        ganeshCard.classList.add('is-visible');
        revealShlokaWordByWord();
      }
    }, 850);

    setTimeout(() => {
      document.body.classList.remove('envelope-locked');
      if (envelopeGate) {
        envelopeGate.classList.add('is-opened');
        setTimeout(() => {
          envelopeGate.hidden = true;
        }, 850);
      }
    }, 1650);
  }

  if (openEnvelopeBtn) {
    openEnvelopeBtn.addEventListener('click', openInvitationEnvelope);
    openEnvelopeBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openInvitationEnvelope();
      }
    });
  } else {
    document.body.classList.remove('envelope-locked');
    if (ganeshCard) {
      ganeshCard.classList.add('is-visible');
      revealShlokaWordByWord();
    }
  }

  /* -------------------------------------------------------
     2. SCRATCH CARD + LIVE COUNTDOWN + GOOGLE CALENDAR
     ------------------------------------------------------- */
  const scratchBox = document.getElementById('scratch-box');
  const scratchCanvas = document.getElementById('scratch-canvas');
  const scratchFallbackBtn = document.getElementById('scratch-reveal-fallback');
  const dateTrigger = document.getElementById('date-calendar-trigger');
  const calendarPanel = document.getElementById('calendar-action-panel');
  const calendarHint = document.getElementById('calendar-hint');
  const gcalLink = document.getElementById('add-gcal-link');

  let isScratchRevealed = false;
  let isDrawingScratch = false;
  let lastScratchPt = null;
  let scratchMoveCount = 0;

  function paintGoldFoil() {
    if (!scratchCanvas || !scratchBox || isScratchRevealed) return;
    const rect = scratchBox.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    scratchCanvas.width = Math.round(rect.width * dpr);
    scratchCanvas.height = Math.round(rect.height * dpr);

    const ctx = scratchCanvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Rich antique champagne-gold gradient
    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, '#c8a463');
    grad.addColorStop(0.28, '#e3c78a');
    grad.addColorStop(0.55, '#b68e4c');
    grad.addColorStop(0.82, '#e8cf97');
    grad.addColorStop(1, '#b89150');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Subtle shimmer diagonal lines
    ctx.strokeStyle = 'rgba(255, 250, 232, 0.16)';
    ctx.lineWidth = 1;
    for (let x = -rect.height; x < rect.width + rect.height; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + rect.height * 0.65, rect.height);
      ctx.stroke();
    }

    // Inner border
    ctx.strokeStyle = 'rgba(255, 249, 232, 0.52)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(8, 8, rect.width - 16, rect.height - 16);

    // Foil prompt text
    ctx.fillStyle = '#3b3a20';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const titleSize = Math.max(13, Math.round(rect.width * 0.062));
    const subSize = Math.max(11, Math.round(rect.width * 0.045));
    ctx.font = `600 ${titleSize}px "Cinzel Decorative", Georgia, serif`;
    ctx.fillText('SCRATCH HERE', rect.width / 2, rect.height / 2 - subSize * 0.9);
    ctx.font = `italic 500 ${subSize}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText('to reveal the wedding date', rect.width / 2, rect.height / 2 + titleSize * 0.78);

    ctx.restore();
  }

  function revealScratchCard() {
    if (isScratchRevealed) return;
    isScratchRevealed = true;
    window.getSelection?.()?.removeAllRanges?.();
    if (scratchBox) scratchBox.classList.add('is-revealed');
    if (scratchFallbackBtn) {
      scratchFallbackBtn.textContent = 'Wedding date revealed ✓';
      scratchFallbackBtn.classList.add('is-done');
      scratchFallbackBtn.disabled = true;
    }
    spawnRoseAndLotusPetals(32);
    showToast('Save the date: 30th – 31st Jan 2027');
  }

  function checkScratchProgress() {
    if (!scratchCanvas || isScratchRevealed) return;
    const ctx = scratchCanvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = scratchCanvas;
    if (!width || !height) return;

    const data = ctx.getImageData(0, 0, width, height).data;
    const stride = 32; // sample every 8th pixel (8 * 4 RGBA channels)
    let transparent = 0;
    let total = 0;

    for (let i = 3; i < data.length; i += stride) {
      total += 1;
      if (data[i] < 40) transparent += 1;
    }

    if (total > 0 && transparent / total >= 0.42) {
      revealScratchCard();
    }
  }

  function scratchAt(clientX, clientY) {
    if (!scratchCanvas || isScratchRevealed) return;
    const ctx = scratchCanvas.getContext('2d');
    if (!ctx) return;

    const rect = scratchCanvas.getBoundingClientRect();
    const dpr = scratchCanvas.width / rect.width;
    const x = (clientX - rect.left) * dpr;
    const y = (clientY - rect.top) * dpr;
    const brushRadius = Math.max(18, rect.width * 0.085) * dpr;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushRadius * 2;

    ctx.beginPath();
    if (lastScratchPt) {
      ctx.moveTo(lastScratchPt.x, lastScratchPt.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.arc(x, y, brushRadius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    lastScratchPt = { x, y };
    scratchMoveCount += 1;
    if (scratchMoveCount % 6 === 0) {
      checkScratchProgress();
    }
  }

  if (scratchCanvas && scratchBox) {
    paintGoldFoil();

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => {
        if (!isScratchRevealed) paintGoldFoil();
      });
      ro.observe(scratchBox);
    }

    scratchCanvas.addEventListener('pointerdown', (e) => {
      if (isScratchRevealed) return;
      isDrawingScratch = true;
      lastScratchPt = null;
      scratchCanvas.setPointerCapture?.(e.pointerId);
      scratchAt(e.clientX, e.clientY);
    });

    scratchCanvas.addEventListener('pointermove', (e) => {
      if (!isDrawingScratch || isScratchRevealed) return;
      scratchAt(e.clientX, e.clientY);
    });

    const stopScratch = () => {
      if (!isDrawingScratch) return;
      isDrawingScratch = false;
      lastScratchPt = null;
      checkScratchProgress();
    };

    scratchCanvas.addEventListener('pointerup', stopScratch);
    scratchCanvas.addEventListener('pointercancel', stopScratch);
  }

  if (scratchFallbackBtn) {
    scratchFallbackBtn.addEventListener('click', revealScratchCard);
  }

  if (dateTrigger && calendarPanel) {
    dateTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willShow = calendarPanel.hidden;
      calendarPanel.hidden = !willShow;
      dateTrigger.setAttribute('aria-expanded', String(willShow));
      if (calendarHint) {
        calendarHint.hidden = willShow;
      }
    });
  }

  if (gcalLink) {
    gcalLink.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }

  // Live Wedding Countdown to 30 Jan 2027 1:00 PM IST
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins = document.getElementById('cd-mins');
  const cdSecs = document.getElementById('cd-secs');
  const countdownGrid = document.getElementById('wedding-countdown');
  const WEDDING_TARGET_MS = new Date('2027-01-30T13:00:00+05:30').getTime();

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function updateCountdown() {
    if (!cdDays || !cdHours || !cdMins || !cdSecs) return;
    const diff = WEDDING_TARGET_MS - Date.now();
    if (diff <= 0) {
      if (countdownGrid) {
        countdownGrid.innerHTML = '<p class="italic-lead" style="grid-column: 1 / -1;">The Celebrations Have Begun!</p>';
      }
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    cdDays.textContent = String(days);
    cdHours.textContent = pad2(hours);
    cdMins.textContent = pad2(mins);
    cdSecs.textContent = pad2(secs);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* -------------------------------------------------------
     CAROUSEL ARROWS & DOTS SYNC HELPER
     ------------------------------------------------------- */
  function bindCarousel(trackId, controlsId, slideSelector) {
    const track = document.getElementById(trackId);
    const controls = document.getElementById(controlsId);
    if (!track || !controls) return;

    const slides = Array.from(track.querySelectorAll(slideSelector));
    const dots = Array.from(controls.querySelectorAll('.c-dot'));
    const prevBtn = controls.querySelector('[data-dir="prev"]');
    const nextBtn = controls.querySelector('[data-dir="next"]');
    let activeIdx = 0;

    function scrollToSlide(idx) {
      const clamped = Math.max(0, Math.min(slides.length - 1, idx));
      const target = slides[clamped];
      if (!target) return;
      const targetLeft = target.offsetLeft - (track.clientWidth - target.offsetWidth) / 2;
      track.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }

    function updateControls() {
      const trackCenter = track.scrollLeft + track.clientWidth / 2;
      let closestIdx = 0;
      let minDist = Infinity;

      slides.forEach((slide, idx) => {
        const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
        const dist = Math.abs(trackCenter - slideCenter);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });

      activeIdx = closestIdx;
      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === activeIdx);
      });
      if (prevBtn) prevBtn.disabled = activeIdx === 0;
      if (nextBtn) nextBtn.disabled = activeIdx === slides.length - 1;
    }

    track.addEventListener('scroll', updateControls, { passive: true });
    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => scrollToSlide(idx));
    });
    if (prevBtn) {
      prevBtn.addEventListener('click', () => scrollToSlide(activeIdx - 1));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => scrollToSlide(activeIdx + 1));
    }
    updateControls();
  }

  bindCarousel('celebrations-track', 'celeb-controls', '.celeb-slide');
  bindCarousel('photos-track', 'photo-controls', '.photo-slide');

  /* -------------------------------------------------------
     4. CELEBRATIONS FULLSCREEN MODAL + DRESS CODE DETAILS
     ------------------------------------------------------- */
  const DRESS_CODE_DATA = {
    sunlit: {
      colors: ['#d61f82', '#FFEA00', '#ff7518', '#2a9d5c'],
      notes: [
        { role: 'Her', text: 'All bright colours: sharara, gharara or farshi heavy salwar suit' },
        { role: 'Him', text: 'Bright kurta, styled with pyjama, a Nehru jacket or dhoti pants' }
      ]
    },
    sangeet: {
      colors: ['#141416', '#cfd4dc', '#1b2a4a', '#7a263a'],
      notes: [
        { role: 'Her', text: 'Glam and glitz: shimmer or sequin lehenga, drape saree or cocktail gown' },
        { role: 'Him', text: 'A tailored suit in a jewel tone for a touch of glam, worn with a shirt or a kurta-style shirt' }
      ]
    },
    vivah: {
      colors: ['#cbbba0', '#fbf7ec', '#d4af5a', '#9e7724'],
      notes: [
        { role: 'Her', text: 'Traditional saree in gold, ivory, beige or white' },
        { role: 'Him', text: 'Jodhpuri bandhgala in ivory, white and beige with gold' }
      ]
    },
    reception: {
      colors: ['#9e1938', '#e3b5a4', '#0b7a53', '#112240', '#3d1e54', '#1a1a22'],
      notes: [
        { role: 'Her & Him', text: 'Open choice for you both: wear whatever feels most comfortable and most like you.' }
      ]
    }
  };

  const celebSlides = Array.from(document.querySelectorAll('.celeb-slide'));
  const celebModal = document.getElementById('celeb-modal');
  const celebStage = document.getElementById('celeb-modal-stage');
  const celebClose = document.getElementById('celeb-modal-close');
  const celebPrev = document.getElementById('celeb-prev');
  const celebNext = document.getElementById('celeb-next');
  let activeCelebIdx = 0;

  function buildDressCodeCard(celebKey) {
    const info = DRESS_CODE_DATA[celebKey];
    if (!info) return null;

    const card = document.createElement('div');
    card.className = 'modal-dress-card';

    const eyebrow = document.createElement('p');
    eyebrow.className = 'dress-eyebrow';
    eyebrow.textContent = 'DRESS CODE';
    card.appendChild(eyebrow);

    const arch = document.createElement('div');
    arch.className = 'dress-palette-arch';
    arch.setAttribute('aria-hidden', 'true');
    info.colors.forEach((hex) => {
      const swatch = document.createElement('span');
      swatch.className = 'dress-swatch';
      swatch.style.backgroundColor = hex;
      arch.appendChild(swatch);
    });
    card.appendChild(arch);

    const notesWrap = document.createElement('div');
    notesWrap.className = 'dress-notes';
    info.notes.forEach(({ role, text }) => {
      const row = document.createElement('div');
      const roleEl = document.createElement('p');
      roleEl.className = 'dress-role';
      roleEl.textContent = role;
      const textEl = document.createElement('p');
      textEl.className = 'dress-text';
      textEl.textContent = text;
      row.appendChild(roleEl);
      row.appendChild(textEl);
      notesWrap.appendChild(row);
    });
    card.appendChild(notesWrap);

    return card;
  }

  function renderCelebModal(index) {
    if (!celebStage || !celebSlides.length) return;
    activeCelebIdx = (index + celebSlides.length) % celebSlides.length;
    const sourceSlide = celebSlides[activeCelebIdx];
    const celebKey = sourceSlide.getAttribute('data-celeb');
    const cardClone = sourceSlide.querySelector('.mini-card').cloneNode(true);
    cardClone.removeAttribute('data-open-celeb');
    cardClone.setAttribute('tabindex', '-1');

    celebStage.innerHTML = '';
    celebStage.appendChild(cardClone);

    const dressCard = buildDressCodeCard(celebKey);
    if (dressCard) {
      celebStage.appendChild(dressCard);
    }
  }

  function openCelebModal(index) {
    renderCelebModal(index);
    celebModal.hidden = false;
    celebModal.scrollTop = 0;
    document.body.style.overflow = 'hidden';
  }

  function closeCelebModal() {
    celebModal.hidden = true;
    document.body.style.overflow = '';
  }

  celebSlides.forEach((slide, idx) => {
    slide.querySelectorAll('[data-open-celeb]').forEach((btn) => {
      btn.addEventListener('click', () => openCelebModal(idx));
    });
  });

  if (celebClose) celebClose.addEventListener('click', closeCelebModal);
  if (celebPrev) celebPrev.addEventListener('click', () => renderCelebModal(activeCelebIdx - 1));
  if (celebNext) celebNext.addEventListener('click', () => renderCelebModal(activeCelebIdx + 1));
  if (celebModal) {
    celebModal.addEventListener('click', (e) => {
      if (e.target === celebModal) closeCelebModal();
    });
  }

  /* -------------------------------------------------------
     5. MEMORY LANE PHOTOS FULLSCREEN LIGHTBOX
     ------------------------------------------------------- */
  const photoBtns = Array.from(document.querySelectorAll('.photo-slide'));
  const photoModal = document.getElementById('photo-modal');
  const photoModalImg = document.getElementById('photo-modal-img');
  const photoCounter = document.getElementById('photo-counter');
  const photoClose = document.getElementById('photo-modal-close');
  const photoPrev = document.getElementById('photo-prev');
  const photoNext = document.getElementById('photo-next');
  let activePhotoIdx = 0;

  function renderPhotoModal(index) {
    if (!photoModalImg || !photoBtns.length) return;
    activePhotoIdx = (index + photoBtns.length) % photoBtns.length;
    const activeBtn = photoBtns[activePhotoIdx];
    const img = activeBtn.querySelector('img');
    const year = activeBtn.getAttribute('data-year');
    if (img) {
      photoModalImg.src = img.src;
      photoModalImg.alt = img.alt;
    }
    if (photoCounter) {
      photoCounter.textContent = year
        ? `${year}  ·  ${activePhotoIdx + 1} / ${photoBtns.length}`
        : `${activePhotoIdx + 1} / ${photoBtns.length}`;
    }
  }

  function openPhotoModal(index) {
    renderPhotoModal(index);
    photoModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closePhotoModal() {
    photoModal.hidden = true;
    document.body.style.overflow = '';
  }

  photoBtns.forEach((btn, idx) => {
    const img = btn.querySelector('img');
    if (img) {
      const syncOrientation = () => {
        if (img.naturalWidth && img.naturalHeight) {
          btn.classList.toggle('photo-slide--landscape', img.naturalWidth > img.naturalHeight * 1.08);
        }
      };
      if (img.complete) syncOrientation();
      else img.addEventListener('load', syncOrientation, { once: true });
    }
    btn.addEventListener('click', () => openPhotoModal(idx));
  });

  if (photoClose) photoClose.addEventListener('click', closePhotoModal);
  if (photoPrev) photoPrev.addEventListener('click', () => renderPhotoModal(activePhotoIdx - 1));
  if (photoNext) photoNext.addEventListener('click', () => renderPhotoModal(activePhotoIdx + 1));
  if (photoModal) {
    photoModal.addEventListener('click', (e) => {
      if (e.target === photoModal) closePhotoModal();
    });
  }

  /* -------------------------------------------------------
     KEYBOARD & TOUCH SWIPE IN MODALS
     ------------------------------------------------------- */
  document.addEventListener('keydown', (e) => {
    if (!celebModal.hidden) {
      if (e.key === 'Escape') closeCelebModal();
      if (e.key === 'ArrowLeft') renderCelebModal(activeCelebIdx - 1);
      if (e.key === 'ArrowRight') renderCelebModal(activeCelebIdx + 1);
    } else if (!photoModal.hidden) {
      if (e.key === 'Escape') closePhotoModal();
      if (e.key === 'ArrowLeft') renderPhotoModal(activePhotoIdx - 1);
      if (e.key === 'ArrowRight') renderPhotoModal(activePhotoIdx + 1);
    }
  });

  function addSwipeSupport(el, onPrev, onNext) {
    if (!el) return;
    let startX = 0;
    el.addEventListener('touchstart', (e) => {
      startX = e.changedTouches[0].clientX;
    }, { passive: true });
    el.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) {
        if (dx > 0) onPrev();
        else onNext();
      }
    }, { passive: true });
  }

  addSwipeSupport(celebModal, () => renderCelebModal(activeCelebIdx - 1), () => renderCelebModal(activeCelebIdx + 1));
  addSwipeSupport(photoModal, () => renderPhotoModal(activePhotoIdx - 1), () => renderPhotoModal(activePhotoIdx + 1));

  /* -------------------------------------------------------
     6. SHARE YOUR PHOTOS (PICKER + PROGRESS + TICKS)
     ------------------------------------------------------- */
  const photoInput = document.getElementById('guest-photo-input');
  const photoDropzone = document.getElementById('photo-dropzone');
  const progressWrap = document.getElementById('share-progress-wrap');
  const progressBar = document.getElementById('share-progressbar');
  const progressFill = document.getElementById('share-progress-fill');
  const progressLabel = document.getElementById('share-progress-label');
  const progressPct = document.getElementById('share-progress-pct');
  const shareGallery = document.getElementById('share-gallery');

  const uploadedItems = [];

  function handleGuestFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;

    if (progressWrap) progressWrap.hidden = false;
    if (shareGallery) shareGallery.hidden = false;

    const batchItems = files.map((file) => {
      const card = document.createElement('div');
      card.className = 'uploaded-thumb';

      const img = document.createElement('img');
      img.alt = file.name || 'Guest uploaded photo';
      img.src = URL.createObjectURL(file);

      const bar = document.createElement('div');
      bar.className = 'thumb-progress-bar';
      const fill = document.createElement('div');
      fill.className = 'thumb-progress-fill';
      bar.appendChild(fill);

      const tick = document.createElement('span');
      tick.className = 'upload-tick';
      tick.setAttribute('aria-label', 'Uploaded');
      tick.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3.5 8.5 6.5 11.5 12.5 5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

      card.appendChild(img);
      card.appendChild(bar);
      card.appendChild(tick);
      if (shareGallery) shareGallery.appendChild(card);

      const item = { card, fill, pct: 0, done: false };
      uploadedItems.push(item);
      return item;
    });

    batchItems.forEach((item, idx) => {
      const startDelay = idx * 180;
      const stepMs = 70;
      const stepInc = 10 + Math.random() * 7;

      setTimeout(() => {
        const timer = setInterval(() => {
          item.pct = Math.min(100, item.pct + stepInc);
          item.fill.style.width = `${Math.round(item.pct)}%`;

          const totalPct = Math.round(
            uploadedItems.reduce((sum, it) => sum + it.pct, 0) / uploadedItems.length
          );
          if (progressFill) progressFill.style.width = `${totalPct}%`;
          if (progressPct) progressPct.textContent = `${totalPct}%`;
          if (progressBar) progressBar.setAttribute('aria-valuenow', String(totalPct));

          if (item.pct >= 100) {
            clearInterval(timer);
            item.done = true;
            item.card.classList.add('is-done');
            const allDone = uploadedItems.every((it) => it.done);
            if (progressLabel) {
              const count = uploadedItems.length;
              progressLabel.textContent = allDone
                ? `${count} ${count === 1 ? 'photo' : 'photos'} added to the album ✓`
                : `Uploading ${count} ${count === 1 ? 'photo' : 'photos'}…`;
            }
          } else if (progressLabel) {
            progressLabel.textContent = `Uploading ${uploadedItems.length} ${uploadedItems.length === 1 ? 'photo' : 'photos'}…`;
          }
        }, stepMs);
      }, startDelay);
    });
  }

  if (photoInput) {
    photoInput.addEventListener('change', (e) => {
      handleGuestFiles(e.target.files);
      photoInput.value = '';
    });
  }

  if (photoDropzone) {
    photoDropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (photoInput) photoInput.click();
      }
    });

    ['dragenter', 'dragover'].forEach((evt) => {
      photoDropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        photoDropzone.classList.add('is-dragover');
      });
    });

    ['dragleave', 'drop'].forEach((evt) => {
      photoDropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        photoDropzone.classList.remove('is-dragover');
      });
    });

    photoDropzone.addEventListener('drop', (e) => {
      handleGuestFiles(e.dataTransfer?.files);
    });
  }

  /* -------------------------------------------------------
     7. SEND YOUR WISHES (WHATSAPP)
     ------------------------------------------------------- */
  const COUPLE_WHATSAPP_NUMBER = '918979288997';
  const wishesForm = document.getElementById('wishes-form');
  const wishNameInput = document.getElementById('wish-name');
  const wishMessageInput = document.getElementById('wish-message');

  if (wishesForm && wishNameInput && wishMessageInput) {
    wishesForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const senderName = wishNameInput.value.trim();
      const wishText = wishMessageInput.value.trim();

      if (!senderName) {
        showToast('Please enter your name first');
        wishNameInput.focus();
        return;
      }

      if (!wishText) {
        showToast('Please write your wishes message');
        wishMessageInput.focus();
        return;
      }

      const formattedMessage =
        `Warm Wedding Wishes for Aditya & Priyal!\n\n` +
        `${wishText}\n\n` +
        `— ${senderName}`;

      const whatsappUrl = `https://wa.me/${COUPLE_WHATSAPP_NUMBER}?text=${encodeURIComponent(formattedMessage)}`;
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp with your wishes…');
    });
  }
})();
