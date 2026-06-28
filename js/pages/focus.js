// ============================================
// POMODORO / DEEP FOCUS MODE PAGE
// Visual circular timer with synthesised sound alarms
// and zero-asset continuous ambient noise generators
// ============================================

import store from '../store.js';
import Toast from '../components/toast.js';

let timerInterval = null;
let ambientNoiseSource = null;
let ambientGainNode = null;

export const FocusPage = {
  render(container) {
    this.container = container;

    // Timer variables
    this.totalSeconds = 25 * 60; // default 25m
    this.remainingSeconds = this.totalSeconds;
    this.timerState = 'paused'; // 'running', 'paused'
    this.timerType = 'work'; // 'work', 'break'

    this.renderLayout();
    this.updateDisplay();
    this.bindEvents();
  },

  renderLayout() {
    this.container.innerHTML = `
      <div class="focus-layout">
        
        <!-- Preset Interval Selectors -->
        <div class="tab-bar">
          <button class="tab-item active" data-type="work" data-mins="25">🧠 Focus (25m)</button>
          <button class="tab-item" data-type="break" data-mins="5">☕ Break (5m)</button>
          <button class="tab-item" data-type="long-break" data-mins="15">🧘 Rest (15m)</button>
        </div>

        <!-- Visual Ring Timer -->
        <div class="timer-circle-container">
          <svg width="250" height="250">
            <circle class="timer-ring-circle" cx="125" cy="125" r="110"></circle>
            <circle class="timer-ring-progress" id="timer-progress-ring" cx="125" cy="125" r="110" 
                    stroke-dasharray="691" stroke-dashoffset="0"></circle>
          </svg>
          <div class="timer-text-display" id="timer-time-text">25:00</div>
        </div>

        <!-- Buttons Panel -->
        <div class="focus-actions">
          <button id="timer-reset-btn" class="btn btn-secondary btn-icon btn-lg" title="Reset">🔄</button>
          <button id="timer-play-btn" class="btn btn-primary btn-lg" style="height: 56px; border-radius: var(--radius-xl); padding: 0 var(--space-8);">
            ▶️ Start Focus
          </button>
          <button id="timer-skip-btn" class="btn btn-secondary btn-icon btn-lg" title="Skip">⏭️</button>
        </div>

        <div class="divider" style="max-width: 400px; opacity: 0.5;"></div>

        <!-- Synthesized Ambient Noise Machine -->
        <div class="flex flex-col items-center gap-2">
          <span class="text-xs font-bold text-secondary uppercase tracking-wide">Synthesized Ambient Sounds</span>
          <div class="ambient-sounds-list">
            <button class="ambient-sound-btn" data-sound="rain">🌧️ Rain (Brownian)</button>
            <button class="ambient-sound-btn" data-sound="white">💨 Static (White)</button>
            <button class="ambient-sound-btn" data-sound="waves">🌊 Waves (Oscillating)</button>
            <button class="ambient-sound-btn" data-sound="off">🔇 Mute Ambient</button>
          </div>
        </div>

      </div>
    `;
  },

  bindEvents() {
    const playBtn = document.getElementById('timer-play-btn');
    const resetBtn = document.getElementById('timer-reset-btn');
    const skipBtn = document.getElementById('timer-skip-btn');
    
    if (playBtn) {
      playBtn.addEventListener('click', () => this.toggleTimer());
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.resetTimer());
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', () => this.completeTimer(true));
    }

    // Interval tabs
    const tabs = this.container.querySelectorAll('.tab-item');
    tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        tabs.forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        
        const mins = parseInt(e.target.getAttribute('data-mins'), 10);
        this.timerType = e.target.getAttribute('data-type');
        
        this.totalSeconds = mins * 60;
        this.resetTimer();
      });
    });

    // Ambient Noise button mapping
    const soundBtns = this.container.querySelectorAll('.ambient-sound-btn');
    soundBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const type = e.currentTarget.getAttribute('data-sound');
        
        soundBtns.forEach(b => b.classList.remove('playing'));
        if (type !== 'off') {
          e.currentTarget.classList.add('playing');
        }

        this.playAmbientNoise(type);
      });
    });
  },

  toggleTimer() {
    const playBtn = document.getElementById('timer-play-btn');
    if (!playBtn) return;

    if (this.timerState === 'paused') {
      this.timerState = 'running';
      playBtn.innerHTML = '⏸️ Pause';
      playBtn.className = 'btn btn-secondary btn-lg';
      
      // Start ticking loop
      timerInterval = setInterval(() => {
        this.remainingSeconds--;
        this.updateDisplay();

        if (this.remainingSeconds <= 0) {
          this.completeTimer();
        }
      }, 1000);

      window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'click' } }));
    } else {
      this.pauseTimer();
    }
  },

  pauseTimer() {
    const playBtn = document.getElementById('timer-play-btn');
    if (playBtn) {
      playBtn.innerHTML = '▶️ Resume Focus';
      playBtn.className = 'btn btn-primary btn-lg shadow-glow-primary';
    }
    
    this.timerState = 'paused';
    clearInterval(timerInterval);
    window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'click' } }));
  },

  resetTimer() {
    this.pauseTimer();
    this.remainingSeconds = this.totalSeconds;
    this.updateDisplay();
  },

  completeTimer(skipped = false) {
    this.pauseTimer();
    
    if (!skipped) {
      // Trigger Siren alarms
      window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'alarm' } }));

      if (this.timerType === 'work') {
        const minsFocused = Math.round(this.totalSeconds / 60);
        store.addFocusSession(minsFocused, 'Work');
        Toast.show("Focus Session Complete! 🏆", `Awesome! You focused for ${minsFocused} minutes and earned ${minsFocused} XP!`, "success");
      } else {
        Toast.show("Break Over!", "Ready to focus again? Let's get to work!", "info");
      }
    }

    // Toggle automatically to break / work
    if (this.timerType === 'work') {
      this.timerType = 'break';
      this.totalSeconds = 5 * 60;
    } else {
      this.timerType = 'work';
      this.totalSeconds = 25 * 60;
    }

    // Sync active tabs UI
    const tabs = this.container.querySelectorAll('.tab-item');
    tabs.forEach(tab => {
      const type = tab.getAttribute('data-type');
      if (type === this.timerType) tab.classList.add('active');
      else tab.classList.remove('active');
    });

    this.resetTimer();
  },

  updateDisplay() {
    const textEl = document.getElementById('timer-time-text');
    const ringEl = document.getElementById('timer-progress-ring');
    if (!textEl || !ringEl) return;

    // Minutes and seconds formatting
    const mins = Math.floor(this.remainingSeconds / 60);
    const secs = this.remainingSeconds % 60;
    textEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

    // SVG Circle Circumference is 691 (2 * PI * 110)
    const circumference = 691;
    const progress = this.remainingSeconds / this.totalSeconds;
    const offset = circumference - progress * circumference;
    
    ringEl.style.strokeDashoffset = offset;
  },

  // ── Synthesized Ambient Noise Generators (Rain, waves, white noise) ──
  playAmbientNoise(soundType) {
    // Chrome Web Audio unlocking check
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const audioCtx = window.audioContextInstance || new AudioContextClass();
    window.audioContextInstance = audioCtx;

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    // Stop current noise source if running
    if (ambientNoiseSource) {
      try {
        ambientNoiseSource.stop();
      } catch(e) {}
      ambientNoiseSource = null;
    }

    if (soundType === 'off' || !soundType) {
      return;
    }

    const bufferSize = 2 * audioCtx.sampleRate;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    if (soundType === 'white') {
      // 🌬️ White Noise (Simple random values)
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
    } 
    else if (soundType === 'rain') {
      // 🌧️ Brownian/Brown Noise (Filtered values for rain rumble)
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5; // amplify
      }
    } 
    else if (soundType === 'waves') {
      // 🌊 Waves (Low pass filtered white noise with oscillator LFO volume sway)
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
    }

    const source = audioCtx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    // Node routing
    ambientGainNode = audioCtx.createGain();
    
    if (soundType === 'waves') {
      // Create LFO to oscillate gain up and down slowly (like waves crashing)
      const lfo = audioCtx.createOscillator();
      lfo.frequency.setValueAtTime(0.12, audioCtx.currentTime); // 12-second swells
      
      const lfoGain = audioCtx.createGain();
      lfoGain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      
      lfo.connect(lfoGain);
      lfoGain.connect(ambientGainNode.gain);
      lfo.start();
      
      ambientGainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
    } else {
      ambientGainNode.gain.setValueAtTime(0.03, audioCtx.currentTime); // low volume
    }

    source.connect(ambientGainNode);
    ambientGainNode.connect(audioCtx.destination);
    
    source.start(0);
    ambientNoiseSource = source;
  },

  // Cleanup on leaving page view
  destroy() {
    clearInterval(timerInterval);
    if (ambientNoiseSource) {
      try {
        ambientNoiseSource.stop();
      } catch(e) {}
      ambientNoiseSource = null;
    }
  }
};

export default FocusPage;
