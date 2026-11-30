const videos = new Map([
  ['ZgaEhoAvLoM', 'the outlast trials keeps getting worse...'],
  ['TdvVTUtnf8c', 'the outlast trials was a terrible idea...'],
  ['Fc_Ahprb-oE', 'overwatch 2 is actually fun again..'],
  ['-c3xHkfwy4o', 'Sunday Sessions, Vol. 2'],
  ['HcjzxBDmrUM', 'Sunday Sessions, Vol. 1'],
  ['aoqX7ggqxlQ', 'Amapiano remixes & hits'],
]);

export function initMedia() {
  const mixPanel = document.getElementById('mix-player');
  const mixOutlet = document.getElementById('mix-player-outlet');
  let closeActive = null;
  let activeTrigger = null;

  function createFrame(id, status) {
    const frame = document.createElement('iframe');
    const source = new URL('https://www.youtube-nocookie.com/embed/' + id);
    source.searchParams.set('autoplay', '1');
    source.searchParams.set('playsinline', '1');
    source.searchParams.set('rel', '0');
    frame.title = 'YouTube player: ' + videos.get(id);
    frame.src = source.href;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.width = '640';
    frame.height = '360';
    status.textContent = 'Loading the YouTube player…';
    let timeout = setTimeout(() => {
      status.textContent = 'If the player has not appeared, use the YouTube link below.';
    }, 12000);
    frame.addEventListener('load', () => { clearTimeout(timeout); status.textContent = ''; }, { once: true });
    frame.addEventListener('error', () => {
      clearTimeout(timeout);
      status.textContent = 'The player could not load. Open this video on YouTube instead.';
    }, { once: true });
    return { frame, cancel: () => clearTimeout(timeout) };
  }

  function clearRows() {
    document.querySelectorAll('[data-media-outlet="mix-player"]').forEach(trigger => trigger.setAttribute('aria-expanded', 'false'));
  }

  document.querySelectorAll('[data-play-media]').forEach(trigger => {
    const id = trigger.dataset.playMedia;
    if (!videos.has(id)) return;
    trigger.setAttribute('role', 'button');
    trigger.setAttribute('aria-label', 'Play ' + videos.get(id) + ' on this page');
    if (trigger.dataset.mediaOutlet === 'mix-player') {
      trigger.querySelector('.sr-only').textContent = '';
    }
    trigger.addEventListener('keydown', event => {
      if (event.key === ' ') { event.preventDefault(); trigger.click(); }
    });
    trigger.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (activeTrigger === trigger) return;
      closeActive?.(false);
      activeTrigger = trigger;

      if (trigger.dataset.mediaOutlet === 'mix-player') {
        const status = document.getElementById('mix-player-status');
        const { frame, cancel } = createFrame(id, status);
        document.getElementById('mix-player-title').textContent = videos.get(id);
        document.getElementById('mix-player-link').href = trigger.href;
        mixOutlet.replaceChildren(frame);
        mixPanel.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        closeActive = (restore = true) => {
          cancel();
          mixOutlet.replaceChildren();
          mixPanel.hidden = true;
          status.textContent = '';
          clearRows();
          activeTrigger = null;
          closeActive = null;
          if (restore) trigger.focus({ preventScroll: true });
        };
        mixPanel.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        frame.focus({ preventScroll: true });
      } else {
        const shell = trigger.closest('.media-shell');
        const status = shell.querySelector('.media-status');
        const close = shell.querySelector('.media-stop');
        const stage = document.createElement('div');
        stage.className = 'media-stage';
        const { frame, cancel } = createFrame(id, status);
        stage.append(frame);
        trigger.replaceWith(stage);
        close.hidden = false;
        closeActive = (restore = true) => {
          cancel();
          stage.replaceWith(trigger);
          status.textContent = '';
          close.hidden = true;
          activeTrigger = null;
          closeActive = null;
          if (restore) trigger.focus({ preventScroll: true });
        };
        frame.focus({ preventScroll: true });
      }
    });
  });
  document.querySelectorAll('.media-stop, #mix-player-close').forEach(close => {
    close.addEventListener('click', () => closeActive?.());
  });
}
