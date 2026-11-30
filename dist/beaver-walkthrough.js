const demo = document.getElementById('beaver-demo');

if (demo) {
  const steps = [...demo.querySelectorAll('[data-walk-step]')];
  const panels = ['walk-script', 'walk-matching', 'walk-assembly'].map(id => document.getElementById(id));
  const previous = document.getElementById('walk-previous');
  const next = document.getElementById('walk-next');
  const reset = document.getElementById('walk-reset');
  const resolve = document.getElementById('sample-resolve');
  const status = document.getElementById('walk-status');
  const timeline = document.getElementById('sample-timeline');
  const sample = [
    { label: 'Hook', file: 'harbour_wide.mp4', seconds: 6 },
    { label: '01 / Lane', file: 'laneway_walk.mp4', seconds: 8 },
    { label: 'Close / Café', file: 'cafe_interior.mp4', seconds: 6 },
  ];
  const names = ['Script beats', 'Match footage', 'Review assembly'];
  let active = 0;
  let cafeAvailable = false;

  function timecode(seconds) {
    return `00:${String(seconds).padStart(2, '0')}`;
  }

  function renderAssembly() {
    const included = sample;
    const fragment = document.createDocumentFragment();
    let elapsed = 0;

    for (const beat of included) {
      const item = document.createElement('li');
      const time = document.createElement('span');
      time.className = 'timeline-time';
      time.textContent = `${timecode(elapsed)} – ${timecode(elapsed + beat.seconds)}`;
      const label = document.createElement('strong');
      label.textContent = beat.label;
      const file = document.createElement('code');
      const offline = beat.file === 'cafe_interior.mp4' && !cafeAvailable;
      file.textContent = beat.file + (offline ? ' · Offline' : '');
      item.classList.toggle('is-offline', offline);
      item.append(time, label, file);
      fragment.append(item);
      elapsed += beat.seconds;
    }

    timeline.replaceChildren(fragment);
    document.getElementById('included-count').textContent = `${included.length} / 3`;
    document.getElementById('assembly-duration').textContent = `${elapsed} sec`;
    document.getElementById('assembly-note').textContent = cafeAvailable
      ? 'All three sample clips are included in script order. This is the first assembly to review.'
      : 'The café clip is offline and keeps its place in the sequence. Return to Match footage to resolve it.';
  }

  function renderMatch() {
    document.getElementById('match-count').textContent = `${cafeAvailable ? 3 : 2} of 3 clips matched`;
    document.getElementById('matching-intro').textContent = cafeAvailable
      ? 'The sample folder now has all three clips. Review the assembly to see the completed sample order.'
      : 'The sample folder has two of the three clips. Add the missing sample clip to see how that changes the assembly.';
    const cafe = document.getElementById('cafe-state');
    cafe.textContent = cafeAvailable ? 'Matched' : 'Missing';
    cafe.classList.toggle('is-missing', !cafeAvailable);
    resolve.disabled = cafeAvailable;
    resolve.textContent = cafeAvailable ? 'Sample café clip added ✓' : 'Add the sample café clip +';
    document.getElementById('matching-note').textContent = cafeAvailable
      ? 'The café clip is available. Its existing place in the sample assembly is now linked.'
      : 'The missing clip keeps its place as offline media, ready to relink in Premiere.';
    renderAssembly();
  }

  function showStep(index, announce = true) {
    active = Math.max(0, Math.min(panels.length - 1, index));
    panels.forEach((panel, i) => { panel.hidden = i !== active; });
    steps.forEach((step, i) => {
      if (i === active) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
    previous.disabled = active === 0;
    next.disabled = active === panels.length - 1;
    next.textContent = ['Match footage →', 'Review assembly →', 'End of walkthrough'][active];
    document.getElementById('walk-position').textContent = `${active + 1} / ${panels.length}`;
    if (announce) status.textContent = `Step ${active + 1} of ${panels.length}: ${names[active]}.`;
  }

  steps.forEach((step, index) => step.addEventListener('click', () => showStep(index)));
  previous.addEventListener('click', () => {
    showStep(active - 1);
    steps[active].focus();
  });
  next.addEventListener('click', () => {
    showStep(active + 1);
    steps[active].focus();
  });
  resolve.addEventListener('click', () => {
    cafeAvailable = true;
    renderMatch();
    status.textContent = 'Sample café clip added. All 3 clips are matched.';
    next.focus();
  });
  reset.addEventListener('click', () => {
    cafeAvailable = false;
    renderMatch();
    showStep(0, false);
    status.textContent = 'Sample reset. Step 1 of 3: Script beats.';
    steps[0].focus();
  });

  renderMatch();
  showStep(0, false);
  demo.querySelectorAll('.walkthrough-steps, .walkthrough-controls, .walkthrough-bottom').forEach(el => { el.hidden = false; });
  resolve.hidden = false;
}
