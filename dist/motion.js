export function initMotion() {
  const root = document.documentElement;
  const avatar = document.getElementById('avatar');
  const pupils = [...avatar.querySelectorAll('.avatar-pupil')];
  const artwork = avatar.querySelector('.avatar-art');
  const toggle = document.getElementById('motion-toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  let userPaused = false;
  let avatarVisible = true;
  let frame = 0;
  let winkTimer = 0;
  let pointer = null;

  const enabled = () => !userPaused && !reducedMotion.matches;
  const resetGaze = () => pupils.forEach(pupil => pupil.removeAttribute('transform'));

  function updateMotion() {
    root.dataset.motion = enabled() ? 'on' : 'off';
    toggle.hidden = false;
    toggle.disabled = reducedMotion.matches;
    toggle.textContent = reducedMotion.matches ? 'Reduced motion' : enabled() ? 'Motion on' : 'Motion off';
    toggle.setAttribute('aria-pressed', String(enabled()));
    toggle.title = reducedMotion.matches ? 'Your device requests reduced motion.' : 'Toggle automatic animation for this visit.';
    if (!enabled()) {
      cancelAnimationFrame(frame);
      frame = 0;
      resetGaze();
      document.querySelectorAll('.reveal-pending').forEach(element => element.classList.remove('reveal-pending'));
    }
  }

  avatar.dataset.ready = 'true';
  toggle.addEventListener('click', () => { userPaused = !userPaused; updateMotion(); });
  reducedMotion.addEventListener('change', updateMotion);
  finePointer.addEventListener('change', resetGaze);
  updateMotion();

  function lookAtPointer() {
    frame = 0;
    if (!pointer || !enabled() || !avatarVisible || !finePointer.matches || document.hidden) return;
    // Convert screen coordinates to the artwork's own space. This also accounts
    // for the inward-facing reflection and the responsive portrait crop.
    const matrix = artwork.getScreenCTM();
    if (!matrix) return;
    const target = new DOMPoint(pointer.x, pointer.y).matrixTransform(matrix.inverse());
    pupils.forEach(pupil => {
      const dx = target.x - Number(pupil.dataset.eyeX);
      const dy = target.y - Number(pupil.dataset.eyeY);
      const distance = Math.hypot(dx, dy);
      const reach = Math.max(100, distance);
      const x = dx / reach * Number(pupil.dataset.rangeX);
      const y = dy / reach * Number(pupil.dataset.rangeY);
      pupil.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    });
  }

  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !enabled() || !avatarVisible || !finePointer.matches) return;
    pointer = { x: event.clientX, y: event.clientY };
    if (!frame) frame = requestAnimationFrame(lookAtPointer);
  }, { passive: true });

  function leavePortraitContext() {
    pointer = null;
    cancelAnimationFrame(frame);
    frame = 0;
    resetGaze();
  }
  document.addEventListener('mouseleave', leavePortraitContext);
  window.addEventListener('blur', leavePortraitContext);
  window.addEventListener('scroll', () => {
    if (pointer && !frame) frame = requestAnimationFrame(lookAtPointer);
  }, { passive: true });

  avatar.addEventListener('click', () => {
    clearTimeout(winkTimer);
    avatar.classList.add('is-winking');
    avatar.dataset.reactions = String(Number(avatar.dataset.reactions || 0) + 1);
    winkTimer = setTimeout(() => avatar.classList.remove('is-winking'), 650);
  });

  if ('IntersectionObserver' in window) {
    const portraitObserver = new IntersectionObserver(entries => {
      avatarVisible = entries[0].isIntersecting;
      avatar.classList.toggle('is-offscreen', !avatarVisible);
      if (!avatarVisible) resetGaze();
    });
    portraitObserver.observe(avatar);


  }

  document.addEventListener('visibilitychange', () => {
    avatar.classList.toggle('is-page-hidden', document.hidden);
    if (document.hidden) resetGaze();
  });

  document.addEventListener('focusin', event => {
    event.target.closest('.reveal-pending')?.classList.remove('reveal-pending');
  });
}
