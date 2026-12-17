// Tarcza zegara w SVG z przeciąganymi wskazówkami.
// h: 1–12, m: 0–59.
function createClock(container, options = {}) {
  const NS = 'http://www.w3.org/2000/svg';
  const opts = Object.assign({
    interactive: false,      // false | 'hour' | 'minute' | 'both'
    showHour: true,
    showMinute: true,
    showMinuteLabels: false, // podpisy 5, 10, 15... na zewnątrz tarczy
    snap: 5,                 // co ile minut skacze długa wskazówka
    onChange: null,
  }, options);
  const state = { h: 12, m: 0 };

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '-128 -128 256 256');
  svg.classList.add('clock');
  const mk = (tag, attrs, parent = svg) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  };
  const pos = (deg, r) => {
    const a = (deg - 90) * Math.PI / 180;
    return [Math.cos(a) * r, Math.sin(a) * r];
  };

  mk('circle', { r: 102, class: 'rim' });
  mk('circle', { r: 96, class: 'face' });
  for (let i = 0; i < 60; i++) {
    const big = i % 5 === 0;
    const [x1, y1] = pos(i * 6, big ? 84 : 89);
    const [x2, y2] = pos(i * 6, 93);
    mk('line', { x1, y1, x2, y2, class: big ? 'tick big' : 'tick' });
  }
  for (let n = 1; n <= 12; n++) {
    const [x, y] = pos(n * 30, 70);
    const t = mk('text', { x, y, class: 'num' });
    t.textContent = n;
  }
  const mLabels = mk('g', { class: 'mlabels' });
  for (let n = 1; n <= 12; n++) {
    const [x, y] = pos(n * 30, 116);
    const t = mk('text', { x, y, class: 'mlabel' }, mLabels);
    t.textContent = n === 12 ? '0' : n * 5;
  }

  const hourG = mk('g', { class: 'hand hour' });
  mk('line', { x1: 0, y1: 10, x2: 0, y2: -48 }, hourG);
  const minG = mk('g', { class: 'hand minute' });
  mk('line', { x1: 0, y1: 14, x2: 0, y2: -80 }, minG);
  mk('circle', { r: 7, class: 'pin' });

  container.innerHTML = '';
  container.appendChild(svg);

  function render() {
    hourG.style.display = opts.showHour ? '' : 'none';
    minG.style.display = opts.showMinute ? '' : 'none';
    mLabels.style.display = opts.showMinuteLabels ? '' : 'none';
    const ha = (state.h % 12) * 30 + state.m * 0.5;
    hourG.setAttribute('transform', `rotate(${ha})`);
    minG.setAttribute('transform', `rotate(${state.m * 6})`);
    svg.classList.toggle('interactive', !!opts.interactive);
    hourG.classList.toggle('grab', opts.interactive === 'hour' || opts.interactive === 'both');
    minG.classList.toggle('grab', opts.interactive === 'minute' || opts.interactive === 'both');
  }

  // --- przeciąganie ---
  let dragging = null;
  function pointInfo(e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const angle = (Math.atan2(p.x, -p.y) * 180 / Math.PI + 360) % 360;
    return { angle, r: Math.hypot(p.x, p.y) };
  }
  function moveTo(which, angle) {
    if (which === 'minute') {
      const step = opts.snap || 1;
      let m = Math.round(angle / 6 / step) * step % 60;
      const prev = state.m;
      // przejście przez 12 przesuwa godzinę, jak w prawdziwym zegarze
      if (prev >= 45 && m < 15) state.h = state.h % 12 + 1;
      else if (prev < 15 && m >= 45) state.h = (state.h + 10) % 12 + 1;
      state.m = m;
    } else {
      let h = Math.round((angle - state.m * 0.5) / 30);
      h = ((h % 12) + 12) % 12;
      state.h = h === 0 ? 12 : h;
    }
    render();
    if (opts.onChange) opts.onChange(get());
  }
  svg.addEventListener('pointerdown', (e) => {
    if (!opts.interactive) return;
    const { angle, r } = pointInfo(e);
    if (opts.interactive === 'both') {
      // blisko środka = krótka wskazówka, dalej = długa
      dragging = r < 55 ? 'hour' : 'minute';
    } else {
      dragging = opts.interactive;
    }
    svg.setPointerCapture(e.pointerId);
    moveTo(dragging, angle);
    e.preventDefault();
  });
  svg.addEventListener('pointermove', (e) => {
    if (dragging) moveTo(dragging, pointInfo(e).angle);
  });
  const stop = () => { dragging = null; };
  svg.addEventListener('pointerup', stop);
  svg.addEventListener('pointercancel', stop);

  function set(h, m) { state.h = h; state.m = m; render(); }
  function get() { return { h: state.h, m: state.m }; }
  function setOptions(o) { Object.assign(opts, o); render(); }

  render();
  return { set, get, setOptions };
}
