// ============================================
// ANALYTICS & REPORTS PAGE
// Focus time, task category distribution, and streak grids
// ============================================

import store from '../store.js';
import CanvasCharts from '../components/charts.js';

export const AnalyticsPage = {
  render(container) {
    this.container = container;

    this.renderLayout();
    this.renderCharts();
    this.renderStreakHeatmap();

    // Bind window resize event to redraw charts responsively
    this.resizeHandler = () => this.renderCharts();
    window.addEventListener('resize', this.resizeHandler);
    
    // Redraw if theme changes
    this.themeHandler = () => this.renderCharts();
    window.addEventListener('theme-changed', this.themeHandler);
  },

  renderLayout() {
    const tasks = store.getTasks();
    const completedCount = tasks.filter(t => t.status === 'completed').length;
    const pendingCount = tasks.filter(t => t.status === 'pending').length;
    const overdueCount = tasks.filter(t => t.status === 'pending' && new Date(t.deadline) < Date.now()).length;

    this.container.innerHTML = `
      <div class="flex flex-col gap-6">
        
        <!-- Summary Cards Row -->
        <div class="grid grid-4">
          <div class="stat-card">
            <span class="stat-card-label">Total Task Completions</span>
            <span class="stat-card-value">${completedCount}</span>
            <span class="text-xs text-success">🏆 Great Progress</span>
          </div>
          <div class="stat-card">
            <span class="stat-card-label">Tasks Pending</span>
            <span class="stat-card-value">${pendingCount}</span>
            <span class="text-xs text-secondary">📋 Triage needed</span>
          </div>
          <div class="stat-card">
            <span class="stat-card-label">Overdue Tasks</span>
            <span class="stat-card-value text-danger" style="color:var(--color-danger);">${overdueCount}</span>
            <span class="text-xs text-danger">⚠️ High risk</span>
          </div>
          <div class="stat-card">
            <span class="stat-card-label">Overall Completion Rate</span>
            <span class="stat-card-value">${tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0}%</span>
            <span class="text-xs text-accent">📈 Task velocity</span>
          </div>
        </div>

        <!-- 2-Column Graph Grid -->
        <div class="chart-grid">
          
          <!-- Line Chart: Productivity Index -->
          <div class="card flex flex-col">
            <h3 class="card-title font-display">Productivity Index (Recent Days)</h3>
            <div class="chart-wrapper">
              <canvas id="canvas-line-productivity" class="chart-canvas"></canvas>
            </div>
          </div>

          <!-- Bar Chart: Focus Hours -->
          <div class="card flex flex-col">
            <h3 class="card-title font-display">Focus Duration (Minutes)</h3>
            <div class="chart-wrapper">
              <canvas id="canvas-bar-focus" class="chart-canvas"></canvas>
            </div>
          </div>

          <!-- Donut Chart: Categories -->
          <div class="card flex flex-col">
            <h3 class="card-title font-display">Categories Distribution</h3>
            <div class="chart-wrapper">
              <canvas id="canvas-donut-categories" class="chart-canvas"></canvas>
            </div>
          </div>

          <!-- Streak Calendar Heatmap -->
          <div class="card flex flex-col justify-between">
            <h3 class="card-title font-display">Activity Heatmap</h3>
            <p class="text-xs text-secondary mt-1">Shows frequency of habits and tasks completed in the last 15 weeks.</p>
            <div class="streak-heatmap-container mt-4">
              <div class="streak-heatmap-grid" id="heatmap-grid-root">
                <!-- Squares injected by script -->
              </div>
            </div>
          </div>

        </div>

        <!-- Bottom Row: AI Insights -->
        <div class="card p-6 flex flex-col gap-4">
          <h3 class="card-title font-display flex items-center gap-2">🧠 AI Insights & Burnout Prevention</h3>
          <div class="flex flex-col gap-3 text-sm" style="line-height: var(--leading-normal);">
            <div class="flex items-start gap-3">
              <span class="text-lg">📈</span>
              <div>
                <span class="font-bold text-primary-color">High Energy Efficiency:</span>
                <span class="text-secondary">You complete 82% of your Work-related tasks in your morning peak slots. Try scheduling your heaviest study task for tomorrow morning.</span>
              </div>
            </div>
            <div class="flex items-start gap-3">
              <span class="text-lg">⚠️</span>
              <div>
                <span class="font-bold text-warning">Health Slippage:</span>
                <span class="text-secondary">You have deferred "Run 5K & Stretch" twice this week. Try scheduling it with a Pomodoro session right before your evening wind-down.</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    `;
  },

  renderCharts() {
    const focusData = store.getFocusData();
    const tasks = store.getTasks();

    // ── Chart 1: Line Chart (Productivity over time) ──
    const lineLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const lineValues = [65, 78, 52, 90, 85, 40, 75]; // mock daily indexes
    CanvasCharts.drawLineChart('canvas-line-productivity', lineLabels, lineValues, {
      color: '#6C5CE7',
      gradientStart: 'rgba(108, 92, 231, 0.25)'
    });

    // ── Chart 2: Bar Chart (Focus minutes by category in history) ──
    const barLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const barValues = [45, 60, 30, 90, 50, 20, 45]; // focus mins
    CanvasCharts.drawBarChart('canvas-bar-focus', barLabels, barValues, {
      color: '#00CEC9'
    });

    // ── Chart 3: Donut Chart (Categories mapping) ──
    const categoriesMap = {};
    tasks.forEach(t => {
      categoriesMap[t.category] = (categoriesMap[t.category] || 0) + 1;
    });

    const donutLabels = Object.keys(categoriesMap);
    const donutValues = Object.values(categoriesMap);

    if (donutLabels.length > 0) {
      CanvasCharts.drawDonutChart('canvas-donut-categories', donutLabels, donutValues, {
        colors: ['#6C5CE7', '#00CEC9', '#FF6B6B', '#FDCB6E', '#00B894'],
        centerTitle: 'Categories'
      });
    } else {
      // Fallback if no tasks
      CanvasCharts.drawDonutChart('canvas-donut-categories', ['Work', 'Study'], [1, 1], {
        colors: ['#6C5CE7', '#00CEC9'],
        centerTitle: 'Work & Study'
      });
    }
  },

  renderStreakHeatmap() {
    const gridRoot = document.getElementById('heatmap-grid-root');
    if (!gridRoot) return;

    // Generate 7 rows by 15 columns = 105 squares representing the last 105 days
    gridRoot.innerHTML = '';
    
    // Levels of coloring activity
    const levels = ['', 'level-1', 'level-2', 'level-3', 'level-4'];

    for (let i = 0; i < 105; i++) {
      const cell = document.createElement('div');
      cell.className = 'heatmap-cell';
      
      // Seed cells with semi-random weights biased to levels 0-2 (level 4 at weekends)
      let levelIdx = 0;
      const rand = Math.random();
      if (rand > 0.85) levelIdx = 4;
      else if (rand > 0.65) levelIdx = 3;
      else if (rand > 0.45) levelIdx = 2;
      else if (rand > 0.25) levelIdx = 1;

      if (levelIdx > 0) {
        cell.classList.add(levels[levelIdx]);
      }

      gridRoot.appendChild(cell);
    }
  },

  // Cleanup resize listener upon navigation away
  destroy() {
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
    }
    if (this.themeHandler) {
      window.removeEventListener('theme-changed', this.themeHandler);
    }
  }
};

export default AnalyticsPage;
