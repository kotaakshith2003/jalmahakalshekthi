// ============================================================================
//                          utils.js
//              Helper Functions and UI Utilities
// ============================================================================

export const debounce = (func, wait) => {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(... args), wait);
  };
};

export const throttle = (func, limit) => {
  let inThrottle = false;
  return function (... args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => { inThrottle = false; }, limit);
    }
  };
};

export function updateConnectionStatus(connected) {
  const statusEl = document.getElementById('connectionStatus');
  const textEl = document.getElementById('statusText');
  if (! statusEl || !textEl) return;
  statusEl.className = connected ? 'connection-status connected' : 'connection-status disconnected';
  textEl.textContent = connected ? '✓ Connected' : '✗ Disconnected';
}

export function showLoading(show) {
  const overlay = document.getElementById('loadingOverlay');
  if (overlay) overlay.classList.toggle('active', show);
}

export function toast(message) {
  const toastEl = document.getElementById('toast');
  if (! toastEl) return;
  toastEl.textContent = message;
  toastEl.style.display = 'block';
  setTimeout(() => (toastEl.style.display = 'none'), 3000);
}

export function formatNumber(num) {
  return Math.round(num). toString(). replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function formatFlow(lpm) {
  if (lpm >= 1000) return `${(lpm / 1000).toFixed(2)} m³/min`;
  return `${lpm.toFixed(2)} LPM`;
}

export function formatPressure(bar) {
  const psi = bar * 14.5038;
  return `${bar.toFixed(2)} bar (${psi.toFixed(1)} psi)`;
}

export function formatPercentage(value) {
  return `${Math.round(value)}%`;
}

export function getHealthColor(percentage) {
  if (percentage >= 80) return '#2e7d32';
  if (percentage >= 50) return '#f57c00';
  if (percentage >= 20) return '#e53935';
  return '#c62828';
}

export function validateTankForm(data) {
  const errors = {};
  if (!data.tankId) errors.tankId = 'Tank ID required';
  if (!data.name) errors.name = 'Tank name required';
  if (!data.shape) errors.shape = 'Tank shape required';
  if (!data.lat || isNaN(parseFloat(data.lat))) errors. lat = 'Valid latitude required';
  if (!data.lng || isNaN(parseFloat(data.lng))) errors.lng = 'Valid longitude required';
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateValveForm(data) {
  const errors = {};
  if (! data.valveId) errors. valveId = 'Valve ID required';
  if (!data.name) errors.name = 'Valve name required';
  if (!data.tankId) errors.tankId = 'Tank ID required';
  return { valid: Object.keys(errors).length === 0, errors };
}

export function toRadians(degrees) {
  return degrees * (Math.PI / 180);
}

export function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math. atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function parseError(error) {
  if (typeof error === 'string') return error;
  if (error. message) return error.message;
  if (error.error) return error.error;
  return 'An error occurred';
}