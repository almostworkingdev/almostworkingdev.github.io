import { galleryItems } from './gallery-items.js';

export function initGallery() {
  const dialog = document.getElementById('artwork-dialog');
  if (typeof dialog.showModal !== 'function') return;

  const image = document.getElementById('gallery-image');
  const media = document.getElementById('gallery-media');
  const heading = document.getElementById('gallery-heading');
  const caption = document.getElementById('gallery-caption');
  const position = document.getElementById('gallery-position');
  const status = document.getElementById('gallery-status');
  const thumbnails = document.getElementById('gallery-thumbnails');
  const previous = document.getElementById('gallery-prev');
  const next = document.getElementById('gallery-next');
  const notes = document.getElementById('gallery-notes');
  const noteList = document.getElementById('gallery-note-list');
  let currentIndex = 0;
  let returnFocus = null;
  let touchStart = null;

  const thumbnailButtons = galleryItems.map((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    if (item.crop) button.classList.add('is-concept');
    button.setAttribute('aria-label', 'Show ' + item.title);
    button.setAttribute('aria-pressed', 'false');
    const preview = document.createElement('img');
    preview.src = item.source;
    preview.alt = '';
    preview.width = 80;
    preview.height = 52;
    preview.loading = 'lazy';
    button.append(preview);
    button.addEventListener('click', () => show(index));
    thumbnails.append(button);
    return button;
  });

  function finishLoading() {
    if (!image.complete || !image.naturalWidth) return;
    media.setAttribute('aria-busy', 'false');
    status.textContent = '';
  }

  function show(index) {
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentIndex];
    media.setAttribute('aria-busy', 'true');
    media.classList.toggle('is-concept', item.crop === 'concept');
    status.textContent = 'Loading artwork…';
    heading.textContent = item.title;
    caption.textContent = item.caption;
    noteList.replaceChildren();
    item.notes.forEach(([label, text]) => {
      const group = document.createElement('div');
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = label;
      description.textContent = text;
      group.append(term, description);
      noteList.append(group);
    });
    notes.open = false;
    position.textContent = (currentIndex + 1) + ' / ' + galleryItems.length;
    image.alt = item.alt;
    image.src = item.source;
    thumbnailButtons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === currentIndex));
    });
    finishLoading();
  }

  image.addEventListener('load', finishLoading);
  image.addEventListener('error', () => {
    media.setAttribute('aria-busy', 'false');
    status.textContent = 'This image could not load. You can still browse the other artwork.';
  });

  document.querySelectorAll('[data-gallery-index]').forEach(trigger => {
    trigger.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const index = Number(trigger.dataset.galleryIndex);
      if (!Number.isInteger(index) || index < 0 || index >= galleryItems.length) return;
      event.preventDefault();
      returnFocus = trigger;
      show(index);
      dialog.showModal();
      document.documentElement.classList.add('gallery-is-open');
    });
  });

  previous.addEventListener('click', () => show(currentIndex - 1));
  next.addEventListener('click', () => show(currentIndex + 1));
  document.getElementById('gallery-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('gallery-is-open');
    touchStart = null;
    returnFocus?.focus({ preventScroll: true });
  });

  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Tab') {
      const buttons = [...dialog.querySelectorAll('button:not([disabled]), summary')];
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(currentIndex + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });

  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });

  media.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch') return;
    touchStart = { x: event.clientX, y: event.clientY };
  }, { passive: true });
  media.addEventListener('pointerup', event => {
    if (!touchStart || event.pointerType !== 'touch') return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 48 && Math.abs(dy) < Math.abs(dx) * .65) show(currentIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });
  media.addEventListener('pointercancel', () => { touchStart = null; });
}
