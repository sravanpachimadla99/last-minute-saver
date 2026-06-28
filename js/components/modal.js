// ============================================
// MODAL CONTROLLER COMPONENT
// Manages popup forms, input fields, and alerts
// ============================================

export const Modal = {
  init() {
    this.overlay = document.getElementById('modal-overlay');
    this.container = document.getElementById('modal-container');
    if (!this.overlay || !this.container) return;

    this.bindEvents();
  },

  bindEvents() {
    // Close modal on clicking backdrop
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) {
        this.close();
      }
    });

    // Close modal on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.overlay.classList.contains('hidden')) {
        this.close();
      }
    });
  },

  open(contentHtml, options = {}) {
    if (!this.overlay || !this.container) return;

    this.container.innerHTML = contentHtml;
    
    // Set custom sizes
    this.container.className = 'modal';
    if (options.size === 'sm') this.container.classList.add('modal-sm');
    if (options.size === 'lg') this.container.classList.add('modal-lg');
    if (options.size === 'xl') this.container.classList.add('modal-xl');

    this.overlay.classList.remove('hidden');
    
    // Add animations
    this.overlay.style.animation = 'modalOverlayIn var(--duration-normal) var(--ease-out) both';
    this.container.style.animation = 'modalContentIn var(--duration-slow) var(--ease-spring) both';

    // Autofocus inputs if present
    const firstInput = this.container.querySelector('input, textarea, select');
    if (firstInput) {
      setTimeout(() => firstInput.focus(), 150);
    }

    // Return reference to container for event bindings inside pages
    return this.container;
  },

  close() {
    if (!this.overlay || !this.container) return;

    this.overlay.style.animation = 'modalOverlayOut var(--duration-fast) var(--ease-in-out) both';
    this.container.style.animation = 'modalContentOut var(--duration-fast) var(--ease-in-out) both';

    setTimeout(() => {
      this.overlay.classList.add('hidden');
      this.container.innerHTML = '';
    }, 200);
  },

  // Helper for quick confirmation dialogs
  confirm(title, message, confirmText = 'Confirm', cancelText = 'Cancel') {
    return new Promise((resolve) => {
      const html = `
        <div class="p-6">
          <h3 class="font-display font-bold text-lg mb-2">${title}</h3>
          <p class="text-secondary text-sm mb-6">${message}</p>
          <div class="flex items-center justify-end gap-3">
            <button id="modal-confirm-cancel" class="btn btn-secondary btn-sm">${cancelText}</button>
            <button id="modal-confirm-yes" class="btn btn-primary btn-sm">${confirmText}</button>
          </div>
        </div>
      `;

      const modalEl = this.open(html, { size: 'sm' });
      
      const handleCancel = () => {
        this.close();
        resolve(false);
      };

      const handleConfirm = () => {
        this.close();
        resolve(true);
      };

      modalEl.querySelector('#modal-confirm-cancel').addEventListener('click', handleCancel);
      modalEl.querySelector('#modal-confirm-yes').addEventListener('click', handleConfirm);
    });
  }
};

// Add standard modal styling constraints
const styleEl = document.createElement('style');
styleEl.innerHTML = `
  .modal-overlay {
    position: fixed;
    inset: 0;
    z-index: var(--z-modal-overlay);
    background: var(--bg-modal-overlay);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--space-4);
  }
  .modal {
    background: var(--bg-glass-strong);
    border: 1px solid var(--border-color-strong);
    border-radius: var(--radius-xl);
    width: 100%;
    max-width: 500px;
    box-shadow: var(--shadow-xl);
    overflow: hidden;
    position: relative;
    max-height: 90vh;
    overflow-y: auto;
  }
  .modal-sm { max-width: 380px; }
  .modal-lg { max-width: 720px; }
  .modal-xl { max-width: 960px; }
`;
document.head.appendChild(styleEl);

export default Modal;
