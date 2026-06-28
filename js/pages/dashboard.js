// ============================================
// SMART DASHBOARD PAGE
// Main landing screen aggregating today's stats,
// priority tasks, habit tracking, and AI alerts
// ============================================

import store from '../store.js';
import AIEngine from '../ai-engine.js';
import { countUp, triggerConfetti } from '../utils/animations.js';
import { DateUtils } from '../utils/date.js';

export const DashboardPage = {
  render(container) {
    this.container = container;
    const profile = store.getProfile();
    const tasks = store.getTasks();
    const gamification = store.getGamification();
    const focusData = store.getFocusData();

    // 1. Calculations
    const pendingTasks = tasks.filter(t => t.status === 'pending');
    const completedTasks = tasks.filter(t => t.status === 'completed');
    
    // Sort pending tasks by risk score descending
    const prioritizedTasks = [...pendingTasks]
      .map(t => ({ ...t, riskScore: AIEngine.calculateRiskScore(t) }))
      .sort((a, b) => b.riskScore - a.riskScore)
      .slice(0, 4);

    // Productivity Score = completed percent + focus score + streak points
    const completionRate = tasks.length > 0 ? (completedTasks.length / tasks.length) * 100 : 0;
    const focusScore = Math.min(40, (focusData.totalMinutes / 180) * 40); // 40pts for 3h focus
    const streakPoints = Math.min(10, gamification.streak * 2); // 10pts max
    const totalProdScore = Math.min(100, Math.round(completionRate * 0.5 + focusScore + streakPoints + 15));

    const burnoutStatus = AIEngine.detectBurnoutStatus(tasks);

    // Dynamic greeting based on hour
    const hour = new Date().getHours();
    let greeting = "Good Morning";
    if (hour >= 12 && hour < 17) greeting = "Good Afternoon";
    if (hour >= 17) greeting = "Good Evening";

    // 2. HTML Markup template
    container.innerHTML = `
      <div class="flex flex-col gap-6">
        
        <!-- Welcome Hero Banner -->
        <div class="dashboard-hero p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="flex flex-col gap-1">
            <h1 class="font-display font-bold text-3xl leading-tight">${greeting}, <span class="text-primary-color">${profile.name}</span>!</h1>
            <p class="text-secondary text-sm">You have <span class="font-semibold text-primary-color">${pendingTasks.length} pending tasks</span> to crush today. Keep your fire burning!</p>
          </div>
          <a href="#chat" class="btn btn-primary btn-pill shadow-glow-primary">
            🤖 Ask AI Coach
          </a>
        </div>

        <!-- Burnout Warning Alert -->
        <div class="card burnout-card ${burnoutStatus.level} flex items-center gap-3 p-4">
          <div class="text-lg">${burnoutStatus.level === 'danger' ? '🚨' : burnoutStatus.level === 'warning' ? '⚡' : '🧘'}</div>
          <div class="text-sm font-semibold flex-1">${burnoutStatus.message}</div>
          ${burnoutStatus.level !== 'success' ? `<a href="#chat?rescue=true" class="btn btn-secondary btn-sm">Rescue Plan</a>` : ''}
        </div>

        <!-- 4-Column Stat Dashboard -->
        <div class="grid grid-4">
          <!-- Productivity Score Ring -->
          <div class="stat-card items-center justify-center text-center">
            <div class="progress-ring" style="width: 80px; height: 80px;">
              <svg width="80" height="80">
                <circle class="progress-ring-track" cx="40" cy="40" r="32" stroke-width="6"></circle>
                <circle class="progress-ring-fill" id="dashboard-prod-ring" cx="40" cy="40" r="32" stroke-width="6" 
                        stroke-dasharray="201" stroke-dashoffset="201"></circle>
              </svg>
              <div class="progress-ring-text text-xl"><span class="count-up" id="prod-score-val">0</span>%</div>
            </div>
            <span class="stat-card-label font-bold mt-2">Productivity Index</span>
          </div>

          <!-- Streak Widget -->
          <div class="stat-card">
            <div class="stat-card-icon" style="background: rgba(253, 203, 110, 0.12); color: var(--color-warning);">🔥</div>
            <span class="stat-card-value font-display">${gamification.streak} Days</span>
            <span class="stat-card-label">Current Streak</span>
            <span class="stat-card-change up">⚡ Active Streaking</span>
          </div>

          <!-- Focused Minutes -->
          <div class="stat-card">
            <div class="stat-card-icon" style="background: rgba(108, 92, 231, 0.12); color: var(--color-primary-light);">⏱️</div>
            <span class="stat-card-value font-display">${focusData.totalMinutes}m</span>
            <span class="stat-card-label">Focused Duration</span>
            <span class="stat-card-change up">📈 Over ${focusData.count} sessions</span>
          </div>

          <!-- Weather Widget (Simulated) -->
          <div class="stat-card">
            <div class="stat-card-icon" style="background: rgba(0, 206, 201, 0.12); color: var(--color-accent);">🌤️</div>
            <span class="stat-card-value font-display">74°F</span>
            <span class="stat-card-label">Ideal Focus Weather</span>
            <span class="text-xs text-secondary mt-1">Light Breeze • Scattered Clouds</span>
          </div>
        </div>

        <!-- 2-Column Content Panels -->
        <div class="dashboard-grid">
          <!-- Left: Today's Priorities -->
          <div class="card flex flex-col gap-4">
            <div class="flex items-center justify-between">
              <h3 class="card-title font-display flex items-center gap-2">🎯 High Priority Triaged Tasks</h3>
              <a href="#tasks" class="text-xs text-primary-color font-semibold">View All</a>
            </div>
            
            <div class="flex flex-col gap-3" id="dashboard-priority-list">
              ${prioritizedTasks.length === 0 ? `
                <div class="empty-state">
                  <div class="empty-state-icon">🎉</div>
                  <div class="empty-state-title">No pending priorities!</div>
                  <p class="empty-state-text">You've completely triaged today's urgent tasks.</p>
                </div>
              ` : prioritizedTasks.map(task => {
                const badgeClass = task.priority === 'high' ? 'badge-danger' : task.priority === 'medium' ? 'badge-warning' : 'badge-neutral';
                const estText = task.estTime ? `${task.estTime}m` : '';
                return `
                  <div class="priority-list-item">
                    <div class="flex items-center gap-3">
                      <div class="checkbox pointer-events-auto" data-id="${task.id}" style="cursor: pointer;"></div>
                      <div class="flex flex-col">
                        <span class="font-semibold text-sm text-primary-color">${task.title}</span>
                        <span class="text-xs text-secondary">${DateUtils.getRelativeTime(task.deadline)}</span>
                      </div>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="badge ${badgeClass}">${task.priority.toUpperCase()}</span>
                      ${estText ? `<span class="badge badge-neutral">${estText}</span>` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Right: Daily Habits & Streaks -->
          <div class="card flex flex-col gap-4">
            <h3 class="card-title font-display">Habit Activators</h3>
            <p class="text-xs text-secondary mb-2">Build long term discipline by ticking off daily micro-habits.</p>

            <div class="flex flex-col gap-4">
              <!-- Habit Item 1 -->
              <div class="flex items-center justify-between">
                <div class="flex flex-col">
                  <span class="font-bold text-sm">Stay Hydrated</span>
                  <span class="text-xs text-secondary">Drink at least 8 cups</span>
                </div>
                <div class="habit-checkbox" data-habit="water">💧</div>
              </div>
              
              <!-- Habit Item 2 -->
              <div class="flex items-center justify-between">
                <div class="flex flex-col">
                  <span class="font-bold text-sm">Focus Session</span>
                  <span class="text-xs text-secondary">25m deep work session</span>
                </div>
                <div class="habit-checkbox" data-habit="focus">🧠</div>
              </div>

              <!-- Habit Item 3 -->
              <div class="flex items-center justify-between">
                <div class="flex flex-col">
                  <span class="font-bold text-sm">Daily Plan</span>
                  <span class="text-xs text-secondary">Audit priorities list</span>
                </div>
                <div class="habit-checkbox" data-habit="plan">📝</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    `;

    // 3. Trigger Animations & Events
    this.animateIndexRing(totalProdScore);
    this.bindEvents();
    this.loadSavedHabits();
  },

  animateIndexRing(score) {
    const ring = document.getElementById('dashboard-prod-ring');
    const val = document.getElementById('prod-score-val');
    if (!ring || !val) return;

    // Stroke DashArray Circumference is 201
    const circumference = 201;
    const offset = circumference - (score / 100) * circumference;
    
    // Slow transition
    setTimeout(() => {
      ring.style.strokeDashoffset = offset;
      countUp(val, score, 1200);
    }, 200);
  },

  bindEvents() {
    // Checkbox action for priorities list
    const priorityItems = this.container.querySelectorAll('#dashboard-priority-list .checkbox');
    priorityItems.forEach(item => {
      item.addEventListener('click', (e) => {
        const id = e.target.getAttribute('data-id');
        e.target.classList.add('checked');
        
        // Trigger completion effects
        triggerConfetti();
        window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'success' } }));

        setTimeout(() => {
          store.toggleTaskStatus(id);
          // Rerender page view
          this.render(this.container);
        }, 500);
      });
    });

    // Habit triggers
    const habits = this.container.querySelectorAll('.habit-checkbox');
    habits.forEach(h => {
      h.addEventListener('click', (e) => {
        const item = e.currentTarget;
        const habitKey = item.getAttribute('data-habit');
        const isActive = item.classList.toggle('active');
        
        // Save state
        localStorage.setItem(`habit_${habitKey}_${new Date().toDateString()}`, isActive);

        if (isActive) {
          triggerConfetti();
          window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'click' } }));
          store.addXP(10); // Reward 10 XP per habit completed
        } else {
          store.addXP(-10);
        }
      });
    });
  },

  loadSavedHabits() {
    const todayStr = new Date().toDateString();
    const habits = this.container.querySelectorAll('.habit-checkbox');
    habits.forEach(h => {
      const habitKey = h.getAttribute('data-habit');
      const isSavedActive = localStorage.getItem(`habit_${habitKey}_${todayStr}`) === 'true';
      if (isSavedActive) {
        h.classList.add('active');
      }
    });
  }
};

export default DashboardPage;
