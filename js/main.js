import { CONFIG } from './config.js';
import { LoveScene } from './scene.js';
import { Music } from './music.js';

history.scrollRestoration = 'manual';
scrollTo(0, 0);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const words = (s) => s.split(' ').map((w, i) => `<span class="w" style="--i:${i}"><span>${esc(w)}</span></span>`).join(' ');

const music = new Music(CONFIG.musicUrl);
document.title = `For ${CONFIG.her}`;

/* ── greeting ── */
const h = new Date().getHours();
const greet = h < 5 ? 'Hey, night owl' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 22 ? 'Good evening' : 'Hey, night owl';
$('#greet').textContent = `${greet}, ${CONFIG.her}`;

/* ── chapters ── */
$('#chapters').innerHTML = CONFIG.chapters.map((c) => `
  <section class="chapter" data-shape="${esc(c.shape)}">
    <div class="chapter-text">
      ${c.eyebrow ? `<p class="eyebrow">${esc(c.eyebrow)}</p>` : ''}
      <p class="line">${words(c.line)}</p>
      ${c.sub ? `<p class="sub">${esc(c.sub)}</p>` : ''}
    </div>
  </section>`).join('');

/* ── heart lock ── */
(() => {
  const LEN = CONFIG.passcodeLength || 4;
  const dots = $('#dots'), msg = $('#lockMsg');
  dots.innerHTML = '<i></i>'.repeat(LEN);
  let code = '', misses = 0, busy = false;
  msg.textContent = CONFIG.lockHint;

  const sha = async (s) => {
    try {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
    } catch (e) { return null; }
  };
  const render = () => $$('i', dots).forEach((d, i) => d.classList.toggle('on', i < code.length));

  async function check() {
    busy = true;
    const ok = (await sha('hrushithaa-love:' + code)) === CONFIG.passcodeHash;
    if (ok) {
      navigator.vibrate?.(40);
      $('#lock').classList.add('open');
      msg.textContent = '';
      document.body.classList.add('unlocked');
      setTimeout(() => $('#lock').remove(), 1700);
      return;
    }
    navigator.vibrate?.([60, 40, 60]);
    dots.classList.add('shake');
    const m = CONFIG.lockMisses;
    msg.textContent = m[Math.min(misses, m.length - 1)];
    misses++;
    setTimeout(() => { dots.classList.remove('shake'); code = ''; render(); busy = false; }, 550);
  }

  function press(k) {
    if (busy) return;
    if (k === 'del') code = code.slice(0, -1);
    else if (k === 'hint') msg.textContent = CONFIG.lockHint;
    else if (code.length < LEN) code += k;
    render();
    if (code.length === LEN) check();
  }
  $('#pad').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) press(b.dataset.k); });
  addEventListener('keydown', (e) => {
    if (!$('#lock') || $('#lock').classList.contains('open')) return;
    if (/^\d$/.test(e.key)) { press(e.key); $(`#pad [data-k="${e.key}"]`)?.classList.add('press'); setTimeout(() => $(`#pad [data-k="${e.key}"]`)?.classList.remove('press'), 120); }
    else if (e.key === 'Backspace') press('del');
  });
})();

/* ── boot ── */
let scene;
(async () => {
  try {
    await Promise.race([
      Promise.all([document.fonts.load('120px "Great Vibes"'), document.fonts.load('italic 40px "Cormorant Garamond"')]),
      new Promise((r) => setTimeout(r, 3500)),
    ]);
  } catch (e) { /* fonts optional */ }
  scene = new LoveScene($('#gl'), CONFIG);
  const seal = $('#seal');
  seal.disabled = false;
  $('#gateHint').textContent = 'tap the seal to open';
  document.body.classList.add('ready');
})();

$('#seal').addEventListener('click', () => {
  music.start();
  $('#music').classList.add('on');
  document.body.classList.add('opened');
  $('#seal').classList.add('broken');
  setTimeout(() => {
    $('#gate').classList.add('gone');
    document.body.classList.remove('locked');
    scene?.setShape('galaxy');
    onScroll();
  }, 900);
  setTimeout(() => $('#gate').remove(), 2600);
});

$('#music').addEventListener('click', () => {
  const on = music.toggle();
  $('#music').classList.toggle('on', on);
});

/* ── scroll → shape ── */
let ticking = false;
function onScroll() {
  ticking = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress span').style.transform = `scaleY(${max > 0 ? scrollY / max : 0})`;
  if (!document.body.classList.contains('opened')) return;
  const mid = innerHeight / 2;
  let best = null, bd = Infinity;
  for (const s of $$('[data-shape]')) {
    const r = s.getBoundingClientRect();
    const d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
    if (d < bd) { bd = d; best = s; }
  }
  if (best && scene) scene.setShape(best.dataset.shape);
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) e.target.classList.add('in');
}, { threshold: 0.3 });
const observeAll = () => $$('.chapter, .reveal, .timeline li, .envelope').forEach((el) => io.observe(el));

