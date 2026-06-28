// ============================================
// STATE MANAGEMENT STORE
// Reactive local storage backed state database
// ============================================

const SEED_TASKS = [
  {
    id: "task-1",
    title: "Finish Hackathon Pitch Deck",
    description: "Write slides, refine business model, and prepare key visual diagrams.",
    category: "Work",
    priority: "high",
    deadline: new Date(Date.now() + 4 * 3600 * 1000).toISOString(), // 4 hours from now
    status: "pending",
    subtasks: [
      { id: "sub-1-1", text: "Create outline structure", completed: true },
      { id: "sub-1-2", text: "Draft market slides", completed: false },
      { id: "sub-1-3", text: "Add animations & graphics", completed: false }
    ],
    estTime: 120, // 2 hours
    actualTime: 0,
    energyRequired: "high",
    riskScore: 85
  },
  {
    id: "task-2",
    title: "Review API Documentation",
    description: "Go over database tables and design endpoint responses.",
    category: "Study",
    priority: "medium",
    deadline: new Date(Date.now() + 24 * 3600 * 1000).toISOString(), // 1 day from now
    status: "pending",
    subtasks: [
      { id: "sub-2-1", text: "Read database schema spec", completed: true },
      { id: "sub-2-2", text: "Map endpoint requests", completed: true }
    ],
    estTime: 60,
    actualTime: 45,
    energyRequired: "medium",
    riskScore: 20
  },
  {
    id: "task-3",
    title: "Run 5K & Stretch",
    description: "Evening light jog to restore focus and relieve stress.",
    category: "Health",
    priority: "low",
    deadline: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
    status: "pending",
    subtasks: [],
    estTime: 45,
    actualTime: 0,
    energyRequired: "low",
    riskScore: 10
  },
  {
    id: "task-4",
    title: "Draft Project Proposal",
    description: "Write initial proposal for Q3 budget approvals.",
    category: "Work",
    priority: "medium",
    deadline: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), // Overdue by 2h
    status: "pending",
    subtasks: [
      { id: "sub-4-1", text: "Estimate budget outline", completed: false }
    ],
    estTime: 90,
    actualTime: 0,
    energyRequired: "high",
    riskScore: 95
  }
];

const SEED_GOALS = [
  {
    id: "goal-1",
    title: "Submit 2 Hackathon Entries",
    category: "Career",
    type: "monthly",
    deadline: new Date(Date.now() + 15 * 24 * 3600 * 1000).toISOString(),
    status: "pending",
    milestones: [
      { text: "Build Life Saver app", completed: true },
      { text: "Record demo video", completed: false },
      { text: "Prepare pitch page", completed: false }
    ]
  },
  {
    id: "goal-2",
    title: "Read 2 Books on Systems Design",
    category: "Academic",
    type: "monthly",
    deadline: new Date(Date.now() + 10 * 24 * 3600 * 1000).toISOString(),
    status: "pending",
    milestones: [
      { text: "Book 1: Designing Data-Intensive Applications", completed: true },
      { text: "Book 2: System Design Interview Guide", completed: false }
    ]
  }
];

const SEED_PROFILE = {
  name: "Alex Dev",
  occupation: "Software Engineering Student",
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
  workingHours: { start: "08:00", end: "18:00" },
  energyLevels: { morning: "high", afternoon: "medium", evening: "low" },
  onboarded: true,
  geminiApiKey: "",
  emailJsKeys: {
    serviceId: "service_ir802nc",
    templateId: "template_mko3v2h",
    publicKey: "EoCiF0dO5XjKKwbXF",
    toEmail: "sravanpachimadla9951@gmail.com"
  },
  isAuthenticated: false,
  authEmail: ""
};

const SEED_GAMIFICATION = {
  xp: 320,
  level: 3,
  streak: 5,
  lastActive: new Date(Date.now() - 24 * 3600 * 1000).toISOString().split('T')[0], // yesterday
  badges: ["pioneer", "focus-rookie", "streak-5"],
  dailyChallengeCompleted: false
};

const SEED_FOCUS = {
  totalMinutes: 145,
  count: 6,
  history: [
    { date: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString().split('T')[0], minutes: 50, category: "Work" },
    { date: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString().split('T')[0], minutes: 45, category: "Study" },
    { date: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString().split('T')[0], minutes: 50, category: "Work" }
  ]
};

const SEED_NOTIFS = [
  {
    id: "notif-1",
    title: "Welcome aboard!",
    text: "Your Life Saver AI Dashboard is ready. Check your Today's Priorities list to get started.",
    type: "info",
    read: false,
    timestamp: new Date().toISOString()
  },
  {
    id: "notif-2",
    title: "Deadline Risk Warning",
    text: "Draft Project Proposal is overdue! Complete it soon to secure your streak.",
    type: "warning",
    read: false,
    timestamp: new Date(Date.now() - 3600 * 1000).toISOString()
  }
];

