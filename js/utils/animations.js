// ============================================
// MICRO-INTERACTIONS & VISUAL EFFECTS
// Implements canvas-free floating particles,
// falling confetti effects, and counting animations
// ============================================

export function initParticles() {
  const container = document.getElementById('particles-container');
  if (!container) return;

  const particleCount = 25;
  container.innerHTML = '';

  for (let i = 0; i < particleCount; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    
    // Random sizes, speeds, and starting horizontal slots
    const size = Math.random() * 5 + 2;
    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    p.style.left = `${Math.random() * 100}vw`;
    
    const duration = Math.random() * 15 + 10;
    p.style.animationDuration = `${duration}s`;
    
    const delay = Math.random() * -20;
    p.style.animationDelay = `${delay}s`;

    // Vary opacity and glowing colors slightly
    p.style.opacity = Math.random() * 0.4 + 0.1;
    const colors = ['#6C5CE7', '#00CEC9', '#A29BFE', '#55EFC4'];
    p.style.background = colors[Math.floor(Math.random() * colors.length)];

    container.appendChild(p);
  }
}

// ── Confetti Burst Animation ──
export function triggerConfetti() {
  const count = 60;
  const colors = ['#6C5CE7', '#A29BFE', '#00CEC9', '#55EFC4', '#FDCB6E', '#FF6B6B'];
  
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    
    // Alternate size shapes
    const width = Math.random() * 8 + 5;
    const height = Math.random() * 12 + 6;
    piece.style.width = `${width}px`;
    piece.style.height = `${height}px`;
    
    // Vary fall duration and horizontal sway delays
    const duration = Math.random() * 1.5 + 1.5;
    piece.style.animation = `confettiFall ${duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards`;
    
    const rotate = Math.random() * 360;
    piece.style.transform = `rotate(${rotate}deg)`;

    document.body.appendChild(piece);

    // Clean up DOM after falling offscreen
    setTimeout(() => piece.remove(), duration * 1000);
  }
}

// ── Numeric Count-Up Animation ──
export function countUp(element, target, duration = 1000) {
  if (!element) return;
  
  let startValue = parseInt(element.textContent, 10) || 0;
  if (startValue === target) return;

  const startTime = performance.now();

  function updateNumber(now) {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    
    // Easing formula (easeOutQuad)
    const easeProgress = progress * (2 - progress);
    
    const current = Math.floor(startValue + (target - startValue) * easeProgress);
    element.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(updateNumber);
    } else {
      element.textContent = target; // Ensure exact final value is set
    }
  }

  requestAnimationFrame(updateNumber);
}
