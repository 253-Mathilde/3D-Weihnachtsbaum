const DEMO = true;

(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if ((new Date().getMonth() !== 11 && !DEMO) || motion.matches) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const button = document.createElement('button');
  canvas.setAttribute('aria-hidden', true);
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10';
  button.style.cssText = 'position:fixed;right:1rem;bottom:1rem;z-index:11';
  button.textContent = 'Stop the snow';
  document.body.append(canvas, button);
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 16;
  const s = sprite.getContext('2d');
  const glow = s.createRadialGradient(8, 8, 0, 8, 8, 8);
  glow.addColorStop(0, '#fff');
  glow.addColorStop(1, '#fff0');
  s.fillStyle = glow;
  s.fillRect(0, 0, 16, 16);

  let width, height, frame, mouse, gusting, wind = 0, storm = 1, spares = 0, until = 0;
  const resize = () => {
    width = canvas.width = innerWidth;
    height = canvas.height = innerHeight;
  };
  resize();
  const flakes = Array.from({ length: 450 }, (_, i) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    z: Math.random(),
    spare: i >= 150,
  }));

  const draw = () => {
    const blizzard = Date.now() < until;
    wind += ((mouse ? (mouse.clientX / width - 0.5) * 3 : 0) - wind) * 0.02;
    storm += ((gusting ? 4 : blizzard ? 3 : 1) - storm) * 0.05;
    spares += ((blizzard ? 1 : 0) - spares) * 0.05;
    ctx.clearRect(0, 0, width, height);

    for (const f of flakes) {
      const show = f.spare ? spares : 1;
      if (show < 0.01) continue;
      const size = 2 + f.z * 10;
      f.y += (0.4 + f.z) * storm;
      f.x += wind * f.z * storm;

      if (mouse) {
        const dx = f.x - mouse.clientX;
        const dy = f.y - mouse.clientY;
        const d = Math.hypot(dx, dy);
        if (d && d < 80) {
          f.x += (dx / d) * (80 - d) * 0.1;
          f.y += (dy / d) * (80 - d) * 0.1;
        }
      }

      if (f.y > height + size) {
        f.y = -size;
        f.x = Math.random() * width;
      }
      if (f.x > width + size) f.x = -size;
      if (f.x < -size) f.x = width + size;

      ctx.globalAlpha = (0.3 + f.z * 0.7) * show;
      ctx.drawImage(sprite, f.x - size / 2, f.y - size / 2, size, size);
    }
    frame = requestAnimationFrame(draw);
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    canvas.hidden = true;
    button.textContent = 'Let it snow';
  };

  button.onclick = () => {
    if (canvas.hidden) {
      canvas.hidden = false;
      button.textContent = 'Stop the snow';
      draw();
    } else {
      stop();
    }
  };

  // One more thing
  const konami = 'arrowup arrowup arrowdown arrowdown arrowleft arrowright arrowleft arrowright b a enter';
  let typed = '';
  addEventListener('keydown', (e) => {
    if (e.key === 'Shift') return;
    typed = (typed + ' ' + e.key).toLowerCase().slice(-konami.length);
    if (typed === konami) until = Date.now() + 5000;
  });

  motion.onchange = () => motion.matches && stop();
  addEventListener('resize', resize);
  addEventListener('pointermove', (e) => (mouse = e));
  document.documentElement.addEventListener('pointerleave', () => (mouse = null));
  addEventListener('pointerdown', () => (gusting = true));
  addEventListener('pointerup', () => (gusting = false));
  addEventListener('pointercancel', () => (gusting = false));

  draw();
})();