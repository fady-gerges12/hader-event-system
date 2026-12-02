document.addEventListener('DOMContentLoaded', async () => {
  const { apiRequest, showAlert, clearAlert } = window.HaderUtils;
  const form = document.getElementById('login-form');
  const alertEl = document.getElementById('login-alert');
  const loginBtn = document.getElementById('login-btn');

  // If already authenticated, go directly to the dashboard
  try {
    const check = await apiRequest('/api/الإدارة/التحقق');
    if (check.ok && check.payload && check.payload.success) {
      window.location.href = '/admin.html';
      return;
    }
  } catch {
    // Ignore and keep login form visible
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert(alertEl);

    const password = document.getElementById('password').value;
    if (!password) {
      showAlert(alertEl, 'يرجى إدخال كلمة المرور', 'error');
      return;
    }

    loginBtn.disabled = true;
    loginBtn.textContent = 'جاري التحقق...';

    try {
      const { ok, payload } = await apiRequest('/api/الإدارة/دخول', {
        method: 'POST',
        body: JSON.stringify({ password })
      });

      if (!ok || !payload.success) {
        showAlert(alertEl, payload.message || 'كلمة المرور غير صحيحة', 'error');
        return;
      }

      window.location.href = '/admin.html';
    } catch {
      showAlert(alertEl, 'تعذر الاتصال بالخادم، حاول مرة أخرى', 'error');
    } finally {
      loginBtn.disabled = false;
      loginBtn.textContent = 'دخول';
    }
  });
});
