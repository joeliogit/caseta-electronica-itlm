/* UI helpers shared across pages — clock, toast, modal, formatters. */

function formatHora(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
}
function formatHoraCorta(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
}
function formatFecha(yyyymmdd) {
  if (!yyyymmdd) return '—';
  const [y, m, d] = yyyymmdd.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
}
function formatFechaLarga(d = new Date()) {
  return d.toLocaleDateString('es-MX', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
}

function startClock(timeEl, dateEl, withSeconds = true) {
  function tick() {
    const d = new Date();
    if (timeEl) {
      timeEl.textContent = withSeconds
        ? `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`
        : `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    }
    if (dateEl) dateEl.textContent = formatFechaLarga(d);
  }
  tick();
  return setInterval(tick, 1000);
}

/* ===== Toast ===== */
let toastStack;
function ensureToastStack() {
  if (!toastStack) {
    toastStack = document.createElement('div');
    toastStack.className = 'toast-stack';
    document.body.appendChild(toastStack);
  }
  return toastStack;
}
function toast(message, { kind = 'info', label = 'Sistema', timeout = 3800 } = {}) {
  const stack = ensureToastStack();
  const el = document.createElement('div');
  el.className = 'toast' + (kind ? ` toast--${kind}` : '');
  el.innerHTML = `<div class="toast__label">${label}</div><div class="toast__msg"></div>`;
  el.querySelector('.toast__msg').textContent = message;
  stack.appendChild(el);
  setTimeout(() => {
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 250);
  }, timeout);
}

/* ===== Modal ===== */
function openModal(contentHTML) {
  const back = document.createElement('div');
  back.className = 'modal-back';
  back.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
    <button class="modal__close" aria-label="Cerrar">×</button>
    <div class="modal__body">${contentHTML}</div>
  </div>`;
  document.body.appendChild(back);
  const close = () => back.remove();
  back.querySelector('.modal__close').addEventListener('click', close);
  back.addEventListener('click', e => { if (e.target === back) close(); });
  document.addEventListener('keydown', function esc(e) {
    if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); }
  });
  return { back, close, body: back.querySelector('.modal__body') };
}

function pad2(n) { return String(n).padStart(2, '0'); }

window.UI = { formatHora, formatHoraCorta, formatFecha, formatFechaLarga, startClock, toast, openModal };
