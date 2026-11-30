(function () {
  const shell = document.getElementById('game-shell');
  const joy = document.getElementById('joystick');
  if (!shell || !joy || typeof PointerEvent === 'undefined') return;
  const zone = document.createElement('div');
  zone.id = 'joy-zone';
  zone.style.cssText = 'position:absolute;z-index:5;touch-action:none;';
  shell.appendChild(zone);
  joy.style.transition = 'opacity .15s';
  joy.style.opacity = '.55';
  let activeId = null;
  function layout() {
    const s = shell.getBoundingClientRect();
    const half = joy.offsetWidth / 2;
    zone.style.left = (half + 8) + 'px';
    zone.style.width = Math.max(0, s.width * 0.46 - half - 8) + 'px';
    zone.style.top = (s.height * 0.38) + 'px';
    zone.style.height = Math.max(0, s.height * 0.62 - half - 6) + 'px';
  }
  function home() {
    joy.style.left = '';
    joy.style.top = '';
    joy.style.bottom = '';
    joy.style.opacity = '.55';
  }
  zone.addEventListener('pointerdown', function (e) {
    if (activeId !== null) return;
    if (typeof joystick !== 'undefined' && joystick.active) return;
    if (typeof running !== 'undefined' && (!running || paused || lootOpen)) return;
    e.preventDefault();
    const s = shell.getBoundingClientRect();
    const half = joy.offsetWidth / 2;
    const cx = Math.max(s.left + half + 4, Math.min(s.right - half - 4, e.clientX));
    const cy = Math.max(s.top + half + 4, Math.min(s.bottom - half - 6, e.clientY));
    joy.style.left = (cx - s.left - half) + 'px';
    joy.style.top = (cy - s.top - half) + 'px';
    joy.style.bottom = 'auto';
    activeId = e.pointerId;
    joy.dispatchEvent(new PointerEvent('pointerdown', {
      pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary,
      clientX: e.clientX, clientY: e.clientY, button: 0, buttons: 1,
      bubbles: true, cancelable: true
    }));
  });
  joy.addEventListener('pointerdown', function () { joy.style.opacity = '1'; });
  function release(e) {
    if (e && e.pointerId !== undefined && activeId !== null && e.pointerId !== activeId) return;
    activeId = null;
    if (typeof joystick !== 'undefined' && joystick.active &&
        (!e || e.pointerId === undefined || e.pointerId === joystick.id)) {
      joystick.active = false;
      joystick.x = joystick.y = 0;
      const knob = document.getElementById('stick');
      if (knob) knob.style.transform = 'translate3d(0,0,0)';
    }
    home();
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) {
    joy.addEventListener(t, release);
  });
  window.addEventListener('blur', function () { release(null); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) release(null); });
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', function () { setTimeout(layout, 150); });
  document.addEventListener('fullscreenchange', function () { setTimeout(layout, 150); });
  window.addEventListener('load', layout);
  layout();
})();
