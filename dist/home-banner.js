const W = 600, H = 200, CHARACTER_X = 200, HEAD_Y = 134;

export function cursorPose(x, y, facing = 1) {
  if (x < CHARACTER_X - 18) facing = -1;
  else if (x > CHARACTER_X + 18) facing = 1;
  const dx = Math.max(16, Math.abs(x - (CHARACTER_X + facing * 8)));
  return { facing, pitch: Math.max(-0.42, Math.min(0.42, Math.atan2(y - HEAD_Y, dx))) };
}

export function createMoonwalkEgg() {
  const lines = ['hee hee', 'shamone!', 'ow!', 'woo!'];
  let held = 0, cooldown = 0, remaining = 0, nextLine = 0, line = '';
  return (dt, backwards) => {
    cooldown = Math.max(0, cooldown - dt);
    remaining = Math.max(0, remaining - dt);
    if (!backwards) {
      held = 0; remaining = 0;
    } else {
      held += dt;
      if (held >= 5 && cooldown === 0) {
        line = lines[nextLine];
        nextLine = (nextLine + 1) % lines.length;
        remaining = 1.8; cooldown = 8;
      }
    }
    return remaining > 0 ? line : '';
  };
}

function moonwalkBubble(ctx, text) {
  const textWidth = [...text].reduce((width, letter) => width + (letter === ' ' ? 4 : 6), -1);
  const width = textWidth + 14, left = CHARACTER_X - Math.ceil(width / 2);
  ctx.fillStyle = '#17101a';
  ctx.fillRect(left, 94, width, 17);
  ctx.fillRect(left + 2, 92, width - 4, 21);
  ctx.fillRect(197, 111, 7, 5);
  ctx.fillStyle = '#f4f2ec';
  ctx.fillRect(left + 2, 95, width - 4, 15);
  ctx.fillRect(left + 3, 94, width - 6, 17);
  ctx.fillRect(198, 110, 4, 4);
  const letters = {
    h: ['10000', '10000', '10110', '11001', '10001', '10001', '10001'],
    e: ['00000', '00000', '01110', '10001', '11111', '10000', '01111'],
    s: ['00000', '00000', '01111', '10000', '01110', '00001', '11110'],
    a: ['00000', '00000', '01110', '00001', '01111', '10001', '01111'],
    m: ['00000', '00000', '11010', '10101', '10101', '10101', '10101'],
    o: ['00000', '00000', '01110', '10001', '10001', '10001', '01110'],
    n: ['00000', '00000', '10110', '11001', '10001', '10001', '10001'],
    w: ['00000', '00000', '10001', '10001', '10101', '10101', '01010'],
    '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  };
  ctx.fillStyle = '#17101a';
  let x = left + 7;
  for (const letter of text) {
    if (letter === ' ') { x += 4; continue; }
    letters[letter].forEach((row, y) => {
      [...row].forEach((pixel, col) => {
        if (pixel === '1') ctx.fillRect(x + col, 97 + y, 1, 1);
      });
    });
    x += 6;
  }
}

function surface() {
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

function imageAsset(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });
}

async function loadScene() {
  const base = new URL('./assets/home-scene/', import.meta.url);
  const [city, mask, walkers, cats, aircraft, config] = await Promise.all([
    ...['city.webp', 'sky-mask.png', 'walkers.png', 'cats.png', 'aircraft.png']
      .map(name => imageAsset(new URL(name, base).href)),
    fetch(new URL('scene.json', base)).then(response => {
      if (!response.ok) throw new Error('Scene unavailable');
      return response.json();
    }),
  ]);
  return { city, mask, walkers, cats, aircraft, config, distant: surface(), maskLayer: surface() };
}

function craft(ctx, scene, kind, x, y, direction = 1, scale = 1) {
  const [width, height] = scene.config.craftSizes[kind];
  const dw = Math.round(width * scale), dh = Math.max(1, Math.round(height * scale));
  ctx.save();
  ctx.translate(Math.round(x) + (direction < 0 ? dw : 0), Math.round(y));
  ctx.scale(direction, 1);
  ctx.drawImage(scene.aircraft, kind * 64, 0, width, height, 0, 0, dw, dh);
  ctx.restore();
}

function traffic(ctx, scene, schedule, time, scale = 1, bob = true) {
  for (const [start, duration, kind, y, direction] of schedule) {
    const age = (time - start + 24) % 24;
    if (age >= duration) continue;
    const width = Math.round(scene.config.craftSizes[kind][0] * scale);
    let x = -width - 15 + age / duration * (W + width + 30);
    if (direction < 0) x = W - x - width;
    craft(ctx, scene, kind, x, y + (bob ? Math.round(Math.sin(age * Math.PI / 2 + kind)) : 0), direction, scale);
  }
}

