// ============================================
// APP SETTINGS PAGE
// Handles theme selections, sound alerts,
// data exports/imports, and Gemini API integration
// ============================================

import store from '../store.js';
import Toast from '../components/toast.js';

export const SettingsPage = {
  render(container) {
    this.container = container;
    this.renderLayout();
    this.bindEvents();
  },

  renderLayout() {
    const profile = store.getProfile();
    const soundEnabled = localStorage.getItem('life_saver_sound_enabled') !== 'false';
    const activeFontSize = localStorage.getItem('life_saver_fontsize') || 'normal';
    const activeContrast = localStorage.getItem('life_saver_contrast') || 'normal';

    this.container.innerHTML = `
      <div class="flex flex-col gap-6 max-w-2xl mx-auto">
        
        <!-- Theme & Appearance -->
        <div class="card p-6 flex flex-col gap-4">
          <h3 class="card-title font-display">Appearance Settings</h3>
          
          <div class="flex items-center justify-between">
            <div class="flex flex-col">
              <span class="font-semibold text-sm">Theme Mode</span>
              <span class="text-xs text-secondary">Switch between dark glass and light styles</span>
            </div>
            <select id="setting-theme-select" class="select" style="max-width: 150px; height: 38px;">
              <option value="dark">Dark Glass</option>
              <option value="light">Light Mode</option>
            </select>
          </div>

          <div class="divider" style="margin: 0; opacity: 0.3;"></div>

          <div class="flex items-center justify-between">
            <div class="flex flex-col">
              <span class="font-semibold text-sm">Contrast Mode</span>
              <span class="text-xs text-secondary">Boost borders and text contrast</span>
            </div>
            <div class="toggle ${activeContrast === 'high' ? 'active' : ''}" id="setting-contrast-toggle">
              <div class="toggle-knob"></div>
            </div>
          </div>

          <div class="divider" style="margin: 0; opacity: 0.3;"></div>

          <div class="flex items-center justify-between">
            <div class="flex flex-col">
              <span class="font-semibold text-sm">Font Scale</span>
              <span class="text-xs text-secondary">Adjust layout text readable sizes</span>
            </div>
            <select id="setting-font-select" class="select" style="max-width: 150px; height: 38px;">
              <option value="normal" ${activeFontSize === 'normal' ? 'selected' : ''}>Standard</option>
              <option value="large" ${activeFontSize === 'large' ? 'selected' : ''}>Large (18px)</option>
              <option value="xlarge" ${activeFontSize === 'xlarge' ? 'selected' : ''}>Extra Large (20px)</option>
            </select>
          </div>
        </div>

        <!-- Notification & Sounds -->
        <div class="card p-6 flex flex-col gap-4">
          <h3 class="card-title font-display">Audio Feedback</h3>
          
          <div class="flex items-center justify-between">
            <div class="flex flex-col">
              <span class="font-semibold text-sm">Synthesized chimes</span>
              <span class="text-xs text-secondary">Play ticks and chimes when checking task and goal lists</span>
            </div>
            <div class="toggle ${soundEnabled ? 'active' : ''}" id="setting-sound-toggle">
              <div class="toggle-knob"></div>
            </div>
          </div>
        </div>

        <!-- Gemini API Integrator -->
        <div class="card p-6 flex flex-col gap-4">
          <h3 class="card-title font-display">Gemini AI Engine</h3>
          <p class="text-xs text-secondary">By default, tasks are broken down using simulated local rules. Provide an API key to wire up live Gemini responses inside the Chat Coach.</p>
          
          <div class="input-group">
            <label class="input-label">Gemini API Key</label>
            <input type="password" id="setting-gemini-key" class="input" value="${profile.geminiApiKey || ''}" placeholder="AIzaSy...">
          </div>
          <button id="setting-gemini-save" class="btn btn-secondary btn-sm" style="align-self: flex-end;">Save Key</button>
        </div>

        <!-- EmailJS Integration (Option B) -->
        <div class="card p-6 flex flex-col gap-4">
          <h3 class="card-title font-display">Email Alarm Integration</h3>
          <p class="text-xs text-secondary">Connect your free <a href="https://www.emailjs.com/" target="_blank" style="color:var(--color-primary);">EmailJS</a> account to receive automated task alarm emails directly from this browser app.</p>
          
          <div class="grid grid-2">
            <div class="input-group">
              <label class="input-label">Service ID</label>
              <input type="text" id="setting-email-service" class="input" value="${profile.emailJsKeys?.serviceId || ''}" placeholder="service_xyz">
            </div>
            <div class="input-group">
              <label class="input-label">Template ID</label>
              <input type="text" id="setting-email-template" class="input" value="${profile.emailJsKeys?.templateId || ''}" placeholder="template_abc">
            </div>
          </div>
          
          <div class="grid grid-2">
            <div class="input-group">
              <label class="input-label">Public Key</label>
              <input type="password" id="setting-email-public" class="input" value="${profile.emailJsKeys?.publicKey || ''}" placeholder="public_key...">
            </div>
            <div class="input-group">
              <label class="input-label">Send Alerts To (Your Email)</label>
              <input type="email" id="setting-email-to" class="input" value="${profile.emailJsKeys?.toEmail || ''}" placeholder="me@example.com">
            </div>
          </div>

          <button id="setting-email-save" class="btn btn-secondary btn-sm" style="align-self: flex-end;">Save Email Setup</button>
        </div>

        <!-- Import / Export backups -->
        <div class="card p-6 flex flex-col gap-4">
          <h3 class="card-title font-display">Data Backups</h3>
          <p class="text-xs text-secondary">Manage your local storage data states. Backups save as raw text JSON files.</p>
          
          <div class="flex flex-wrap items-center gap-3">
            <button id="backup-export-btn" class="btn btn-secondary btn-sm">📤 Export Data</button>
            <label for="backup-import-file" class="btn btn-secondary btn-sm" style="cursor: pointer;">📥 Import Data</label>
            <input type="file" id="backup-import-file" class="hidden" accept=".json">
          </div>
        </div>

      </div>
    `;
  },

  bindEvents() {
    // Theme select change
    const themeSelect = document.getElementById('setting-theme-select');
    if (themeSelect) {
      const activeTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      themeSelect.value = activeTheme;

      themeSelect.addEventListener('change', (e) => {
        const theme = e.target.value;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('life_saver_theme', theme);
        
        // Sync theme button in header if present
        const headerBtn = document.getElementById('header-theme-toggle');
        if (headerBtn) {
          headerBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
        }
        
        window.dispatchEvent(new CustomEvent('theme-changed', { detail: { theme } }));
        Toast.show("Theme Saved", `Switched layout colors to ${theme}.`, "info");
      });
    }

    // High Contrast toggle change
    const contrastToggle = document.getElementById('setting-contrast-toggle');
    if (contrastToggle) {
      contrastToggle.addEventListener('click', () => {
        const active = contrastToggle.classList.toggle('active');
        if (active) {
          document.documentElement.setAttribute('data-contrast', 'high');
          localStorage.setItem('life_saver_contrast', 'high');
        } else {
          document.documentElement.removeAttribute('data-contrast');
          localStorage.setItem('life_saver_contrast', 'normal');
        }
        Toast.show("Contrast Saved", "Applied contrast levels.", "info");
      });
    }

    // Font select change
    const fontSelect = document.getElementById('setting-font-select');
    if (fontSelect) {
      fontSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === 'normal') {
          document.documentElement.removeAttribute('data-fontsize');
        } else {
          document.documentElement.setAttribute('data-fontsize', val);
        }
        localStorage.setItem('life_saver_fontsize', val);
        Toast.show("Font Size Saved", `Layout scale set to ${val}.`, "info");
      });
    }

    // Sound toggle change
    const soundToggle = document.getElementById('setting-sound-toggle');
    if (soundToggle) {
      soundToggle.addEventListener('click', () => {
        const active = soundToggle.classList.toggle('active');
        localStorage.setItem('life_saver_sound_enabled', active);
        
        // Notify synthesized sound script
        window.dispatchEvent(new CustomEvent('sound-setting-changed', { detail: { enabled: active } }));
        
        if (active) {
          window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'click' } }));
        }
        
        Toast.show("Sounds Saved", active ? "Chimes enabled." : "Chimes disabled.", "info");
      });
    }

    // Save Gemini Key
    const saveKeyBtn = document.getElementById('setting-gemini-save');
    if (saveKeyBtn) {
      saveKeyBtn.addEventListener('click', () => {
        const val = document.getElementById('setting-gemini-key').value.trim();
        store.updateProfile({ geminiApiKey: val });
        Toast.show("Gemini Configuration", val ? "API Key saved successfully." : "API Key cleared.", "success");
      });
    }

    // Save EmailJS Keys
    const saveEmailBtn = document.getElementById('setting-email-save');
    if (saveEmailBtn) {
      saveEmailBtn.addEventListener('click', () => {
        const keys = {
          serviceId: document.getElementById('setting-email-service').value.trim(),
          templateId: document.getElementById('setting-email-template').value.trim(),
          publicKey: document.getElementById('setting-email-public').value.trim(),
          toEmail: document.getElementById('setting-email-to').value.trim()
        };
        store.updateProfile({ emailJsKeys: keys });
        Toast.show("EmailJS Configuration", keys.serviceId ? "Email integration settings saved successfully." : "Email settings cleared.", "success");
      });
    }

    // Export Action
    const exportBtn = document.getElementById('backup-export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const stateStr = localStorage.getItem('last_minute_saver_state');
        if (!stateStr) {
          Toast.show("Export Error", "No data state exists to export.", "danger");
          return;
        }

        const blob = new Blob([stateStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `life_saver_backup_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        
        setTimeout(() => {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 100);

        Toast.show("Data Exported", "State backup downloaded successfully.", "success");
      });
    }

    // Import Action
    const importFile = document.getElementById('backup-import-file');
    if (importFile) {
      importFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const stateObj = JSON.parse(event.target.result);
            
            // Basic layout verification
            if (stateObj.tasks && stateObj.goals && stateObj.profile) {
              localStorage.setItem('last_minute_saver_state', JSON.stringify(stateObj));
              Toast.show("Data Imported", "Database loaded successfully! Reloading...", "success");
              setTimeout(() => window.location.reload(), 1500);
            } else {
              Toast.show("Import Error", "JSON schema invalid. Required fields missing.", "danger");
            }
          } catch(err) {
            Toast.show("Import Error", "Failed to parse json file.", "danger");
          }
        };
        reader.readAsText(file);
      });
    }
  }
};

export default SettingsPage;
