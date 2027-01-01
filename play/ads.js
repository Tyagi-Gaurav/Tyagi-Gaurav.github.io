// Google H5 Games Ads (Ad Placement API) for every game on the site.
// Test ads only until Google approves the account: then set TEST to false.
// Every web player is treated like a teen (see packages/common/ads/policy.ts): non-personalised, under age of consent.
(() => {
  const CLIENT = 'ca-pub-3267889699061028';
  const TEST = true;
  const EVERY = 4, GAP_MS = 120000; // the teen pacing, for games that do not pace themselves
  let ready = false, rounds = 0, last = -Infinity;
  const queue = (window.adsbygoogle = window.adsbygoogle || []);
  queue.requestNonPersonalizedAds = 1;
  window.adBreak = window.adConfig = (o) => queue.push(o);

  // Loads Google's script. Called only once an age of 13+ is known (age.js, or an app's own age screen).
  window.startAds = () => {
    window.startAds = () => {}; // once
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + CLIENT;
    s.crossOrigin = 'anonymous';
    s.dataset.adClient = CLIENT;
    s.dataset.tagForAgeTreatment = '1';
    if (TEST) s.dataset.adbreakTest = 'on';
    s.onload = () => { ready = true; window.adConfig({ preloadAdBreaks: 'on', sound: 'on' }); };
    document.head.appendChild(s);
  };

  // Shows an ad if Google has one. done(shown) always runs, so a blocked script never freezes a game.
  window.h5Break = (done) => {
    if (!ready) return done(false);
    let shown = false, over = false;
    const end = () => { if (!over) { over = true; done(shown); } };
    // Google can stay silent (seen with an account not yet approved): give up unless an ad has started
    const giveUp = setTimeout(end, 3000);
    window.adBreak({ type: 'next', name: 'between-rounds', beforeAd: () => { shown = true; clearTimeout(giveUp); }, adBreakDone: end });
  };

  // For the games without their own ad pacing: call between rounds, continue in `next`.
  window.gameBreak = (next) => {
    rounds += 1;
    if (rounds < EVERY || performance.now() - last < GAP_MS) return next();
    window.h5Break((shown) => {
      if (shown) { rounds = 0; last = performance.now(); }
      next();
    });
  };

  // Waiter Rush is one Godot canvas. It publishes its state, so hold the "Play again" press for the break.
  // shortcut: done from outside because Godot is not installed here; move into main.gd at its next build.
  let busy = false, paid = false;
  const press = (e) => {
    const state = window.waiterRush && JSON.parse(window.waiterRush);
    if (!state || state.mode !== 'over') { paid = false; return; }
    if (paid || (e.type === 'keydown' && e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'ArrowUp')) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    if (busy) return;
    busy = true;
    window.gameBreak(() => { busy = false; paid = true; }); // the next press restarts
  };
  for (const type of ['keydown', 'pointerdown', 'mousedown', 'touchstart']) window.addEventListener(type, press, { capture: true, passive: false });
})();
