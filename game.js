// Tik-Tak Academy – logika gry
const ROUNDS = 5; // ile poprawnych odpowiedzi kończy etap

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[rnd(0, arr.length - 1)];
const fmt = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
const shuffle = (arr) => arr.sort(() => Math.random() - 0.5);

const STAGES = [
  {
    id: 'hours',
    icon: '🔴',
    name: 'Godziny',
    desc: 'Krótka wskazówka',
    lesson: `
      <p><b class="red">Krótka, czerwona wskazówka</b> pokazuje <b>godzinę</b>.</p>
      <p>Na tarczy jest 12 cyfr: od 1 do 12. Na którą cyfrę wskazuje krótka wskazówka – taka jest godzina.</p>
      <p>Gdy <b class="blue">długa wskazówka</b> stoi prosto na 12, mówimy, że jest godzina <b>równo</b>, np. <b>3:00</b>.</p>
      <p>👉 Przesuń palcem lub myszką czerwoną wskazówkę i zobacz, która to godzina!</p>`,
    hint: 'Przeciągnij krótką, czerwoną wskazówkę.',
    demo: { interactive: 'hour', showMinuteLabels: false, start: [3, 0] },
    readout: ({ h }) => `Jest godzina <b>${h}:00</b>`,
  },
  {
    id: 'minutes',
    icon: '🔵',
    name: 'Minuty',
    desc: 'Długa wskazówka',
    lesson: `
      <p><b class="blue">Długa, niebieska wskazówka</b> pokazuje <b>minuty</b>.</p>
      <p>Całe kółko to <b>60 minut</b>. Każda cyfra na tarczy to <b>5 minut więcej</b>, więc liczymy co 5:</p>
      <p class="count">1 → 5 &nbsp; 2 → 10 &nbsp; 3 → 15 &nbsp; 4 → 20 &nbsp; 6 → 30 …</p>
      <p>Małe liczby na zewnątrz tarczy podpowiadają, ile to minut.</p>
      <p>15 minut to <b>kwadrans</b>, a 30 minut to <b>pół godziny</b>.</p>
      <p>👉 Przesuń niebieską wskazówkę!</p>`,
    hint: 'Przeciągnij długą, niebieską wskazówkę.',
    demo: { interactive: 'minute', showHour: false, showMinuteLabels: true, start: [12, 15] },
    readout: ({ m }) => `<b>${m}</b> minut`,
  },
  {
    id: 'both',
    icon: '🟣',
    name: 'Godziny i minuty',
    desc: 'Obie wskazówki naraz',
    lesson: `
      <p>Teraz czytamy <b>obie wskazówki</b>:</p>
      <p>1️⃣ Najpierw <b class="red">krótka</b> – to godzina. Jeśli stoi <b>pomiędzy</b> dwiema cyframi, bierzemy tę <b>mniejszą</b> – tę, którą już minęła.</p>
      <p>2️⃣ Potem <b class="blue">długa</b> – to minuty (liczymy co 5).</p>
      <p>3️⃣ Zapisujemy razem: <b>godzina : minuty</b>, np. <b>4:25</b>.</p>
      <p>👉 Przesuń wskazówki. Blisko środka łapiesz krótką, przy brzegu – długą.</p>`,
    hint: 'Gdy długa obiegnie całe kółko, krótka przesunie się o jedną cyfrę.',
    demo: { interactive: 'both', showMinuteLabels: true, start: [4, 25] },
    readout: ({ h, m }) => `Jest <b>${fmt(h, m)}</b>`,
  },
  {
    id: 'challenge',
    icon: '🎲',
    name: 'Wyzwanie',
    desc: 'Losowe godziny',
  },
];

// ---------- zapis postępów ----------
const SAVE_KEY = 'tiktak-stars';
const loadStars = () => { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch { return {}; } };
const saveStars = (id, n) => {
  const s = loadStars();
  s[id] = Math.max(s[id] || 0, n);
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch {}
};

