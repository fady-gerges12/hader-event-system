document.addEventListener('DOMContentLoaded', async () => {
  const {
    apiRequest,
    escapeHtml,
    formatArabicDate,
    toDateTimeLocalValue,
    showAlert,
    clearAlert
  } = window.HaderUtils;

  const eventsContainer = document.getElementById('admin-events-container');
  const dashboardAlert = document.getElementById('dashboard-alert');

  // Event form modal elements
  const eventModal = document.getElementById('event-modal-backdrop');
  const eventModalTitle = document.getElementById('event-modal-title');
  const eventForm = document.getElementById('event-form');
  const eventFormAlert = document.getElementById('event-form-alert');
  const saveEventBtn = document.getElementById('save-event-btn');
  const eventIdInput = document.getElementById('event-id');
  const nameInput = document.getElementById('ev-name');
  const descInput = document.getElementById('ev-description');
  const dateInput = document.getElementById('ev-date');
  const capacityInput = document.getElementById('ev-capacity');
  const locationInput = document.getElementById('ev-location');

  // Attendees modal elements
  const attendeesModal = document.getElementById('attendees-modal-backdrop');
  const attendeesTitle = document.getElementById('attendees-modal-title');
  const attendeesAlert = document.getElementById('attendees-alert');
  const attendeesBody = document.getElementById('attendees-body');

  // Delete modal elements
  const deleteModal = document.getElementById('delete-modal-backdrop');
  const deleteText = document.getElementById('delete-confirm-text');
  const confirmDeleteBtn = document.getElementById('confirm-delete-btn');

  let eventsList = [];
  let pendingDeleteId = null;

  function redirectToLogin() {
    window.location.href = '/admin-login.html';
  }

  // Verify admin session before rendering dashboard
  try {
    const auth = await apiRequest('/api/الإدارة/التحقق');
    if (!auth.ok || !auth.payload || !auth.payload.success) {
      redirectToLogin();
      return;
    }
  } catch {
    redirectToLogin();
    return;
  }

  function closeModal(modal) {
    modal.classList.remove('open');
  }

  function openCreateModal() {
    clearAlert(eventFormAlert);
    eventIdInput.value = '';
    eventModalTitle.textContent = 'إضافة فعالية جديدة';
    eventForm.reset();
    eventModal.classList.add('open');
  }

  function openEditModal(ev) {
    clearAlert(eventFormAlert);
    eventIdInput.value = ev._id;
    eventModalTitle.textContent = 'تعديل الفعالية';
    nameInput.value = ev.name || '';
    descInput.value = ev.description || '';
    dateInput.value = toDateTimeLocalValue(ev.date);
    capacityInput.value = ev.capacity;
    locationInput.value = ev.location || '';
    eventModal.classList.add('open');
  }

  function openDeleteModal(ev) {
    pendingDeleteId = ev._id;
    deleteText.textContent = `هل أنت متأكد من حذف فعالية "${ev.name}"؟ سيتم حذف جميع التسجيلات المرتبطة بها نهائياً.`;
    deleteModal.classList.add('open');
  }

  async function openAttendeesModal(ev) {
    clearAlert(attendeesAlert);
    attendeesTitle.textContent = `المسجلون في: ${ev.name}`;
    attendeesBody.className = 'loading-state';
    attendeesBody.textContent = 'جاري تحميل قائمة المسجلين...';
    attendeesModal.classList.add('open');

    try {
      const { ok, status, payload } = await apiRequest(
        `/api/الإدارة/الفعاليات/${encodeURIComponent(ev._id)}/المسجلين`
      );
      if (status === 401) {
        redirectToLogin();
        return;
      }
      if (!ok || !payload.success) {
        attendeesBody.className = 'empty-state';
        attendeesBody.textContent = '';
        showAlert(attendeesAlert, payload.message || 'تعذر جلب المسجلين', 'error');
        return;
      }

      const attendees = (payload.data && payload.data.attendees) || [];
      if (attendees.length === 0) {
        attendeesBody.className = 'empty-state';
        attendeesBody.innerHTML = '<h3>لا يوجد مسجلون حتى الآن</h3><p>لم يقم أحد بالتسجيل في هذه الفعالية بعد.</p>';
        return;
      }

      attendeesBody.className = 'table-wrapper';
      attendeesBody.innerHTML = `
        <table>
          <thead>
            <tr>
              <th>الاسم الكامل</th>
              <th>البريد الإلكتروني</th>
              <th>رقم الجوال</th>
              <th>كود التسجيل</th>
              <th>تاريخ التسجيل</th>
            </tr>
          </thead>
          <tbody>
            ${attendees
              .map(
                (att) => `
                  <tr>
                    <td>${escapeHtml(att.fullName)}</td>
                    <td><span class="ltr-text">${escapeHtml(att.email)}</span></td>
                    <td><span class="ltr-text">${escapeHtml(att.mobile)}</span></td>
                    <td><strong class="ltr-text">${escapeHtml(att.registrationCode)}</strong></td>
                    <td>${escapeHtml(formatArabicDate(att.createdAt))}</td>
                  </tr>
                `
              )
              .join('')}
          </tbody>
        </table>
      `;
    } catch {
      attendeesBody.className = 'empty-state';
      attendeesBody.textContent = '';
      showAlert(attendeesAlert, 'تعذر الاتصال بالخادم', 'error');
    }
  }

  function renderEventsTable() {
    if (eventsList.length === 0) {
      eventsContainer.className = 'empty-state';
      eventsContainer.innerHTML =
        '<h3>لا توجد فعاليات مسجلة</h3><p>اضغط على "إضافة فعالية جديدة" لإنشاء أول فعالية.</p>';
      return;
    }

    const now = new Date();
    eventsContainer.className = 'table-wrapper';
    eventsContainer.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>اسم الفعالية</th>
            <th>التاريخ</th>
            <th>الموقع</th>
            <th>المسجلون / السعة</th>
            <th>الحالة</th>
            <th>الإجراءات</th>
          </tr>
        </thead>
        <tbody>
          ${eventsList
            .map((ev) => {
              const isPast = new Date(ev.date) <= now;
              const isFull = Number(ev.availableSeats) <= 0;
              let statusBadge = '<span class="badge badge-success">متاحة</span>';
              if (isPast) {
                statusBadge = '<span class="badge badge-neutral">منتهية</span>';
              } else if (isFull) {
                statusBadge = '<span class="badge badge-danger">مكتملة</span>';
              }

              return `
                <tr>
                  <td><strong>${escapeHtml(ev.name)}</strong></td>
                  <td>${escapeHtml(formatArabicDate(ev.date))}</td>
                  <td>${escapeHtml(ev.location)}</td>
                  <td>${Number(ev.registeredCount)} / ${Number(ev.capacity)}</td>
                  <td>${statusBadge}</td>
                  <td>
                    <div class="actions-cell">
                      <button type="button" class="btn btn-secondary btn-sm action-attendees" data-id="${escapeHtml(ev._id)}">
                        المسجلين
                      </button>
                      <button type="button" class="btn btn-primary btn-sm action-edit" data-id="${escapeHtml(ev._id)}">
                        تعديل
                      </button>
                      <button type="button" class="btn btn-danger btn-sm action-delete" data-id="${escapeHtml(ev._id)}">
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;
  }

  async function loadEvents() {
    try {
      const { ok, status, payload } = await apiRequest('/api/الإدارة/الفعاليات');
      if (status === 401) {
        redirectToLogin();
        return;
      }
      if (!ok || !payload.success) {
        eventsContainer.className = 'empty-state';
        eventsContainer.textContent = 'تعذر تحميل الفعاليات';
        showAlert(dashboardAlert, payload.message || 'تعذر جلب الفعاليات', 'error');
        return;
      }

      eventsList = Array.isArray(payload.data) ? payload.data : [];
      renderEventsTable();
    } catch {
      eventsContainer.className = 'empty-state';
      eventsContainer.textContent = 'تعذر الاتصال بالخادم';
    }
  }

  // Event delegation for table row actions
  eventsContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-id]');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    const targetEvent = eventsList.find((item) => item._id === id);
    if (!targetEvent) return;

    if (btn.classList.contains('action-attendees')) {
      openAttendeesModal(targetEvent);
    } else if (btn.classList.contains('action-edit')) {
      openEditModal(targetEvent);
    } else if (btn.classList.contains('action-delete')) {
      openDeleteModal(targetEvent);
    }
  });

  // Create / Update form submit
  eventForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert(eventFormAlert);

    const id = eventIdInput.value.trim();
    const rawDate = dateInput.value;
    const isoDate = rawDate ? new Date(rawDate).toISOString() : '';

    const body = {
      name: nameInput.value.trim(),
      description: descInput.value.trim(),
      date: isoDate,
      location: locationInput.value.trim(),
      capacity: Number(capacityInput.value)
    };

    saveEventBtn.disabled = true;
    saveEventBtn.textContent = 'جاري الحفظ...';

    try {
      const endpoint = id
        ? `/api/الإدارة/الفعاليات/${encodeURIComponent(id)}`
        : '/api/الإدارة/الفعاليات';
      const method = id ? 'PUT' : 'POST';

      const { ok, status, payload } = await apiRequest(endpoint, {
        method,
        body: JSON.stringify(body)
      });

      if (status === 401) {
        redirectToLogin();
        return;
      }

      if (!ok || !payload.success) {
        const msg =
          Array.isArray(payload.errors) && payload.errors.length > 0
            ? payload.errors.map((err) => err.message).join(' - ')
            : payload.message || 'تعذر حفظ الفعالية';
        showAlert(eventFormAlert, msg, 'error');
        return;
      }

      closeModal(eventModal);
      showAlert(dashboardAlert, payload.message || 'تم حفظ الفعالية بنجاح', 'success');
      await loadEvents();
    } catch {
      showAlert(eventFormAlert, 'حدث خطأ في الاتصال بالخادم', 'error');
    } finally {
      saveEventBtn.disabled = false;
      saveEventBtn.textContent = 'حفظ الفعالية';
    }
  });

  // Confirm delete action
  confirmDeleteBtn.addEventListener('click', async () => {
    if (!pendingDeleteId) return;
    confirmDeleteBtn.disabled = true;
    confirmDeleteBtn.textContent = 'جاري الحذف...';

    try {
      const { ok, status, payload } = await apiRequest(
        `/api/الإدارة/الفعاليات/${encodeURIComponent(pendingDeleteId)}`,
        { method: 'DELETE' }
      );

      if (status === 401) {
        redirectToLogin();
        return;
      }

      closeModal(deleteModal);
      if (!ok || !payload.success) {
        showAlert(dashboardAlert, payload.message || 'تعذر حذف الفعالية', 'error');
        return;
      }

      showAlert(dashboardAlert, payload.message || 'تم حذف الفعالية بنجاح', 'success');
      await loadEvents();
    } catch {
      closeModal(deleteModal);
      showAlert(dashboardAlert, 'تعذر الاتصال بالخادم', 'error');
    } finally {
      pendingDeleteId = null;
      confirmDeleteBtn.disabled = false;
      confirmDeleteBtn.textContent = 'تأكيد الحذف';
    }
  });

  // Modal controls
  document.getElementById('open-create-btn').addEventListener('click', openCreateModal);
  document.getElementById('close-event-modal').addEventListener('click', () => closeModal(eventModal));
  document.getElementById('cancel-event-modal').addEventListener('click', () => closeModal(eventModal));
  document.getElementById('close-attendees-modal').addEventListener('click', () => closeModal(attendeesModal));
  document.getElementById('close-delete-modal').addEventListener('click', () => closeModal(deleteModal));
  document.getElementById('cancel-delete-btn').addEventListener('click', () => closeModal(deleteModal));

  await loadEvents();
});
