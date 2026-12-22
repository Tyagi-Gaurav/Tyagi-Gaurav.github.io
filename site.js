// Entrances, header ink by chapter, and the Stair Stack demo.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Parts of each chapter rise in once as it enters.
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
document.querySelectorAll('.rise').forEach((el) => io.observe(el));

// The header takes the ink of the chapter under it.
const bar = document.getElementById('bar');
const chapters = [...document.querySelectorAll('[data-ink]')];
const setInk = () => {
  const y = bar.offsetHeight / 2;
  const c = chapters.find((s) => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  bar.classList.toggle('light', c?.dataset.ink === 'light');
};
addEventListener('scroll', setInk, { passive: true }); setInk();

// Stair Stack: one block slides, tap to drop; the overhang is sliced off.
const area = document.getElementById('area'), tower = document.getElementById('tower');
const hint = document.getElementById('hint'), score = document.getElementById('score');
const H = 28, colours = ['#FF9E3B', '#FF6B5A', '#FF70A6', '#3EC1B5', '#FFD166', '#0F7C86'];
let W, blocks, cur, dir, speed, raf, over;

function mk(left, width, level) {
  const b = document.createElement('div');
  b.className = 'blk';
  Object.assign(b.style, { left: left + 'px', width: width + 'px', bottom: level * H + 'px', background: colours[level % colours.length] });
  tower.appendChild(b);
  return b;
}
function reset() {
  cancelAnimationFrame(raf);
  tower.replaceChildren(); tower.style.transform = '';
  W = area.clientWidth - 6; // inside the border
  blocks = [{ left: (W - 200) / 2, width: 200 }];
  mk(blocks[0].left, 200, 0);
  speed = reduce ? 1.6 : 2.4; dir = 1; over = false;
  score.textContent = 1; hint.textContent = 'Tap to drop the block';
  spawn();
}
function spawn() {
  const top = blocks[blocks.length - 1];
  cur = { el: mk(0, top.width, blocks.length), left: 0, width: top.width };
  const move = () => {
    cur.left += dir * speed;
    if (cur.left <= 0 || cur.left + cur.width >= W) { dir = -dir; cur.left = Math.max(0, Math.min(cur.left, W - cur.width)); }
    cur.el.style.left = cur.left + 'px';
    raf = requestAnimationFrame(move);
  };
  raf = requestAnimationFrame(move);
}
function drop() {
  if (over) return reset();
  cancelAnimationFrame(raf);
  const top = blocks[blocks.length - 1];
  const left = Math.max(cur.left, top.left), right = Math.min(cur.left + cur.width, top.left + top.width);
  if (right <= left) { over = true; cur.el.style.opacity = .35; hint.textContent = 'Whoops, wobbly! Tap to go again.'; return; }
  blocks.push({ left, width: right - left });
  Object.assign(cur.el.style, { left: left + 'px', width: right - left + 'px' });
  score.textContent = blocks.length;
  speed = Math.min(speed + 0.18, 7);
  hint.textContent = blocks.length > 6 ? 'Nice climb!' : 'Tap to drop the block';
  tower.style.transform = `translateY(${Math.max(0, blocks.length - 9) * H}px)`;
  spawn();
}
area.addEventListener('pointerdown', (e) => { e.preventDefault(); drop(); });
area.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); drop(); } });
reset();
