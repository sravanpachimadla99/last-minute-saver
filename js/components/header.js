// ============================================
// HEADER LAYOUT COMPONENT
// Handles top bar, page titles, theme switches, and notifications
// ============================================

import store from '../store.js';

export const Header = {
  init() {
    this.container = document.getElementById('header');
    if (!this.container) return;

    this.render();
    this.bindEvents();

    // Listen for new notifications
    window.addEventListener('new-notification', (e) => this.handleNewNotification(e.detail));
    
    // Listen for state changes to sync layout elements
    store.subscribe(() => this.updateProfileDisplay());
    
    // Listen for route changes to update title
    window.addEventListener('page-changed', (e) => {
      this.updateTitle(e.detail.route);
    });
  },

  render() {
    const profile = store.getProfile();
    const notifs = store.getNotifications();
    const unreadCount = notifs.filter(n => !n.read).length;
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';

    this.container.innerHTML = `
      <div class="flex items-center justify-between w-full">
        <!-- Title & Breadcrumb -->
        <div class="flex items-center gap-2">
          <button id="mobile-sidebar-toggle" class="btn btn-ghost btn-icon btn-sm hide-desktop mr-2" style="display: none;">
            <span>☰</span>
          </button>
          <h2 class="font-display font-bold text-xl" id="header-page-title" style="letter-spacing: var(--tracking-tight);">Dashboard</h2>
        </div>

        <!-- Search Bar (Center/Right) -->
        <div class="header-search relative hide-mobile flex-1 max-w-sm mx-6">
          <span class="absolute" style="left: 12px; top: 11px; color: var(--text-tertiary);">🔍</span>
          <input type="text" id="global-search-input" placeholder="Search tasks, goals..." class="input" style="padding-left: 36px; height: 38px; border-radius: var(--radius-full);">
        </div>

        <!-- Utility Icons (Right) -->
        <div class="flex items-center gap-4">
          <!-- Theme Switcher -->
          <button id="header-theme-toggle" class="btn btn-ghost btn-icon btn-sm" title="Toggle Theme" style="font-size: 1.15rem; width: 38px; height: 38px;">
            ${currentTheme === 'dark' ? '☀️' : '🌙'}
          </button>

          <!-- Notifications Bell -->
          <div class="relative" id="header-notif-container">
            <button id="header-notif-btn" class="btn btn-ghost btn-icon btn-sm relative" title="Notifications" style="font-size: 1.15rem; width: 38px; height: 38px;">
              🔔
              <span class="notif-badge ${unreadCount === 0 ? 'hidden' : ''}" id="header-notif-badge">${unreadCount}</span>
            </button>
            
            <!-- Notifications Dropdown -->
            <div class="dropdown" id="header-notif-dropdown" style="width: 320px; top: 48px; max-height: 400px; overflow-y: auto;">
              <div class="flex items-center justify-between p-3" style="border-bottom: 1px solid var(--border-color);">
                <span class="font-bold text-sm">Notifications</span>
                <button id="notif-mark-all-read" class="text-xs text-primary-color font-semibold" style="background: none; border: none; cursor: pointer;">Mark all read</button>
              </div>
              <div id="header-notif-list" style="max-height: 300px; overflow-y: auto;">
                <!-- Dynamically loaded notification cells -->
              </div>
              <div class="p-2 text-center" style="border-top: 1px solid var(--border-color);">
                <button id="notif-clear-all" class="text-xs text-danger font-medium" style="background: none; border: none; cursor: pointer;">Clear All</button>
              </div>
            </div>
          </div>

          <!-- User Profile Quick View -->
          <div class="relative" id="header-profile-container">
            <button id="header-profile-btn" class="flex items-center gap-2" style="background: none; border: none; cursor: pointer; padding: 0;">
              <div class="avatar avatar-sm avatar-ring" id="header-avatar">
                ${profile.name.charAt(0)}
              </div>
            </button>
            
            <!-- Profile Dropdown -->
            <div class="dropdown" id="header-profile-dropdown" style="top: 48px; width: 180px;">
              <div class="p-3" style="border-bottom: 1px solid var(--border-color);">
                <div class="font-bold text-sm truncate" id="header-profile-name">${profile.name}</div>
                <div class="text-xs text-secondary truncate" id="header-profile-role">${profile.occupation}</div>
              </div>
              <a href="#profile" class="dropdown-item">👤 Profile Details</a>
              <a href="#settings" class="dropdown-item">⚙️ Settings</a>
              <div class="dropdown-divider"></div>
              <button id="header-reset-btn" class="dropdown-item text-danger">🔄 Reset App Data</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.renderNotificationsList();
    this.styleHeader();
  },

  bindEvents() {
    const themeBtn = document.getElementById('header-theme-toggle');
    const notifBtn = document.getElementById('header-notif-btn');
    const profileBtn = document.getElementById('header-profile-btn');
    
    const notifDropdown = document.getElementById('header-notif-dropdown');
    const profileDropdown = document.getElementById('header-profile-dropdown');
    
    // Theme toggle action
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const root = document.documentElement;
        const currentTheme = root.getAttribute('data-theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        root.setAttribute('data-theme', newTheme);
        localStorage.setItem('life_saver_theme', newTheme);
        
        themeBtn.textContent = newTheme === 'dark' ? '☀️' : '🌙';
        
        // Broadcast theme changes for charts
        window.dispatchEvent(new CustomEvent('theme-changed', { detail: { theme: newTheme } }));
      });
    }

    // Dropdown toggles
    if (notifBtn && notifDropdown) {
      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        profileDropdown.classList.remove('open');
        notifDropdown.classList.toggle('open');
      });
    }

    if (profileBtn && profileDropdown) {
      profileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifDropdown.classList.remove('open');
        profileDropdown.classList.toggle('open');
      });
    }

    // Close dropdowns on outside click
    document.addEventListener('click', () => {
      if (notifDropdown) notifDropdown.classList.remove('open');
      if (profileDropdown) profileDropdown.classList.remove('open');
    });

    // Mark all read / Clear all
    const markReadBtn = document.getElementById('notif-mark-all-read');
    if (markReadBtn) {
      markReadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        store.markAllNotificationsRead();
        this.renderNotificationsList();
        this.updateNotifBadge();
      });
    }

    const clearBtn = document.getElementById('notif-clear-all');
    if (clearBtn) {
      clearBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        store.clearNotifications();
        this.renderNotificationsList();
        this.updateNotifBadge();
      });
    }

    const resetBtn = document.getElementById('header-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm("Reset all settings and tasks to template seed values?")) {
          localStorage.removeItem('last_minute_saver_state');
          window.location.reload();
        }
      });
    }

    // Global Search Input Action
    const searchInput = document.getElementById('global-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        window.dispatchEvent(new CustomEvent('global-search', { detail: { query } }));
      });
    }

    // Mobile menu toggling
    const mobileToggle = document.getElementById('mobile-sidebar-toggle');
    if (mobileToggle) {
      mobileToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const sidebar = document.getElementById('sidebar');
        if (sidebar) sidebar.classList.toggle('open');
      });
    }
  },

  renderNotificationsList() {
    const listContainer = document.getElementById('header-notif-list');
    if (!listContainer) return;

    const notifs = store.getNotifications();
    if (notifs.length === 0) {
      listContainer.innerHTML = `
        <div class="p-6 text-center text-xs text-tertiary">
          No notifications yet.
        </div>
      `;
      return;
    }

    listContainer.innerHTML = notifs.map(n => {
      const typeIcons = { info: 'ℹ️', warning: '⚠️', success: '🏆', danger: '🚨' };
      const borderStyles = {
        info: 'border-left: 3px solid var(--color-info);',
        warning: 'border-left: 3px solid var(--color-warning);',
        success: 'border-left: 3px solid var(--color-success);',
        danger: 'border-left: 3px solid var(--color-danger);'
      };
      
      return `
        <div class="p-3 text-xs flex flex-col gap-1 ${n.read ? 'opacity-60' : 'font-semibold'}" 
             style="border-bottom: 1px solid var(--border-color); ${borderStyles[n.type] || ''} background: ${n.read ? 'transparent' : 'rgba(108,92,231,0.04)'};">
          <div class="flex items-center justify-between">
            <span class="text-secondary">${typeIcons[n.type] || '🔔'} ${n.title}</span>
            <span class="text-tertiary" style="font-size: 10px;">${this.formatTime(n.timestamp)}</span>
          </div>
          <p class="text-primary-color" style="margin-top: 2px;">${n.text}</p>
        </div>
      `;
    }).join('');
  },

  updateNotifBadge() {
    const badge = document.getElementById('header-notif-badge');
    if (!badge) return;

    const notifs = store.getNotifications();
    const unreadCount = notifs.filter(n => !n.read).length;
    
    if (unreadCount === 0) {
      badge.classList.add('hidden');
    } else {
      badge.classList.remove('hidden');
      badge.textContent = unreadCount;
    }
  },

  handleNewNotification(notif) {
    this.renderNotificationsList();
    this.updateNotifBadge();
    
    // Play subtle audio alert if user toggled sound on
    window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'notification' } }));
  },

  updateProfileDisplay() {
    const profile = store.getProfile();
    const avatar = document.getElementById('header-avatar');
    const nameEl = document.getElementById('header-profile-name');
    const roleEl = document.getElementById('header-profile-role');
    
    if (avatar) avatar.textContent = profile.name.charAt(0);
    if (nameEl) nameEl.textContent = profile.name;
    if (roleEl) roleEl.textContent = profile.occupation;
  },

  updateTitle(route) {
    const titleEl = document.getElementById('header-page-title');
    if (!titleEl) return;
    
    const titles = {
      dashboard: 'Smart Dashboard',
      tasks: 'AI Task Manager',
      calendar: 'Interactive Calendar',
      chat: 'AI Productivity Coach',
      analytics: 'Analytics & Insights',
      focus: 'Focus Mode (Pomodoro)',
      gamification: 'Levels & Badges',
      goals: 'Goals Tracker',
      profile: 'User Profile & Onboarding',
      settings: 'App Settings'
    };
    
    titleEl.textContent = titles[route] || 'Dashboard';
  },

  formatTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  },

  styleHeader() {
    const styleEl = document.createElement('style');
    styleEl.innerHTML = `
      .hide-desktop { display: none; }
      @media (max-width: 768px) {
        .hide-desktop { display: flex !important; }
        .hide-mobile { display: none !important; }
      }
    `;
    document.head.appendChild(styleEl);
  }
};

export default Header;
