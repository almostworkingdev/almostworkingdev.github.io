import { newRound, advance, hitPad, pauseRound, resumeRound } from './arcade-state.js';

function element(tag, attributes = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  children.forEach(child => node.append(typeof child === 'string' ? document.createTextNode(child) : child));
  return node;
}

export function initArcade() {
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  const dialog = element('dialog', { class: 'arcade-dialog', 'aria-labelledby': 'arcade-title', 'aria-describedby': 'arcade-instructions' });
  const close = element('button', { type: 'button', class: 'arcade-close', 'aria-label': 'Close arcade', autofocus: '' }, ['Close ×']);
  const title = element('h2', { id: 'arcade-title' }, ['Catch the signal']);
  const instructions = element('p', { id: 'arcade-instructions' }, ['Tap the lit pad, or press its number. Catch as many as you can in 20 seconds.']);
  const score = element('strong', { id: 'arcade-score' }, ['0']);
  const clock = element('strong', { id: 'arcade-clock', role: 'timer', 'aria-live': 'off', 'aria-label': 'Seconds remaining' }, ['20']);
  const stats = element('div', { class: 'arcade-stats' }, [
    element('div', {}, [element('span', {}, ['Signals']), score]),
    element('div', {}, [element('span', {}, ['Seconds']), clock]),
  ]);
  const board = element('div', { class: 'arcade-board', role: 'group', 'aria-label': 'Signal pads. Numbers one to nine.' });
  const pads = Array.from({ length: 9 }, (_, i) => {
    const pad = element('button', { type: 'button', class: 'arcade-pad', 'aria-label': 'Pad ' + (i + 1), 'data-pad': String(i), disabled: '' }, [
      element('span', { class: 'pad-number', 'aria-hidden': 'true' }, [String(i + 1)]),
      element('span', { class: 'pad-signal', 'aria-hidden': 'true' }, ['+']),
    ]);
    board.append(pad);
    return pad;
  });
  const status = element('p', { class: 'arcade-status', id: 'arcade-status', role: 'status' }, ['A small detour. Ready when you are.']);
  const cue = element('p', { class: 'sr-only', role: 'status' });
  const practice = element('input', { type: 'checkbox', id: 'arcade-practice' });
  const start = element('button', { type: 'button', class: 'button arcade-start' }, ['Start round']);
  const pause = element('button', { type: 'button', class: 'arcade-pause', disabled: '' }, ['Pause']);
  dialog.append(
    element('div', { class: 'arcade-topline' }, [element('span', {}, ['Stezi / Side quest']), close]),
    title, instructions, stats, board, status, cue,
    element('div', { class: 'arcade-actions' }, [start, pause]),
    element('label', { class: 'arcade-practice', for: 'arcade-practice' }, [practice, 'Practice without a timer']),
  );
  document.body.append(dialog);
  let round = null;
  let timer = 0;
  let returnFocus = null;

  function updateInstructions() {
    instructions.textContent = 'Tap the lit pad, or press its number. ' + (practice.checked ? 'Practice is untimed.' : 'Catch as many as you can in 20 seconds.');
  }
  practice.addEventListener('change', updateInstructions);

  function startClock() {
    clearInterval(timer);
    timer = 0;
    if (round.practice) return;
    timer = setInterval(() => {
      round = advance(round, performance.now());
      render();
      if (round.phase === 'finished' && dialog.open) start.focus();
    }, 100);
  }

  function render() {
    const phase = round?.phase || 'ready';
    dialog.dataset.phase = phase;
    score.textContent = String(round?.score || 0);
    clock.textContent = round?.practice ? '∞' : String(Math.ceil((round?.remaining ?? 20000) / 1000));
    clock.setAttribute('aria-label', round?.practice ? 'Untimed practice' : 'Seconds remaining');
    start.disabled = phase === 'running' || phase === 'paused';
    start.textContent = round ? 'Play again' : 'Start round';
    practice.disabled = start.disabled;
    pause.disabled = !start.disabled;
    pause.textContent = phase === 'paused' ? 'Resume' : 'Pause';
    pads.forEach((pad, i) => {
      const active = phase === 'running' && i === round.target;
      pad.disabled = phase !== 'running';
      pad.classList.toggle('is-active', active);
      pad.setAttribute('aria-label', 'Pad ' + (i + 1) + (active ? ', signal' : ''));
    });
    if (phase === 'finished') {
      clearInterval(timer);
      timer = 0;
      status.textContent = 'Round complete. ' + round.score + (round.score === 1 ? ' signal caught.' : ' signals caught.') + ' Go again?';
    }
  }

  function announcePad() {
    cue.textContent = round?.practice ? 'Signal on pad ' + (round.target + 1) + '.' : '';
  }

  function pressPad(index) {
    if (!round) return;
    const before = round.score;
    round = hitPad(round, index, performance.now());
    render();
    if (round.score !== before) announcePad();
  }
  pads.forEach((pad, i) => pad.addEventListener('click', () => pressPad(i)));

  start.addEventListener('click', () => {
    clearInterval(timer);
    round = newRound(performance.now(), practice.checked);
    status.textContent = round.practice ? 'Practice is untimed. Pause whenever you like.' : 'Catch the lit pad. Keep going until the clock runs out.';
    render();
    announcePad();
    pads[round.target].focus();
    startClock();
  });

  function pauseGame() {
    if (round?.phase !== 'running') return;
    round = pauseRound(round, performance.now());
    clearInterval(timer);
    timer = 0;
    status.textContent = round.phase === 'paused' ? 'Paused. Your remaining time is saved.' : status.textContent;
    render();
  }

  pause.addEventListener('click', () => {
    if (round?.phase === 'paused') {
      round = resumeRound(round, performance.now());
      status.textContent = round.practice ? 'Practice resumed.' : 'Back in. Catch the signal.';
      render();
      announcePad();
      startClock();
    } else pauseGame();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });

  function open(trigger) {
    if (document.querySelector('dialog[open]')) return;
    returnFocus = trigger;
    render();
    dialog.showModal();
    document.documentElement.classList.add('arcade-is-open');
  }
  document.querySelectorAll('[data-open-arcade]').forEach(trigger => {
    trigger.hidden = false;
    trigger.addEventListener('click', () => open(trigger));
  });
  const secret = document.querySelector('[data-arcade-unlock]');
  let taps = 0;
  let lastTap = 0;
  secret?.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const now = performance.now();
    taps = now - lastTap < 1200 ? taps + 1 : 1;
    lastTap = now;
    if (taps < 5) return;
    event.preventDefault();
    taps = 0;
    open(secret);
  });

  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    clearInterval(timer);
    timer = 0;
    if (round && round.phase !== 'finished') {
      round = { ...round, phase: 'finished' };
      render();
    }
    document.documentElement.classList.remove('arcade-is-open');
    returnFocus?.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (/^[1-9]$/.test(event.key) && round?.phase === 'running') {
      event.preventDefault();
      if (!event.repeat) pressPad(Number(event.key) - 1);
    }
    const padIndex = pads.indexOf(document.activeElement);
    const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 };
    if (padIndex >= 0 && offsets[event.key]) {
      event.preventDefault();
      pads[(padIndex + offsets[event.key] + 9) % 9].focus();
    }
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll('button:not([disabled]), input:not([disabled])')];
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
}
