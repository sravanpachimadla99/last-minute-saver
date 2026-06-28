// ============================================
// MAIN APPLICATION INITIALIZER
// Bootstrap script connecting state, layout, and pages
// ============================================

import store from './store.js';
import Router from './router.js';
import Sidebar from './components/sidebar.js';
import Header from './components/header.js';
import Modal from './components/modal.js';
import Toast from './components/toast.js';
import NotificationService from './services/notification-service.js';

// Page Imports
import DashboardPage from './pages/dashboard.js';
import TasksPage from './pages/tasks.js';
import CalendarPage from './pages/calendar.js';
import ChatPage from './pages/chat.js';
import AnalyticsPage from './pages/analytics.js';
import FocusPage from './pages/focus.js';
import GamificationPage from './pages/gamification.js';
import GoalsPage from './pages/goals.js';
import ProfilePage from './pages/profile.js';
import SettingsPage from './pages/settings.js';
import AuthPage from './pages/auth.js';

// Utilities
import { initParticles } from './utils/animations.js';
import { initSoundSystem } from './utils/sounds.js';

document.addEventListener('DOMContentLoaded', async () => {
  try {
    // 1. Theme and Accessibility Setup
    initTheme();

    // 2. Initialize Core Structural Layout Components
    Sidebar.init();
    Header.init();
    Modal.init();
    Toast.init();

    // 3. Initialize Animations & Audio Engines
    initParticles();
    NotificationService.init();
    
    // Audio will activate on user's first document interaction (browser security rule)
    const unlockAudio = () => {
      initSoundSystem();
      document.removeEventListener('click', unlockAudio);
    };
    document.addEventListener('click', unlockAudio);

    // 4. Update Daily Login Streak
    store.updateStreak();

    // 5. Define Hash Route Mapping
    const routes = {
      dashboard: (container) => DashboardPage.render(container),
      tasks: (container) => TasksPage.render(container),
      calendar: (container) => CalendarPage.render(container),
      chat: (container, params) => ChatPage.render(container, params),
      analytics: (container) => AnalyticsPage.render(container),
      focus: (container) => FocusPage.render(container),
      gamification: (container) => GamificationPage.render(container),
      goals: (container) => GoalsPage.render(container),
      profile: (container) => ProfilePage.render(container),
      settings: (container) => SettingsPage.render(container),
      auth: (container) => AuthPage.render(container)
    };

    // Instantiate routing manager
    let defaultPage = 'auth';
    const profile = store.getProfile();
    if (profile.isAuthenticated) {
      defaultPage = profile.onboarded ? 'dashboard' : 'profile';
    }
    
    window.appRouter = new Router(routes, defaultPage);

    // 6. Fade out splash loading screen
    const splash = document.getElementById('splash-screen');
    if (splash) {
      setTimeout(() => {
        splash.classList.add('fade-out');
        setTimeout(() => splash.remove(), 600);
      }, 1000); // 1s visible branding
    }

    // 7. Register Progressive Web App Service Worker
    registerServiceWorker();

  } catch (err) {
    // Show error on screen so we can diagnose
    console.error('[App Init Error]', err);
    const splash = document.getElementById('splash-screen');
    if (splash) {
      splash.innerHTML = `
        <div style="color: #FF6B6B; font-family: monospace; max-width: 80vw; text-align: left; background: rgba(255,50,50,0.1); padding: 20px; border-radius: 12px; border: 1px solid #FF6B6B;">
          <div style="font-size: 1.5rem; margin-bottom: 10px;">⚠️ Initialization Error</div>
          <div style="font-size: 0.85rem; color: #ccc; margin-bottom: 8px;">${err.message}</div>
          <pre style="font-size: 0.7rem; color: #aaa; overflow: auto; white-space: pre-wrap;">${err.stack || ''}</pre>
        </div>
      `;
    }
  }
});

// Initialize User Theme Customizations
function initTheme() {
  const profile = store.getProfile();
  
  // Theme Toggle (light/dark)
  const savedTheme = localStorage.getItem('life_saver_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  // Font Size (large/xlarge/normal)
  const savedFontSize = localStorage.getItem('life_saver_fontsize') || 'normal';
  if (savedFontSize !== 'normal') {
    document.documentElement.setAttribute('data-fontsize', savedFontSize);
  }

  // High Contrast
  const savedContrast = localStorage.getItem('life_saver_contrast') || 'normal';
  if (savedContrast === 'high') {
    document.documentElement.setAttribute('data-contrast', 'high');
  }
}

// Service Worker Installer
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js')
        .then((reg) => {
          console.log('[Service Worker] Registered successfully:', reg.scope);
        })
        .catch((err) => {
          console.error('[Service Worker] Registration failed:', err);
        });
    });
  }
}
