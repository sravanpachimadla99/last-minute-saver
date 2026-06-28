// ============================================
// PROFILE & ONBOARDING PAGE
// Manages name, role, working hours, and peak energy slots
// ============================================

import store from '../store.js';
import Toast from '../components/toast.js';

export const ProfilePage = {
  render(container) {
    this.container = container;
    const profile = store.getProfile();

    if (!profile.onboarded) {
      this.renderOnboarding();
    } else {
      this.renderProfile();
    }
  },

  renderOnboarding() {
    this.container.innerHTML = `
      <div class="card p-6 flex flex-col gap-6 max-w-xl mx-auto mt-6 shadow-xl" style="border: 1px solid var(--color-primary-glow);">
        <div class="text-center flex flex-col gap-2">
          <div class="flex items-center justify-center font-bold font-display" style="width: 60px; height: 60px; border-radius: var(--radius-lg); background: var(--gradient-primary); font-size: 2rem; margin: 0 auto; color: white;">⚡</div>
          <h2 class="font-display font-bold text-2xl mt-2">Welcome to Last-Minute Life Saver</h2>
          <p class="text-secondary text-sm">Let's configure your profile to let the AI prioritize your daily deadlines.</p>
        </div>

        <form id="onboarding-form" class="flex flex-col gap-4">
          <div class="input-group">
            <label class="input-label">What is your name?</label>
            <input type="text" id="onboard-name" required class="input" placeholder="Alex Dev">
          </div>

          <div class="input-group">
            <label class="input-label">Occupation / Major</label>
            <input type="text" id="onboard-role" required class="input" placeholder="Software Engineering Student">
          </div>

          <div class="grid grid-2">
            <div class="input-group">
              <label class="input-label">Working Hours Start</label>
              <input type="time" id="onboard-work-start" required class="input" value="08:00">
            </div>
            
            <div class="input-group">
              <label class="input-label">Working Hours End</label>
              <input type="time" id="onboard-work-end" required class="input" value="18:00">
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <span class="input-label">Rate your daily Energy Levels</span>
            <div class="grid grid-3">
              <div class="input-group">
                <label class="text-xs text-secondary mb-1">Morning</label>
                <select id="onboard-energy-morning" class="select">
                  <option value="high" selected>High Energy</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div class="input-group">
                <label class="text-xs text-secondary mb-1">Afternoon</label>
                <select id="onboard-energy-afternoon" class="select">
                  <option value="high">High</option>
                  <option value="medium" selected>Medium Energy</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div class="input-group">
                <label class="text-xs text-secondary mb-1">Evening</label>
                <select id="onboard-energy-evening" class="select">
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low" selected>Low Energy</option>
                </select>
              </div>
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-block mt-4 shadow-glow-primary">
            🚀 Activate Companion Dashboard
          </button>
        </form>
      </div>
    `;

    document.getElementById('onboarding-form').addEventListener('submit', (e) => {
      e.preventDefault();
      
      const updates = {
        name: document.getElementById('onboard-name').value,
        occupation: document.getElementById('onboard-role').value,
        workingHours: {
          start: document.getElementById('onboard-work-start').value,
          end: document.getElementById('onboard-work-end').value
        },
        energyLevels: {
          morning: document.getElementById('onboard-energy-morning').value,
          afternoon: document.getElementById('onboard-energy-afternoon').value,
          evening: document.getElementById('onboard-energy-evening').value
        },
        onboarded: true
      };

      store.updateProfile(updates);
      
      // Update sidebar visual details
      window.location.hash = '#dashboard';
      
      Toast.show("Welcome Aboard!", "Your dashboard configuration has loaded.", "success");
    });
  },

  renderProfile() {
    const profile = store.getProfile();
    const gam = store.getGamification();
    const tasks = store.getTasks();

    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const nextLevelXP = gam.level * 150;

    this.container.innerHTML = `
      <div class="flex flex-col gap-6 max-w-3xl mx-auto">
        
        <!-- Profile summary card -->
        <div class="card p-6 flex flex-col md:flex-row items-center gap-6">
          <div class="avatar avatar-xl avatar-ring">
            ${profile.name.charAt(0)}
          </div>
          <div class="flex flex-col gap-1 items-center md:items-start text-center md:text-left">
            <h2 class="font-display font-bold text-2xl">${profile.name}</h2>
            <p class="text-secondary text-sm">${profile.occupation}</p>
            <div class="flex items-center gap-2 mt-2">
              <span class="badge badge-primary">LEVEL ${gam.level}</span>
              <span class="badge badge-accent">🔥 ${gam.streak} Streak</span>
              <span class="badge badge-success">🏆 ${completedTasks} Completed</span>
            </div>
          </div>
        </div>

        <!-- Edit Profile Form -->
        <div class="card p-6 flex flex-col gap-4">
          <h3 class="card-title font-display">Workspace Configuration</h3>
          
          <form id="profile-edit-form" class="flex flex-col gap-4">
            
            <div class="input-group">
              <label class="input-label">Full Name</label>
              <input type="text" id="edit-name" required class="input" value="${profile.name}">
            </div>

            <div class="input-group">
              <label class="input-label">Occupation / Goal major</label>
              <input type="text" id="edit-role" required class="input" value="${profile.occupation}">
            </div>

            <div class="grid grid-2">
              <div class="input-group">
                <label class="input-label">Working Hours Start</label>
                <input type="time" id="edit-work-start" required class="input" value="${profile.workingHours.start}">
              </div>
              <div class="input-group">
                <label class="input-label">Working Hours End</label>
                <input type="time" id="edit-work-end" required class="input" value="${profile.workingHours.end}">
              </div>
            </div>

            <div class="flex flex-col gap-2 mt-2">
              <span class="input-label">Focus Energy Curves</span>
              <div class="grid grid-3">
                <div class="input-group">
                  <label class="text-xs text-secondary mb-1">Mornings</label>
                  <select id="edit-energy-morning" class="select">
                    <option value="high" ${profile.energyLevels.morning === 'high' ? 'selected' : ''}>High</option>
                    <option value="medium" ${profile.energyLevels.morning === 'medium' ? 'selected' : ''}>Medium</option>
                    <option value="low" ${profile.energyLevels.morning === 'low' ? 'selected' : ''}>Low</option>
                  </select>
                </div>
                <div class="input-group">
                  <label class="text-xs text-secondary mb-1">Afternoons</label>
                  <select id="edit-energy-afternoon" class="select">
                    <option value="high" ${profile.energyLevels.afternoon === 'high' ? 'selected' : ''}>High</option>
                    <option value="medium" ${profile.energyLevels.afternoon === 'medium' ? 'selected' : ''}>Medium</option>
                    <option value="low" ${profile.energyLevels.afternoon === 'low' ? 'selected' : ''}>Low</option>
                  </select>
                </div>
                <div class="input-group">
                  <label class="text-xs text-secondary mb-1">Evenings</label>
                  <select id="edit-energy-evening" class="select">
                    <option value="high" ${profile.energyLevels.evening === 'high' ? 'selected' : ''}>High</option>
                    <option value="medium" ${profile.energyLevels.evening === 'medium' ? 'selected' : ''}>Medium</option>
                    <option value="low" ${profile.energyLevels.evening === 'low' ? 'selected' : ''}>Low</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 mt-4">
              <button type="submit" class="btn btn-primary btn-sm flex-1 md:flex-none">Save Changes</button>
            </div>

          </form>
        </div>

      </div>
    `;

    document.getElementById('profile-edit-form').addEventListener('submit', (e) => {
      e.preventDefault();

      const updates = {
        name: document.getElementById('edit-name').value,
        occupation: document.getElementById('edit-role').value,
        workingHours: {
          start: document.getElementById('edit-work-start').value,
          end: document.getElementById('edit-work-end').value
        },
        energyLevels: {
          morning: document.getElementById('edit-energy-morning').value,
          afternoon: document.getElementById('edit-energy-afternoon').value,
          evening: document.getElementById('edit-energy-evening').value
        }
      };

      store.updateProfile(updates);
      Toast.show("Profile Updated", "Changes saved to local database successfully.", "success");
    });
  }
};

export default ProfilePage;
