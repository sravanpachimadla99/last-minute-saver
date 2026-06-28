// ============================================
// AI PRODUCTIVITY COACH CHAT PAGE
// Conversational coach panel with contextual replies,
// dynamic typing indicators, and automatic actions
// ============================================

import store from '../store.js';
import AIEngine from '../ai-engine.js';

export const ChatPage = {
  render(container, params) {
    this.container = container;
    
    // Load existing messages or seed with greeting
    this.loadMessages();

    this.renderLayout();
    this.bindEvents();

    // Check query params for instant routing triggers (e.g. dashboard rescue plan link)
    if (params && params.get('rescue') === 'true') {
      setTimeout(() => this.sendSystemMessage("Plan my day with AI Emergency Rescue"), 300);
    }
  },

  loadMessages() {
    try {
      const saved = sessionStorage.getItem('life_saver_chat_history');
      if (saved) {
        this.messages = JSON.parse(saved);
        return;
      }
    } catch(e) {}

    // Default Seed Messages
    const profile = store.getProfile();
    this.messages = [
      {
        sender: 'coach',
        text: `Hello ${profile.name}! I am your personal AI productivity coach. ⚡\n\nFeeling overloaded? Ask me for **"emergency rescue"**.\nNeed a schedule? Ask me to **"plan my day"**.\nWant to tackle a task? Ask to **"break down my tasks"**.`,
        timestamp: new Date().toISOString()
      }
    ];
  },

  saveMessages() {
    try {
      sessionStorage.setItem('life_saver_chat_history', JSON.stringify(this.messages));
    } catch(e) {}
  },

  renderLayout() {
    this.container.innerHTML = `
      <div class="chat-container">
        
        <!-- Header Info -->
        <div class="p-3 flex items-center gap-3" style="border-bottom: 1px solid var(--border-color); background: rgba(0,0,0,0.15);">
          <div class="avatar avatar-sm flex items-center justify-center font-bold" style="background: var(--gradient-accent); color: var(--text-inverse); width: 32px; height: 32px;">🤖</div>
          <div class="flex flex-col">
            <span class="font-bold text-sm">Productivity Companion</span>
            <span class="text-xs text-success flex items-center gap-1">🟢 <span style="font-weight: 500;">Online Coach</span></span>
          </div>
        </div>

        <!-- Chat Stream Messages -->
        <div class="chat-messages" id="chat-messages-stream">
          ${this.messages.map(m => `
            <div class="chat-bubble ${m.sender}">
              ${this.formatMarkdown(m.text)}
            </div>
          `).join('')}
        </div>

        <!-- Dynamic Typing Indicator -->
        <div class="typing-indicator hidden" id="chat-typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>

        <!-- Preset Recommendation Chips -->
        <div class="chat-suggestions">
          <div class="chat-suggestion-chip" data-preset="plan">📅 Plan My Day</div>
          <div class="chat-suggestion-chip" data-preset="rescue">🚨 Emergency Rescue</div>
          <div class="chat-suggestion-chip" data-preset="breakdown">🛠️ Breakdown Tasks</div>
          <div class="chat-suggestion-chip" data-preset="motivate">🔥 Motivate Me</div>
        </div>

        <!-- Bottom Input Bar -->
        <form class="chat-input-bar" id="chat-input-form">
          <input type="text" id="chat-text-input" placeholder="Ask AI coach for scheduling, advice, or rescue..." class="input" required style="height: 42px; border-radius: var(--radius-md);" autocomplete="off">
          <button type="submit" class="btn btn-primary flex items-center justify-center" style="width: 42px; height: 42px; padding: 0; border-radius: var(--radius-md);">
            ✈️
          </button>
        </form>

      </div>
    `;

    this.scrollToBottom();
  },

  bindEvents() {
    const form = document.getElementById('chat-input-form');
    const input = document.getElementById('chat-text-input');
    
    if (form && input) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        
        input.value = '';
        this.sendUserMessage(text);
      });
    }

    // Suggestions chip clicks
    const chips = this.container.querySelectorAll('.chat-suggestion-chip');
    chips.forEach(c => {
      c.addEventListener('click', (e) => {
        const type = e.currentTarget.getAttribute('data-preset');
        let text = "";
        
        if (type === 'plan') text = "Plan my day matching my energy levels";
        if (type === 'rescue') text = "Activate AI Emergency Rescue mode";
        if (type === 'breakdown') text = "Break down my upcoming task into subtasks";
        if (type === 'motivate') text = "Give me some quick productivity motivation";

        if (text) this.sendUserMessage(text);
      });
    });
  },

  sendUserMessage(text) {
    this.messages.push({
      sender: 'user',
      text,
      timestamp: new Date().toISOString()
    });

    this.saveMessages();
    this.renderNewMessageBubble('user', text);
    window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'click' } }));

    // Trigger typing indicator and query AIEngine
    this.showTyping(true);

    AIEngine.generateChatResponse(text, this.messages, (reply) => {
      this.showTyping(false);
      
      this.messages.push({
        sender: 'coach',
        text: reply,
        timestamp: new Date().toISOString()
      });
      
      this.saveMessages();
      this.renderNewMessageBubble('coach', reply);
      window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'notification' } }));
    });
  },

  sendSystemMessage(text) {
    // Mimic sending on behalf of user
    this.sendUserMessage(text);
  },

  renderNewMessageBubble(sender, text) {
    const stream = document.getElementById('chat-messages-stream');
    if (!stream) return;

    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender}`;
    bubble.innerHTML = this.formatMarkdown(text);

    stream.appendChild(bubble);
    this.scrollToBottom();
  },

  showTyping(visible) {
    const indicator = document.getElementById('chat-typing-indicator');
    if (!indicator) return;

    if (visible) {
      indicator.classList.remove('hidden');
    } else {
      indicator.classList.add('hidden');
    }
    this.scrollToBottom();
  },

  scrollToBottom() {
    const stream = document.getElementById('chat-messages-stream');
    if (stream) {
      stream.scrollTop = stream.scrollHeight;
    }
  },

  // Basic regex to format simple markdown bolding, lists, and headers in chat
  formatMarkdown(text) {
    let formatted = text
      .replace(/\n/g, '<br>') // newlines
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // bold text
      .replace(/\*(.*?)\*/g, '<em>$1</em>') // italics text
      .replace(/`([^`]+)`/g, '<code class="font-mono" style="background:rgba(255,255,255,0.06); padding:2px 4px; border-radius:4px; font-size:90%;">$1</code>') // code tags
      .replace(/•\s+(.*?)<br>/g, '<li style="margin-left: 15px; list-style-type: disc;">$1</li>'); // bullets
      
    return formatted;
  }
};

export default ChatPage;
