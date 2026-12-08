// A shared skip-link URL should open the homepage with its normal keyboard order.
if (window.location.hash === '#main') {
  window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  document.querySelector('#main').blur();
}

const menu = document.querySelector('#menu');
const nav = document.querySelector('#navigation');
const mobile = window.matchMedia('(max-width: 850px)');
const header = document.querySelector('.site-header');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
document.documentElement.classList.add('has-menu');
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('a')) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
mobile.addEventListener('change', () => setMenu(false));
document.querySelector('#year').textContent = new Date().getFullYear();

// Use the visible project copy as the source for both the dialog and the no-JS layout.
const dialog = document.querySelector('#details');
if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('[data-details]').forEach(button => {
    button.addEventListener('click', () => {
      const project = button.closest('article');
      document.querySelector('#case-title').textContent = project.querySelector('h3').textContent;
      const panel = project.querySelector('.case').cloneNode(true);
      panel.removeAttribute('id');
      document.querySelector('#case-body').replaceChildren(project.querySelector('p').cloneNode(true), panel);
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  document.documentElement.classList.add('enhanced');
}

// Keep the current section in sync with scrolling and deep links.
const sections = [...nav.querySelectorAll('a'), document.querySelector('.contact-btn')]
  .map(link => ({ link, section: document.querySelector(link.hash) }));
let current;
function updateNav() {
  const line = header.offsetHeight + window.innerHeight * 0.22;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const next = atEnd ? sections.at(-1) : sections.filter(item => item.section.getBoundingClientRect().top <= line).pop();
  if (next === current) return;
  current?.link.removeAttribute('aria-current');
  next?.link.setAttribute('aria-current', 'location');
  current = next;
}
window.addEventListener('scroll', updateNav, { passive: true });
window.addEventListener('resize', updateNav);
window.addEventListener('load', updateNav);
document.querySelector('.archive').addEventListener('toggle', updateNav, true);
updateNav();

// Preserve the real text and its width while the visible glyphs settle left to right.
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const nameText = document.querySelector('.name-text');
const fullName = nameText.textContent;
// Exchange letters of similar widths so wide glyphs never collide in narrow slots.
const alphabet = { l: 'il', r: 'rft', P: 'PRKB', V: 'VANY' };
let shuffleTimer;
function finishShuffle() {
  window.clearInterval(shuffleTimer);
  nameText.textContent = fullName;
}
function shuffleName() {
  finishShuffle();
  if (motion.matches) return;
  const letters = Array.from(fullName, char => {
    const slot = document.createElement('span');
    slot.textContent = char;
    return slot;
  });
  nameText.replaceChildren(...letters);
  const glyphs = letters.filter(slot => slot.textContent !== ' ');
  let frame = 0;
  function draw() {
    const settled = Math.floor(frame / 2);
    if (settled >= glyphs.length) {
      finishShuffle();
      return;
    }
    glyphs.forEach((slot, index) => {
      if (index < settled) slot.removeAttribute('data-glyph');
      else {
        const choices = alphabet[slot.textContent] || 'aenudvop';
        slot.dataset.glyph = choices[Math.floor(Math.random() * choices.length)];
      }
    });
    frame++;
  }
  draw();
  shuffleTimer = window.setInterval(draw, 58);
}
motion.addEventListener('change', finishShuffle);
document.querySelectorAll('a[href="#home"]').forEach(link => link.addEventListener('click', shuffleName));
shuffleName();