class Store {
  constructor() {
    this.listeners = [];
    this.state = this.loadState();
    this.userId = null; // Supabase authenticated user ID
  }

  loadState() {
    try {
      const data = localStorage.getItem('last_minute_saver_state');
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.error("Failed to load local state", e);
    }
    
    // Fallback/Seed State
    return {
      tasks: SEED_TASKS,
      goals: SEED_GOALS,
      profile: SEED_PROFILE,
      gamification: SEED_GAMIFICATION,
      focus: SEED_FOCUS,
      notifications: SEED_NOTIFS
    };
  }

  saveState() {
    try {
      localStorage.setItem('last_minute_saver_state', JSON.stringify(this.state));
    } catch (e) {
      console.error("Failed to save state to localStorage", e);
    }
  }

  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  notify() {
    this.saveState();
    this.listeners.forEach(callback => callback(this.state));
  }

  // --- Supabase Integration ---
  loadFromSupabase({ tasks, goals, gamification, profile, name, email, userId }) {
    this.userId = userId;
    const existing = this.state.profile;
    
    this.state = {
      ...this.state,
      tasks: tasks.length > 0 ? tasks : [],
      goals: goals.length > 0 ? goals : [],
      gamification: gamification ? {
        xp: gamification.xp || 0,
        level: gamification.level || 1,
        streak: gamification.streak || 0,
        lastActive: gamification.last_active || new Date().toISOString().split('T')[0],
        badges: gamification.badges || [],
        dailyChallengeCompleted: false
      } : this.state.gamification,
      profile: {
        ...existing,
        name: profile?.full_name || name,
        occupation: profile?.occupation || existing.occupation || '',
        onboarded: profile?.onboarded || false,
        isAuthenticated: true,
        authEmail: email
      }
    };
    this.notify();
  }

  // Background sync to Supabase (fire and forget)
  async syncTaskToSupabase(task) {
    if (!this.userId) return;
    const { SupabaseTasks } = await import('./services/supabase.js');
    SupabaseTasks.upsert(this.userId, task);
  }

  async syncGoalToSupabase(goal) {
    if (!this.userId) return;
    const { SupabaseGoals } = await import('./services/supabase.js');
    SupabaseGoals.upsert(this.userId, goal);
  }

  async syncProfileToSupabase(profileData) {
    if (!this.userId) return;
    const { SupabaseProfile } = await import('./services/supabase.js');
    SupabaseProfile.upsert(this.userId, {
      full_name: profileData.name || this.state.profile.name,
      occupation: profileData.occupation || this.state.profile.occupation,
      onboarded: profileData.onboarded !== undefined ? profileData.onboarded : this.state.profile.onboarded
    });
  }

  async syncDeleteTaskToSupabase(taskId) {
    if (!this.userId) return;
    const { SupabaseTasks } = await import('./services/supabase.js');
    SupabaseTasks.delete(taskId);
  }

  async syncDeleteGoalToSupabase(goalId) {
    if (!this.userId) return;
    const { SupabaseGoals } = await import('./services/supabase.js');
    SupabaseGoals.delete(goalId);
  }

  async syncGamificationToSupabase() {
    if (!this.userId) return;
    const { SupabaseGamification } = await import('./services/supabase.js');
    SupabaseGamification.upsert(this.userId, this.state.gamification);
  }

  // --- Task CRUD operations ---
  getTasks() {
    return this.state.tasks;
  }

  addTask(task) {
    const newTask = {
      id: "task-" + Date.now(),
      subtasks: [],
      actualTime: 0,
      status: "pending",
      riskScore: 0,
      reminderTriggered: false,
      ...task
    };
    this.state.tasks.push(newTask);
    this.syncTaskToSupabase(newTask); // Sync to cloud
    this.notify();
    return newTask;
  }

  updateTask(id, updates) {
    this.state.tasks = this.state.tasks.map(task => {
      if (task.id === id) {
        const updated = { ...task, ...updates };
        this.syncTaskToSupabase(updated); // Sync to cloud
        return updated;
      }
      return task;
    });
    this.notify();
  }

  deleteTask(id) {
    this.state.tasks = this.state.tasks.filter(task => task.id !== id);
    this.syncDeleteTaskToSupabase(id); // Sync to cloud
    this.notify();
  }

