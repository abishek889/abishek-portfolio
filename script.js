const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = $('.hero'), header = $('#header'), nav = $('#nav'), menu = $('#menu');

// Initials if the photo cannot load
$$('img').forEach(img => {
  const fail = () => document.body.classList.add('nophoto');
  img.addEventListener('error', fail);
  if (img.complete && !img.naturalWidth) fail();
});

// Loading counter, then assemble the hero shards
function start() {
  $('#loader').classList.add('done');
  setTimeout(() => hero.classList.add('ready'), 300);
}
if (calm) start();
else {
  let n = 0;
  const timer = setInterval(() => {
    n = Math.min(100, n + 2);
    $('#count').textContent = n;
    $('#loader').style.setProperty('--p', n + '%');
    if (n === 100) { clearInterval(timer); setTimeout(start, 400); }
  }, 30);
}

// Top shard follows the mouse
hero.addEventListener('pointermove', e => {
  if (calm || e.pointerType !== 'mouse') return;
  hero.style.setProperty('--mx', (e.clientX / innerWidth - .5) * 14 + 'px');
  hero.style.setProperty('--my', (e.clientY / innerHeight - .5) * 14 + 'px');
});

// Red glowing particles
const canvas = $('#particles'), ctx = canvas.getContext('2d');
const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
addEventListener('resize', resize); resize();
const dots = Array.from({ length: 90 }, () => ({
  x: Math.random(), y: Math.random(), r: Math.random() < .08 ? 5 : 1 + Math.random() * 1.5,
  v: .0003 + Math.random() * .0008
}));
(function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = ctx.shadowColor = '#ff2638';
  ctx.shadowBlur = 12;
  dots.forEach(d => {
    if (!calm) { d.y -= d.v; if (d.y < 0) { d.y = 1; d.x = Math.random(); } }
    ctx.beginPath();
    ctx.arc(d.x * canvas.width, d.y * canvas.height, d.r, 0, 7);
    ctx.fill();
  });
  if (!calm) requestAnimationFrame(draw);
})();
if (calm) addEventListener('resize', () => location.reload(), { once: true });

// Typing effect
if (!calm) {
  const el = $('#typed'), text = el.textContent;
  let n = 0, step = 1;
  (function type() {
    el.textContent = text.slice(0, n);
    let wait = step > 0 ? 80 : 40;
    if (n === text.length) { step = -1; wait = 2000; }
    else if (n === 0) step = 1;
    n += step;
    setTimeout(type, wait);
  })();
}

// Scroll reveals and number counters
function countUp(el) {
  const end = +el.dataset.n, begin = performance.now();
  (function tick(now) {
    const p = Math.max(0, Math.min(1, (now - begin) / 1200));
    el.textContent = Math.round(end * p);
    if (p < 1) requestAnimationFrame(tick);
  })(begin);
}
if (!calm && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.remove('hide');
    e.target.querySelectorAll('[data-n]').forEach(countUp);
    seen.unobserve(e.target);
  }), { threshold: .15 });
  $$('.reveal').forEach(el => { el.classList.add('hide'); seen.observe(el); });
}

// Endless toolkit rows
$$('.marquee>div').forEach(row => row.innerHTML += row.innerHTML);

// Cursor glow on skill cards
$$('.glow').forEach(card => card.addEventListener('pointermove', e => {
  const r = card.getBoundingClientRect();
  card.style.setProperty('--gx', e.clientX - r.left + 'px');
  card.style.setProperty('--gy', e.clientY - r.top + 'px');
}));

// Navbar: mobile menu, hide on scroll down, active link
const closeMenu = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', false); };
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', nav.classList.toggle('open')));
nav.addEventListener('click', closeMenu);
let last = 0;
addEventListener('scroll', () => {
  header.classList.toggle('up', scrollY > last && scrollY > 200);
  if (scrollY > last) closeMenu();
  last = scrollY;
  let current = 'home';
  $$('section[id]').forEach(s => { if (s.getBoundingClientRect().top < 250) current = s.id; });
  $$('nav a').forEach(a => a.classList.toggle('active', a.hash === '#' + current));
}, { passive: true });
