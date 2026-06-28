// ============================================
// INTERACTIVE CALENDAR PAGE
// Month, week, and agenda representation of tasks and deadlines
// ============================================

import store from '../store.js';
import Modal from '../components/modal.js';
import Toast from '../components/toast.js';
import { DateUtils } from '../utils/date.js';

export const CalendarPage = {
  render(container) {
    this.container = container;
    
    const now = new Date();
    this.currentYear = now.getFullYear();
    this.currentMonth = now.getMonth();
    this.currentView = 'month'; // 'month' or 'agenda'

    this.renderLayout();
    this.bindEvents();
  },

  renderLayout() {
    this.container.innerHTML = `
      <div class="flex flex-col gap-6">
        
        <!-- Header Controls -->
        <div class="flex flex-wrap items-center justify-between gap-4">
          <!-- Navigation -->
          <div class="flex items-center gap-3">
            <button id="calendar-prev-btn" class="btn btn-secondary btn-icon btn-sm">◀</button>
            <span class="calendar-title-display" id="calendar-month-title">Month Year</span>
            <button id="calendar-next-btn" class="btn btn-secondary btn-icon btn-sm">▶</button>
          </div>

          <!-- View Selector Toggle -->
          <div class="tab-bar">
            <button class="tab-item active" data-view="month">Month View</button>
            <button class="tab-item" data-view="agenda">Agenda List</button>
          </div>
        </div>

        <!-- Dynamic Grid Container -->
        <div id="calendar-grid-container" class="card p-4">
          <!-- Calendar grids render here -->
        </div>

      </div>
    `;

    this.refreshCalendar();
  },

  refreshCalendar() {
    const titleEl = document.getElementById('calendar-month-title');
    const container = document.getElementById('calendar-grid-container');
    if (!container || !titleEl) return;

    // Update Month Display Title
    titleEl.textContent = DateUtils.formatMonthYear(this.currentYear, this.currentMonth);

    const tasks = store.getTasks();

    if (this.currentView === 'agenda') {
      this.renderAgendaView(container, tasks);
    } else {
      this.renderMonthView(container, tasks);
    }
  },

  renderMonthView(container, tasks) {
    // Generate Sunday-Saturday headers
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const gridDays = DateUtils.getCalendarMonthGrid(this.currentYear, this.currentMonth);

    let html = `
      <div class="calendar-grid-header">
        ${daysOfWeek.map(d => `<div>${d}</div>`).join('')}
      </div>
      <div class="calendar-month-grid">
    `;

    gridDays.forEach(cell => {
      const dateStr = cell.date.toDateString();
      const cellTasks = tasks.filter(t => new Date(t.deadline).toDateString() === dateStr);
      
      const otherClass = cell.isCurrentMonth ? '' : 'other-month';
      const todayClass = cell.isToday ? 'today' : '';
      
      // Formatting date details for double-click quick-creation
      const isoDate = cell.date.toISOString().slice(0, 10);

      html += `
        <div class="calendar-day-cell ${otherClass} ${todayClass}" data-date="${isoDate}" style="cursor: pointer;">
          <div class="calendar-day-number">${cell.date.getDate()}</div>
          <div class="flex flex-col gap-1" style="overflow-y: auto; flex-1; max-height: 65px; scrollbar-width: none;">
            ${cellTasks.map(t => {
              const priorityClass = t.priority;
              const completedClass = t.status === 'completed' ? 'completed' : '';
              return `
                <div class="calendar-task-tag ${priorityClass} ${completedClass}" title="${t.title}">
                  ${t.title}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    });

    html += `</div>`;
    container.innerHTML = html;

    // Cell click bindings
    const cells = container.querySelectorAll('.calendar-day-cell');
    cells.forEach(cell => {
      cell.addEventListener('click', (e) => {
        // Prevent click if clicking direct task elements
        if (e.target.classList.contains('calendar-task-tag')) return;
        
        const dateVal = cell.getAttribute('data-date');
        this.openQuickAddModal(dateVal);
      });
    });
  },

  renderAgendaView(container, tasks) {
    // Filter out overdue/completed and group upcoming tasks by day
    const now = new Date();
    const sorted = [...tasks]
      .filter(t => t.status === 'pending')
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

    if (sorted.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📅</div>
          <div class="empty-state-title">No upcoming deadlines</div>
          <p class="empty-state-text">You have no tasks scheduled for the near future.</p>
        </div>
      `;
      return;
    }

    // Grouping mapping
    const groups = {};
    sorted.forEach(t => {
      const dateStr = DateUtils.formatFullDate(t.deadline);
      if (!groups[dateStr]) groups[dateStr] = [];
      groups[dateStr].push(t);
    });

    let html = `<div class="agenda-list">`;
    
    for (const [day, dayTasks] of Object.entries(groups)) {
      html += `
        <div class="agenda-day-group">
          <h4 class="agenda-day-header">${day}</h4>
          <div class="flex flex-col gap-2 mt-2" style="padding-left: var(--space-4);">
            ${dayTasks.map(t => {
              const badgeClass = t.priority === 'high' ? 'badge-danger' : t.priority === 'medium' ? 'badge-warning' : 'badge-neutral';
              return `
                <div class="priority-list-item flex items-center justify-between" style="background: rgba(255,255,255,0.015);">
                  <div class="flex items-center gap-3">
                    <span class="text-secondary" style="font-size: 13px;">⏱️ ${new Date(t.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    <span class="font-semibold text-sm text-primary-color">${t.title}</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="badge ${badgeClass}">${t.priority.toUpperCase()}</span>
                    <span class="badge badge-accent">${t.category}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    html += `</div>`;
    container.innerHTML = html;
  },

  bindEvents() {
    // Navigation arrows
    const prevBtn = document.getElementById('calendar-prev-btn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        this.currentMonth--;
        if (this.currentMonth < 0) {
          this.currentMonth = 11;
          this.currentYear--;
        }
        this.refreshCalendar();
      });
    }

    const nextBtn = document.getElementById('calendar-next-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.currentMonth++;
        if (this.currentMonth > 11) {
          this.currentMonth = 0;
          this.currentYear++;
        }
        this.refreshCalendar();
      });
    }

    // View toggles (month / agenda)
    const viewTabs = this.container.querySelectorAll('.tab-item');
    viewTabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        viewTabs.forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        
        this.currentView = e.target.getAttribute('data-view');
        
        // Hide/show navigation controls based on view
        const navWrapper = document.getElementById('calendar-prev-btn').parentNode;
        if (this.currentView === 'agenda') {
          navWrapper.style.visibility = 'hidden';
        } else {
          navWrapper.style.visibility = 'visible';
        }

        this.refreshCalendar();
      });
    });
  },

  openQuickAddModal(dateStr) {
    const html = `
      <div class="p-6">
        <h3 class="font-display font-bold text-lg mb-4">Quick Add Task</h3>
        <form id="quick-add-task-form" class="flex flex-col gap-4">
          
          <div class="input-group">
            <label class="input-label">Task Name</label>
            <input type="text" id="quick-input-title" required class="input" placeholder="What needs to get done?">
          </div>

          <div class="grid grid-2">
            <div class="input-group">
              <label class="input-label">Category</label>
              <select id="quick-input-cat" class="select">
                <option value="Work">Work</option>
                <option value="Study" selected>Study</option>
                <option value="Personal">Personal</option>
                <option value="Health">Health</option>
                <option value="Finance">Finance</option>
              </select>
            </div>
            
            <div class="input-group">
              <label class="input-label">Priority</label>
              <select id="quick-input-pri" class="select">
                <option value="low">Low</option>
                <option value="medium" selected>Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div class="grid grid-2">
            <div class="input-group">
              <label class="input-label">Deadline Time</label>
              <input type="time" id="quick-input-time" required class="input" value="17:00">
            </div>

            <div class="input-group">
              <label class="input-label">Energy Level</label>
              <select id="quick-input-energy" class="select">
                <option value="low">Low Energy</option>
                <option value="medium" selected>Medium Energy</option>
                <option value="high">High Energy</option>
              </select>
            </div>
          </div>

          <div class="flex items-center justify-end gap-3 mt-4">
            <button type="button" id="quick-modal-cancel" class="btn btn-secondary btn-sm">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm">Save Task</button>
          </div>

        </form>
      </div>
    `;

    const modalContainer = Modal.open(html, { size: 'md' });

    const cancelBtn = modalContainer.querySelector('#quick-modal-cancel');
    cancelBtn.addEventListener('click', () => Modal.close());

    const form = modalContainer.querySelector('#quick-add-task-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const timeVal = document.getElementById('quick-input-time').value;
      const finalDeadline = new Date(`${dateStr}T${timeVal}:00`).toISOString();

      const taskData = {
        title: document.getElementById('quick-input-title').value,
        description: "",
        category: document.getElementById('quick-input-cat').value,
        priority: document.getElementById('quick-input-pri').value,
        deadline: finalDeadline,
        energyRequired: document.getElementById('quick-input-energy').value,
        estTime: 60
      };

      store.addTask(taskData);
      Toast.show("Task Created", `Successfully added "${taskData.title}" to calendar!`, "success");
      Modal.close();
      this.refreshCalendar();
    });
  }
};

export default CalendarPage;
