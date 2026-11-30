const STEPS = {
  hooks: ['Start with the script', 'Find the spoken line', 'Refine the hook', 'Review the WAV handoff'],
  tours: ['Choose the tour inputs', 'Check the recordings', 'Assemble the first pass', 'Open it in REAPER'],
};

// Fictional fixture data explains the workflow; it never processes visitor files.
export function createStarlingExample() {
  let mode = 'hooks', step = 0, take = 3, trimmed = true;
  return {
    get view() {
      return { mode, step, take, trimmed, title: STEPS[mode][step], next: STEPS[mode][step + 1],
        duration: (trimmed ? 4 : 6) / 1.25,
        output: mode === 'hooks' ? 'WAV' : 'RPP' };
    },
    selectMode(value) {
      if (!Object.hasOwn(STEPS, value)) return;
      mode = value; this.reset();
    },
    move(delta) { step = Math.max(0, Math.min(3, step + delta)); },
    chooseTake(value) { if ([2, 3].includes(value)) take = value; },
    toggleTrim() { trimmed = !trimmed; },
    reset() { step = 0; take = 3; trimmed = true; },
  };
}

function waveform(trimmed = false) {
  const heights = [16, 24, 12, 26, 45, 72, 98, 68, 42, 60, 84, 52, 34, 55, 78, 46, 29, 53, 76, 94, 65, 38, 57, 73, 40, 28, 14, 22, 12, 18];
  return '<div class="demo-wave' + (trimmed ? ' is-trimmed' : '') + '" aria-hidden="true">' + heights.map((height, i) => '<i' + (i < 4 || i > 25 ? ' class="edge-pause"' : '') + ' style="--bar:' + height + '%"></i>').join('') + '</div>';
}

function stops() {
  return '<ul class="demo-stops"><li><strong>Harbour</strong><span>Kept takes</span></li><li class="needs-retake"><strong>Lane</strong><span>Incomplete · retake needed</span></li><li class="over-time"><strong>Café</strong><span>Over Max Audio Time</span></li></ul>';
}

function stage(view) {
  if (view.mode === 'tours') return [
    '<div class="demo-inputs"><span>Tour script</span><span>Raw recordings</span><span>Optional enhanced audio</span></div><p>The tour workflow accepts RTF, DOCX or TXT scripts, with raw recordings paired to their stops.</p>',
    '<p class="demo-script">“Follow the lane into town.”</p><p>The sample Lane recording ends early: “Follow the lane…”</p><div class="demo-engine"><span>SLab + Whisper base.en</span><span>Turbo rechecks flagged stops</span></div><p>Incomplete and missing sentences stay flagged for review.</p>',
    stops() + '<p>Kept takes form one Narration track, with a region for each stop. Region labels carry the review flags.</p>',
    '<div class="demo-file"><strong>sample-tour.rpp</strong><span>First-pass REAPER project</span></div>' + stops() + '<p>Lane keeps an INCOMPLETE sentence marker. The long Café stop has a blue region, with no sentence marker for duration alone.</p>',
  ][view.step];
  return [
    '<p class="demo-script">“Follow the lane into town.”</p><div class="demo-inputs"><span>Hook script</span><span>Tour audio folder</span></div><p>Paste a Google Docs script and review the stop-to-file pairings. This example follows one spoken line.</p>',
    '<div class="demo-engine"><span>Small locates</span><span>Turbo refines</span><span>Large-v3 rechecks misses</span></div><div class="demo-takes" role="group" aria-label="Choose a complete sample take"><p><span>Take 1</span><span>“Follow the lane…”</span><em>Incomplete</em></p>' + [2, 3].map(take => '<button type="button" data-take="' + take + '" aria-pressed="' + (take === view.take) + '"><span>Take ' + take + '</span><span>“Follow the lane into town.”</span><em>' + (take === 3 ? 'Last complete take' : 'Complete take') + '</em></button>').join('') + '</div><p>Both complete takes match equally, so the last wins the tie. Choose either to carry it into the edit.</p>',
    '<div class="demo-recording-label"><span>Take ' + view.take + '</span><span>' + (view.trimmed ? '4 sec kept' : '6 sec with edge pauses') + '</span></div>' + waveform(view.trimmed) + '<button class="demo-trim" type="button" data-trim aria-pressed="' + view.trimmed + '">Trim edge pauses: ' + (view.trimmed ? 'on' : 'off') + '</button><p>In this fictional sample, trimming removes one second from each edge. Starling also supports word-edge trims, take swapping, fades and crossfades.</p>',
    '<div class="demo-file"><strong>sample-hook.wav</strong><span>Take ' + view.take + ' · ' + view.duration.toFixed(1) + ' sec at 1.25×</span></div><dl class="demo-export"><div><dt>Audio</dt><dd>48 kHz · mono · 24-bit</dd></div><div><dt>Loudness</dt><dd>−14 LUFS</dd></div><div><dt>Speed</dt><dd>1.25× · pitch preserved</dd></div></dl><p>In the app, export writes the WAV. This example shows the handoff settings and illustrative duration.</p>',
  ][view.step];
}

export function initStarlingDemo(root = document.getElementById('starling-demo')) {
  if (!root) return;
  const example = createStarlingExample();
  const panel = root.querySelector('[data-demo-panel]');
  const heading = root.querySelector('[data-demo-heading]');
  const position = root.querySelector('[data-demo-position]');
  const previous = root.querySelector('[data-demo-previous]');
  const next = root.querySelector('[data-demo-next]');
  const status = root.querySelector('[data-demo-status]');
  function render(announce = true) {
    const view = example.view;
    heading.textContent = view.title;
    position.textContent = 'Step ' + (view.step + 1) + ' of 4';
    panel.innerHTML = stage(view);
    previous.disabled = view.step === 0;
    next.disabled = view.step === 3;
    next.textContent = view.next || 'Example complete';
    root.dataset.workflow = view.mode;
    root.dataset.step = String(view.step);
    if (announce) status.textContent = (view.mode === 'hooks' ? 'Hooks' : 'Whole Tours') + '. ' + position.textContent + ': ' + view.title + '.';
  }
  root.querySelectorAll('input[name="starling-workflow"]').forEach(input => input.addEventListener('change', () => {
    if (!input.checked) return;
    example.selectMode(input.value); render();
  }));
  previous.addEventListener('click', () => { example.move(-1); render(); });
  next.addEventListener('click', () => { example.move(1); render(); });
  root.querySelector('[data-demo-reset]').addEventListener('click', () => { example.reset(); render(); });
  panel.addEventListener('click', event => {
    const take = event.target.closest('[data-take]');
    const trim = event.target.closest('[data-trim]');
    if (take) {
      example.chooseTake(Number(take.dataset.take)); render(false);
      panel.querySelector('[data-take="' + example.view.take + '"]').focus({ preventScroll: true });
      status.textContent = 'Take ' + example.view.take + ' selected for the hook.';
    } else if (trim) {
      example.toggleTrim(); render(false);
      panel.querySelector('[data-trim]').focus({ preventScroll: true });
      status.textContent = example.view.trimmed ? 'Edge pauses trimmed. Four seconds kept.' : 'Edge pauses retained. Six seconds kept.';
    }
  });
  render(false);
  root.querySelector('[data-demo-fallback]').hidden = true;
  root.querySelector('[data-demo-interactive]').hidden = false;
}

if (typeof document !== 'undefined') initStarlingDemo();
