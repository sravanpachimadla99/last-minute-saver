// ============================================
// CANVAS CHARTS UTILITY
// Zero-dependency, animated custom chart engine
// ============================================

export const CanvasCharts = {
  // Helper to adjust canvas resolution for Retina screens
  setupCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    ctx.scale(dpr, dpr);
    return { ctx, width: rect.width, height: rect.height };
  },

  // ── Animated Line Chart ──
  drawLineChart(canvasId, labels, data, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    let start = null;
    const duration = options.duration || 800;

    const animate = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min(1, (timestamp - start) / duration);
      
      this.renderLine(canvas, labels, data, progress, options);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  },

  renderLine(canvas, labels, data, progress, options) {
    const { ctx, width, height } = this.setupCanvas(canvas);
    if (width === 0 || height === 0) return;

    const theme = document.documentElement.getAttribute('data-theme') || 'dark';
    const textColor = theme === 'dark' ? '#94A3B8' : '#475569';
    const gridColor = theme === 'dark' ? 'rgba(148, 163, 184, 0.08)' : 'rgba(15, 23, 42, 0.05)';

    const padding = { top: 20, right: 20, bottom: 30, left: 35 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const maxVal = Math.max(...data, 100);
    const minVal = 0;

    // Draw grid lines & Y labels
    ctx.lineWidth = 1;
    ctx.strokeStyle = gridColor;
    ctx.fillStyle = textColor;
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const yGridLines = 4;
    for (let i = 0; i <= yGridLines; i++) {
      const val = Math.round(minVal + (maxVal - minVal) * (i / yGridLines));
      const y = padding.top + chartHeight - (i / yGridLines) * chartHeight;
      
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      ctx.fillText(val, padding.left - 8, y);
    }

    // Draw X labels
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const xStep = chartWidth / (labels.length - 1);
    labels.forEach((lbl, idx) => {
      const x = padding.left + idx * xStep;
      ctx.fillText(lbl, x, height - padding.bottom + 8);
    });

    // Draw Data Line
    ctx.beginPath();
    labels.forEach((lbl, idx) => {
      const x = padding.left + idx * xStep;
      const val = data[idx] * progress; // apply animation progress
      const y = padding.top + chartHeight - ((val - minVal) / (maxVal - minVal)) * chartHeight;
      
      if (idx === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = options.color || '#6C5CE7';
    ctx.stroke();

    // Fill Gradient below line
    const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
    gradient.addColorStop(0, options.gradientStart || 'rgba(108, 92, 231, 0.3)');
    gradient.addColorStop(1, 'rgba(108, 92, 231, 0)');
    ctx.fillStyle = gradient;

    ctx.beginPath();
    ctx.moveTo(padding.left, height - padding.bottom);
    labels.forEach((lbl, idx) => {
      const x = padding.left + idx * xStep;
      const val = data[idx] * progress;
      const y = padding.top + chartHeight - ((val - minVal) / (maxVal - minVal)) * chartHeight;
      ctx.lineTo(x, y);
    });
    ctx.lineTo(padding.left + (labels.length - 1) * xStep, height - padding.bottom);
    ctx.closePath();
    ctx.fill();

    // Draw interactive dots at key points
    if (progress === 1) {
      labels.forEach((lbl, idx) => {
        const x = padding.left + idx * xStep;
        const y = padding.top + chartHeight - ((data[idx] - minVal) / (maxVal - minVal)) * chartHeight;
        
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fillStyle = options.color || '#6C5CE7';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = theme === 'dark' ? '#0A0E1A' : '#FFFFFF';
        ctx.stroke();
      });
    }
  },

  // ── Animated Bar Chart ──
  drawBarChart(canvasId, labels, data, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    let start = null;
    const duration = options.duration || 800;

    const animate = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min(1, (timestamp - start) / duration);
      
      this.renderBar(canvas, labels, data, progress, options);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  },

  renderBar(canvas, labels, data, progress, options) {
    const { ctx, width, height } = this.setupCanvas(canvas);
    if (width === 0 || height === 0) return;

    const theme = document.documentElement.getAttribute('data-theme') || 'dark';
    const textColor = theme === 'dark' ? '#94A3B8' : '#475569';
    const gridColor = theme === 'dark' ? 'rgba(148, 163, 184, 0.08)' : 'rgba(15, 23, 42, 0.05)';

    const padding = { top: 20, right: 15, bottom: 30, left: 35 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const maxVal = Math.max(...data, 10);
    const minVal = 0;

    // Draw Y axis lines
    ctx.lineWidth = 1;
    ctx.strokeStyle = gridColor;
    ctx.fillStyle = textColor;
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const yGridLines = 4;
    for (let i = 0; i <= yGridLines; i++) {
      const val = Math.round(minVal + (maxVal - minVal) * (i / yGridLines));
      const y = padding.top + chartHeight - (i / yGridLines) * chartHeight;
      
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      ctx.fillText(val, padding.left - 8, y);
    }

    // Draw Bars and X labels
    const barSpacing = 16;
    const barWidth = (chartWidth - barSpacing * (labels.length - 1)) / labels.length;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    labels.forEach((lbl, idx) => {
      const x = padding.left + idx * (barWidth + barSpacing);
      const val = data[idx] * progress;
      const barHeight = ((val - minVal) / (maxVal - minVal)) * chartHeight;
      const y = padding.top + chartHeight - barHeight;

      // Draw rounded rectangle for bar
      ctx.fillStyle = options.color || 'var(--color-primary)';
      this.drawRoundedRect(ctx, x, y, barWidth, barHeight, Math.min(barWidth / 2, 4));
      ctx.fill();

      // Label below bar
      ctx.fillStyle = textColor;
      ctx.fillText(lbl, x + barWidth / 2, height - padding.bottom + 8);
    });
  },

  drawRoundedRect(ctx, x, y, w, h, r) {
    if (h < 0) return;
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, 0); // bottom corners sharp
    ctx.arcTo(x, y + h, x, y, 0);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },

  // ── Animated Donut Chart ──
  drawDonutChart(canvasId, labels, data, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    let start = null;
    const duration = options.duration || 800;

    const animate = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min(1, (timestamp - start) / duration);
      
      this.renderDonut(canvas, labels, data, progress, options);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  },

  renderDonut(canvas, labels, data, progress, options) {
    const { ctx, width, height } = this.setupCanvas(canvas);
    if (width === 0 || height === 0) return;

    const theme = document.documentElement.getAttribute('data-theme') || 'dark';
    const textColor = theme === 'dark' ? '#94A3B8' : '#475569';
    const centerColor = theme === 'dark' ? '#111827' : '#FFFFFF';

    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(cx, cy) - 20;
    const donutWidth = radius * 0.35;

    const total = data.reduce((a, b) => a + b, 0);
    let startAngle = -Math.PI / 2;

    const colors = options.colors || ['#6C5CE7', '#00CEC9', '#FF6B6B', '#FDCB6E', '#00B894'];

    data.forEach((val, idx) => {
      if (val === 0) return;
      const sliceAngle = (val / total) * 2 * Math.PI * progress;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.arc(cx, cy, radius - donutWidth, endAngle, startAngle, true);
      ctx.closePath();
      
      ctx.fillStyle = colors[idx % colors.length];
      ctx.fill();

      // Border lines to separate sections
      ctx.lineWidth = 2;
      ctx.strokeStyle = theme === 'dark' ? '#0A0E1A' : '#FFFFFF';
      ctx.stroke();

      startAngle = endAngle;
    });

    // Draw inner circle to complete the donut hole
    ctx.beginPath();
    ctx.arc(cx, cy, radius - donutWidth, 0, 2 * Math.PI);
    ctx.fillStyle = centerColor;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(148,163,184,0.1)';
    ctx.stroke();

    // Center Text
    if (progress === 1) {
      ctx.fillStyle = theme === 'dark' ? '#FFFFFF' : '#0F172A';
      ctx.font = 'bold 16px Outfit';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(options.centerTitle || 'Tasks', cx, cy - 8);
      
      ctx.fillStyle = textColor;
      ctx.font = '10px sans-serif';
      ctx.fillText(`${total} Total`, cx, cy + 10);
    }
  }
};

export default CanvasCharts;
