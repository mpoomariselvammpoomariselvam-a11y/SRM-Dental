const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');

function closeMenu() {
  nav?.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Open navigation menu');
}

menuButton?.addEventListener('click', () => {
  const open = nav?.classList.toggle('open') ?? false;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
});

nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu();
});

const slides = [...document.querySelectorAll('.hero-slide')];
const dotsWrap = document.querySelector('.hero-dots');
const heroSlider = document.querySelector('.hero-slider');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let slideIndex = 0;
let slideTimer;
let heroPaused = false;

function showSlide(index) {
  if (!slides.length) return;
  slideIndex = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    const active = i === slideIndex;
    slide.classList.toggle('is-active', active);
    slide.setAttribute('aria-hidden', String(!active));
  });
  [...(dotsWrap?.children ?? [])].forEach((dot, i) => {
    if (i === slideIndex) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
}

function restartTimer() {
  window.clearInterval(slideTimer);
  if (slides.length > 1 && !heroPaused && !document.hidden && !reducedMotion.matches) {
    slideTimer = window.setInterval(() => showSlide(slideIndex + 1), 5500);
  }
}

if (dotsWrap && slides.length) {
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Show slide ${i + 1}`);
    dot.addEventListener('click', () => {
      showSlide(i);
      restartTimer();
    });
    dotsWrap.append(dot);
  });
}

document.querySelector('.hero-next')?.addEventListener('click', () => {
  showSlide(slideIndex + 1);
  restartTimer();
});
document.querySelector('.hero-prev')?.addEventListener('click', () => {
  showSlide(slideIndex - 1);
  restartTimer();
});

heroSlider?.addEventListener('mouseenter', () => {
  heroPaused = true;
  restartTimer();
});
heroSlider?.addEventListener('mouseleave', () => {
  heroPaused = false;
  restartTimer();
});
heroSlider?.addEventListener('focusin', () => {
  heroPaused = true;
  restartTimer();
});
heroSlider?.addEventListener('focusout', event => {
  if (!heroSlider.contains(event.relatedTarget)) {
    heroPaused = false;
    restartTimer();
  }
});
document.addEventListener('visibilitychange', restartTimer);
reducedMotion.addEventListener?.('change', restartTimer);
showSlide(0);
restartTimer();

const reviewViewport = document.querySelector('.testimonial-viewport');
const reviewTrack = document.querySelector('.testimonial-track');
const reviewCards = [...document.querySelectorAll('.testimonial')];
const reviewPrevious = document.querySelector('.testimonial-prev');
const reviewNext = document.querySelector('.testimonial-next');
let reviewIndex = 0;
let pointerStart;

function moveReviews(step) {
  if (!reviewViewport || !reviewTrack || !reviewCards.length) return;
  const cardStyle = window.getComputedStyle(reviewCards[0]);
  const gap = Number.parseFloat(cardStyle.marginRight) || 0;
  const cardWidth = reviewCards[0].getBoundingClientRect().width;
  const visible = Math.max(1, Math.floor((reviewViewport.clientWidth + gap) / (cardWidth + gap)));
  const maxIndex = Math.max(0, reviewCards.length - visible);
  reviewIndex = Math.max(0, Math.min(maxIndex, reviewIndex + step));
  reviewTrack.style.transform = `translateX(${-reviewIndex * (cardWidth + gap)}px)`;
  if (reviewPrevious) reviewPrevious.disabled = reviewIndex === 0;
  if (reviewNext) reviewNext.disabled = reviewIndex === maxIndex;
}

reviewPrevious?.addEventListener('click', () => moveReviews(-1));
reviewNext?.addEventListener('click', () => moveReviews(1));
reviewViewport?.addEventListener('pointerdown', event => {
  pointerStart = event.clientX;
});
reviewViewport?.addEventListener('pointerup', event => {
  if (pointerStart === undefined) return;
  const distance = event.clientX - pointerStart;
  pointerStart = undefined;
  if (Math.abs(distance) > 40) moveReviews(distance < 0 ? 1 : -1);
});
reviewViewport?.addEventListener('pointercancel', () => {
  pointerStart = undefined;
});
reviewViewport?.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') moveReviews(1);
  if (event.key === 'ArrowLeft') moveReviews(-1);
});
window.addEventListener('resize', () => moveReviews(0));
moveReviews(0);

const appointmentForm = document.querySelector('#appointment-form');
const phoneField = appointmentForm?.elements.namedItem('phone');

phoneField?.addEventListener('input', () => phoneField.setCustomValidity(''));
appointmentForm?.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const phoneDigits = phoneField.value.replace(/\D/g, '');
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    phoneField.setCustomValidity('Enter a phone number containing 7 to 15 digits.');
    form.reportValidity();
    return;
  }
  form.querySelector('.form-message').textContent =
    'Your details are valid, but this form is not connected to a booking service. Your information has not been sent or stored.';
});

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();
