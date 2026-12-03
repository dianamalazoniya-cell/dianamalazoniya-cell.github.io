// Меню становится плотным при прокрутке
const nav = document.querySelector('.nav');
const onScroll = () => nav.classList.toggle('is-solid', window.scrollY > 40);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// Фильтры портфолио
const cards = [...document.querySelectorAll('.card')];
document.querySelectorAll('.filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(b => b.classList.toggle('is-active', b === btn));
    const f = btn.dataset.filter;
    cards.forEach(c => c.classList.toggle('is-hidden', f !== 'all' && c.dataset.cat !== f));
  });
});

// Превью видео при наведении: беззвучно, по кругу
const canHover = window.matchMedia('(hover: hover)').matches;
cards.filter(c => c.dataset.video).forEach(card => {
  if (!canHover) return;
  let v;
  card.addEventListener('mouseenter', () => {
    if (!v) {
      v = document.createElement('video');
      Object.assign(v, { src: card.dataset.video, muted: true, loop: true, playsInline: true });
      card.insertBefore(v, card.querySelector('figcaption'));
    }
    v.play().catch(() => {});
  });
  card.addEventListener('mouseleave', () => v && v.pause());
});

// Окно просмотра: видео со звуком или галерея картинок
const viewer = document.querySelector('.viewer');
const stage = viewer.querySelector('.viewer__stage');
const prev = viewer.querySelector('.viewer__prev');
const next = viewer.querySelector('.viewer__next');
let slides = [], idx = 0;

function show() {
  stage.innerHTML = '';
  const img = document.createElement('img');
  img.src = slides[idx];
  stage.appendChild(img);
  stage.scrollTop = 0;
  prev.hidden = next.hidden = slides.length < 2;
}

function open(card) {
  if (card.dataset.video) {
    slides = [];
    stage.innerHTML = '';
    const v = document.createElement('video');
    Object.assign(v, { src: card.dataset.video, controls: true, autoplay: true, playsInline: true });
    stage.appendChild(v);
    prev.hidden = next.hidden = true;
  } else {
    slides = card.dataset.gallery ? card.dataset.gallery.split(',') : [card.querySelector('img').src];
    idx = 0;
    show();
  }
  viewer.hidden = false;
  document.body.style.overflow = 'hidden';
}

function close() {
  viewer.hidden = true;
  stage.innerHTML = '';
  document.body.style.overflow = '';
}

cards.forEach(c => c.addEventListener('click', () => open(c)));
viewer.querySelector('.viewer__close').addEventListener('click', close);
viewer.addEventListener('click', e => { if (e.target === viewer) close(); });
prev.addEventListener('click', () => { idx = (idx - 1 + slides.length) % slides.length; show(); });
next.addEventListener('click', () => { idx = (idx + 1) % slides.length; show(); });
document.addEventListener('keydown', e => {
  if (viewer.hidden) return;
  if (e.key === 'Escape') close();
  if (slides.length > 1 && e.key === 'ArrowRight') next.click();
  if (slides.length > 1 && e.key === 'ArrowLeft') prev.click();
});
