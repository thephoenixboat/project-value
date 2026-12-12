/* Seeded RNG — every random number in the game comes from here. */
window.AQ = window.AQ || {};

AQ.makeRng = function (seed) {
  let a = seed >>> 0;
  function next() { // mulberry32
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function normal() { // Box–Muller
    let u = 0, v = 0;
    while (u === 0) u = next();
    while (v === 0) v = next();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  /* getState/setState let Rewind put the dice back exactly where they were. */
  return { seed, next, normal, chance: (p) => next() < p, getState: () => a, setState: x => { a = x >>> 0; } };
};

AQ.seedFromUrl = function () {
  const s = new URLSearchParams(location.search).get('seed');
  return s ? parseInt(s, 10) : Math.floor(Math.random() * 1e9);
};

/* One-shot handler: a double tap on a button can never fire the same transition twice. */
AQ.once = fn => { let done = false; return function () { if (done) return; done = true; return fn && fn.apply(this, arguments); }; };
/* A freshly drawn primary button ignores taps briefly, so a double tap can't fall through onto it. */
AQ.arm = (el, ms) => { if (!el) return el; el.disabled = true; setTimeout(() => { el.disabled = false; }, ms || 350); return el; };
