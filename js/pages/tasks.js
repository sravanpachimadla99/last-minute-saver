// ============================================
// AI TASK BOARD PAGE
// Manages task lists, subtasks, filter tabs,
// Eisenhower grid groupings, and AI breakdown generators
// ============================================

import store from '../store.js';
import AIEngine from '../ai-engine.js';
import Modal from '../components/modal.js';
import Toast from '../components/toast.js';
import { DateUtils } from '../utils/date.js';
import { triggerConfetti } from '../utils/animations.js';

export const TasksPage = {
  render(container) {
    this.container = container;
    this.currentFilter = 'all';
    this.currentView = 'list'; // 'list' or 'eisenhower'
    this.searchQuery = '';

    this.renderLayout();
    this.bindEvents();

    // Register search listener
    window.addEventListener('global-search', (e) => {
      this.searchQuery = e.detail.query;
      this.refreshList();
    });
  },

  renderLayout() {
    this.container.innerHTML = `
      <div class="flex flex-col gap-6">
        
        <!-- Action Control Bar -->
        <div class="flex flex-wrap items-center justify-between gap-4">
          <!-- Filters Tab List -->
          <div class="tab-bar">
            <button class="tab-item active" data-filter="all">All Tasks</button>
            <button class="tab-item" data-filter="today">Today</button>
            <button class="tab-item" data-filter="upcoming">Upcoming</button>
            <button class="tab-item" data-filter="overdue">Overdue</button>
            <button class="tab-item" data-filter="completed">Completed</button>
          </div>

          <!-- Add Button & View Toggle -->
          <div class="flex items-center gap-3">
            <button id="task-view-toggle" class="btn btn-secondary btn-sm" title="Toggle Eisenhower Matrix">
              🔲 Urgency Matrix View
            </button>
            <button id="task-add-btn" class="btn btn-primary btn-sm flex items-center gap-2">
              ➕ Create Task
            </button>
          </div>
        </div>

        <!-- Main Tasks Workspace -->
        <div id="tasks-board-content">
          <!-- Dynamically loaded list or matrix quadrant -->
        </div>

      </div>
    `;

    this.refreshList();
  },

  getFilteredTasks() {
    const tasks = store.getTasks();
    const now = new Date();
    const todayStr = now.toDateString();

    return tasks.filter(task => {
      // Search query filter
      if (this.searchQuery) {
        const matchesTitle = task.title.toLowerCase().includes(this.searchQuery);
        const matchesDesc = (task.description || '').toLowerCase().includes(this.searchQuery);
        if (!matchesTitle && !matchesDesc) return false;
      }

      // Tab filter
      const deadline = new Date(task.deadline);
      const isCompleted = task.status === 'completed';
      const isOverdue = !isCompleted && deadline < now;

      switch (this.currentFilter) {
        case 'today':
          return !isCompleted && deadline.toDateString() === todayStr;
        case 'upcoming':
          return !isCompleted && deadline > now && deadline.toDateString() !== todayStr;
        case 'overdue':
          return isOverdue;
        case 'completed':
          return isCompleted;
        default:
          return true;
      }
    });
  },

  refreshList() {
    const boardContent = document.getElementById('tasks-board-content');
    if (!boardContent) return;

    const filtered = this.getFilteredTasks();

    if (this.currentView === 'eisenhower') {
      this.renderEisenhowerGrid(boardContent, filtered);
    } else {
      this.renderStandardList(boardContent, filtered);
    }

    this.bindCardEvents();
  },

  renderStandardList(container, tasks) {
    if (tasks.length === 0) {
      container.innerHTML = `
        <div class="empty-state card">
          <div class="empty-state-icon">📋</div>
          <div class="empty-state-title">All clean!</div>
          <p class="empty-state-text">No tasks match your active filter list. Try adding one!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="task-list">
        ${tasks.map(t => this.generateTaskCardMarkup(t)).join('')}
      </div>
    `;
  },

  renderEisenhowerGrid(container, tasks) {
    // Quadrant groupings
    // Important & Urgent: High priority, due < 24h
    // Important & Not Urgent: High/Med priority, due > 24h
    // Not Important & Urgent: Low/Med priority, due < 24h
    // Not Important & Not Urgent: Low priority, due > 24h
    
    const now = Date.now();
    const next24h = now + 24 * 3600 * 1000;

    const q1 = []; // Do (Urgent & Important)
    const q2 = []; // Schedule (Not Urgent & Important)
    const q3 = []; // Delegate (Urgent & Not Important)
    const q4 = []; // Eliminate (Not Urgent & Not Important)

    tasks.forEach(t => {
      const isImportant = t.priority === 'high' || t.priority === 'medium';
      const isUrgent = new Date(t.deadline).getTime() < next24h;

      if (isImportant && isUrgent) q1.push(t);
      else if (isImportant && !isUrgent) q2.push(t);
      else if (!isImportant && isUrgent) q3.push(t);
      else q4.push(t);
    });

    container.innerHTML = `
      <div class="eisenhower-grid">
        <!-- Q1: Urgent & Important -->
        <div class="eisenhower-quadrant" style="border-top: 4px solid var(--color-danger);">
          <div class="eisenhower-header">
            <span class="font-bold text-sm text-danger">🔴 Do (Urgent & Important)</span>
            <span class="badge badge-danger">${q1.length}</span>
          </div>
          <div class="task-list flex-1" style="overflow-y: auto; max-height: 250px;">
            ${q1.map(t => this.generateMiniTaskCardMarkup(t)).join('') || '<div class="text-xs text-tertiary p-4 text-center">Quadrant Empty</div>'}
          </div>
        </div>

        <!-- Q2: Important & Not Urgent -->
        <div class="eisenhower-quadrant" style="border-top: 4px solid var(--color-warning);">
          <div class="eisenhower-header">
            <span class="font-bold text-sm text-warning">🟡 Plan (Not Urgent & Important)</span>
            <span class="badge badge-warning">${q2.length}</span>
          </div>
          <div class="task-list flex-1" style="overflow-y: auto; max-height: 250px;">
            ${q2.map(t => this.generateMiniTaskCardMarkup(t)).join('') || '<div class="text-xs text-tertiary p-4 text-center">Quadrant Empty</div>'}
          </div>
        </div>

        <!-- Q3: Urgent & Not Important -->
        <div class="eisenhower-quadrant" style="border-top: 4px solid var(--color-info);">
          <div class="eisenhower-header">
            <span class="font-bold text-sm text-info">🔵 Delegate (Urgent & Not Important)</span>
            <span class="badge badge-info">${q3.length}</span>
          </div>
          <div class="task-list flex-1" style="overflow-y: auto; max-height: 250px;">
            ${q3.map(t => this.generateMiniTaskCardMarkup(t)).join('') || '<div class="text-xs text-tertiary p-4 text-center">Quadrant Empty</div>'}
          </div>
        </div>

        <!-- Q4: Not Urgent & Not Important -->
        <div class="eisenhower-quadrant" style="border-top: 4px solid var(--text-muted);">
          <div class="eisenhower-header">
            <span class="font-bold text-sm text-secondary">⚪ Drop (Not Urgent & Not Important)</span>
            <span class="badge badge-neutral">${q4.length}</span>
          </div>
          <div class="task-list flex-1" style="overflow-y: auto; max-height: 250px;">
            ${q4.map(t => this.generateMiniTaskCardMarkup(t)).join('') || '<div class="text-xs text-tertiary p-4 text-center">Quadrant Empty</div>'}
          </div>
        </div>
      </div>
    `;
  },

  generateTaskCardMarkup(t) {
    const risk = AIEngine.calculateRiskScore(t);
    const riskClass = risk > 70 ? 'task-risk-high' : risk > 30 ? 'task-risk-med' : 'task-risk-low';
    const isCompleted = t.status === 'completed';
    const badgeClass = t.priority === 'high' ? 'badge-danger' : t.priority === 'medium' ? 'badge-warning' : 'badge-neutral';
    
    // Subtasks completions
    const totalSub = t.subtasks ? t.subtasks.length : 0;
    const completedSub = t.subtasks ? t.subtasks.filter(s => s.completed).length : 0;
    const progressPercent = totalSub > 0 ? Math.round((completedSub / totalSub) * 100) : 0;

    return `
      <div class="task-card ${isCompleted ? 'completed' : ''}" data-id="${t.id}">
        <div class="task-risk-indicator ${riskClass}"></div>
        
        <!-- Header -->
        <div class="task-card-header">
          <div class="flex items-center gap-3">
            <div class="checkbox pointer-events-auto ${isCompleted ? 'checked' : ''}" data-id="${t.id}"></div>
            <div class="flex flex-col">
              <span class="task-title font-display">${t.title}</span>
              ${t.description ? `<span class="text-xs text-secondary mt-1">${t.description}</span>` : ''}
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="badge ${badgeClass}">${t.priority.toUpperCase()}</span>
            <span class="badge badge-accent">${t.category}</span>
            <button class="btn btn-ghost btn-icon btn-sm task-delete-btn" data-id="${t.id}" style="width:28px; height:28px; font-size:12px;">🗑️</button>
          </div>
        </div>

        <!-- Subtasks Checkbox Checklist -->
        ${totalSub > 0 ? `
          <div class="subtasks-panel">
            <div class="progress-bar progress-bar-sm">
              <div class="progress-bar-fill progress-bar-accent" style="width: ${progressPercent}%;"></div>
            </div>
            <div class="flex flex-col gap-1 mt-2">
              ${t.subtasks.map(sub => `
                <div class="subtask-item ${sub.completed ? 'completed' : ''}">
                  <input type="checkbox" class="subtask-checkbox" data-task-id="${t.id}" data-sub-id="${sub.id}" ${sub.completed ? 'checked' : ''} style="cursor:pointer;">
                  <span>${sub.text}</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Card Action Footer -->
        <div class="flex items-center justify-between mt-2 pt-2" style="border-top: 1px solid rgba(255,255,255,0.03);">
          <div class="flex items-center gap-4 text-xs text-secondary">
            <span>📅 ${DateUtils.getRelativeTime(t.deadline)}</span>
            ${t.estTime ? `<span>⏱️ Est: ${t.estTime}m</span>` : ''}
            ${t.energyRequired ? `<span>⚡ Energy: ${t.energyRequired}</span>` : ''}
          </div>
          <div class="flex items-center gap-2">
            ${!isCompleted ? `
              <button class="btn btn-secondary btn-sm task-ai-breakdown-btn flex items-center gap-1" data-id="${t.id}" style="height:28px; padding:0 8px; font-size: 11px;">
                🛠️ AI Breakdown
              </button>
            ` : ''}
          </div>
        </div>

      </div>
    `;
  },

  generateMiniTaskCardMarkup(t) {
    const isCompleted = t.status === 'completed';
    return `
      <div class="priority-list-item flex items-center justify-between p-2" style="background: rgba(255,255,255,0.01);">
        <div class="flex items-center gap-2">
          <div class="checkbox pointer-events-auto ${isCompleted ? 'checked' : ''}" data-id="${t.id}" style="width:16px; height:16px;"></div>
          <span class="text-xs truncate font-medium" style="max-width: 140px; ${isCompleted ? 'text-decoration:line-through; opacity:0.6;' : ''}">${t.title}</span>
        </div>
        <span class="text-tertiary" style="font-size: 9px;">${DateUtils.getRelativeTime(t.deadline)}</span>
      </div>
    `;
  },

  bindEvents() {
    // Tab toggling
    const tabItems = this.container.querySelectorAll('.tab-item');
    tabItems.forEach(tab => {
      tab.addEventListener('click', (e) => {
        tabItems.forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        this.currentFilter = e.target.getAttribute('data-filter');
        this.refreshList();
      });
    });

    // View Toggles
    const viewToggle = document.getElementById('task-view-toggle');
    if (viewToggle) {
      viewToggle.addEventListener('click', () => {
        this.currentView = this.currentView === 'list' ? 'eisenhower' : 'list';
        viewToggle.innerHTML = this.currentView === 'list' 
          ? '🔲 Urgency Matrix View' 
          : '📋 Standard List View';
        this.refreshList();
      });
    }

    // Add Task Button Action
    const addBtn = document.getElementById('task-add-btn');
    if (addBtn) {
      addBtn.addEventListener('click', () => this.openCreateTaskModal());
    }
  },

  bindCardEvents() {
    // Complete/Pending state toggles
    const checkBoxes = this.container.querySelectorAll('.task-card-header .checkbox, .priority-list-item .checkbox');
    checkBoxes.forEach(box => {
      box.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = e.target.getAttribute('data-id');
        const isChecked = e.target.classList.toggle('checked');
        
        if (isChecked) {
          triggerConfetti();
          window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'success' } }));
        } else {
          window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'click' } }));
        }

        setTimeout(() => {
          store.toggleTaskStatus(id);
          this.refreshList();
        }, 300);
      });
    });

    // Subtask checks
    const subBoxes = this.container.querySelectorAll('.subtask-checkbox');
    subBoxes.forEach(box => {
      box.addEventListener('change', (e) => {
        const taskId = e.target.getAttribute('data-task-id');
        const subId = e.target.getAttribute('data-sub-id');
        
        store.toggleSubtask(taskId, subId);
        window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'click' } }));
        this.refreshList();
      });
    });

    // AI Breakdown generation click
    const breakdownBtns = this.container.querySelectorAll('.task-ai-breakdown-btn');
    breakdownBtns.forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const button = e.currentTarget;
        const id = button.getAttribute('data-id');
        const task = store.getTasks().find(t => t.id === id);
        
        if (task) {
          const originalText = button.innerHTML;
          button.disabled = true;
          button.innerHTML = `⏳ Generating...`;
          
          try {
            const subtaskTitles = await AIEngine.generateTaskBreakdownAsync(task.title, task.description);
            const subtaskObjects = subtaskTitles.map((text, idx) => ({
              id: `sub-${id}-${idx}-${Date.now()}`,
              text,
              completed: false
            }));

            store.updateTask(id, { subtasks: subtaskObjects });
            Toast.show("AI Breakdown complete!", `Created ${subtaskObjects.length} tasks matching: ${task.title}`, "success");
            this.refreshList();
          } catch (err) {
            console.error(err);
            Toast.show("Breakdown failed", "Could not generate subtasks.", "danger");
          } finally {
            button.disabled = false;
            button.innerHTML = originalText;
          }
        }
      });
    });

    // Delete tasks
    const deleteBtns = this.container.querySelectorAll('.task-delete-btn');
    deleteBtns.forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = e.target.getAttribute('data-id');
        const confirmed = await Modal.confirm("Delete Task", "Are you sure you want to permanently delete this task?");
        if (confirmed) {
          store.deleteTask(id);
          Toast.show("Task deleted", "The task was successfully deleted.", "info");
          this.refreshList();
        }
      });
    });
  },

  openCreateTaskModal() {
    const html = `
      <div class="p-6">
        <h3 class="font-display font-bold text-lg mb-4">Create New Task</h3>
        <form id="create-task-form" class="flex flex-col gap-4">
          
          <div class="input-group">
            <label class="input-label">Task Name</label>
            <input type="text" id="task-input-title" required class="input" placeholder="e.g. Finish writing slides">
          </div>

          <div class="input-group">
            <label class="input-label">Description (Optional)</label>
            <textarea id="task-input-desc" class="textarea" placeholder="Add details about task deliverables..."></textarea>
          </div>

          <div class="grid grid-2">
            <div class="input-group">
              <label class="input-label">Category</label>
              <select id="task-input-cat" class="select">
                <option value="Work">Work</option>
                <option value="Study">Study</option>
                <option value="Personal">Personal</option>
                <option value="Health">Health</option>
                <option value="Finance">Finance</option>
              </select>
            </div>
            
            <div class="input-group">
              <label class="input-label">Priority</label>
              <select id="task-input-pri" class="select">
                <option value="low">Low Priority</option>
                <option value="medium" selected>Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>
          </div>

          <div class="grid grid-2">
            <div class="input-group">
              <label class="input-label">Deadline</label>
              <input type="datetime-local" id="task-input-deadline" required class="input" style="padding-top:10px;">
            </div>

            <div class="input-group">
              <label class="input-label">Energy Level Required</label>
              <select id="task-input-energy" class="select">
                <option value="low">Low Energy</option>
                <option value="medium" selected>Medium Energy</option>
                <option value="high">High Energy</option>
              </select>
            </div>
          </div>

          <div class="grid grid-2">
            <div class="input-group">
              <label class="input-label">Estimated Duration (Minutes)</label>
              <input type="number" id="task-input-est" required class="input" value="60" min="5">
            </div>
            
            <div class="input-group">
              <label class="input-label">Alarm Time (Optional)</label>
              <input type="datetime-local" id="task-input-reminder" class="input" style="padding-top:10px;">
            </div>
          </div>

          <div class="flex items-center justify-end gap-3 mt-4">
            <button type="button" id="task-modal-cancel" class="btn btn-secondary btn-sm">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm">Save Task</button>
          </div>

        </form>
      </div>
    `;

    const modalContainer = Modal.open(html, { size: 'lg' });

    // Set Default deadline value (tomorrow)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setMinutes(tomorrow.getMinutes() - tomorrow.getTimezoneOffset());
    const defaultISO = tomorrow.toISOString().slice(0, 16);
    document.getElementById('task-input-deadline').value = defaultISO;

    const cancelBtn = modalContainer.querySelector('#task-modal-cancel');
    cancelBtn.addEventListener('click', () => Modal.close());

    const form = modalContainer.querySelector('#create-task-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const reminderVal = document.getElementById('task-input-reminder').value;
      const taskData = {
        title: document.getElementById('task-input-title').value,
        description: document.getElementById('task-input-desc').value,
        category: document.getElementById('task-input-cat').value,
        priority: document.getElementById('task-input-pri').value,
        deadline: new Date(document.getElementById('task-input-deadline').value).toISOString(),
        energyRequired: document.getElementById('task-input-energy').value,
        estTime: parseInt(document.getElementById('task-input-est').value, 10) || 60,
        reminderTime: reminderVal ? new Date(reminderVal).toISOString() : null
      };

      // Request notification permissions if an alarm is set
      if (reminderVal && 'Notification' in window && Notification.permission !== 'granted') {
        Notification.requestPermission();
      }

      store.addTask(taskData);
      Toast.show("Task Created", `Successfully added "${taskData.title}"`, "success");
      Modal.close();
      this.refreshList();
    });
  }
};

export default TasksPage;
