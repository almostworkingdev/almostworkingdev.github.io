// Step-through tour of real Gym Buddy screens (web build, made-up demo data).
// The page ships the first screen as static HTML; this module adds chapters,
// Previous/Next, arrow keys and swipe on top of it.

export const STEPS = [
  { chapter: 'Setup', image: '01-setup-welcome', title: 'A minute of questions', text: 'Setup asks for your name, body stats, experience and anything sore. No account, and nothing leaves the phone.' },
  { chapter: 'Setup', image: '05-setup-your-week', title: 'Built around your week', text: 'Office, home and off days shape when you train. Gym Buddy suggests gym days around the hours you work.' },
  { chapter: 'Setup', image: '07-setup-pick-build', title: 'Pick a build', text: 'Five builds, from Cut to Get stronger. It suggests one from a tape-measure body check, not BMI.' },
  { chapter: 'Home', image: '08-home', title: 'Today at a glance', text: 'Workouts this week, protein and calorie rings, goal progress and a short to-do list, with one button to start.' },
  { chapter: 'Train', image: '39-workout-intensity', title: 'Pick how hard today is', text: 'Easy, Medium, Hard or Build-up, which starts easy and ramps up. A blank workout skips the plan.' },
  { chapter: 'Train', image: '41-warmup', title: 'A guided warm-up', text: 'A 5 to 8 minute timed warm-up with each move explained. The first lift also gets warm-up sets.' },
  { chapter: 'Train', image: '43-workout-active', title: 'Sets arrive filled in', text: 'Weights and reps come from last time. Tap to tick a set. “Machine taken” swaps the exercise or moves it later.' },
  { chapter: 'Train', image: '44-workout-rest', title: 'Rest, with something to read', text: 'The rest timer keeps running with the screen off. Hit every rep and next time the weight goes up.' },
  { chapter: 'Food', image: '11-food', title: 'Protein first', text: 'A daily protein target from your build, with a calorie estimate. Search 366 built-in foods, including South African staples.' },
  { chapter: 'Food', image: '14-food-add-amount', title: 'Log in portions you know', text: 'Pick “1 breast” instead of weighing it, or type grams. Protein and calories update as you go.' },
  { chapter: 'Food', image: '16-recipe', title: 'A recipe box', text: 'Recipes work out protein and calories per portion. “Ate a portion” logs it in one tap.' },
  { chapter: 'Food', image: '18-recipe-import', title: 'Import from TikTok', text: 'Paste a link and the app reads the caption for ingredients. On Android, shared screenshots and videos are read on the phone, with optional on-device speech-to-text.' },
  { chapter: 'Progress', image: '20-progress', title: 'Streaks and totals', text: 'Weekly streak, total lifted, a body weight trend and a body-fat estimate from tape measurements.' },
  { chapter: 'Progress', image: '22-progress-strength', title: 'Strength over time', text: 'An estimated one-rep max for each main lift, charted across every logged workout.' },
  { chapter: 'Progress', image: '23-history', title: 'Every session kept', text: 'Time, volume, sets and new personal bests for each workout. Export a backup file any time.' },
  { chapter: 'Goal', image: '24-goal', title: 'A goal you can see', text: 'Progress toward your build, from body measurements, plus three weekly challenges.' },
  { chapter: 'Goal', image: '26-share-card', title: 'Share the milestone', text: 'Make a share card for milestones. You choose what goes on it. Body weight and body fat stay off unless you add them.' },
];

export const CHAPTERS = [...new Set(STEPS.map(step => step.chapter))];

export function createWalkthrough(steps = STEPS) {
  let index = 0;
  const last = steps.length - 1;
  return {
    get view() {
      const step = steps[index];
      return { ...step, index, total: steps.length, first: index === 0, last: index === last };
    },
    go(value) { if (Number.isInteger(value)) index = Math.max(0, Math.min(last, value)); },
    move(delta) { this.go(index + delta); },
    chapter(name) {
      const found = steps.findIndex(step => step.chapter === name);
      if (found >= 0) index = found;
    },
  };
}

const src = (image, base) => base + image + '.webp';

export function initGymWalkthrough(root = document.getElementById('gym-walkthrough')) {
  if (!root) return;
  const base = root.dataset.imageBase || '';
  const tour = createWalkthrough();
  const img = root.querySelector('[data-tour-image]');
  const title = root.querySelector('[data-tour-title]');
  const text = root.querySelector('[data-tour-text]');
  const position = root.querySelector('[data-tour-position]');
  const previous = root.querySelector('[data-tour-previous]');
  const next = root.querySelector('[data-tour-next]');
  const status = root.querySelector('[data-tour-status]');
  const bar = root.querySelector('[data-tour-bar]');
  const tabs = root.querySelector('[data-tour-chapters]');

  tabs.innerHTML = CHAPTERS.map(name => '<button type="button" data-chapter="' + name + '">' + name + '</button>').join('');

  function render(announce = true) {
    const view = tour.view;
    img.src = src(view.image, base);
    img.alt = 'Gym Buddy screen: ' + view.title;
    title.textContent = view.title;
    text.textContent = view.text;
    position.textContent = view.index + 1 + ' / ' + view.total;
    bar.style.setProperty('--tour-progress', (view.index + 1) / view.total);
    previous.disabled = view.first;
    next.disabled = view.last;
    tabs.querySelectorAll('[data-chapter]').forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.chapter === view.chapter)));
    if (announce) status.textContent = view.chapter + ', screen ' + (view.index + 1) + ' of ' + view.total + ': ' + view.title + '.';
    // Warm the cache so the next screen appears without a flash.
    if (!view.last) new Image().src = src(STEPS[view.index + 1].image, base);
  }

  previous.addEventListener('click', () => { tour.move(-1); render(); });
  next.addEventListener('click', () => { tour.move(1); render(); });
  tabs.addEventListener('click', event => {
    const tab = event.target.closest('[data-chapter]');
    if (tab) { tour.chapter(tab.dataset.chapter); render(); }
  });
  root.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.target.closest('select, input, textarea')) return;
    event.preventDefault();
    tour.move(event.key === 'ArrowLeft' ? -1 : 1); render();
  });
  let startX = null;
  img.addEventListener('pointerdown', event => { startX = event.clientX; });
  img.addEventListener('pointerup', event => {
    if (startX === null) return;
    const dx = event.clientX - startX; startX = null;
    if (Math.abs(dx) > 40) { tour.move(dx < 0 ? 1 : -1); render(); }
  });

  render(false);
  root.querySelectorAll('[data-tour-controls]').forEach(el => { el.hidden = false; });
}

if (typeof document !== 'undefined') initGymWalkthrough();
