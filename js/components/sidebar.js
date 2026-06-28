// ============================================
// SIDEBAR LAYOUT COMPONENT
// Handles sidebar navigation and collapsing state
// ============================================

import store from '../store.js';

export const Sidebar = {
  init() {
    this.container = document.getElementById('sidebar');
    if (!this.container) return;

    this.isCollapsed = localStorage.getItem('life_saver_sidebar_collapsed') === 'true';
    if (this.isCollapsed) {
      this.container.classList.add('collapsed');
    }

    this.render();
    this.bindEvents();

    // Re-render when level/XP change to update stats
    store.subscribe(() => this.updateXPStats());
  },

  render() {
    const gamification = store.getGamification();
    const nextLevelXP = gamification.level * 150;
    const xpPercent = Math.min(100, Math.round((gamification.xp / nextLevelXP) * 100));

    this.container.innerHTML = `
      <!-- Brand Header -->
      <div class="sidebar-brand flex items-center justify-between p-4" style="height: var(--header-height); border-bottom: 1px solid var(--border-color);">
        <div class="flex items-center gap-3 sidebar-brand-logo-wrapper">
          <div class="sidebar-logo flex items-center justify-center font-bold" style="width: 32px; height: 32px; background: var(--gradient-primary); border-radius: var(--radius-sm); font-size: 1.1rem; color: white;">⚡</div>
          <span class="font-display font-bold text-lg sidebar-brand-text" style="background: var(--gradient-primary); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">Life Saver</span>
        </div>
        <button id="sidebar-toggle" class="btn btn-ghost btn-icon btn-sm sidebar-collapse-btn">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="sidebar-toggle-icon">
            <polyline points="11 17 6 12 11 7"></polyline>
            <polyline points="18 17 13 12 18 7"></polyline>
          </svg>
        </button>
      </div>

      <!-- Navigation Links -->
      <nav class="sidebar-nav flex-1 py-4 flex flex-col gap-1 overflow-y-auto px-3" style="scrollbar-width: none;">
        <a href="#dashboard" class="sidebar-nav-link active flex items-center gap-3 p-3 text-secondary font-medium" style="border-radius: var(--radius-md); transition: all var(--duration-fast);">
          <span class="nav-icon">📊</span>
          <span class="nav-text">Dashboard</span>
        </a>
        <a href="#tasks" class="sidebar-nav-link flex items-center gap-3 p-3 text-secondary font-medium" style="border-radius: var(--radius-md); transition: all var(--duration-fast);">
          <span class="nav-icon">📋</span>
          <span class="nav-text">Task Board</span>
        </a>
        <a href="#calendar" class="sidebar-nav-link flex items-center gap-3 p-3 text-secondary font-medium" style="border-radius: var(--radius-md); transition: all var(--duration-fast);">
          <span class="nav-icon">📅</span>
          <span class="nav-text">Calendar</span>
        </a>
        <a href="#chat" class="sidebar-nav-link flex items-center gap-3 p-3 text-secondary font-medium" style="border-radius: var(--radius-md); transition: all var(--duration-fast);">
          <span class="nav-icon">🤖</span>
          <span class="nav-text">AI Coach</span>
        </a>
        <a href="#analytics" class="sidebar-nav-link flex items-center gap-3 p-3 text-secondary font-medium" style="border-radius: var(--radius-md); transition: all var(--duration-fast);">
          <span class="nav-icon">📈</span>
          <span class="nav-text">Analytics</span>
        </a>
        <a href="#focus" class="sidebar-nav-link flex items-center gap-3 p-3 text-secondary font-medium" style="border-radius: var(--radius-md); transition: all var(--duration-fast);">
          <span class="nav-icon">⏱️</span>
          <span class="nav-text">Focus Timer</span>
        </a>
        <a href="#gamification" class="sidebar-nav-link flex items-center gap-3 p-3 text-secondary font-medium" style="border-radius: var(--radius-md); transition: all var(--duration-fast);">
          <span class="nav-icon">🏆</span>
          <span class="nav-text">Achievements</span>
        </a>
        <a href="#goals" class="sidebar-nav-link flex items-center gap-3 p-3 text-secondary font-medium" style="border-radius: var(--radius-md); transition: all var(--duration-fast);">
          <span class="nav-icon">🎯</span>
          <span class="nav-text">Goals</span>
        </a>
        
        <div class="divider" style="margin: var(--space-2) 0; opacity: 0.5;"></div>
        
        <a href="#profile" class="sidebar-nav-link flex items-center gap-3 p-3 text-secondary font-medium" style="border-radius: var(--radius-md); transition: all var(--duration-fast);">
          <span class="nav-icon">👤</span>
          <span class="nav-text">Profile</span>
        </a>
        <a href="#settings" class="sidebar-nav-link flex items-center gap-3 p-3 text-secondary font-medium" style="border-radius: var(--radius-md); transition: all var(--duration-fast);">
          <span class="nav-icon">⚙️</span>
          <span class="nav-text">Settings</span>
        </a>
        
        <div class="divider" style="margin: var(--space-2) 0; opacity: 0.5;"></div>
        
        <button id="sidebar-logout-btn" class="sidebar-nav-link flex items-center gap-3 p-3 text-secondary font-medium" style="border-radius: var(--radius-md); transition: all var(--duration-fast); text-align: left; background: transparent; border: none; width: 100%; cursor: pointer;">
          <span class="nav-icon" style="transform: scaleX(-1);">🚪</span>
          <span class="nav-text">Log Out</span>
        </button>
      </nav>

      <!-- Sidebar Footer (XP & Gamification Details) -->
      <div class="sidebar-footer p-4" style="border-top: 1px solid var(--border-color); background: rgba(0,0,0,0.15);">
        <div class="flex items-center justify-between mb-2 sidebar-xp-row">
          <span class="text-xs font-semibold text-secondary sidebar-level-text">LEVEL ${gamification.level}</span>
          <span class="text-xs font-bold text-primary-color sidebar-xp-val" id="sidebar-xp-ratio">${gamification.xp}/${nextLevelXP} XP</span>
        </div>
        <div class="progress-bar progress-bar-sm" style="height: 6px;">
          <div class="progress-bar-fill animated" id="sidebar-xp-bar" style="width: ${xpPercent}%;"></div>
        </div>
        <div class="flex items-center gap-2 mt-3 sidebar-streak-row" style="font-size: var(--text-xs); color: var(--color-warning);">
          <span class="fire-icon">🔥</span>
          <span class="font-bold sidebar-streak-text">${gamification.streak} Day Streak</span>
        </div>
      </div>
    `;

    this.styleLinks();
  },

  bindEvents() {
    const toggleBtn = document.getElementById('sidebar-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        this.isCollapsed = !this.isCollapsed;
        localStorage.setItem('life_saver_sidebar_collapsed', this.isCollapsed);
        
        if (this.isCollapsed) {
          this.container.classList.add('collapsed');
        } else {
          this.container.classList.remove('collapsed');
        }
        
        // Dispatch window resize event to redraw custom canvas charts
        setTimeout(() => window.dispatchEvent(new Event('resize')), 400);
      });
    }

    const logoutBtn = document.getElementById('sidebar-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        store.logout();
        window.location.hash = '#auth';
      });
    }
  },

  styleLinks() {
    // Add active styles as defined in standard css
    const styleEl = document.createElement('style');
    styleEl.innerHTML = `
      .sidebar-nav-link {
        text-decoration: none;
      }
      .sidebar-nav-link:hover {
        background: var(--bg-tertiary);
        color: var(--text-primary) !important;
      }
      .sidebar-nav-link.active {
        background: var(--gradient-primary);
        color: white !important;
        box-shadow: 0 4px 14px var(--color-primary-glow);
      }
      /* Collapsed states */
      .app__sidebar.collapsed .sidebar-brand-text,
      .app__sidebar.collapsed .nav-text,
      .app__sidebar.collapsed .sidebar-xp-row,
      .app__sidebar.collapsed .progress-bar,
      .app__sidebar.collapsed .sidebar-streak-row {
        display: none !important;
      }
      .app__sidebar.collapsed .sidebar-brand-logo-wrapper {
        justify-content: center;
        width: 100%;
      }
      .app__sidebar.collapsed .sidebar-brand {
        flex-direction: column;
        gap: var(--space-2);
        padding: var(--space-3) 0 !important;
      }
      .app__sidebar.collapsed .sidebar-collapse-btn {
        transform: rotate(180deg);
      }
      .app__sidebar.collapsed .sidebar-nav-link {
        justify-content: center;
        padding: var(--space-3) 0 !important;
      }
      .app__sidebar.collapsed .nav-icon {
        font-size: 1.25rem;
      }
      .app__sidebar.collapsed .sidebar-footer {
        padding: var(--space-4) 0 !important;
        display: flex;
        justify-content: center;
      }
    `;
    document.head.appendChild(styleEl);
  },

  updateXPStats() {
    const xpVal = document.getElementById('sidebar-xp-ratio');
    const xpBar = document.getElementById('sidebar-xp-bar');
    const levelText = document.querySelector('.sidebar-level-text');
    const streakText = document.querySelector('.sidebar-streak-text');
    
    if (!xpVal || !xpBar) return;

    const gamification = store.getGamification();
    const nextLevelXP = gamification.level * 150;
    const xpPercent = Math.min(100, Math.round((gamification.xp / nextLevelXP) * 100));

    xpVal.textContent = `${gamification.xp}/${nextLevelXP} XP`;
    xpBar.style.width = `${xpPercent}%`;
    if (levelText) levelText.textContent = `LEVEL ${gamification.level}`;
    if (streakText) streakText.textContent = `${gamification.streak} Day Streak`;
  }
};

export default Sidebar;
