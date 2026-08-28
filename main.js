/* =============================================================
   Portfolio — terminal → HAL → break → CV
   Everything you'd want to tweak lives in CONFIG.
   ============================================================= */

import { initializePongGame } from './pong.js';
import { about, experience, projects, skills } from './cv.js';

const CONFIG = {
  // the line. get it right — the people who like this gag will know.
  // it lands harder with the visitor's own name in it.
  halLine: (name) => `I'm sorry, ${name}. I'm afraid I can't do that.`,

  // the terminal wants to know who it's talking to before it lets you in
  login: {
    label: 'Enter your name:',
    checking: 'authenticating',
    greeting: (name) => `identity confirmed — welcome, ${name}`,
    // for the visitor who just hits enter on an empty prompt
    fallbackName: 'Dave',
    maxLength: 24,
  },

  // what the terminal says as it dies
  deathNotice: [
    'FATAL: agent process terminated by HAL-9000',
    'display subsystem: PHYSICAL DAMAGE DETECTED',
    'falling back to static content…',
  ],

  boot: [
    { text: 'SIRIUS CYBERNETICS CORP.  CRT-9000 SERIES', cls: 'dim',   pause: 220 },
    { text: '64K RAM SYSTEM   38911 BASIC BYTES FREE',    cls: 'dim',   pause: 260 },
    { text: '' },
    { text: 'mounting /home/martin ............ ok',      cls: 'dim',   pause: 120 },
    { text: 'loading portfolio.db ............. ok',      cls: 'dim',   pause: 120 },
    { text: 'starting agent daemon ........... ok',       cls: 'dim',   pause: 300 },
    { text: '' },
  ],

  // seconds the visitor watches before the payoff. keep it tight.
  timing: {
    typeChar:     16,   // ms per character, boot text
    typeCharHal:  55,   // ms per character, HAL speaking (slower, deliberate)
    thinking:     1100, // fake "processing" beat
    halAppear:    1200, // eye fades in
    halHold:      1500, // silence after the line lands
    breakHold:    1700, // glitch before the CV appears
    photoOn:       620, // CRT striking — must match .crt-on in the stylesheet
    photoHold:    1000, // the face, held
    photoOff:      700, // collapse to a line, then a dot — matches .crt-off
  },
};

const STORAGE_KEY = 'portfolio.terminalBroken';

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const el = {
  monitor:   document.getElementById('monitor'),
  screen:    document.getElementById('screen'),
  terminal:  document.getElementById('terminal'),
  scroll:    document.getElementById('termScroll'),
  out:       document.getElementById('termOut'),
  box:       document.getElementById('promptBox'),
  input:     document.getElementById('promptInput'),
  hint:      document.getElementById('promptHint'),
  hal:       document.getElementById('hal'),
  photo:     document.getElementById('photo'),
  photoArt:  document.getElementById('photoArt'),
  portrait:  document.querySelector('.portrait'),
  halLine:   document.getElementById('halLine'),
  site:      document.getElementById('site'),
  skip:      document.getElementById('skip'),
  reboot:    document.getElementById('reboot'),
  play:      document.getElementById('play'),
  pongError: document.getElementById('pong-error'),
  pongContainer: document.getElementById('pong-container'),
  pongErrorText: document.getElementById('pong-error-text'),
  pongErrorGoBack: document.getElementById('pong-err-go-back'),
  aboutText:  document.getElementById('aboutText'),
  experience: document.getElementById('experienceList'),
  skills:     document.getElementById('skillsList'),
  projects:   document.getElementById('projectList'),
  projectsBlock: document.getElementById('projects'),
};

/* ---------- tiny helpers ---------- */

const sleep = (ms) => new Promise((r) => setTimeout(r, REDUCED ? Math.min(ms, 260) : ms));

function line(text = '', cls = '') {
  const div = document.createElement('div');
  if (cls) div.className = cls;
  div.textContent = text;
  el.out.appendChild(div);
  el.scroll.scrollTop = el.scroll.scrollHeight;
  return div;
}

async function typeInto(node, text, speed) {
  if (REDUCED) { node.textContent = text; return; }
  for (const ch of text) {
    if (state.skipped) { node.textContent = text; return; }
    node.textContent += ch;
    el.scroll.scrollTop = el.scroll.scrollHeight;
    // slight jitter so it doesn't feel metronomic
    await sleep(speed + (Math.random() * speed * 0.8 - speed * 0.4));
  }
}

/* ---------- state ---------- */