/* ── loves me, loves me not ── */
(() => {
  const reasons = [...CONFIG.reasons];
  let total = reasons.length + 1;
  if (total % 2 === 0) { reasons.push('…and a hundred more I\'m saving for later.'); total++; }
  const g = $('#petalGroup');
  const NS = 'http://www.w3.org/2000/svg';
  let left = total, idx = 0;
  $('#petalCount').textContent = `${left} petals left`;
  for (let i = 0; i < total; i++) {
    const wrap = document.createElementNS(NS, 'g');
    wrap.classList.add('petal');
    const rot = document.createElementNS(NS, 'g');
    rot.setAttribute('transform', `rotate(${(360 / total) * i} 150 150)`);
    const e = document.createElementNS(NS, 'path');
    e.setAttribute('d', 'M150 140 C 118 118, 120 52, 150 30 C 180 52, 182 118, 150 140 Z');
    e.setAttribute('fill', 'url(#pg)');
    rot.appendChild(e);
    wrap.appendChild(rot);
    wrap.style.setProperty('--d', `${i * 60}ms`);
    g.appendChild(wrap);
    wrap.addEventListener('click', (ev) => {
      if (wrap.classList.contains('gone')) return;
      wrap.classList.add('gone');
      const dir = ev.clientX < innerWidth / 2 ? -1 : 1;
      wrap.animate([
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: `translate(${dir * (60 + Math.random() * 80)}px, 420px) rotate(${dir * (90 + Math.random() * 200)}deg)`, opacity: 0 },
      ], { duration: 1600, easing: 'cubic-bezier(.3,.1,.5,1)', fill: 'forwards' });
      left--;
      const last = left === 0;
      const loves = idx % 2 === 0;
      $('#verdict').innerHTML = last ? 'he loves me ♥' : loves ? 'he loves me' : 'he loves me not… <em>wait, no —</em>';
      $('#reason').textContent = last
        ? 'Of course it ends here. I counted the petals before I planted them.'
        : reasons[idx];
      $('#petalCount').textContent = last ? 'no petals left — only love' : `${left} petal${left === 1 ? '' : 's'} left`;
      const card = $('.reason-card');
      card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
      music.chime(last ? 5 : idx % 3);
      if (last) {
        $('#flower').classList.add('done');
        const r = $('#flowerCenter').getBoundingClientRect();
        burstHearts(r.left + r.width / 2, r.top + r.height / 2, 26);
      }
      idx++;
    });
  }
})();

/* ── open when… letters ── */
(() => {
  $('#envelopes').innerHTML = CONFIG.letters.map((l, i) => `
    <button class="envelope" style="--i:${i}" data-i="${i}">
      <span class="env-back"></span>
      <span class="env-flap"></span>
      <span class="env-seal">♥</span>
      <span class="env-label"><small>open when</small>${esc(l.when)}</span>
    </button>`).join('');
  $$('.envelope').forEach((b) => b.addEventListener('click', () => {
    const l = CONFIG.letters[+b.dataset.i];
    b.classList.add('opened');
    music.chime(2);
    openModal('open when', esc(l.when), esc(l.body), `— ${esc(CONFIG.from)}`);
  }));
})();

/* ── modal ── */
function openModal(eyebrow, title, body, sign) {
  $('#modalEyebrow').innerHTML = eyebrow;
  $('#modalTitle').innerHTML = title;
  $('#modalBody').innerHTML = body;
  $('#modalSign').innerHTML = sign;
  $('#modal').classList.add('show');
  $('#modal').setAttribute('aria-hidden', 'false');
}
function closeModal() {
  $('#modal').classList.remove('show');
  $('#modal').setAttribute('aria-hidden', 'true');
}
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal' || e.target.classList.contains('close')) closeModal(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

/* ── timeline ── */
$('#timeline').innerHTML = CONFIG.story.map((s, i) => `
  <li style="--i:${i}">
    <span class="dot"></span>
    <div class="glass">
      ${s.date ? `<p class="eyebrow">${esc(s.date)}</p>` : ''}
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.text)}</p>
    </div>
  </li>`).join('');

