// ============================================
// DATE & CALENDAR UTILITIES
// Helper functions for calendar grid math and time formatting
// ============================================

export const DateUtils = {
  // Format deadline string to user-friendly relative string
  getRelativeTime(isoString) {
    const now = Date.now();
    const date = new Date(isoString).getTime();
    const diff = date - now;
    const isPast = diff < 0;
    const absDiff = Math.abs(diff);

    const minutes = Math.floor(absDiff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return isPast ? 'just now' : 'due now';
    if (minutes < 60) return isPast ? `${minutes}m ago` : `due in ${minutes}m`;
    if (hours < 24) return isPast ? `${hours}h ago` : `due in ${hours}h`;
    if (days === 1) return isPast ? 'yesterday' : 'due tomorrow';
    
    return isPast ? `${days}d ago` : `due in ${days}d`;
  },

  // Get calendar grid for a specific year and month
  // Returns array of objects: { date: Date, isCurrentMonth: boolean, isToday: boolean }
  getCalendarMonthGrid(year, month) {
    const grid = [];
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    // Days to show from previous month to align with Sunday start
    const prevMonthDaysToShow = firstDayOfMonth.getDay();
    const prevMonthLastDay = new Date(year, month, 0).getDate();

    for (let i = prevMonthDaysToShow - 1; i >= 0; i--) {
      grid.push({
        date: new Date(year, month - 1, prevMonthLastDay - i),
        isCurrentMonth: false,
        isToday: false
      });
    }

    // Current month days
    const today = new Date();
    const todayStr = today.toDateString();
    
    for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
      const d = new Date(year, month, i);
      grid.push({
        date: d,
        isCurrentMonth: true,
        isToday: d.toDateString() === todayStr
      });
    }

    // Days to show from next month to pad the grid to multiples of 7 (usually 35 or 42 cells)
    const totalCells = grid.length > 35 ? 42 : 35;
    const nextMonthDaysToShow = totalCells - grid.length;
    
    for (let i = 1; i <= nextMonthDaysToShow; i++) {
      grid.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
        isToday: false
      });
    }

    return grid;
  },

  // Get list of dates in the current week (7 days, Sunday to Saturday)
  getWeekGrid(centerDate = new Date()) {
    const grid = [];
    const startOfWeek = new Date(centerDate);
    startOfWeek.setDate(centerDate.getDate() - centerDate.getDay()); // Sunday

    const todayStr = new Date().toDateString();

    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      grid.push({
        date: d,
        isToday: d.toDateString() === todayStr
      });
    }

    return grid;
  },

  formatMonthYear(year, month) {
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    return `${monthNames[month]} ${year}`;
  },

  formatFullDate(date) {
    return new Date(date).toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
};

export default DateUtils;
