// ============================================
// GAMIFICATION, XP, & ACHIEVEMENTS PAGE
// Renders levels, badges, streaks, and challenges
// ============================================

import store from '../store.js';
import { triggerConfetti } from '../utils/animations.js';

export const GamificationPage = {
  render(container) {
    this.container = container;

    // Listeners for live unlock reactions
    this.badgeHandler = () => {
      triggerConfetti();
      window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'badge' } }));
    };
    window.addEventListener('badge-unlocked', this.badgeHandler);

    this.renderLayout();
  },

  renderLayout() {
    const gam = store.getGamification();
    const focus = store.getFocusData();
    const tasks = store.getTasks();

    const nextLevelXP = gam.level * 150;
    const xpPercent = Math.min(100, Math.round((gam.xp / nextLevelXP) * 100));

    // Seed Badges list
    const BADGES = [
      { id: "pioneer", name: "Pioneer", desc: "Welcome aboard to Life Saver App.", icon: "🚀", condition: true },
      { id: "focus-rookie", name: "Focus Rookie", desc: "Complete 1 deep focus session.", icon: "🌱", condition: focus.count >= 1 },
      { id: "focus-master", name: "Focus Master", desc: "Complete 10 deep focus sessions.", icon: "🏆", condition: focus.count >= 10 },
      { id: "streak-5", name: "Fire Starter", desc: "Maintain a 5 day activity streak.", icon: "🔥", condition: gam.streak >= 5 },
      { id: "streak-7", name: "Streak Legend", desc: "Maintain a 7 day activity streak.", icon: "👑", condition: gam.streak >= 7 },
      { id: "task-crusher", name: "Task Crusher", desc: "Complete 10 tasks successfully.", icon: "⚔️", condition: tasks.filter(t => t.status === 'completed').length >= 10 },
      { id: "level-5", name: "Ascendant", desc: "Reach Level 5.", icon: "⚡", condition: gam.level >= 5 },
      { id: "night-owl", name: "Midnight Oil", desc: "Complete a task after 10:00 PM.", icon: "🦉", condition: true } // seed unlocked
    ];

    // Seed Achievements list
    const ACHIEVEMENTS = [
      { name: "First Steps", desc: "Complete your first task in the Task Manager", completed: tasks.filter(t => t.status === 'completed').length >= 1, xpReward: 50 },
      { name: "Deep Work Flow", desc: "Focus for 100 total minutes in Focus Mode", completed: focus.totalMinutes >= 100, xpReward: 150 },
      { name: "Clean Slates", desc: "Have 0 overdue tasks", completed: tasks.filter(t => t.status === 'pending' && new Date(t.deadline) < Date.now()).length === 0, xpReward: 100 }
    ];

    this.container.innerHTML = `
      <div class="flex flex-col gap-6">
        
        <!-- Large Level Display Hero -->
        <div class="card flex flex-col md:flex-row justify-between items-center gap-6 p-6" style="background: var(--gradient-card);">
          <div class="flex items-center gap-4">
            <!-- Level circular avatar -->
            <div class="flex items-center justify-center font-bold level-badge-circle" style="width: 70px; height: 70px; border-radius: 50%; background: var(--gradient-primary); font-size: 1.8rem; box-shadow: var(--shadow-glow-primary); color: white;">
              L${gam.level}
            </div>
            <div class="flex flex-col gap-1">
              <h3 class="font-display font-bold text-lg">Productivity Tier Ascendant</h3>
              <p class="text-xs text-secondary">Earn XP by checking tasks and running Focus Timers.</p>
            </div>
          </div>
          
          <div class="flex-1 max-w-md w-full flex flex-col gap-2">
            <div class="flex items-center justify-between text-xs font-bold text-secondary">
              <span>XP PROGRESS</span>
              <span>${gam.xp} / ${nextLevelXP} XP</span>
            </div>
            <div class="progress-bar progress-bar-lg">
              <div class="progress-bar-fill animated" style="width: ${xpPercent}%;"></div>
            </div>
          </div>
        </div>

        <!-- 2-Column Layout: Badges vs Challenges -->
        <div class="grid grid-2">
          
          <!-- Left: Badge Gallery Grid -->
          <div class="card flex flex-col gap-4">
            <h3 class="card-title font-display">Badge Collection</h3>
            <p class="text-xs text-secondary">Locked items are grayscale. Build focus and streaks to illuminate them!</p>
            
            <div class="badge-grid">
              ${BADGES.map(b => {
                const isUnlocked = b.condition;
                return `
                  <div class="badge-cell ${isUnlocked ? 'unlocked' : ''}">
                    <span class="badge-icon">${b.icon}</span>
                    <span class="font-bold text-xs truncate w-full">${b.name}</span>
                    <span class="text-tertiary" style="font-size: 9px; line-height: 1.1;">${b.desc}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Right: Achievements & Milestones List -->
          <div class="card flex flex-col gap-4">
            <h3 class="card-title font-display">Achievements & Milestones</h3>
            
            <div class="achievement-list">
              ${ACHIEVEMENTS.map(ach => {
                return `
                  <div class="achievement-row ${ach.completed ? 'completed' : ''}">
                    <span class="text-lg">${ach.completed ? '🟢' : '🔒'}</span>
                    <div class="flex-1 flex flex-col">
                      <span class="font-semibold text-sm ${ach.completed ? 'text-success' : 'text-primary-color'}">${ach.name}</span>
                      <span class="text-xs text-secondary mt-1">${ach.desc}</span>
                    </div>
                    <span class="badge badge-accent">+${ach.xpReward} XP</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

        </div>

      </div>
    `;
  },

  destroy() {
    if (this.badgeHandler) {
      window.removeEventListener('badge-unlocked', this.badgeHandler);
    }
  }
};

export default GamificationPage;
