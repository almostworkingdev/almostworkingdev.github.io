export function previewPosition(clientX, rect) {
  if (rect.width <= 0) return 50;
  return Math.round(Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)) * 100);
}

export function nextPreviewIndex(index, count) {
  return count > 0 ? (index + 1) % count : 0;
}

export function initStudioPreviews(scope = document) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  scope.querySelectorAll('.studio-preview').forEach(preview => {
    const kind = preview.dataset.preview;
    const name = preview.dataset.name;
    const art = preview.querySelector('.app-visual');
    const toolbar = document.createElement('div');
    toolbar.className = 'preview-controls';
    const readout = document.createElement('span');
    readout.className = 'preview-readout';
    readout.setAttribute('aria-hidden', 'true');
    const status = document.createElement('span');
    status.className = 'sr-only';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    let clearHover = () => {};
    const hoverAllowed = event => fine.matches && !reduced.matches && event.pointerType !== 'touch';

    if (kind === 'audio') {
      const wave = art.querySelector('.audio-wave');
      const label = document.createElement('label');
      label.className = 'preview-scrubber';
      const caption = document.createElement('span');
      caption.textContent = 'Scrub waveform';
      const slider = document.createElement('input');
      slider.type = 'range'; slider.min = '0'; slider.max = '100'; slider.value = '50';
      slider.setAttribute('aria-label', 'Scrub ' + name + ' sample waveform');
      const show = value => {
        slider.value = String(value);
        wave.style.setProperty('--scrub', value + '%');
        slider.setAttribute('aria-valuetext', value + '% through the sample waveform');
        readout.textContent = value + '%';
      };
      slider.addEventListener('input', () => show(Number(slider.value)));
      window.addEventListener('pageshow', () => requestAnimationFrame(() => show(Number(slider.value))));
      wave.addEventListener('pointermove', event => {
        if (hoverAllowed(event)) show(previewPosition(event.clientX, wave.getBoundingClientRect()));
      });
      wave.addEventListener('pointerdown', event => {
        if (event.button === 0) show(previewPosition(event.clientX, wave.getBoundingClientRect()));
      });
      label.append(caption, slider); toolbar.append(label); show(50);
    } else if (kind === 'alpha') {
      const alpha = art.querySelector('.alpha-art');
      const button = document.createElement('button');
      button.type = 'button'; button.textContent = 'Reveal transparency';
      button.setAttribute('aria-label', 'Reveal CuttleFish transparency');
      let pinned = false;
      const show = revealed => {
        alpha.classList.toggle('is-revealed', revealed);
        readout.textContent = revealed ? 'Alpha' : 'Opaque';
      };
      const toggle = () => {
        pinned = !pinned; show(pinned);
        button.setAttribute('aria-pressed', String(pinned));
        status.textContent = pinned ? 'Checkerboard shows the transparent background.' : 'Opaque preview background shown.';
      };
      button.addEventListener('click', toggle);
      alpha.addEventListener('pointerenter', event => { if (hoverAllowed(event)) show(true); });
      alpha.addEventListener('pointerleave', () => show(pinned));
      alpha.addEventListener('pointerdown', event => {
        if (event.pointerType === 'touch' && event.button === 0) toggle();
      });
      clearHover = () => show(pinned);
      button.setAttribute('aria-pressed', 'false'); toolbar.append(button); show(false);
    } else {
      const selection = {
        script: { selector: '.script-line', action: 'Next sentence', unit: 'Sentence' },
        cut: { selector: '.mini-cut > span', action: 'Next beat', unit: 'Beat' },
        metadata: { selector: '.metadata-signal', action: 'Next field', unit: 'Field' },
      }[kind];
      if (!selection) return;
      const items = [...art.querySelectorAll(selection.selector)];
      const button = document.createElement('button');
      button.type = 'button'; button.textContent = selection.action;
      button.setAttribute('aria-label', name + ': ' + selection.action.toLowerCase());
      let current = kind === 'script' ? 1 : 0;
      const show = (index, announce = false) => {
        current = index;
        items.forEach((item, i) => {
          item.classList.toggle('preview-current', i === index);
          if (kind === 'script') item.classList.toggle('is-current', i === index);
        });
        readout.textContent = selection.unit + ' ' + (index + 1) + ' / ' + items.length;
        if (announce) {
          const item = items[index];
          const description = kind === 'cut' ? item.firstChild.textContent + ', ' + item.querySelector('small').textContent
            : kind === 'metadata' ? [...item.querySelectorAll(':scope > span')].map(span => span.textContent).join(', ')
            : item.textContent.trim();
          status.textContent = selection.unit + ' ' + (index + 1) + ' of ' + items.length + ': ' + description;
        }
      };
      button.addEventListener('click', () => show(nextPreviewIndex(current, items.length), true));
      items.forEach((item, index) => {
        item.addEventListener('pointerenter', event => { if (hoverAllowed(event)) show(index); });
        item.addEventListener('pointerdown', event => { if (event.button === 0) show(index, event.pointerType === 'touch'); });
      });
      toolbar.append(button); show(current);
    }
    reduced.addEventListener('change', () => { if (reduced.matches) clearHover(); });
    toolbar.append(readout, status);
    preview.append(toolbar);
    preview.dataset.ready = 'true';
  });
}

if (typeof document !== 'undefined') initStudioPreviews();