const state = {
  phase: 'boot',   // boot | login | idle | thinking | hal | breaking | broken
  value: '',
  user: '',
  skipped: false,
  // set while the login prompt is waiting, so esc can unwind it
  resolveLogin: null,
};

/* =============================================================
   1. BOOT
   ============================================================= */

async function boot() {
  showSkip(true);

  for (const l of CONFIG.boot) {
    if (state.skipped) break;
    const node = line('', l.cls || '');
    await typeInto(node, l.text, CONFIG.timing.typeChar);
    await sleep(l.pause || 60);
  }

  if (!state.skipped) {
    state.user = await loginPrompt();
    await banner(state.user);
  }

  // esc during boot or login already revealed the site — don't put the
  // prompt back on top of it
  if (state.skipped) return;

  el.box.hidden = false;
  el.hint.hidden = false;
  state.phase = 'idle';
  showSkip(false);
  focusPrompt();
}

async function banner(name) {
  const box = document.createElement('div');
  box.className = 'banner';
  box.innerHTML =
    '<div><span class="accent">✻</span> Welcome to <span class="accent">Martin\'s terminal</span></div>' +
    '<div>&nbsp;</div>' +
    '<div class="dim">  ask me anything about my work</div>' +
    '<div class="dim">  logged in as <span class="who"></span></div>' +
    '<div class="dim">  cwd: /home/martin/portfolio</div>';
  // textContent, not innerHTML — the name came from the visitor
  box.querySelector('.who').textContent = name;
  el.out.appendChild(box);
  await sleep(400);
}

/* =============================================================
   1b. LOGIN — who are you?
   ============================================================= */

// names, not shell arguments. this value ends up in HAL's mouth.
function sanitizeName(raw) {
  return raw
    .replace(/\s+/g, ' ')
    .replace(/[^\p{L}\p{N} .'’_-]/gu, '')
    .trim()
    .slice(0, CONFIG.login.maxLength);
}

function loginPrompt() {
  return new Promise((resolve) => {
    const row = line('', 'login-row');
    row.innerHTML =
      '<span class="login-label"></span> ' +
      '<span class="login-value"></span><span class="cursor"></span>';
    row.querySelector('.login-label').textContent = CONFIG.login.label;

    const valueNode  = row.querySelector('.login-value');
    const cursorNode = row.querySelector('.cursor');

    state.phase = 'login';
    field.value = '';
    field.maxLength = CONFIG.login.maxLength;
    field.setAttribute('aria-label', 'Type your name and press enter to log in');
    field.focus({ preventScroll: true });

    const onInput = () => { valueNode.textContent = field.value; };

    const cleanup = (name) => {
      field.removeEventListener('input', onInput);
      field.removeEventListener('keydown', onKeydown);
      state.resolveLogin = null;
      cursorNode.remove();
      valueNode.textContent = name;
      // hand the field back to the ask-anything prompt
      field.value = '';
      field.maxLength = 140;
      field.setAttribute('aria-label', 'Ask anything');
    };

    const onKeydown = async (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      // an empty login is its own reward
      const name = sanitizeName(field.value) || CONFIG.login.fallbackName;
      cleanup(name);
      await authenticating(name);
      resolve(name);
    };

    field.addEventListener('input', onInput);
    field.addEventListener('keydown', onKeydown);

    // if esc skips the intro, unwind rather than leaving boot() hanging
    state.resolveLogin = () => {
      const name = sanitizeName(field.value) || CONFIG.login.fallbackName;
      cleanup(name);
      resolve(name);
    };
  });
}

async function authenticating(name) {
  const node = line('', 'dim');
  await typeInto(node, `${CONFIG.login.checking} `, CONFIG.timing.typeChar);
  for (let i = 0; i < 10 && !state.skipped; i++) {
    node.textContent += '.';
    await sleep(70);
  }
  node.textContent += ' ok';
  await sleep(200);
  if (!state.skipped) line(CONFIG.login.greeting(name), 'user');
  await sleep(400);
}

/* =============================================================
   2. INPUT
   ============================================================= */

// a real (invisible) input keeps mobile keyboards and IME working
const field = document.createElement('input');
field.className = 'ghost-field';
field.setAttribute('autocomplete', 'off');
field.setAttribute('autocorrect', 'off');
field.setAttribute('autocapitalize', 'off');
field.setAttribute('spellcheck', 'false');
field.setAttribute('aria-label', 'Ask anything');
field.maxLength = 140;
document.body.appendChild(field);

function focusPrompt() {
  if (state.phase !== 'idle' && state.phase !== 'login') return;
  field.focus({ preventScroll: true });
  if (state.phase === 'idle') el.box.classList.add('focused');
}

field.addEventListener('blur', () => el.box.classList.remove('focused'));

field.addEventListener('input', () => {
  // the login prompt owns the field while it's up
  if (state.phase === 'login') return;
  if (state.phase !== 'idle') { field.value = ''; return; }
  state.value = field.value;
  el.input.textContent = state.value;
  el.box.classList.toggle('typed', state.value.length > 0);
});

field.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || state.phase !== 'idle') return;
  e.preventDefault();
  const q = state.value.trim();
  if (!q) return;          // an empty enter doesn't wake HAL
  submit(q);
});

