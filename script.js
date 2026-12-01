'use strict';

const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
function closeMenu() {
  if (!menu || !nav) return;
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-label', 'Открыть меню');
  nav.classList.remove('open');
}
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  nav.classList.toggle('open', open);
});
nav?.addEventListener('click', (e) => {
  if (e.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenu();
});
document.addEventListener('click', (e) => {
  if (nav?.classList.contains('open') && !e.target.closest('.header')) closeMenu();
});
window.matchMedia('(min-width: 861px)').addEventListener('change', closeMenu);

const slides = [...document.querySelectorAll('.hero-slide')];
const dots = [...document.querySelectorAll('.dot-button')];
const prevBtn = document.querySelector('.slider-button.prev');
const nextBtn = document.querySelector('.slider-button.next');
let slideIndex = 0;


function showSlide(index) {
  if (!slides.length) return;
  slideIndex = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle('is-active', i === slideIndex));
  dots.forEach((dot, i) => {
    const active = i === slideIndex;
    dot.classList.toggle('is-active', active);
    dot.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}
// Manual slide navigation: no unexpected movement while reading.
prevBtn?.addEventListener('click', () => showSlide(slideIndex - 1));
nextBtn?.addEventListener('click', () => showSlide(slideIndex + 1));
dots.forEach(dot => dot.addEventListener('click', () => showSlide(Number(dot.dataset.go))));
const slider = document.querySelector('.hero-slider');
slider?.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault(); showSlide(slideIndex + (e.key === 'ArrowRight' ? 1 : -1));
  }
});
let touchX = 0, touchY = 0;
slider?.addEventListener('touchstart', e => {touchX=e.changedTouches[0].clientX; touchY=e.changedTouches[0].clientY;}, {passive:true});
slider?.addEventListener('touchend', e => {const dx=e.changedTouches[0].clientX-touchX, dy=e.changedTouches[0].clientY-touchY; if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.5) showSlide(slideIndex+(dx<0?1:-1));}, {passive:true});
showSlide(0);

const dialog = document.querySelector('#contact-dialog');
const toast = document.querySelector('.toast');
let activeMaterial = '';
let toastTimer = null;

function notify(message) {
  clearTimeout(toastTimer);
  const dialogStatus = document.querySelector('#dialog-status');
  if (dialog?.open) {
    dialogStatus.textContent = message;
    toastTimer = setTimeout(() => dialogStatus.textContent = '', 2600);
    return;
  }
  toast.textContent = message;
  toast.classList.add('visible');
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
}
async function copyText(value) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
    } else {
      const area = document.createElement('textarea');
      area.value = value;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      (dialog?.open ? dialog : document.body).append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      if (!ok) throw new Error('copy failed');
    }
    notify('Скопировано');
    if (value === '+79490983199') trackGoal('phone_copy');
    if (value === 'Донецк, ул. Артёма, д. 71') trackGoal('address_copy');
  } catch {
    notify('Не удалось скопировать. Выделите текст вручную.');
  }
}

document.querySelectorAll('[data-copy]').forEach((button) => {
  button.addEventListener('click', () => copyText(button.dataset.copy));
});
document.querySelectorAll('[data-material]').forEach((button) => {
  button.addEventListener('click', () => {
    activeMaterial = button.dataset.material;
    document.querySelector('#dialog-title').textContent = activeMaterial;
    document.querySelector('#dialog-desc').textContent = 'Уточните наличие, варианты и цены. Выберите удобный способ связи.';
    document.querySelector('#dialog-status').textContent = '';
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else location.hash = 'contacts';
  });
});
document.querySelector('.dialog-close')?.addEventListener('click', () => dialog.close());
dialog?.addEventListener('click', (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  }
});
document.querySelector('#copy-question')?.addEventListener('click', () => {
  const text = `Здравствуйте! Хотелось бы узнать о наличии и ценах на ${activeMaterial.toLowerCase()}.`;
  copyText(text);
});

document.getElementById('year').textContent = new Date().getFullYear();

// Elements remain visible without JS; animation is progressive enhancement only.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('reveal-done'); observer.unobserve(entry.target); }
  }), {threshold: .12});
  document.querySelectorAll('.section-head,.material,.about-inner,.faq-heading,.faq-list,.contact-grid').forEach(el => observer.observe(el));
}

// Яндекс Метрика: дополнительные цели только при согласии на аналитику.
function trackGoal(goal) {
  try {
    if (window.textureAnalyticsAllowed === true && typeof window.ym === 'function') {
      window.ym(114797211, 'reachGoal', goal);
    }
  } catch (error) { /* Аналитика не препятствует работе сайта. */ }
}
document.querySelectorAll('a[href*="yandex.ru/maps/"][href*="oid=227093651744"]').forEach(link => {
  link.addEventListener('click', () => trackGoal('map_click'));
});
document.getElementById('load-store-map')?.addEventListener('click', () => trackGoal('map_click'));
