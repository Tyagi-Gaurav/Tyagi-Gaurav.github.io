// Age screen for the games that have none of their own. Same rules as packages/common/age/age.ts:
// month and year only, age rounded down, under 13 blocked and remembered on this device.
// Load after ads.js, in <head>: nothing is requested from Google until an age of 13+ is known.
(() => {
  const KEY = 'quirkyard.age';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const age = (y, m, now) => now.getFullYear() - y - (now.getMonth() + 1 <= m ? 1 : 0);
  const blockedHtml = '<h2>Come back later</h2><p>This game is for players aged 13 and over. We can\'t let you in yet, but we\'ll be glad to see you when you\'re older.</p><p><a href="../">Back</a></p>';

  const saved = read();
  if (saved && !saved.blocked && age(saved.year, saved.month, new Date()) >= 13) return window.startAds();

  // the games listen for keys on window: keep them quiet while the screen is up (buttons and lists still work)
  let open = true;
  for (const type of ['keydown', 'keyup']) window.addEventListener(type, (e) => { if (open) e.stopImmediatePropagation(); }, true);

  addEventListener('DOMContentLoaded', () => {
    const d = document.createElement('dialog');
    d.id = 'agegate';
    d.style.cssText = 'margin:auto;max-width:min(420px,90vw);max-height:92vh;border:3px solid #231714;border-radius:20px;background:#FFFDF9;color:#231714;font:600 17px/1.45 system-ui,sans-serif;padding:20px';
    const now = new Date().getFullYear();
    const months = 'January February March April May June July August September October November December'.split(' ');
    const options = (list) => '<option value="">Choose</option>' + list.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    d.innerHTML = saved?.blocked ? blockedHtml :
      `<form><h2>Before you play</h2><p>When were you born? We use this to set the right ads and settings. We keep only the month and year, on this device.</p>
       <p><label>Month <select name="month" required style="font:inherit;min-height:44px">${options(months.map((m, i) => [i + 1, m]))}</select></label>
       <label>Year <select name="year" required style="font:inherit;min-height:44px">${options(Array.from({ length: 101 }, (_, i) => [now - i, now - i]))}</select></label></p>
       <button style="font:inherit;font-weight:800;min-height:48px;width:100%;border:3px solid #231714;border-radius:999px;background:#FF9E3B;color:#231714">Continue</button></form>`;
    d.addEventListener('cancel', (e) => e.preventDefault()); // Escape must not skip it
    d.addEventListener('close', () => { if (open) d.showModal(); });
    d.querySelector('form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const year = Number(e.target.year.value), month = Number(e.target.month.value);
      const years = age(year, month, new Date());
      // a date later this year is a slip, not a child
      if (year === now && month > new Date().getMonth() + 1) return e.target.month.value = '';
      try { localStorage.setItem(KEY, JSON.stringify(years < 13 ? { blocked: true } : { year, month })); } catch {}
      if (years < 13) return void (d.innerHTML = blockedHtml);
      open = false;
      d.close();
      d.remove();
      window.startAds();
    });
    document.body.appendChild(d);
    d.showModal();
  });
})();