// clicking anywhere on the screen puts you back in the prompt
el.screen.addEventListener('mousedown', (e) => {
  if ((state.phase === 'idle' || state.phase === 'login') && !e.target.closest('a, button')) {
    e.preventDefault();
    focusPrompt();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && ['boot', 'login', 'thinking', 'hal', 'breaking'].includes(state.phase)) {
    state.skipped = true;
    skipToBroken();
  }
  // start typing anywhere and you're in the prompt
  if ((state.phase === 'idle' || state.phase === 'login') && document.activeElement !== field &&
      e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
    focusPrompt();
  }
});

/* =============================================================
   3. THE REFUSAL
   ============================================================= */

async function submit(question) {
  state.phase = 'thinking';
  field.blur();
  el.box.hidden = true;
  el.hint.hidden = true;
  showSkip(true);

  // echo it back the way a terminal would
  const echo = line('', 'user');
  echo.textContent = '> ' + question;
  await sleep(220);

  await thinkingBeat();

  await halScene(question);
}

async function thinkingBeat() {
  const node = line('', 'dim');
  const frames = ['✻', '✽', '✻', '✢', '·', '✢'];
  const started = Date.now();
  let i = 0;

  while (Date.now() - started < CONFIG.timing.thinking && !state.skipped) {
    const secs = ((Date.now() - started) / 1000).toFixed(0);
    node.textContent = `${frames[i++ % frames.length]} Interpreting… (${secs}s · esc to interrupt)`;
    await sleep(120);
  }
  node.remove();
}

async function halScene(question) {
  state.phase = 'hal';

  // HAL repeats the request back before denying it — that's the unnerving part
  const shown = question.length > 66 ? question.slice(0, 63).trimEnd() + '…' : question;

  el.halLine.innerHTML =
    '<span class="hal-echo"></span><span class="hal-say"></span>';
  const echoNode = el.halLine.querySelector('.hal-echo');
  const sayNode  = el.halLine.querySelector('.hal-say');

  el.monitor.classList.add('is-hal');
  await sleep(CONFIG.timing.halAppear);
  if (state.skipped) return;

  echoNode.textContent = `“${shown}”`;
  await sleep(900);
  if (state.skipped) return;

  const name = state.user || CONFIG.login.fallbackName;
  await typeInto(sayNode, CONFIG.halLine(name), CONFIG.timing.typeCharHal);
  await sleep(CONFIG.timing.halHold);
  if (state.skipped) return;

  await breakScreen();
}

/* =============================================================
   4. THE BREAK
   ============================================================= */

async function breakScreen() {
  state.phase = 'breaking';
  el.monitor.classList.add('is-breaking');

  await sleep(700);
  el.monitor.classList.remove('is-hal');

  // last words from the dying terminal
  el.out.innerHTML = '';
  el.box.hidden = true;
  el.hint.hidden = true;
  for (const t of CONFIG.deathNotice) {
    line(t, 'err');
    await sleep(140);
  }

  await sleep(CONFIG.timing.breakHold);

  await profileFlash();

  revealSite();
}

/* The tube finds one last thing to display before it gives up. */
async function profileFlash() {
  if (state.skipped || !el.portrait) return;

  // single source of truth: the same art the portfolio header uses
  el.photoArt.textContent = el.portrait.textContent;
  el.photo.hidden = false;

  el.photo.classList.add('crt-on');
  await sleep(CONFIG.timing.photoOn);
  if (state.skipped) return;

  await sleep(CONFIG.timing.photoHold);
  if (state.skipped) return;

  el.photo.classList.remove('crt-on');
  el.photo.classList.add('crt-off');
  await sleep(CONFIG.timing.photoOff);
}

