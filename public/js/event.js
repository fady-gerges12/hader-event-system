document.addEventListener('DOMContentLoaded', async () => {
  const { apiRequest, formatArabicDate, showAlert, clearAlert } = window.HaderUtils;

  const params = new URLSearchParams(window.location.search);
  const eventId = params.get('id');

  const loadingBox = document.getElementById('loading-box');
  const pageAlert = document.getElementById('page-alert');
  const layout = document.getElementById('event-layout');
  const form = document.getElementById('registration-form');
  const formAlert = document.getElementById('form-alert');
  const statusMsg = document.getElementById('reg-status-message');
  const submitBtn = document.getElementById('submit-btn');

  if (!eventId) {
    loadingBox.classList.add('hidden');
    showAlert(pageAlert, 'لم يتم تحديد معرف الفعالية المطلوبة', 'error');
    return;
  }

  let currentEvent = null;

  function renderEvent(ev) {
    currentEvent = ev;
    document.title = `حاضر | ${ev.name}`;
    document.getElementById('event-name').textContent = ev.name;
    document.getElementById('event-date').textContent = formatArabicDate(ev.date);
    document.getElementById('event-location').textContent = ev.location;
    document.getElementById('event-capacity').textContent = String(ev.capacity);
    document.getElementById('event-available').textContent = String(ev.availableSeats);
    document.getElementById('event-description').textContent = ev.description || '';

    const isPast = new Date(ev.date) <= new Date();
    const isFull = Number(ev.availableSeats) <= 0;

    if (isPast) {
      form.classList.add('hidden');
      showAlert(statusMsg, 'عذراً، انتهى موعد هذه الفعالية ولا يمكن التسجيل فيها.', 'warning');
    } else if (isFull) {
      form.classList.add('hidden');
      showAlert(statusMsg, 'عذراً، اكتمل العدد المتاح لهذه الفعالية.', 'warning');
    } else {
      statusMsg.classList.add('hidden');
      form.classList.remove('hidden');
    }
  }

  try {
    const { ok, payload } = await apiRequest(`/api/الفعاليات/${encodeURIComponent(eventId)}`);
    loadingBox.classList.add('hidden');

    if (!ok || !payload.success || !payload.data) {
      showAlert(pageAlert, payload.message || 'تعذر العثور على الفعالية المطلوبة', 'error');
      return;
    }

    renderEvent(payload.data);
    layout.classList.remove('hidden');
  } catch {
    loadingBox.classList.add('hidden');
    showAlert(pageAlert, 'تعذر الاتصال بالخادم، يرجى المحاولة مرة أخرى', 'error');
    return;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert(formAlert);

    if (!currentEvent) return;

    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const mobile = document.getElementById('mobile').value.trim();

    submitBtn.disabled = true;
    submitBtn.textContent = 'جاري إرسال التسجيل...';

    try {
      const { ok, payload } = await apiRequest(
        `/api/الفعاليات/${encodeURIComponent(eventId)}/تسجيل`,
        {
          method: 'POST',
          body: JSON.stringify({ fullName, email, mobile })
        }
      );

      if (!ok || !payload.success) {
        const errorDetails =
          Array.isArray(payload.errors) && payload.errors.length > 0
            ? payload.errors.map((item) => item.message).join(' - ')
            : payload.message || 'تعذر إتمام التسجيل';
        showAlert(formAlert, errorDetails, 'error');

        // Refresh event data in case capacity just filled up
        const refresh = await apiRequest(`/api/الفعاليات/${encodeURIComponent(eventId)}`);
        if (refresh.ok && refresh.payload.success && refresh.payload.data) {
          renderEvent(refresh.payload.data);
        }
        return;
      }

      sessionStorage.setItem('haderConfirmation', JSON.stringify(payload.data));
      window.location.href = '/confirmation.html';
    } catch {
      showAlert(formAlert, 'حدث خطأ في الاتصال بالخادم، حاول مرة أخرى', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'تأكيد التسجيل';
    }
  });
});