// ---------- tryb trudniejszy (bez podpisów 5, 10, 15… przy minutach) ----------
const HARD_KEY = 'tiktak-hard';
let hardMode = (() => { try { return localStorage.getItem(HARD_KEY) === '1'; } catch { return false; } })();
document.querySelectorAll('.hard-toggle').forEach((cb) => {
  cb.checked = hardMode;
  cb.addEventListener('change', () => {
    hardMode = cb.checked;
    try { localStorage.setItem(HARD_KEY, hardMode ? '1' : '0'); } catch {}
    document.querySelectorAll('.hard-toggle').forEach((o) => { o.checked = hardMode; });
    if (game) practiceClock.setOptions({ showMinuteLabels: minuteLabelsFor(game.stage) });
  });
});
const minuteLabelsFor = (stageId) => stageId !== 'hours' && !hardMode;

// ---------- ekrany ----------
function show(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
  if (id === 'menu') renderMenu();
  window.scrollTo(0, 0);
}
document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => show(b.dataset.go)));

function renderMenu() {
  const stars = loadStars();
  const list = document.getElementById('stage-list');
  list.innerHTML = '';
  STAGES.forEach((st, i) => {
    const b = document.createElement('button');
    b.className = 'stage-card';
    const s = st.id === 'challenge'
      ? (stars.challenge ? `Rekord: ${stars.challenge} ⭐` : '')
      : '⭐'.repeat(stars[st.id] || 0) + '☆'.repeat(3 - (stars[st.id] || 0));
    b.innerHTML = `<span class="stage-icon">${st.icon}</span>
      <span class="stage-num">Etap ${i + 1}</span>
      <span class="stage-name">${st.name}</span>
      <span class="stage-desc">${st.desc}</span>
      <span class="stage-stars">${s}</span>`;
    b.addEventListener('click', () => (st.id === 'challenge' ? startChallenge() : openLesson(i)));
    list.appendChild(b);
  });
}

// ---------- lekcja ----------
const lessonClock = createClock(document.getElementById('lesson-clock'), {
  onChange: (t) => updateReadout(t),
});
let currentStage = 0;

function updateReadout(t) {
  document.getElementById('lesson-readout').innerHTML = STAGES[currentStage].readout(t);
}

function openLesson(i) {
  currentStage = i;
  const st = STAGES[i];
  document.getElementById('lesson-title').textContent = `Etap ${i + 1}: ${st.name}`;
  document.getElementById('lesson-text').innerHTML = st.lesson;
  document.getElementById('lesson-hint').textContent = st.hint;
  lessonClock.setOptions({ showHour: true, showMinute: true, ...st.demo });
  lessonClock.set(...st.demo.start);
  updateReadout(lessonClock.get());
  show('lesson');
}
document.getElementById('start-practice').addEventListener('click', () => startPractice(currentStage));

// ---------- ćwiczenia ----------
const practiceClock = createClock(document.getElementById('practice-clock'));
const $q = document.getElementById('question');
const $answers = document.getElementById('answers');
const $feedback = document.getElementById('feedback');
const $progress = document.getElementById('progress');

let game = null; // { stage, correct, mistakes, target, kind, challenge, mode, score, locked }

function randomTarget(stageId) {
  if (stageId === 'hours') return { h: rnd(1, 12), m: 0 };
  if (stageId === 'minutes') return { h: 12, m: rnd(0, 11) * 5 };
  return { h: rnd(1, 12), m: rnd(0, 11) * 5 };
}
const sameTime = (a, b) => a.h === b.h && a.m === b.m;
const label = (stageId, t) =>
  stageId === 'hours' ? `${t.h}:00` : stageId === 'minutes' ? `${t.m} minut` : fmt(t.h, t.m);

function startPractice(i) {
  game = { stage: STAGES[i].id, stageIndex: i, correct: 0, mistakes: 0, challenge: false };
  document.getElementById('practice-title').textContent = `Etap ${i + 1}: ${STAGES[i].name} – ćwiczenia`;
  document.getElementById('challenge-bar').classList.add('hidden');
  document.getElementById('practice-switch').classList.toggle('hidden', game.stage === 'hours');
  $progress.classList.remove('hidden');
  show('practice');
  nextQuestion();
}

function startChallenge() {
  game = { stage: 'challenge', stageIndex: 3, challenge: true, mode: game?.mode || 'mix', score: 0 };
  document.getElementById('practice-title').textContent = 'Wyzwanie 🎲';
  document.getElementById('challenge-bar').classList.remove('hidden');
  document.getElementById('practice-switch').classList.remove('hidden');
  $progress.classList.add('hidden');
  updateModeButtons();
  document.getElementById('score').textContent = 0;
  show('practice');
  nextQuestion();
}

