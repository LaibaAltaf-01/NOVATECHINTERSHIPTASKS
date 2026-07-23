/* ===================================
   SOUND.JS — UI Sound Effects
   All sounds are synthesized in real time with the Web Audio API,
   so there are no audio files to host or license.
=================================== */

(function () {
  let audioCtx = null;
  let soundOn = localStorage.getItem('portfolio_sound') !== 'off';

  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function tone({ freq = 440, duration = 0.12, type = 'sine', gain = 0.06, glideTo = null, delay = 0 }) {
    if (!soundOn) return;
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    const t0 = ctx.currentTime + delay;
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + duration);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  // ---- Sound presets ----
  const sounds = {
    hover: () => tone({ freq: 720, duration: 0.06, type: 'sine', gain: 0.025 }),
    click: () => tone({ freq: 260, duration: 0.09, type: 'triangle', gain: 0.05, glideTo: 180 }),
    navClick: () => tone({ freq: 480, duration: 0.08, type: 'sine', gain: 0.04, glideTo: 620 }),
    toggle: () => tone({ freq: 500, duration: 0.07, type: 'square', gain: 0.03 }),
    success: () => {
      tone({ freq: 523.25, duration: 0.14, type: 'sine', gain: 0.055, delay: 0 });    // C5
      tone({ freq: 659.25, duration: 0.14, type: 'sine', gain: 0.055, delay: 0.09 }); // E5
      tone({ freq: 783.99, duration: 0.22, type: 'sine', gain: 0.06, delay: 0.18 });  // G5
    },
    error: () => {
      tone({ freq: 220, duration: 0.16, type: 'sawtooth', gain: 0.045, delay: 0 });
      tone({ freq: 174.6, duration: 0.2, type: 'sawtooth', gain: 0.045, delay: 0.11 });
    },
    open: () => tone({ freq: 340, duration: 0.1, type: 'sine', gain: 0.045, glideTo: 560 }),
    close: () => tone({ freq: 560, duration: 0.09, type: 'sine', gain: 0.04, glideTo: 320 })
  };

  window.PortfolioSound = {
    play: (name) => { if (sounds[name]) sounds[name](); },
    isOn: () => soundOn,
    setOn: (val) => {
      soundOn = val;
      localStorage.setItem('portfolio_sound', val ? 'on' : 'off');
    }
  };

  // ---- Wire up UI interactions once DOM is ready ----
  document.addEventListener('DOMContentLoaded', () => {
    // Nav links — distinct click tone
    document.querySelectorAll('.nav-link').forEach(el => {
      el.addEventListener('click', () => window.PortfolioSound.play('navClick'));
      el.addEventListener('mouseenter', () => window.PortfolioSound.play('hover'));
    });

    // Primary/ghost buttons and generic links get a click tone
    document.querySelectorAll('.btn-primary, .btn-ghost, .btn-submit, .social-link, .project-link, .modal-close').forEach(el => {
      el.addEventListener('click', () => window.PortfolioSound.play('click'));
    });

    // Project cards — soft hover tick
    document.querySelectorAll('.project-card').forEach(el => {
      el.addEventListener('mouseenter', () => window.PortfolioSound.play('hover'));
    });

    // Case study modal open/close
    document.querySelectorAll('.view-case-study').forEach(el => {
      el.addEventListener('click', () => window.PortfolioSound.play('open'));
    });
    const modalCloseBtn = document.getElementById('modalClose');
    const modalBackdrop = document.querySelector('.modal-backdrop');
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', () => window.PortfolioSound.play('close'));
    if (modalBackdrop) modalBackdrop.addEventListener('click', () => window.PortfolioSound.play('close'));

    // Contact form now redirects to thank-you.html on success, which plays
    // its own success chime independently — nothing to wire up here.

    // Sound toggle button
    const toggleBtn = document.getElementById('soundToggle');
    if (toggleBtn) {
      const updateIcon = () => {
        toggleBtn.textContent = window.PortfolioSound.isOn() ? '🔊' : '🔇';
        toggleBtn.setAttribute('aria-label', window.PortfolioSound.isOn() ? 'Mute sound' : 'Unmute sound');
      };
      updateIcon();
      toggleBtn.addEventListener('click', () => {
        const next = !window.PortfolioSound.isOn();
        window.PortfolioSound.setOn(next);
        updateIcon();
        if (next) window.PortfolioSound.play('toggle');
      });
    }
  });
})();
