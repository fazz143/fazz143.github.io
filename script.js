const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Typing effect for the role line.
const roles = ['Full-Stack Developer', 'Web Developer', 'ICT Graduate'];
const typed = document.getElementById('typed');
if (!reduce) {
  let r = 0, c = roles[0].length, deleting = true;
  setTimeout(function tick() {
    const word = roles[r];
    c += deleting ? -1 : 1;
    typed.textContent = word.slice(0, c);
    let wait = deleting ? 45 : 85;
    if (!deleting && c === word.length) { deleting = true; wait = 2000; }
    else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; wait = 300; }
    setTimeout(tick, wait);
  }, 2600);
}

document.getElementById('year').textContent = new Date().getFullYear();

// Equaliser bars on the research card.
const wave = document.getElementById('wave');
for (let i = 0; i < 34; i++) {
  const s = document.createElement('span');
  const x = i / 34;
  const h = 0.25 + 0.7 * Math.exp(-Math.pow((x - 0.3) / 0.22, 2)) + 0.08 * Math.sin(i * 2.3);
  s.style.height = Math.min(100, h * 100) + '%';
  s.style.setProperty('--i', i);
  wave.appendChild(s);
}

// Sticky nav, back-to-top button and active menu link.
const nav = document.getElementById('nav');
const toTop = document.getElementById('to-top');
const links = [...document.querySelectorAll('#menu a')];
const sections = links.map(a => document.querySelector(a.getAttribute('href')));
function onScroll() {
  nav.classList.toggle('scrolled', scrollY > 30);
  toTop.classList.toggle('show', scrollY > 600);
  let current = 0;
  sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) current = i; });
  links.forEach((a, i) => a.classList.toggle('active', i === current));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

// Mobile menu.
const btn = document.getElementById('menu-btn');
const menu = document.getElementById('menu');
btn.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  btn.setAttribute('aria-expanded', String(open));
  btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
links.forEach(a => a.addEventListener('click', () => {
  menu.classList.remove('open');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', 'Open menu');
}));

// Reveal on scroll, a little apart within each group.
const items = document.querySelectorAll('.reveal');
if (reduce || !('IntersectionObserver' in window)) {
  items.forEach(el => el.classList.add('in'));
} else {
  document.querySelectorAll('.cards, .mini-cards, .skill-grid, .about-grid, .timeline').forEach(g => {
    [...g.children].forEach((el, i) => el.style.setProperty('--rd', (i % 4) * 0.12 + 's'));
  });
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
  items.forEach(el => io.observe(el));
}

// Count up the stats.
const counters = document.querySelectorAll('[data-count]');
const cio = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  cio.unobserve(e.target);
  if (reduce) return;
  const el = e.target, end = +el.dataset.count, start = performance.now();
  const step = now => {
    const p = Math.min(1, (now - start) / 1200);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}), { threshold: 0.6 });
counters.forEach(c => cio.observe(c));

// Projects from GitHub. Any public repository with the topic "portfolio" gets a card here by itself.
// The card uses the repository name, description, language, topics and website.
// Picture: cover.jpg in the repository, or GitHub's own preview picture if there is none.
const GITHUB_USER = 'fazz143';

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

const tidy = name => name.replace(/[-_]+/g, ' ').trim().replace(/(^|\s)\S/g, c => c.toUpperCase());

function projectCard(repo) {
  const site = /^https?:\/\//.test(repo.homepage || '') ? repo.homepage : '';
  const card = element('article', 'card');

  const picture = element('a', 'card-img');
  picture.href = site || repo.html_url;
  const img = element('img');
  img.alt = tidy(repo.name) + ' preview';
  img.onerror = () => {
    img.onerror = null;
    img.src = `https://opengraph.githubassets.com/1/${repo.full_name}`;
  };
  img.src = `https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/cover.jpg`;
  picture.append(img, element('span', 'visit', site ? 'Visit Site' : 'View Code'));

  const body = element('div', 'card-body');
  const topics = repo.topics.filter(t => t !== 'portfolio').map(tidy);
  const tech = [...new Set([repo.language, ...topics].filter(Boolean))].slice(0, 5);
  body.append(element('h4', '', tidy(repo.name)));
  if (tech.length) body.append(element('p', 'tech', tech.join(', ')));
  if (repo.description) body.append(element('p', '', repo.description));

  const links = element('p', 'links');
  const code = element('a', '', 'View code');
  code.href = repo.html_url;
  links.append(code);
  if (site) {
    const live = element('a', '', 'Visit live site');
    live.href = site;
    links.append(' ', live);
  }
  body.append(links);
  card.append(picture, body);
  return card;
}

async function loadGitHubProjects() {
  const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=created`);
  if (!res.ok) return; // the projects written in the page are still shown
  const written = new Set([...document.querySelectorAll('#projects a')].map(a => a.href.toLowerCase()));
  const repos = (await res.json()).filter(repo =>
    repo.topics?.includes('portfolio') && !repo.fork && !written.has(repo.html_url.toLowerCase()));
  if (!repos.length) return;

  document.getElementById('featured').append(...repos.map(projectCard));
  const count = document.getElementById('project-count');
  count.dataset.count = +count.dataset.count + repos.length;
  count.textContent = count.dataset.count;
}
loadGitHubProjects().catch(() => {});