function drawScene(ctx, scene, elapsed, facing, pitch) {
  const time = elapsed % 24, shift = Math.round(time * 25) % W;
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(scene.city, -shift, 0);
  ctx.drawImage(scene.city, W - shift, 0);
  const far = scene.distant.ctx, mask = scene.maskLayer.ctx;
  far.clearRect(0, 0, W, H);
  far.globalAlpha = 0.82;
  traffic(far, scene, scene.config.distantTraffic, time, 0.5, false);
  far.globalAlpha = 1;
  mask.clearRect(0, 0, W, H);
  mask.drawImage(scene.mask, -shift, 0);
  mask.drawImage(scene.mask, W - shift, 0);
  far.globalCompositeOperation = 'destination-in';
  far.drawImage(scene.maskLayer.canvas, 0, 0);
  far.globalCompositeOperation = 'source-over';
  ctx.drawImage(scene.distant.canvas, 0, 0);
  traffic(ctx, scene, scene.config.nearTraffic, time);
  if (time >= 14 && time < 18) {
    const progress = (time - 14) / 4;
    craft(ctx, scene, 6 + Math.floor(time * 6) % 2,
      -70 + progress * (W + 140), 53 + Math.round(Math.sin(progress * Math.PI * 2)));
  }
  ctx.fillStyle = '#070712';
  ctx.beginPath(); ctx.ellipse(200, 198, 17, 1, 0, 0, Math.PI * 2); ctx.fill();
  const catX = 148 + Math.round(2 * Math.sin(time * Math.PI * 2 / 24));
  ctx.beginPath(); ctx.ellipse(catX + 13, 198, 13, 1, 0, 0, Math.PI * 2); ctx.fill();
  const step = Math.floor(elapsed * 6) % 8;
  const pose = facing < 0 ? (8 - step) % 8 : step;
  ctx.save();
  ctx.translate(CHARACTER_X, 118);
  ctx.scale(facing, 1);
  ctx.drawImage(scene.walkers, pose * 64, 22, 64, 63, -32, 22, 64, 63);
  // Nodding down pivots from the rear of the neck, keeping the chin seated
  // in the collar. The upward rig keeps its original pivot and silhouette.
  const neckX = pitch > 0 ? 30 : 36;
  ctx.translate(neckX - 32, 22); ctx.rotate(pitch);
  ctx.drawImage(scene.walkers, pose * 64, 0, 64, 22, -neckX, -22, 64, 22);
  ctx.restore();
  const catPose = Math.floor(elapsed * 4) % 4;
  ctx.drawImage(scene.cats, catPose * 27, 0, 27, 18, catX, 181, 27, 18);
  return pose;
}

export function initHomeBanner() {
  const canvas = document.getElementById('home-banner-scene');
  const poster = document.getElementById('home-banner-poster');
  const button = document.getElementById('home-banner-motion');
  const hint = document.getElementById('home-banner-hint');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let wantsMotion = !reduced.matches && !navigator.connection?.saveData;
  let visible = true, scene = null, loading = null, failed = false;
  let raf = 0, elapsed = 0, lastTick = 0, pointer = null, facing = 1, pitch = 0;
  const moonwalkEgg = createMoonwalkEgg();

  function label() {
    button.hidden = false;
    button.disabled = failed;
    button.textContent = failed ? 'Still image' : wantsMotion ? 'Pause animation' : 'Play animation';
    button.setAttribute('aria-pressed', String(!!raf));
    hint.hidden = !scene || !fine.matches;
  }
  function stop() {
    cancelAnimationFrame(raf); raf = 0; lastTick = 0;
  }
  function tick(stamp) {
    if (!wantsMotion || !visible || document.hidden) { stop(); label(); return; }
    const activeDt = lastTick ? Math.max(0, (stamp - lastTick) / 1000) : 0;
    const dt = Math.min(activeDt, 0.06);
    lastTick = stamp; elapsed += dt;
    let target = { facing: 1, pitch: 0 };
    if (pointer && fine.matches) {
      const box = canvas.getBoundingClientRect();
      target = cursorPose((pointer.x - box.left) / box.width * W,
        (pointer.y - box.top) / box.height * H, facing);
    }
    facing = target.facing;
    pitch += (target.pitch - pitch) * (1 - Math.exp(-dt * 14));
    const pose = drawScene(ctx, scene, elapsed, facing, pitch);
    const adlib = moonwalkEgg(activeDt, facing < 0);
    if (adlib) moonwalkBubble(ctx, adlib);
    canvas.dataset.easterEgg = adlib;
    canvas.dataset.facing = facing > 0 ? 'right' : 'left';
    canvas.dataset.headPitch = String(Math.round(pitch * 180 / Math.PI));
    canvas.dataset.walk = facing > 0 ? 'forward' : 'backwards';
    canvas.dataset.frame = String(pose);
    raf = requestAnimationFrame(tick);
  }
  async function sync() {
    if (!wantsMotion || !visible || document.hidden || failed) { stop(); label(); return; }
    if (!scene) {
      label();
      try {
        loading ||= loadScene();
        scene = await loading;
        if (canvas.hidden) {
          drawScene(ctx, scene, 0, 1, 0);
          canvas.hidden = false; poster.hidden = true;
          canvas.dataset.ready = 'true';
        }
      } catch {
        failed = true; label(); return;
      }
    }
    if (wantsMotion && visible && !document.hidden && !raf) raf = requestAnimationFrame(tick);
    label();
  }
  button.addEventListener('click', () => { wantsMotion = !wantsMotion; sync(); });
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch' && fine.matches) pointer = { x: event.clientX, y: event.clientY };
  }, { passive: true });
  document.addEventListener('mouseleave', () => { pointer = null; });
  window.addEventListener('blur', () => { pointer = null; });
  fine.addEventListener('change', () => { pointer = null; label(); });
  reduced.addEventListener('change', () => { if (reduced.matches) wantsMotion = false; sync(); });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); });
    observer.observe(canvas.parentElement);
  }
  sync();
}
