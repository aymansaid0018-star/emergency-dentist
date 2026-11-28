// Sends the contact and referral forms to /api/form (worker.js on Cloudflare), which emails them to the practice.
// If sending fails for any reason, the visitor is told to call instead, so no message is silently lost.
document.querySelectorAll('form[data-form]').forEach(form => {
  const msg = form.querySelector('.form-msg'), btn = form.querySelector('button[type=submit]');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const label = btn.textContent; btn.disabled = true; btn.textContent = 'Sending…';
    try {
      const res = await fetch('/api/form', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      if (!res.ok) throw new Error(res.status);
      [...form.children].forEach(c => { if (c !== msg) c.hidden = true; });
      msg.className = 'form-msg bg-shell text-navy'; msg.innerHTML = '<p class="font-head text-[22px] tracking-[-.02em]">Message sent</p><p class="font-medium mt-1">Thank you. We’ll get back to you soon. If it’s urgent, call 020 7486 1047.</p>';
      msg.hidden = false;
    } catch {
      msg.className = 'form-msg bg-pink text-white'; msg.innerHTML = 'Your message didn’t send. Please call us on <a class="underline" href="tel:02074861047">020 7486 1047</a> instead.';
      msg.hidden = false; btn.disabled = false; btn.textContent = label;
    }
  });
});
