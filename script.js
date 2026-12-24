// Frequency bars for the hero: low frequencies on the left, high on the right.
const bars = document.getElementById('bars');
const count = window.innerWidth < 560 ? 40 : 56;
const base = [];
for (let i = 0; i < count; i++) {
  const x = i / count;
  const speech = Math.exp(-Math.pow((x - 0.18) / 0.16, 2)) * 0.85;
  const formant = Math.exp(-Math.pow((x - 0.42) / 0.08, 2)) * 0.45;
  const air = 0.18 + 0.1 * Math.sin(i * 1.7);
  const h = Math.min(1, speech + formant + air * (1 - x * 0.4) + 0.06 * Math.sin(i * 3.1));
  base.push(h);
  const span = document.createElement('span');
  span.style.height = (h * 100) + '%';
  bars.appendChild(span);
}

const buttons = document.querySelectorAll('.filters button');
function applyFilter(name) {
  [...bars.children].forEach((span, i) => {
    const x = i / count;
    let keep = 1;
    if (name === 'low') keep = x < 0.35 ? 1 : 0.06;
    if (name === 'high') keep = x > 0.12 ? 1 : 0.06;
    span.style.height = Math.max(2, base[i] * keep * 100) + '%';
    span.classList.toggle('cut', keep < 1);
  });
  buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === name)));
}
buttons.forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.filter)));