  toggleTaskStatus(id) {
    let earnedXP = 0;
    this.state.tasks = this.state.tasks.map(task => {
      if (task.id === id) {
        const newStatus = task.status === "completed" ? "pending" : "completed";
        if (newStatus === "completed") {
          earnedXP = task.priority === "high" ? 50 : task.priority === "medium" ? 30 : 15;
        }
        const updated = { ...task, status: newStatus };
        this.syncTaskToSupabase(updated); // Sync to cloud
        return updated;
      }
      return task;
    });
    
    if (earnedXP > 0) {
      this.addXP(earnedXP);
    }
    
    this.notify();
  }

  addSubtask(taskId, text) {
    this.state.tasks = this.state.tasks.map(task => {
      if (task.id === taskId) {
        const subtasks = [...(task.subtasks || [])];
        subtasks.push({
          id: "sub-" + Date.now(),
          text,
          completed: false
        });
        const updated = { ...task, subtasks };
        this.syncTaskToSupabase(updated); // Sync to cloud
        return updated;
      }
      return task;
    });
    this.notify();
  }

  toggleSubtask(taskId, subtaskId) {
    this.state.tasks = this.state.tasks.map(task => {
      if (task.id === taskId) {
        const subtasks = task.subtasks.map(sub => {
          if (sub.id === subtaskId) {
            return { ...sub, completed: !sub.completed };
          }
          return sub;
        });
        const updated = { ...task, subtasks };
        this.syncTaskToSupabase(updated); // Sync to cloud
        return updated;
      }
      return task;
    });
    this.notify();
  }

  // --- Goal Operations ---
  getGoals() {
    return this.state.goals;
  }

  addGoal(goal) {
    const newGoal = {
      id: "goal-" + Date.now(),
      status: "pending",
      milestones: [],
      ...goal
    };
    this.state.goals.push(newGoal);
    this.syncGoalToSupabase(newGoal); // Sync to cloud
    this.notify();
    return newGoal;
  }

  updateGoal(id, updates) {
    this.state.goals = this.state.goals.map(goal => {
      if (goal.id === id) {
        const updated = { ...goal, ...updates };
        this.syncGoalToSupabase(updated); // Sync to cloud
        return updated;
      }
      return goal;
    });
    this.notify();
  }

  toggleMilestone(goalId, index) {
    this.state.goals = this.state.goals.map(goal => {
      if (goal.id === goalId) {
        const milestones = [...goal.milestones];
        milestones[index].completed = !milestones[index].completed;
        
        // If all milestones completed, mark goal as completed
        const allCompleted = milestones.every(m => m.completed);
        const status = allCompleted ? "completed" : "pending";
        
        if (allCompleted && goal.status !== "completed") {
          this.addXP(100); // 100 XP for completed goals
        }

        const updatedGoal = { ...goal, milestones, status };
        this.syncGoalToSupabase(updatedGoal);
        return updatedGoal;
      }
      return goal;
    });
    this.notify();
  }

  deleteGoal(id) {
    this.state.goals = this.state.goals.filter(goal => goal.id !== id);
    this.syncDeleteGoalToSupabase(id);
    this.notify();
  }

  // --- Profile Operations ---
  getProfile() {
    return this.state.profile;
  }

  updateProfile(profileData) {
    this.state.profile = { ...this.state.profile, ...profileData };
    this.syncProfileToSupabase(profileData);
    this.notify();
  }

  async logout() {
    this.state.profile.isAuthenticated = false;
    this.state.profile.authEmail = "";
    this.userId = null;
    try {
      const { SupabaseAuth } = await import('./services/supabase.js');
      await SupabaseAuth.signOut();
    } catch(e) {
      console.warn("Supabase sign out error", e);
    }
    this.notify();
  }

  resetForNewUser(name, email) {
    // Preserve API keys across resets so integrations (like welcome emails) keep working
    const preservedEmailKeys = this.state.profile?.emailJsKeys || { 
      serviceId: "service_ir802nc", 
      templateId: "template_mko3v2h", 
      publicKey: "EoCiF0dO5XjKKwbXF", 
      toEmail: "sravanpachimadla9951@gmail.com" 
    };
    const preservedGeminiKey = this.state.profile?.geminiApiKey || "";

    // Wipe all data and start completely fresh for a new registration
    localStorage.removeItem('last_minute_saver_state');
    this.state = {
      tasks: [],
      goals: [],
      profile: {
        name: name,
        occupation: "",
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        workingHours: { start: "08:00", end: "18:00" },
        energyLevels: { morning: "high", afternoon: "medium", evening: "low" },
        onboarded: false,
        geminiApiKey: preservedGeminiKey,
        emailJsKeys: preservedEmailKeys,
        isAuthenticated: true,
        authEmail: email
      },
      gamification: {
        xp: 0,
        level: 1,
        streak: 0,
        lastActive: new Date().toISOString().split('T')[0],
        badges: [],
        dailyChallengeCompleted: false
      },
      focus: { totalMinutes: 0, count: 0, history: [] },
      notifications: [{
        id: "notif-welcome",
        title: "Welcome to Life Saver! ⚡",
        text: `Hi ${name}! Your AI dashboard is ready. Let's set up your profile to get started.`,
        type: "info",
        read: false,
        timestamp: new Date().toISOString()
      }]
    };
    this.notify();
  }

