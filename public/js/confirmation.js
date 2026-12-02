document.addEventListener('DOMContentLoaded', () => {
  const confirmationCard = document.getElementById('confirmation-card');
  const noConfirmation = document.getElementById('no-confirmation');
  const copyBtn = document.getElementById('copy-code-btn');
  const copyFeedback = document.getElementById('copy-feedback');

  let data = null;
  try {
    const raw = sessionStorage.getItem('haderConfirmation');
    if (raw) {
      data = JSON.parse(raw);
    }
  } catch {
    data = null;
  }

  if (!data || !data.registrationCode) {
    noConfirmation.classList.remove('hidden');
    return;
  }

  document.getElementById('reg-code').textContent = data.registrationCode;
  document.getElementById('conf-event-name').textContent = data.eventName || '';
  document.getElementById('conf-full-name').textContent = data.fullName || '';
  document.getElementById('conf-email').textContent = data.email || '';

  confirmationCard.classList.remove('hidden');

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(data.registrationCode);
      copyFeedback.classList.remove('hidden');
      setTimeout(() => {
        copyFeedback.classList.add('hidden');
      }, 2500);
    } catch {
      // Fallback selection ignored if clipboard API unavailable
    }
  });
});