/* ── countdown ── */
(() => {
  const clock = $('#clock');
  const target = CONFIG.weddingDate ? new Date(CONFIG.weddingDate) : null;
  if (!target || isNaN(target)) {
    clock.innerHTML = '<div class="unit inf"><b>∞</b><small>days, and counting</small></div>';
    $('#clockNote').textContent = 'The date is still a secret between our families and the stars — but forever has already started.';
    return;
  }
  $('#clockNote').textContent = target.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  clock.innerHTML = ['days', 'hours', 'minutes', 'seconds'].map((u) => `<div class="unit"><b data-u="${u}">0</b><small>${u}</small></div>`).join('');
  const tick = () => {
    let ms = Math.max(0, target - new Date());
    const d = Math.floor(ms / 864e5); ms -= d * 864e5;
    const hh = Math.floor(ms / 36e5); ms -= hh * 36e5;
    const mm = Math.floor(ms / 6e4); ms -= mm * 6e4;
    const ss = Math.floor(ms / 1e3);
    const v = { days: d, hours: hh, minutes: mm, seconds: ss };
    $$('[data-u]', clock).forEach((b) => (b.textContent = String(v[b.dataset.u]).padStart(2, '0')));
    if (target - new Date() <= 0) $('#clockNote').textContent = 'Today is the day. ♥';
  };
  tick(); setInterval(tick, 1000);
})();

/* ── finale: hold the heart ── */
(() => {
  const btn = $('#hold');
  let holding = false, level = 0, done = false, last = performance.now();
  const down = (e) => { if (done) return; holding = true; btn.classList.add('holding'); btn.setPointerCapture?.(e.pointerId); };
  const up = () => { holding = false; btn.classList.remove('holding'); };
  btn.addEventListener('pointerdown', down);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => btn.addEventListener(ev, up));
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
  $('#finaleName').textContent = CONFIG.her;
  $('#finaleMsg').textContent = CONFIG.finaleMessage;
  $('#finaleSign').textContent = `forever yours, ${CONFIG.from}`;
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!done) {
      level = Math.max(0, Math.min(1, level + (holding ? dt / 2.6 : -dt * 1.2)));
      btn.style.setProperty('--p', level);
      if (scene) scene.hold = level;
      if (level >= 1) finish();
    } else if (scene) scene.hold = Math.max(0, scene.hold - dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  function finish() {
    done = true; holding = false;
    navigator.vibrate?.([30, 60, 30]);
    music.chime(7);
    const r = btn.getBoundingClientRect();
    burstHearts(r.left + r.width / 2, r.top + r.height / 2, 60);
    scene?.setShape('burst');
    $('#finale').classList.add('done');
    setTimeout(() => {
      $('#finale').dataset.shape = 'finale';
      scene?.setShape('finale');
      rainPetals();
    }, 1400);
  }
})();

/* ── secret ── */
(() => {
  let taps = 0;
  $('#secretHeart').addEventListener('click', (e) => {
    taps++;
    burstHearts(e.clientX, e.clientY, 6);
    if (taps === 5) { taps = 0; music.chime(9); openModal('psst…', 'a secret', esc(CONFIG.secretNote), `— ${esc(CONFIG.from)}`); }
  });
})();

/* ── little hearts wherever she taps ── */
const HEARTS = ['♥', '❤', '♡', '✿', '❀'];
function burstHearts(x, y, n = 6) {
  const fx = $('#fx');
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.className = 'fh';
    s.textContent = HEARTS[Math.floor(Math.random() * HEARTS.length)];
    const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * (n > 10 ? 220 : 90);
    s.style.left = x + 'px'; s.style.top = y + 'px';
    s.style.setProperty('--x', `${Math.cos(a) * d}px`);
    s.style.setProperty('--y', `${Math.sin(a) * d - 60}px`);
    s.style.setProperty('--r', `${(Math.random() - 0.5) * 120}deg`);
    s.style.setProperty('--s', 0.6 + Math.random() * 1.1);
    s.style.color = ['#ff4d8d', '#ff9cbd', '#ffd1e0', '#ff2e6e', '#ffc69a'][i % 5];
    fx.appendChild(s);
    setTimeout(() => s.remove(), 1700);
  }
}
addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, a, .modal')) return;
  if (!document.body.classList.contains('opened')) return;
  burstHearts(e.clientX, e.clientY, 4);
});

function rainPetals() {
  const fx = $('#fx');
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('span');
    p.className = 'rain';
    p.style.left = Math.random() * 100 + 'vw';
    p.style.animationDelay = Math.random() * 2.5 + 's';
    p.style.animationDuration = 4 + Math.random() * 4 + 's';
    p.style.setProperty('--r', `${(Math.random() - 0.5) * 720}deg`);
    p.style.setProperty('--dx', `${(Math.random() - 0.5) * 30}vw`);
    fx.appendChild(p);
    setTimeout(() => p.remove(), 9000);
  }
}

observeAll();
onScroll();
