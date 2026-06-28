import store from '../store.js';
import Toast from '../components/toast.js';
import { SupabaseAuth, SupabaseProfile, SupabaseTasks, SupabaseGoals, SupabaseGamification } from '../services/supabase.js';

const ADMIN_EMAIL = 'sravanpachimadla9951@gmail.com';

export const AuthPage = {
  render(container) {
    this.container = container;
    this.isLoginMode = false; // Start on Register
    this.renderLayout();
  },

  renderLayout() {
    this.container.innerHTML = `
      <div class="flex items-center justify-center min-h-[80vh]">
        <div class="card p-8 shadow-xl max-w-md w-full" style="border: 1px solid var(--color-primary-glow); animation: slideUp 0.5s var(--ease-spring) both;">
          
          <!-- Logo & Header -->
          <div class="text-center flex flex-col gap-3 mb-6">
            <div class="flex items-center justify-center font-bold font-display mx-auto" style="width: 64px; height: 64px; border-radius: var(--radius-xl); background: var(--gradient-primary); font-size: 2.2rem; color: white; box-shadow: 0 4px 20px var(--color-primary-glow);">
              ⚡
            </div>
            <h2 class="font-display font-bold text-3xl mt-2">${this.isLoginMode ? 'Welcome Back' : 'Create Account'}</h2>
            <p class="text-secondary text-sm">
              ${this.isLoginMode ? 'Sign in to access your dashboard' : 'Join Life Saver and start crushing tasks'}
            </p>
          </div>

          <!-- Auth Form -->
          <form id="auth-form" class="flex flex-col gap-4">
            
            ${!this.isLoginMode ? `
              <div class="input-group" style="animation: scaleIn 0.3s ease-out;">
                <label class="input-label">Full Name</label>
                <input type="text" id="auth-name" class="input" placeholder="Alex Dev" required>
              </div>
            ` : ''}
            
            <div class="input-group">
              <label class="input-label">Email Address</label>
              <input type="email" id="auth-email" class="input" placeholder="alex@example.com" required>
            </div>
            
            <div class="input-group">
              <label class="input-label">Password</label>
              <input type="password" id="auth-password" class="input" placeholder="••••••••" minlength="6" required>
            </div>

            <!-- Loading / Error Message Area -->
            <div id="auth-message" class="hidden text-xs p-3 rounded-lg" style="border-radius: var(--radius-md);"></div>

            <button type="submit" id="auth-submit-btn" class="btn btn-primary btn-block mt-2 shadow-glow-primary font-bold py-3 text-lg">
              ${this.isLoginMode ? 'Sign In' : 'Sign Up'}
            </button>
          </form>

          <!-- Toggle Mode -->
          <div class="mt-6 text-center text-sm text-secondary">
            ${this.isLoginMode ? "Don't have an account?" : "Already have an account?"} 
            <a href="#" id="auth-toggle-btn" class="font-bold ml-1 hover:underline" style="color: var(--color-primary);">
              ${this.isLoginMode ? 'Sign Up' : 'Log In'}
            </a>
          </div>

        </div>
      </div>
    `;

    this.bindEvents();
  },

  showMessage(text, type = 'error') {
    const el = document.getElementById('auth-message');
    if (!el) return;
    el.classList.remove('hidden');
    el.style.background = type === 'error' ? 'rgba(255,107,107,0.1)' : 'rgba(0,184,148,0.1)';
    el.style.border = `1px solid ${type === 'error' ? 'var(--color-danger)' : 'var(--color-success)'}`;
    el.style.color = type === 'error' ? 'var(--color-danger)' : 'var(--color-success)';
    el.textContent = text;
  },

  setLoading(isLoading) {
    const btn = document.getElementById('auth-submit-btn');
    if (!btn) return;
    btn.disabled = isLoading;
    btn.textContent = isLoading ? '⏳ Please wait...' : (this.isLoginMode ? 'Sign In' : 'Sign Up');
  },

  // Send welcome email via EmailJS REST API
  async sendWelcomeEmail(userName, userEmail) {
    const serviceId = "service_ir802nc";
    const templateId = "template_mko3v2h";
    const publicKey = "EoCiF0dO5XjKKwbXF";
    
    try {
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          template_params: {
            to_email: ADMIN_EMAIL,          // Always notify admin
            user_email: userEmail,          // Also send to registrant
            user_name: userName,
            subject: `New Registration: ${userName}`,
            message: `A new user just registered on Life Saver!\n\nName: ${userName}\nEmail: ${userEmail}\n\nWelcome them to the platform!`
          }
        })
      });
      
      if (response.ok) {
        console.log('[EmailJS] Welcome email sent successfully to', ADMIN_EMAIL);
      } else {
        const errText = await response.text();
        console.error('[EmailJS] API Error:', errText);
      }
    } catch (err) {
      console.error('[EmailJS] Network error:', err);
    }
  },

  bindEvents() {
    // Toggle Login/Register Mode
    const toggleBtn = document.getElementById('auth-toggle-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.isLoginMode = !this.isLoginMode;
        this.renderLayout();
      });
    }

    // Submit Auth Form
    const authForm = document.getElementById('auth-form');
    if (authForm) {
      authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('auth-email').value.trim();
        const password = document.getElementById('auth-password').value;

        this.setLoading(true);

        try {
          if (!this.isLoginMode) {
            // ── REGISTER ──
            const name = document.getElementById('auth-name').value.trim();
            
            const data = await SupabaseAuth.signUp(email, password, name);
            const userId = data.user?.id;
            
            // Reset app to fresh state for new user
            store.resetForNewUser(name, email);

            // Save profile to Supabase
            if (userId) {
              await SupabaseProfile.upsert(userId, {
                full_name: name,
                auth_email: email,
                occupation: '',
                onboarded: false
              });
            }

            // Send welcome email notification
            await this.sendWelcomeEmail(name, email);

            Toast.show("Account Created! 🎉", `Welcome, ${name}! Let's set up your profile.`, "success");
            window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'success' } }));
            window.location.hash = '#profile';

          } else {
            // ── LOGIN ──
            const data = await SupabaseAuth.signIn(email, password);
            const userId = data.user?.id;
            const userName = data.user?.user_metadata?.full_name || email.split('@')[0];

            // Load user's data from Supabase
            if (userId) {
              const [tasks, goals, gamData, profileData] = await Promise.all([
                SupabaseTasks.getAll(userId),
                SupabaseGoals.getAll(userId),
                SupabaseGamification.get(userId),
                SupabaseProfile.get(userId)
              ]);

              // Merge Supabase data into local store
              store.loadFromSupabase({
                tasks: tasks || [],
                goals: goals || [],
                gamification: gamData || null,
                profile: profileData || null,
                name: userName,
                email,
                userId
              });
            }

            Toast.show("Welcome Back! 👋", `Great to see you again, ${userName}!`, "success");
            window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'success' } }));

            const profile = store.getProfile();
            window.location.hash = profile.onboarded ? '#dashboard' : '#profile';
          }
        } catch (err) {
          console.error('[Auth Error]', err);
          const msg = err.message || 'Authentication failed. Please try again.';
          this.showMessage(
            msg.includes('already registered') 
              ? 'This email is already registered. Try logging in instead.' 
              : msg.includes('Invalid login')
                ? 'Incorrect email or password. Please try again.'
                : msg
          );
          this.setLoading(false);
        }
      });
    }
  }
};

export default AuthPage;