  // --- Gamification Operations ---
  getGamification() {
    return this.state.gamification;
  }

  addXP(amount) {
    let gam = this.state.gamification;
    gam.xp += amount;
    
    // Level Up Formula: Level * 150 = XP needed to level up
    const xpNeeded = gam.level * 150;
    let didLevelUp = false;
    
    if (gam.xp >= xpNeeded) {
      gam.xp -= xpNeeded;
      gam.level += 1;
      didLevelUp = true;
      this.addNotification("Level Up!", `Congratulations! You reached Level ${gam.level}! Keep pushing.`, "success");
      
      // Dispatch custom level up event for sound/animations
      window.dispatchEvent(new CustomEvent('level-up', { detail: { level: gam.level } }));
    }

    this.syncGamificationToSupabase();
    // Award badges
    this.checkBadgeUnlocks();
    this.notify();
    return didLevelUp;
  }

  checkBadgeUnlocks() {
    let gam = this.state.gamification;
    const currentBadges = new Set(gam.badges);
    let unlockedAny = false;

    // Badge 1: Pomodoro Warrior (10 focus sessions)
    if (this.state.focus.count >= 10 && !currentBadges.has("focus-master")) {
      gam.badges.push("focus-master");
      this.addNotification("Badge Unlocked 🏆", "Unlocked: Focus Master badge!", "success");
      unlockedAny = true;
    }

    // Badge 2: Level 5 Achieved
    if (gam.level >= 5 && !currentBadges.has("level-5")) {
      gam.badges.push("level-5");
      this.addNotification("Badge Unlocked 🏆", "Unlocked: High Achiver (Level 5) badge!", "success");
      unlockedAny = true;
    }

    // Badge 3: Streak 7
    if (gam.streak >= 7 && !currentBadges.has("streak-7")) {
      gam.badges.push("streak-7");
      this.addNotification("Badge Unlocked 🏆", "Unlocked: Week Long Fire (7 day streak) badge!", "success");
      unlockedAny = true;
    }

    if (unlockedAny) {
      window.dispatchEvent(new CustomEvent('badge-unlocked'));
    }
  }

  updateStreak() {
    const todayStr = new Date().toISOString().split('T')[0];
    let gam = this.state.gamification;
    
    if (gam.lastActive === todayStr) {
      return; // Already logged in today
    }
    
    const yesterday = new Date(Date.now() - 24 * 3600 * 1000).toISOString().split('T')[0];
    if (gam.lastActive === yesterday) {
      gam.streak += 1;
    } else {
      gam.streak = 1; // Reset streak
    }
    
    gam.lastActive = todayStr;
    this.notify();
  }

  // --- Focus Mode Operations ---
  getFocusData() {
    return this.state.focus;
  }

  addFocusSession(minutes, category) {
    const todayStr = new Date().toISOString().split('T')[0];
    let focus = this.state.focus;
    
    focus.totalMinutes += minutes;
    focus.count += 1;
    
    // Add to history
    const existingIndex = focus.history.findIndex(h => h.date === todayStr && h.category === category);
    if (existingIndex !== -1) {
      focus.history[existingIndex].minutes += minutes;
    } else {
      focus.history.push({ date: todayStr, minutes, category });
    }
    
    // Earn XP for focusing (1 XP per minute Focused)
    this.addXP(minutes);
    this.notify();
  }

  // --- Notifications Operations ---
  getNotifications() {
    return this.state.notifications;
  }

  addNotification(title, text, type = "info") {
    const notif = {
      id: "notif-" + Date.now(),
      title,
      text,
      type,
      read: false,
      timestamp: new Date().toISOString()
    };
    this.state.notifications.unshift(notif);
    
    // Truncate list size to 30
    if (this.state.notifications.length > 30) {
      this.state.notifications.pop();
    }
    
    this.notify();
    
    // Dispatch event so layout header shows badge and updates count
    window.dispatchEvent(new CustomEvent('new-notification', { detail: notif }));
  }

  markAllNotificationsRead() {
    this.state.notifications = this.state.notifications.map(n => ({ ...n, read: true }));
    this.notify();
  }

  clearNotifications() {
    this.state.notifications = [];
    this.notify();
  }
}

export const store = new Store();
export default store;