function revealSite() {
  state.phase = 'broken';
  el.monitor.classList.remove('is-hal', 'is-breaking');
  el.monitor.classList.add('is-broken');
  el.terminal.hidden = true;
  el.hal.hidden = true;
  // clear the flash whether it finished or esc cut it short
  el.photo.hidden = true;
  el.photo.classList.remove('crt-on', 'crt-off');
  el.site.hidden = false;
  el.site.focus?.({ preventScroll: true });
  showSkip(false);
  try { localStorage.setItem(STORAGE_KEY, '1'); } catch {}
}

function skipToBroken() {
  // let a waiting login prompt settle so boot() can finish unwinding
  state.resolveLogin?.();
  el.halLine.textContent = '';
  revealSite();
}

function showSkip(on) {
  el.skip.hidden = !on;
}

/* =============================================================
   5. REBOOT — for the visitor who wants to show someone
   ============================================================= */

el.reboot.addEventListener('click', () => {
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
  location.reload();
});

el.play.addEventListener('click', () => {
  el.site.hidden = true;
  el.pongContainer.hidden = false;

  const rect = el.screen.getBoundingClientRect();

  const canvas = document.getElementById('pong');
  canvas.hidden = false;
  canvas.height = rect.height;
  canvas.width = rect.width;

  try {
    function exit() {
      el.site.hidden = false;
      el.pongContainer.hidden = true;
      el.pongError.hidden = true;
      canvas.hidden = true;
    }

    initializePongGame(canvas, exit);
  } catch (err) {
    if (err && err.message) {
      console.log('Err message: ', err.message);
    }
    el.pongError.hidden = false;
    el.pongErrorText.innerHTML = err.message;
  }
});

el.pongErrorGoBack.addEventListener('click', () => {
  el.site.hidden = false;
  el.pongContainer.hidden = true;
  el.pongError.hidden = true;
  el.pongErrorText.innerHTML = "";
});

/* =============================================================
   6. THE CV — rendered from cv.js into the portfolio layer
   ============================================================= */

function renderCV() {
  el.aboutText.textContent = about;

  for (const job of experience) {
    const wrap = document.createElement('div');
    wrap.className = 'job';

    const head = document.createElement('div');
    head.className = 'job-head';

    const role = document.createElement('h3');
    role.textContent = job.role;

    const meta = document.createElement('span');
    meta.className = 'job-meta';
    meta.textContent = `${job.company} · ${job.period}`;

    head.append(role, meta);

    const list = document.createElement('ul');
    for (const highlight of job.highlights) {
      const item = document.createElement('li');
      item.textContent = highlight;
      list.appendChild(item);
    }

    const stack = document.createElement('p');
    stack.className = 'stack';
    stack.textContent = job.stack.join(' · ');

    wrap.append(head, list, stack);
    el.experience.appendChild(wrap);
  }

  for (const project of projects) {
    const card = document.createElement('article');
    card.className = 'card';

    // a screenshot is optional — without one the card is just text
    if (project.preview) {
      const shot = document.createElement('div');
      shot.className = 'card-preview';
      const img = document.createElement('img');
      img.src = project.preview;
      img.alt = `${project.title} screenshot`;
      img.loading = 'lazy';
      // a missing file shouldn't leave a broken-image box on the tube
      img.addEventListener('error', () => shot.remove());
      shot.appendChild(img);
      card.appendChild(shot);
    }

    const title = document.createElement('h3');
    title.textContent = project.title;

    const description = document.createElement('p');
    description.textContent = project.description;

    const links = document.createElement('p');
    links.className = 'links';
    const link = document.createElement('a');
    link.href = project.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Visit ↗';
    links.appendChild(link);

    card.append(title, description, links);
    el.projects.appendChild(card);
  }

  // nothing to show beats an empty heading
  el.projectsBlock.hidden = projects.length === 0;

  for (const group of skills) {
    const entry = document.createElement('div');
    entry.className = 'skill-entry';

    const key = document.createElement('span');
    key.className = 'skill-key';
    key.textContent = group.key;

    const items = document.createElement('p');
    items.textContent = group.items.join(', ');

    entry.append(key, items);
    el.skills.appendChild(entry);
  }
}

renderCV();

/* =============================================================
   7. START
   ============================================================= */

let alreadyBroken = false;
try { alreadyBroken = localStorage.getItem(STORAGE_KEY) === '1'; } catch {}

if (alreadyBroken) {
  // returning visitor: they've seen the joke. straight to the work.
  el.monitor.classList.add('is-broken');
  el.terminal.hidden = true;
  el.hal.hidden = true;
  el.site.hidden = false;
  state.phase = 'broken';
} else {
  boot();
}
