// ============================================
// TOAST NOTIFICATIONS COMPONENT
// Renders sliding, non-blocking toast alerts
// ============================================

export const Toast = {
  init() {
    this.container = document.getElementById('toast-container');
    if (!this.container) return;

    this.styleToastContainer();
  },

  show(title, message, type = 'info', duration = 4000) {
    if (!this.container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type} flex flex-col gap-1 p-4`;
    
    const colors = {
      info: 'var(--color-info)',
      success: 'var(--color-success)',
      warning: 'var(--color-warning)',
      danger: 'var(--color-danger)'
    };
    
    const icons = {
      info: 'ℹ️',
      success: '🏆',
      warning: '⚠️',
      danger: '🚨'
    };

    toast.style.borderLeft = `4px solid ${colors[type] || 'var(--color-primary)'}`;
    
    toast.innerHTML = `
      <div class="flex items-center justify-between gap-3">
        <span class="font-bold text-sm flex items-center gap-2">
          <span>${icons[type] || '🔔'}</span>
          <span>${title}</span>
        </span>
        <button class="toast-close" style="font-size: 14px; opacity: 0.6; cursor: pointer;">×</button>
      </div>
      <p class="text-secondary text-xs mt-1" style="line-height: var(--leading-normal);">${message}</p>
      <div class="toast-progress" style="background: ${colors[type] || 'var(--color-primary)'};"></div>
    `;

    this.container.appendChild(toast);
    
    // Close button action
    toast.querySelector('.toast-close').addEventListener('click', () => {
      this.dismiss(toast);
    });

    // Auto dismiss timer
    const progressBar = toast.querySelector('.toast-progress');
    progressBar.style.animation = `toastProgressAnimation ${duration}ms linear forwards`;

    setTimeout(() => {
      this.dismiss(toast);
    }, duration);
  },

  dismiss(toast) {
    if (!toast || !toast.parentNode) return;
    
    toast.style.animation = 'toastSlideOut var(--duration-fast) var(--ease-in-out) forwards';
    setTimeout(() => {
      if (toast.parentNode) {
        toast.remove();
      }
    }, 200);
  },

  styleToastContainer() {
    const styleEl = document.createElement('style');
    styleEl.innerHTML = `
      .toast-container {
        position: fixed;
        bottom: var(--space-6);
        right: var(--space-6);
        z-index: var(--z-toast);
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
        max-width: 320px;
        width: 100%;
        pointer-events: none;
      }
      .toast {
        background: var(--bg-glass-strong);
        border: 1px solid var(--border-color-strong);
        border-radius: var(--radius-md);
        box-shadow: var(--shadow-lg);
        backdrop-filter: blur(16px);
        pointer-events: auto;
        animation: toastSlideIn var(--duration-normal) var(--ease-spring) forwards;
        overflow: hidden;
        position: relative;
      }
      .toast-progress {
        position: absolute;
        bottom: 0;
        left: 0;
        height: 2px;
        width: 100%;
      }
      @keyframes toastProgressAnimation {
        from { width: 100%; }
        to { width: 0%; }
      }
    `;
    document.head.appendChild(styleEl);
  }
};

export default Toast;
