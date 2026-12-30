// Номер магазину
const PHONE = '+380675850777';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (PHONE) {
  $('#phone').textContent = PHONE.replace(/^\+38(\d{3})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4');
  const call = $('#call');
  call.href = 'tel:' + PHONE;
  call.hidden = false;
}

// Плавний перехід: фото розмивається, список наїжджає зверху
const bg = $('.bg'), hero = $('.hero'), bar = $('.progress');

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  if (calm) return;
  const p = Math.min(1, Math.max(0, scrollY / innerHeight));
  const t = p * p * (3 - 2 * p);
  hero.style.opacity = Math.max(0, 1 - t * 1.6);
  hero.style.transform = `translateY(${-60 * t}px)`;
  bg.style.transform = `scale(${1 + 0.18 * t})`;
  bg.style.filter = `blur(${14 * t}px) brightness(${1 - 0.5 * t})`;
}

if (!calm) document.documentElement.classList.add('js');
addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
addEventListener('resize', onScroll);
onScroll();

// Поява елементів під час гортання
const seen = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}), { rootMargin: '0px 0px -6% 0px' });
$$('.reveal').forEach(el => seen.observe(el));

// Фільтр
function filter(key) {
  $$('.chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.filter === key)));
  $$('.row').forEach(row => {
    row.hidden = key !== 'all' && row.dataset.cat !== key;
    if (!row.hidden && !calm) {
      row.classList.add('in');
      row.animate([{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }],
        { duration: 450, easing: 'ease-out' });
    }
  });
}
$$('.chip').forEach(c => c.addEventListener('click', () => filter(c.dataset.filter)));
// Розгортання товару
$$('.open').forEach(btn => btn.addEventListener('click', () => {
  const open = btn.closest('.row').classList.toggle('is-open');
  btn.setAttribute('aria-expanded', String(open));
}));

// Ефект скла: відблиск і хвиля від дотику
document.addEventListener('pointermove', e => {
  const g = e.target.closest('.glass');
  if (!g) return;
  const r = g.getBoundingClientRect();
  g.style.setProperty('--mx', `${e.clientX - r.left}px`);
  g.style.setProperty('--my', `${e.clientY - r.top}px`);
});
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('.btn, .chip');
  if (!b || calm) return;
  const r = b.getBoundingClientRect();
  const dot = document.createElement('span');
  dot.className = 'ripple';
  dot.style.left = `${e.clientX - r.left}px`;
  dot.style.top = `${e.clientY - r.top}px`;
  b.style.overflow = 'hidden';
  b.append(dot);
  setTimeout(() => dot.remove(), 700);
});
