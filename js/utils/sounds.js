// ============================================
// AUDIO SYNTHESIZER UTILITIES
// Uses Web Audio API to synthesize sounds
// dynamically, requiring zero external MP3 resources
// ============================================

let audioCtx = null;
let isSoundEnabled = true;

export function initSoundSystem() {
  if (audioCtx) return;
  
  // Set up audio context (Chrome, Safari compatible)
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (AudioContextClass) {
    audioCtx = new AudioContextClass();
    
    // Bind global sound request listener
    window.addEventListener('play-sound', (e) => {
      if (e.detail && e.detail.type) {
        playSound(e.detail.type);
      }
    });

    // Toggle sound listener
    window.addEventListener('sound-setting-changed', (e) => {
      isSoundEnabled = e.detail.enabled;
    });

    // Check localStorage settings
    isSoundEnabled = localStorage.getItem('life_saver_sound_enabled') !== 'false';
  }
}

export function playSound(type) {
  if (!isSoundEnabled) return;
  
  // Create audio context on the fly if needed (handles browser locking)
  if (!audioCtx) {
    initSoundSystem();
    if (!audioCtx) return;
  }

  // Resume context if suspended
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const now = audioCtx.currentTime;

  try {
    switch (type) {
      case 'click':
        playClick(now);
        break;
      case 'notification':
        playNotification(now);
        break;
      case 'success':
        playSuccess(now);
        break;
      case 'badge':
        playBadge(now);
        break;
      case 'alarm':
        playAlarm(now);
        break;
      default:
        playClick(now);
    }
  } catch (e) {
    console.error("Synthesizer failed to execute sound profile", e);
  }
}

// ── Synthesized Click Sound ──
function playClick(time) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(800, time);
  osc.frequency.exponentialRampToValueAtTime(100, time + 0.05);

  gain.gain.setValueAtTime(0.1, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(time);
  osc.stop(time + 0.06);
}

// ── Synthesized Dual Notification Chime ──
function playNotification(time) {
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(523.25, time); // C5
  osc1.frequency.setValueAtTime(659.25, time + 0.1); // E5

  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(783.99, time); // G5
  osc2.frequency.setValueAtTime(1046.50, time + 0.1); // C6

  gain.gain.setValueAtTime(0.15, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + 0.25);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(audioCtx.destination);

  osc1.start(time);
  osc2.start(time);
  osc1.stop(time + 0.3);
  osc2.stop(time + 0.3);
}

// ── Synthesized Success Arpeggio (Rising major scale) ──
function playSuccess(time) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = 'sine';
  
  // Arpeggiate rapidly (C5 -> E5 -> G5 -> C6)
  osc.frequency.setValueAtTime(523.25, time); // C5
  osc.frequency.setValueAtTime(659.25, time + 0.08); // E5
  osc.frequency.setValueAtTime(783.99, time + 0.16); // G5
  osc.frequency.setValueAtTime(1046.50, time + 0.24); // C6

  gain.gain.setValueAtTime(0.12, time);
  gain.gain.setValueAtTime(0.12, time + 0.24);
  gain.gain.exponentialRampToValueAtTime(0.01, time + 0.45);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(time);
  osc.stop(time + 0.5);
}

// ── Synthesized Badge Fanfare Chords ──
function playBadge(time) {
  const notes = [261.63, 329.63, 392.00, 523.25]; // C4 Major Chord
  const oscillators = [];
  const gain = audioCtx.createGain();

  gain.gain.setValueAtTime(0.06, time);
  gain.gain.setValueAtTime(0.1, time + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.8);

  notes.forEach((freq, idx) => {
    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    // Arpeggiate entry slightly
    osc.frequency.setValueAtTime(freq, time + idx * 0.05);
    osc.frequency.setValueAtTime(freq * 1.5, time + 0.4 + idx * 0.02); // modulate upwards
    
    osc.connect(gain);
    oscillators.push(osc);
  });

  gain.connect(audioCtx.destination);

  oscillators.forEach(osc => {
    osc.start(time);
    osc.stop(time + 0.95);
  });
}

// ── Synthesized Focus Alarm sound ──
function playAlarm(time) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = 'sawtooth';
  // Alarm sirens: modulate freq back and forth
  osc.frequency.setValueAtTime(800, time);
  osc.frequency.linearRampToValueAtTime(600, time + 0.2);
  osc.frequency.linearRampToValueAtTime(800, time + 0.4);
  osc.frequency.linearRampToValueAtTime(600, time + 0.6);
  osc.frequency.linearRampToValueAtTime(800, time + 0.8);

  gain.gain.setValueAtTime(0.1, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + 1.0);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(time);
  osc.stop(time + 1.15);
}
