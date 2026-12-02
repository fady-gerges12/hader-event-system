/**
 * Shared client-side helper utilities for Hader platform.
 */
window.HaderUtils = {
  /**
   * Perform a JSON API request with automatic UTF-8 URL encoding for Arabic routes.
   * @param {string} path
   * @param {RequestInit} options
   */
  async apiRequest(path, options = {}) {
    const config = {
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options
    };

    const response = await fetch(encodeURI(path), config);
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = {
        success: false,
        message: 'تعذر قراءة استجابة الخادم',
        errors: []
      };
    }

    return {
      ok: response.ok,
      status: response.status,
      payload
    };
  },

  /**
   * Escape HTML special characters before inserting dynamic text into markup.
   * @param {string} value
   * @returns {string}
   */
  escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  /**
   * Format an ISO date string into readable Arabic date and time (Gregorian calendar).
   * @param {string} isoString
   * @returns {string}
   */
  formatArabicDate(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return 'تاريخ غير محدد';

    return new Intl.DateTimeFormat('ar-EG', {
      calendar: 'gregory',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  },

  /**
   * Convert an ISO date string into local datetime-local input value (YYYY-MM-DDTHH:mm).
   * @param {string} isoString
   * @returns {string}
   */
  toDateTimeLocalValue(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    const offsetMs = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
  },

  /**
   * Show an alert banner in the target element.
   * @param {HTMLElement|null} el
   * @param {string} message
   * @param {'error'|'success'|'warning'} type
   */
  showAlert(el, message, type = 'error') {
    if (!el) return;
    el.className = `alert alert-${type}`;
    el.textContent = message;
    el.classList.remove('hidden');
  },

  /**
   * Hide and clear an alert banner.
   * @param {HTMLElement|null} el
   */
  clearAlert(el) {
    if (!el) return;
    el.textContent = '';
    el.classList.add('hidden');
  }
};
