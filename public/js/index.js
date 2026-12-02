document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('events-container');
  const alertEl = document.getElementById('events-alert');
  const { apiRequest, escapeHtml, formatArabicDate, showAlert } = window.HaderUtils;

  try {
    const { ok, payload } = await apiRequest('/api/الفعاليات');
    if (!ok || !payload.success) {
      container.className = 'empty-state';
      container.innerHTML = '<h3>تعذر تحميل الفعاليات</h3><p>يرجى المحاولة مرة أخرى لاحقاً.</p>';
      showAlert(alertEl, payload.message || 'حدث خطأ أثناء جلب الفعاليات', 'error');
      return;
    }

    const events = Array.isArray(payload.data) ? payload.data : [];
    if (events.length === 0) {
      container.className = 'empty-state';
      container.innerHTML =
        '<h3>لا توجد فعاليات قادمة حالياً</h3><p>ترقبوا الإعلان عن ورش العمل واللقاءات الجديدة قريباً.</p>';
      return;
    }

    container.className = 'events-grid';
    container.innerHTML = events
      .map((ev) => {
        const available = Number(ev.availableSeats) || 0;
        const badgeClass =
          available === 0 ? 'badge-danger' : available <= 5 ? 'badge-warning' : 'badge-success';
        const badgeText =
          available === 0 ? 'مكتمل العدد' : `المقاعد المتاحة: ${available}`;

        return `
          <article class="card event-card">
            <div>
              <h3 class="event-card-title">${escapeHtml(ev.name)}</h3>
              <ul class="event-meta">
                <li>
                  <span class="meta-label">التاريخ:</span>
                  <span>${escapeHtml(formatArabicDate(ev.date))}</span>
                </li>
                <li>
                  <span class="meta-label">الموقع:</span>
                  <span>${escapeHtml(ev.location)}</span>
                </li>
              </ul>
            </div>
            <div class="card-footer">
              <span class="badge ${badgeClass}">${badgeText}</span>
              <a href="/event.html?id=${encodeURIComponent(ev._id)}" class="btn btn-primary btn-sm">
                عرض التفاصيل والتسجيل
              </a>
            </div>
          </article>
        `;
      })
      .join('');
  } catch {
    container.className = 'empty-state';
    container.innerHTML = '<h3>تعذر الاتصال بالخادم</h3><p>تأكد من اتصالك وحاول مرة أخرى.</p>';
  }
});
