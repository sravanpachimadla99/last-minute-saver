// ============================================
// GOAL MANAGEMENT PAGE
// Coordinates long term goals and milestones checklist progress
// ============================================

import store from '../store.js';
import Modal from '../components/modal.js';
import Toast from '../components/toast.js';
import { DateUtils } from '../utils/date.js';
import { triggerConfetti } from '../utils/animations.js';

export const GoalsPage = {
  render(container) {
    this.container = container;
    this.currentFilter = 'all';

    this.renderLayout();
    this.bindEvents();
  },

  renderLayout() {
    this.container.innerHTML = `
      <div class="flex flex-col gap-6">
        
        <!-- Action Control Row -->
        <div class="flex flex-wrap items-center justify-between gap-4">
          <!-- Filter Tabs -->
          <div class="tab-bar">
            <button class="tab-item active" data-filter="all">All Goals</button>
            <button class="tab-item" data-filter="weekly">Weekly</button>
            <button class="tab-item" data-filter="monthly">Monthly</button>
          </div>
          
          <button id="goal-add-btn" class="btn btn-primary btn-sm flex items-center gap-2">
            ➕ Create Goal
          </button>
        </div>

        <!-- Goals Grid Display -->
        <div id="goals-board-content">
          <!-- Dynamically loaded goal panels -->
        </div>

      </div>
    `;

    this.refreshGoals();
  },

  getFilteredGoals() {
    const goals = store.getGoals();
    if (this.currentFilter === 'all') return goals;
    return goals.filter(g => g.type === this.currentFilter);
  },

  refreshGoals() {
    const boardContent = document.getElementById('goals-board-content');
    if (!boardContent) return;

    const filtered = this.getFilteredGoals();

    if (filtered.length === 0) {
      boardContent.innerHTML = `
        <div class="empty-state card">
          <div class="empty-state-icon">🎯</div>
          <div class="empty-state-title">No active goals</div>
          <p class="empty-state-text">Focus your future! Create a daily, weekly, or monthly goal with milestones.</p>
        </div>
      `;
      return;
    }

    boardContent.innerHTML = `
      <div class="goals-grid">
        ${filtered.map(goal => {
          const totalMilestones = goal.milestones.length;
          const completedMilestones = goal.milestones.filter(m => m.completed).length;
          const percent = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;
          const isCompleted = goal.status === 'completed';

          return `
            <div class="goal-card ${isCompleted ? 'completed' : ''}" data-id="${goal.id}">
              
              <!-- Header -->
              <div class="card-header">
                <div class="flex flex-col">
                  <span class="badge badge-primary" style="margin-bottom: var(--space-1); width: fit-content;">${goal.type.toUpperCase()}</span>
                  <span class="card-title font-display" style="font-size: 1.1rem; line-height: 1.25;">${goal.title}</span>
                </div>
                <button class="btn btn-ghost btn-icon btn-sm goal-delete-btn" data-id="${goal.id}" style="width:28px; height:28px; font-size:12px; align-self: flex-start;">🗑️</button>
              </div>

              <!-- Progress -->
              <div class="flex flex-col gap-2">
                <div class="flex items-center justify-between text-xs text-secondary font-semibold">
                  <span>Progress</span>
                  <span>${percent}%</span>
                </div>
                <div class="progress-bar ${isCompleted ? 'progress-bar-success' : ''}">
                  <div class="progress-bar-fill" style="width: ${percent}%;"></div>
                </div>
              </div>

              <!-- Milestones List -->
              <div class="milestones-list mt-2">
                ${goal.milestones.map((m, idx) => `
                  <div class="milestone-row ${m.completed ? 'completed' : ''}">
                    <input type="checkbox" class="milestone-checkbox" data-goal-id="${goal.id}" data-idx="${idx}" ${m.completed ? 'checked' : ''} style="cursor:pointer;">
                    <span>${m.text}</span>
                  </div>
                `).join('')}
              </div>

              <div class="text-xs text-secondary mt-auto pt-2" style="border-top:1px solid rgba(255,255,255,0.03);">
                📅 Due ${new Date(goal.deadline).toLocaleDateString()}
              </div>

            </div>
          `;
        }).join('')}
      </div>
    `;

    this.bindCardEvents();
  },

  bindEvents() {
    // Filter Tabs
    const tabs = this.container.querySelectorAll('.tab-item');
    tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        tabs.forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');

        this.currentFilter = e.target.getAttribute('data-filter');
        this.refreshGoals();
      });
    });

    // Add Goal Button
    const addBtn = document.getElementById('goal-add-btn');
    if (addBtn) {
      addBtn.addEventListener('click', () => this.openCreateGoalModal());
    }
  },

  bindCardEvents() {
    // Milestone Checkboxes click
    const checks = this.container.querySelectorAll('.milestone-checkbox');
    checks.forEach(box => {
      box.addEventListener('change', (e) => {
        const goalId = e.target.getAttribute('data-goal-id');
        const idx = parseInt(e.target.getAttribute('data-idx'), 10);
        
        store.toggleMilestone(goalId, idx);
        
        const goal = store.getGoals().find(g => g.id === goalId);
        const isNowCompleted = goal.milestones.every(m => m.completed);
        
        if (isNowCompleted) {
          triggerConfetti();
          window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'success' } }));
          Toast.show("Goal Achieved! 🏆", `Awesome! You achieved: "${goal.title}" and gained 100 XP!`, "success");
        } else {
          window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'click' } }));
        }

        this.refreshGoals();
      });
    });

    // Delete Goals
    const deleteBtns = this.container.querySelectorAll('.goal-delete-btn');
    deleteBtns.forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = e.target.getAttribute('data-id');
        const confirmed = await Modal.confirm("Delete Goal", "Are you sure you want to permanently delete this goal?");
        if (confirmed) {
          store.deleteGoal(id);
          Toast.show("Goal deleted", "The goal was successfully deleted.", "info");
          this.refreshGoals();
        }
      });
    });
  },

  openCreateGoalModal() {
    const html = `
      <div class="p-6">
        <h3 class="font-display font-bold text-lg mb-4">Create New Goal</h3>
        <form id="create-goal-form" class="flex flex-col gap-4">
          
          <div class="input-group">
            <label class="input-label">Goal Target</label>
            <input type="text" id="goal-input-title" required class="input" placeholder="e.g. Publish the final hackathon submission page">
          </div>

          <div class="grid grid-2">
            <div class="input-group">
              <label class="input-label">Goal Type</label>
              <select id="goal-input-type" class="select">
                <option value="weekly">Weekly Target</option>
                <option value="monthly" selected>Monthly Target</option>
              </select>
            </div>
            
            <div class="input-group">
              <label class="input-label">Target Deadline</label>
              <input type="date" id="goal-input-deadline" required class="input" style="padding-top:10px;">
            </div>
          </div>

          <!-- Milestones adding -->
          <div class="input-group">
            <label class="input-label">Milestones checklist (One per line)</label>
            <textarea id="goal-input-milestones" required class="textarea" placeholder="e.g.&#10;Write markdown documentation&#10;Record video showcase&#10;Submit forms on site"></textarea>
          </div>

          <div class="flex items-center justify-end gap-3 mt-4">
            <button type="button" id="goal-modal-cancel" class="btn btn-secondary btn-sm">Cancel</button>
            <button type="submit" class="btn btn-primary btn-sm">Save Goal</button>
          </div>

        </form>
      </div>
    `;

    const modalContainer = Modal.open(html, { size: 'lg' });

    // Set Default deadline value (two weeks out)
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 14);
    const defaultISO = targetDate.toISOString().slice(0, 10);
    document.getElementById('goal-input-deadline').value = defaultISO;

    const cancelBtn = modalContainer.querySelector('#goal-modal-cancel');
    cancelBtn.addEventListener('click', () => Modal.close());

    const form = modalContainer.querySelector('#create-goal-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const milestonesText = document.getElementById('goal-input-milestones').value;
      const milestonesList = milestonesText
        .split('\n')
        .map(t => t.trim())
        .filter(t => t.length > 0)
        .map(text => ({ text, completed: false }));

      const goalData = {
        title: document.getElementById('goal-input-title').value,
        type: document.getElementById('goal-input-type').value,
        deadline: new Date(document.getElementById('goal-input-deadline').value).toISOString(),
        category: "Career",
        milestones: milestonesList
      };

      store.addGoal(goalData);
      Toast.show("Goal Created", `Successfully set goal: "${goalData.title}"`, "success");
      Modal.close();
      this.refreshGoals();
    });
  }
};

export default GoalsPage;