document.querySelectorAll('.mode').forEach((b) => b.addEventListener('click', () => {
  game.mode = b.dataset.mode;
  updateModeButtons();
  nextQuestion();
}));
function updateModeButtons() {
  document.querySelectorAll('.mode').forEach((b) => b.classList.toggle('on', b.dataset.mode === game.mode));
}

function renderProgress() {
  $progress.innerHTML = '';
  for (let i = 0; i < ROUNDS; i++) {
    const d = document.createElement('span');
    d.className = 'dot' + (i < game.correct ? ' full' : '');
    $progress.appendChild(d);
  }
}

function nextQuestion() {
  game.locked = false;
  $feedback.textContent = '';
  $feedback.className = 'feedback';
  $answers.innerHTML = '';
  const st = game.stage;
  const target = randomTarget(st);
  game.target = target;

  const clockOpts = {
    showHour: st !== 'minutes',
    showMinute: true,
    showMinuteLabels: minuteLabelsFor(st),
    interactive: false,
  };

  let kind;
  if (game.challenge) kind = game.mode === 'mix' ? pick(['set', 'type']) : game.mode;
  else kind = pick(['choose', 'choose', 'set']);
  game.kind = kind;

  if (kind === 'set') {
    const handMode = st === 'hours' ? 'hour' : st === 'minutes' ? 'minute' : 'both';
    practiceClock.setOptions({ ...clockOpts, interactive: handMode });
    // start z innej godziny niż docelowa
    let start;
    do { start = randomTarget(st); } while (sameTime(start, target));
    if (st === 'hours') start.m = 0;
    practiceClock.set(start.h, start.m);
    const what = st === 'hours' ? 'krótką wskazówkę na godzinę' : st === 'minutes' ? 'długą wskazówkę na' : 'zegar na godzinę';
    $q.innerHTML = `Ustaw ${what} <span class="target">${label(st === 'challenge' ? 'both' : st, target)}</span>`;
    const btn = button('✔ Sprawdź', 'big primary', () => checkSet());
    $answers.appendChild(btn);
  } else if (kind === 'type') {
    practiceClock.setOptions(clockOpts);
    practiceClock.set(target.h, target.m);
    $q.textContent = 'Jaka jest godzina? Wpisz ją w okienko (np. 3:15).';
    const form = document.createElement('form');
    form.className = 'type-form';
    form.innerHTML = `<input id="time-input" inputmode="numeric" autocomplete="off" placeholder="_:__" maxlength="5">
      <button class="big primary" type="submit">✔ Sprawdź</button>`;
    form.addEventListener('submit', (e) => { e.preventDefault(); checkTyped(form.querySelector('input').value); });
    $answers.appendChild(form);
    setTimeout(() => form.querySelector('input').focus(), 50);
  } else {
    practiceClock.setOptions(clockOpts);
    practiceClock.set(target.h, target.m);
    $q.textContent = st === 'minutes' ? 'Ile minut pokazuje długa wskazówka?' : 'Która jest godzina?';
    const options = [target];
    let guard = 0;
    while (options.length < 3 && guard++ < 100) {
      const o = distractor(st, target);
      if (!options.some((x) => sameTime(x, o))) options.push(o);
    }
    shuffle(options).forEach((o) => {
      $answers.appendChild(button(label(st, o), 'big option', (ev) => checkChoice(o, ev.currentTarget)));
    });
  }
  if (!game.challenge) renderProgress();
}

// podobne, ale błędne odpowiedzi (typowe pomyłki dzieci)
function distractor(st, t) {
  if (st === 'hours') return { h: pick([t.h % 12 + 1, (t.h + 10) % 12 + 1, rnd(1, 12)]), m: 0 };
  if (st === 'minutes') {
    const asNumber = t.m / 5 || 12; // dziecko odczytuje cyfrę zamiast minut
    return { h: 12, m: pick([asNumber % 60, (t.m + 5) % 60, (t.m + 55) % 60, rnd(0, 11) * 5]) };
  }
  return pick([
    { h: t.h % 12 + 1, m: t.m },                // godzina za dużo
    { h: t.h, m: (t.m + pick([5, 10, 55])) % 60 },
    { h: t.m / 5 || 12, m: ((t.h % 12) * 5) },   // zamienione wskazówki
    randomTarget('both'),
  ]);
}

