import store from '../store.js';

export const NotificationService = {
  intervalId: null,

  init() {
    // Request permission once early on if possible, though best done on user interaction.
    if ('Notification' in window && Notification.permission === 'default') {
      // It's often better to wait for the user to set an alarm to request this, 
      // but we do a gentle check here.
    }
    
    // Start polling loop every 10 seconds
    this.intervalId = setInterval(() => this.checkReminders(), 10000);
    console.log('[NotificationService] Started background alarm polling.');
  },

  checkReminders() {
    const tasks = store.getTasks();
    const now = Date.now();
    let updated = false;

    tasks.forEach(task => {
      // Check if task is pending, has a reminder time, and hasn't been triggered yet
      if (task.status !== 'completed' && task.reminderTime && !task.reminderTriggered) {
        const reminderTimeMs = new Date(task.reminderTime).getTime();
        
        // If the reminder time has passed (or is right now)
        if (now >= reminderTimeMs) {
          this.triggerAlarm(task);
          
          // Mark as triggered in store directly without full update cycle overhead
          // (We'll dispatch a bulk notify if needed, or use updateTask)
          store.updateTask(task.id, { reminderTriggered: true });
          updated = true;
        }
      }
    });
  },

  triggerAlarm(task) {
    // 1. Play synthesized alarm tone
    window.dispatchEvent(new CustomEvent('play-sound', { detail: { type: 'alarm' } }));

    // 2. Add an in-app notification
    store.addNotification(
      "⏰ Task Alarm", 
      `It's time to start working on: ${task.title}`, 
      "warning"
    );

    // 3. Show OS-level Desktop Notification
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const notif = new Notification(`⏰ Time for: ${task.title}`, {
          body: `Task Category: ${task.category}\nPriority: ${task.priority.toUpperCase()}\nEstimated Time: ${task.estTime}m`,
          icon: '/assets/icons/icon-192x192.png', // Fallback icon (PWA assets)
          vibrate: [200, 100, 200, 100, 500] // Vibrate on mobile
        });
        
        notif.onclick = () => {
          window.focus();
          notif.close();
        };
      } catch (err) {
        console.error('Failed to show Desktop Notification', err);
      }
    }

    // 4. Send Email Alert via EmailJS if configured
    this.sendEmailAlert(task);
  },

  sendEmailAlert(task) {
    const serviceId = "service_ir802nc";
    const templateId = "template_mko3v2h";
    const publicKey = "EoCiF0dO5XjKKwbXF";
    const toEmail = "sravanpachimadla9951@gmail.com";
    
    const data = {
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      template_params: {
        task_title: task.title,
        task_category: task.category,
        task_priority: task.priority.toUpperCase(),
        task_est_time: task.estTime,
        to_email: toEmail
      }
    };

    fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    .then(res => {
      if (res.ok) {
        console.log('[EmailJS] Alarm email sent successfully.');
      } else {
        console.error('[EmailJS] Failed to send email.', res.statusText);
      }
    })
    .catch(err => {
      console.error('[EmailJS] Network error while sending email.', err);
    });
  }
};

export default NotificationService;
