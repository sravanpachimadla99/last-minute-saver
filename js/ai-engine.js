// ============================================
// SIMULATED AI ENGINE
// Handles task breakdowns, urgency matrices,
// deadline calculations, and conversational responses
// ============================================

import store from './store.js';

export const AIEngine = {
  // ── AI Task Breakdown Generator ──
  generateTaskBreakdown(title, description = "") {
    const text = (title + " " + description).toLowerCase();
    let subtasks = [];

    if (text.includes("hackathon") || text.includes("pitch") || text.includes("deck") || text.includes("slide")) {
      subtasks = [
        "Outline presentation story flow",
        "Draft key value propositions & problem slides",
        "Gather visual assets, layouts, and gradients",
        "Design demo mockups & feature callouts",
        "Practice voiceover timing and refine hook"
      ];
    } else if (text.includes("study") || text.includes("exam") || text.includes("test") || text.includes("review")) {
      subtasks = [
        "Synthesize key reading notes & flashcards",
        "Review core code modules or formulas",
        "Attempt mock assessment / sample questions",
        "Highlight weak topics for deep review",
        "Formulate summary cheat-sheet card"
      ];
    } else if (text.includes("run") || text.includes("gym") || text.includes("workout") || text.includes("exercise") || text.includes("health")) {
      subtasks = [
        "Select workout duration and set route/routine",
        "Prepare dynamic warm-up drills (5-10 mins)",
        "Execute core training circuit",
        "Perform deep cool-down stretches"
      ];
    } else if (text.includes("code") || text.includes("api") || text.includes("build") || text.includes("developer") || text.includes("database") || text.includes("bug")) {
      subtasks = [
        "Initialize project directory & environment specs",
        "Design schema / API endpoint data structures",
        "Write base router & service helper functions",
        "Verify queries with mock data arrays",
        "Refactor code logic and run checks"
      ];
    } else if (text.includes("clean") || text.includes("room") || text.includes("house") || text.includes("apartment")) {
      subtasks = [
        "Declutter surface level trash and items",
        "Wipe tables, desks, and keyboards",
        "Sweep/vacuum floor areas",
        "Organize shelves and closet space"
      ];
    } else if (text.includes("report") || text.includes("document") || text.includes("proposal") || text.includes("write")) {
      subtasks = [
        "Structure dynamic outline draft",
        "Flesh out section details and source citations",
        "Draft data charts & supporting images",
        "Check grammatical flow & spelling",
        "Format as professional PDF / shareable link"
      ];
    } else {
      // General fallbacks
      subtasks = [
        "Identify first immediate blocker action",
        "Create raw skeletal structure of output",
        "Review drafted details for errors",
        "Refine final submission elements"
      ];
    }

    return subtasks;
  },

  // ── Real AI Task Breakdown Generator ──
  async generateTaskBreakdownAsync(title, description = "") {
    const state = store.loadState();
    const apiKey = state.profile.geminiApiKey;

    if (!apiKey) {
      return this.generateTaskBreakdown(title, description);
    }

    try {
      const prompt = `Break down the task "${title}" into a list of 3-5 small, clear, and actionable subtasks. 
Task Description: "${description || 'None provided'}"
Return the output ONLY as a JSON array of strings, like this: ["Subtask 1", "Subtask 2"]. Do not include any other markdown formatting or text. Just raw JSON.`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json"
          }
        })
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = await response.json();
      const text = data.candidates[0].content.parts[0].text.trim();
      const subtasks = JSON.parse(text);
      if (Array.isArray(subtasks)) {
        return subtasks;
      }
      throw new Error("Response was not a valid array");
    } catch (e) {
      console.error("Gemini Task Breakdown failed, falling back to simulation:", e);
      return this.generateTaskBreakdown(title, description);
    }
  },

  // ── AI Deadline Risk Assessment ──
  calculateRiskScore(task) {
    if (task.status === 'completed') return 0;
    
    const now = Date.now();
    const deadlineTime = new Date(task.deadline).getTime();
    const timeLeftMs = deadlineTime - now;
    
    if (timeLeftMs < 0) return 100; // Overdue is max risk
    
    const hoursLeft = timeLeftMs / (3600 * 1000);
    const estHours = (task.estTime || 60) / 60;
    
    // Safety factor ratio
    if (hoursLeft === 0) return 99;
    
    const ratio = estHours / hoursLeft;
    
    // Scale risk score between 0 and 100
    let risk = Math.round(ratio * 70);
    
    // Boost based on priority
    if (task.priority === 'high') risk += 15;
    if (task.priority === 'medium') risk += 5;
    
    return Math.min(100, Math.max(0, risk));
  },

  // ── AI Smart Scheduler ──
  suggestSchedule(tasks, profile) {
    const sortedTasks = [...tasks]
      .filter(t => t.status === 'pending')
      .sort((a, b) => this.calculateRiskScore(b) - this.calculateRiskScore(a));

    const morningSlot = [];
    const afternoonSlot = [];
    const eveningSlot = [];

    sortedTasks.forEach(task => {
      // Map task energy required to user's daily energy levels
      if (task.energyRequired === 'high') {
        // High energy tasks go to high energy slots
        if (profile.energyLevels.morning === 'high') morningSlot.push(task);
        else if (profile.energyLevels.afternoon === 'high') afternoonSlot.push(task);
        else eveningSlot.push(task);
      } else if (task.energyRequired === 'medium') {
        if (profile.energyLevels.afternoon === 'medium') afternoonSlot.push(task);
        else if (profile.energyLevels.morning === 'medium') morningSlot.push(task);
        else eveningSlot.push(task);
      } else {
        // Low energy tasks
        if (profile.energyLevels.evening === 'low' || profile.energyLevels.evening === 'medium') eveningSlot.push(task);
        else afternoonSlot.push(task);
      }
    });

    return {
      morning: morningSlot,
      afternoon: afternoonSlot,
      evening: eveningSlot
    };
  },

  // ── AI Burnout / Capacity Monitor ──
  detectBurnoutStatus(tasks) {
    const pendingTasks = tasks.filter(t => t.status === 'pending');
    let totalEstMinutes = 0;
    let highEnergyCount = 0;

    pendingTasks.forEach(t => {
      totalEstMinutes += t.estTime || 0;
      if (t.energyRequired === 'high') highEnergyCount++;
    });

    const totalHours = totalEstMinutes / 60;

    if (totalHours > 7 || highEnergyCount >= 4) {
      return {
        burnoutRisk: 'Critical',
        level: 'danger',
        message: `⚠️ Burnout warning! You have ${totalHours.toFixed(1)} hours of planned work and ${highEnergyCount} heavy tasks. Activate "AI Emergency Rescue Mode" in the chat for an optimization plan.`
      };
    } else if (totalHours > 4 || highEnergyCount >= 2) {
      return {
        burnoutRisk: 'Moderate',
        level: 'warning',
        message: `⚡ Workload is building up (${totalHours.toFixed(1)} hours). Try focusing on one priority task using Pomodoro Mode to stay ahead.`
      };
    }

    return {
      burnoutRisk: 'Optimal',
      level: 'success',
      message: '🧘 Workload is looking healthy. Ready for optimal focus!'
    };
  },

  // ── Conversational AI Coach Responses ──
  async generateChatResponse(userMessage, history, callback) {
    if (typeof history === 'function') {
      callback = history;
      history = [{ sender: 'user', text: userMessage }];
    }

    const state = store.loadState();
    const apiKey = state.profile.geminiApiKey;

    if (!apiKey) {
      this.generateSimulatedChatResponse(userMessage, callback);
      return;
    }

    try {
      const tasks = state.tasks;
      const profile = state.profile;
      const gamification = state.gamification;

      const systemPrompt = `You are an encouraging, action-oriented, and highly practical AI Productivity Coach named Companion inside "The Last-Minute Life Saver" PWA. 
Your goal is to help the user manage their workload, prioritize their tasks, structure their days, and beat burnout.

User Profile:
- Name: ${profile.name}
- Occupation: ${profile.occupation}
- Working Hours: ${profile.workingHours.start} to ${profile.workingHours.end}
- Daily Energy Levels: Morning (${profile.energyLevels.morning}), Afternoon (${profile.energyLevels.afternoon}), Evening (${profile.energyLevels.evening})

Gamification Stats:
- Level: ${gamification.level}
- Current Streak: ${gamification.streak} Days
- XP: ${gamification.xp} (Next level at ${gamification.level * 150} XP)

Current Goals:
${JSON.stringify(state.goals, null, 2)}

Current Tasks List:
${JSON.stringify(state.tasks.map(t => ({
  title: t.title,
  description: t.description,
  category: t.category,
  priority: t.priority,
  deadline: t.deadline,
  status: t.status,
  energyRequired: t.energyRequired,
  estTime: t.estTime
})), null, 2)}

Instructions for your responses:
- Keep your tone motivational, friendly, and structured. Use Markdown formatting (bolding, lists, emojis) to make responses clean and easy to scan.
- Reference the user's current tasks and goals specifically where appropriate.
- Suggest concrete solutions, e.g. "Try focusing on [Task] for a 25-minute Pomodoro block" or "I recommend scheduling [Task] for your morning peak energy block".
- If the user is overwhelmed or asks for "rescue" / "emergency rescue", act as a triaging system: list the most critical (high risk/high priority) tasks first, suggest deferring/delegating others, and give them a simple step-by-step action plan to start.
- Keep responses relatively concise so they fit well inside a chat bubble interface. Do not exceed 3 paragraphs/lists.
`;

      const contents = history.map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          systemInstruction: {
            parts: [{ text: systemPrompt }]
          }
        })
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = await response.json();
      const reply = data.candidates[0].content.parts[0].text;
      callback(reply);
    } catch (e) {
      console.error("Gemini API call failed, falling back to simulation:", e);
      this.generateSimulatedChatResponse(userMessage, callback);
    }
  },

  // ── Simulated AI Coach Responses (Fallback) ──
  generateSimulatedChatResponse(userMessage, callback) {
    const text = userMessage.toLowerCase();
    const state = store.loadState();
    const tasks = state.tasks;
    const profile = state.profile;
    const gamification = state.gamification;

    // Simulate thinking delay
    setTimeout(() => {
      let reply = "";

      // 1. Emergency Rescue Mode
      if (text.includes("rescue") || text.includes("emergency") || text.includes("overwhelmed")) {
        const pending = tasks.filter(t => t.status === 'pending');
        if (pending.length === 0) {
          reply = `✨ **Rescue Mode Report**: You actually have 0 pending tasks! You are completely clear. Grab a coffee, relax, and let's plan something light.`;
        } else {
          // Eisenhower sort
          const urgentHigh = pending.filter(t => t.priority === 'high');
          const other = pending.filter(t => t.priority !== 'high');
          
          reply = `🚨 **AI Emergency Rescue Activated!** 🚨

Take a deep breath, **${profile.name}**. I've triaged your load. Here is your crash recovery plan:

1. **Defend the Core (Highest Risk)**:
   *Focus EXCLUSIVELY on these items now:*
   ${urgentHigh.map(t => `   • **${t.title}** (${t.category} - Est. ${t.estTime}m)`).join('\n') || '   • *None! Great job on keeping critical items clear.*'}

2. **Defer or Delegate**:
   *Push these to tomorrow or break them down:*
   ${other.slice(0, 2).map(t => `   • **${t.title}** (Rescheduling candidate)`).join('\n') || '   • *No secondary tasks pending.*'}

3. **Next Steps**:
   • Launch a **25-minute Pomodoro timer** on the Focus Page.
   • Close email/social channels. I'll check in with you in 25 minutes!`;
        }
      } 
      // 2. Plan My Day
      else if (text.includes("plan") || text.includes("schedule") || text.includes("today")) {
        const pending = tasks.filter(t => t.status === 'pending');
        if (pending.length === 0) {
          reply = `📅 **Daily Plan**: Your schedule is completely clear! Click the "Create Task" button on the Task Manager to get started.`;
        } else {
          const schedule = this.suggestSchedule(tasks, profile);
          
          reply = `📅 **AI-Optimized Daily Schedule for ${profile.name}**

Matching your peak energy levels (${profile.energyLevels.morning} mornings, ${profile.energyLevels.evening} evenings):

🌅 **Morning Focus Block** (High Energy):
${schedule.morning.map(t => `• **[${t.category}] ${t.title}** (${t.estTime}m)`).join('\n') || '• *No tasks scheduled. Use this for light reading or planning.*'}

🌇 **Afternoon Flow Block** (Medium Energy):
${schedule.afternoon.map(t => `• **[${t.category}] ${t.title}** (${t.estTime}m)`).join('\n') || '• *No tasks scheduled. Good time to clear smaller administrative goals.*'}

🌌 **Evening Wrap Block** (Low Energy):
${schedule.evening.map(t => `• **[${t.category}] ${t.title}** (${t.estTime}m)`).join('\n') || '• *No tasks scheduled. Unwind and review tomorrow\'s goals.*'}

*Tip: Complete tasks to gain XP! You are only ${(gamification.level * 150) - gamification.xp} XP away from Level ${gamification.level + 1}!*`;
        }
      }
      // 3. Motivate Me
      else if (text.includes("motivate") || text.includes("motivation") || text.includes("inspire")) {
        const quotes = [
          "The best way to predict the future is to create it. Let's finish that high-priority task!",
          "Focus on progress, not perfection. One Pomodoro session is all it takes to build momentum.",
          "You survived 100% of your hardest days. You've got this hackathon project in the bag!",
          "Great things are done by a series of small things brought together. Tick off one subtask today!"
        ];
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        reply = `🔥 **Motivation Boost**

> "${randomQuote}"

Your current streak is **${gamification.streak} days** 🔥! Don't let it slip today. Which task are we smashing first?`;
      }
      // 4. Breakdown task
      else if (text.includes("breakdown") || text.includes("break down")) {
        const pending = tasks.filter(t => t.status === 'pending');
        if (pending.length === 0) {
          reply = `🛠️ **AI Breakdown**: I don't see any pending tasks to break down. Go to the task manager and add one!`;
        } else {
          const target = pending[0];
          const subtasks = this.generateTaskBreakdown(target.title, target.description);
          reply = `🛠️ **AI Task Breakdown for "${target.title}"**

Here is a recommended subtask checklist to execute step-by-step:
${subtasks.map(s => `• [ ] ${s}`).join('\n')}

*Click 'AI Auto-Breakdown' directly inside the Task Card in the Task Manager to apply this checklist to your task!*`;
        }
      }
      // 5. General Greeting & Fallbacks
      else {
        reply = `Hi **${profile.name}**! I'm your AI productivity coach. ⚡

Here are some things I can do for you:
• Ask me to **"plan my day"** to schedule tasks based on your energy levels.
• Ask for **"emergency rescue"** if you are overwhelmed and need a crash recovery plan.
• Ask to **"break down my task"** to split big items into subtask checklists.
• Ask to **"motivate me"** for an energy boost.

What are we focusing on today?`;
      }

      callback(reply);
    }, 800); // realistic typing delay
  }
};

export default AIEngine;