function button(text, cls, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.textContent = text;
  b.addEventListener('click', onClick);
  return b;
}

function checkChoice(o, btn) {
  if (game.locked) return;
  if (sameTime(o, game.target)) { btn.classList.add('good'); success(); }
  else { btn.classList.add('bad'); btn.disabled = true; fail(hintFor(o)); }
}

function checkSet() {
  if (game.locked) return;
  const cur = practiceClock.get();
  const t = game.target;
  const st = game.stage;
  const ok = st === 'hours' ? cur.h === t.h : st === 'minutes' ? cur.m === t.m : sameTime(cur, t);
  if (ok) success();
  else fail(hintFor(cur));
}

function parseTime(str) {
  const s = str.trim().replace(/[.,;\- ]/g, ':');
  let m = s.match(/^(\d{1,2}):(\d{1,2})$/) || s.match(/^(\d{1,2})(\d{2})$/);
  if (m) return { h: +m[1], m: +m[2] };
  m = s.match(/^(\d{1,2})$/);
  if (m) return { h: +m[1], m: 0 };
  return null;
}

function checkTyped(value) {
  if (game.locked) return;
  const p = parseTime(value);
  if (!p || p.h > 24 || p.m > 59) { fail('Wpisz godzinę tak: <b>3:15</b> (godzina, dwukropek, minuty).'); return; }
  const h12 = p.h % 12 || 12; // 15:30 też jest dobrą odpowiedzią dla 3:30
  if (sameTime({ h: h12, m: p.m }, game.target)) success();
  else fail(hintFor({ h: h12, m: p.m }));
}

function hintFor(given) {
  const t = game.target;
  const st = game.stage;
  if (st !== 'minutes' && given.h !== t.h) {
    return t.m === 0
      ? `Spójrz na <b class="red">krótką</b> wskazówkę – na którą cyfrę pokazuje?`
      : `Spójrz na <b class="red">krótką</b> wskazówkę. Stoi między dwiema cyframi – weź mniejszą.`;
  }
  if (given.m !== t.m) return `Spójrz na <b class="blue">długą</b> wskazówkę i policz co 5: 5, 10, 15…`;
  return 'Spróbuj jeszcze raz!';
}

const PRAISE = ['Brawo! 🎉', 'Super! ⭐', 'Świetnie! 👏', 'Doskonale! 🌟', 'Tak jest! 💪'];

function success() {
  game.locked = true;
  practiceClock.setOptions({ interactive: false });
  $feedback.innerHTML = `${pick(PRAISE)} To <b>${label(game.stage === 'challenge' ? 'both' : game.stage, game.target)}</b>.`;
  $feedback.className = 'feedback good';
  if (game.challenge) {
    game.score++;
    document.getElementById('score').textContent = game.score;
    saveStars('challenge', game.score);
    $answers.innerHTML = '';
    $answers.appendChild(button('🎲 Losuj następną', 'big primary', nextQuestion));
    return;
  }
  game.correct++;
  renderProgress();
  setTimeout(() => (game.correct >= ROUNDS ? finishStage() : nextQuestion()), 1300);
}

function fail(msg) {
  if (!game.challenge) game.mistakes++;
  $feedback.innerHTML = `Jeszcze nie 🙂 ${msg}`;
  $feedback.className = 'feedback bad';
}

function finishStage() {
  const stars = game.mistakes === 0 ? 3 : game.mistakes <= 2 ? 2 : 1;
  saveStars(game.stage, stars);
  const i = game.stageIndex;
  document.getElementById('done-text').textContent = `Etap ${i + 1} (${STAGES[i].name}) ukończony!`;
  document.getElementById('done-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  const next = document.getElementById('done-next');
  next.textContent = i + 1 < 3 ? `Etap ${i + 2}: ${STAGES[i + 1].name} ▶` : 'Wyzwanie 🎲 ▶';
  next.onclick = () => (i + 1 < 3 ? openLesson(i + 1) : startChallenge());
  show('done');
}

renderMenu();
