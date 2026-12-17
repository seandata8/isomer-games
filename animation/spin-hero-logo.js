/* Makes the logo in the home page banner spin. Needs fluorobullvalene-spin.js.
 *
 * The page has the still logo. This puts the spinning one, which starts in the same pose, in its place.
 * The still logo stays if the animation can't run, or if the visitor has asked for less motion.
 * A click pauses it and starts it again, and it rests while it's scrolled out of view.
 */
(function () {
  'use strict';
  var still = document.querySelector('.hero img');
  if (!still || !window.BullvaleneSpin || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var canvas = document.createElement('canvas'), px = Math.round(96 * Math.min(3, window.devicePixelRatio || 1)), player;
  canvas.width = canvas.height = px;
  canvas.className = 'spinning-logo';
  canvas.title = 'Click to pause or spin';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', still.alt);
  try { player = new BullvaleneSpin.Player(canvas); player.draw(0); } catch (e) { return; }      // no WebGL

  var time = 0, last = null, paused = false, visible = true, frame = 0;
  function tick(now) {
    if (last !== null) time += Math.min(0.1, (now - last) / 1000);
    last = now; player.draw(time); frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame); last = null;
    if (!paused && visible) frame = requestAnimationFrame(tick);
  }
  canvas.addEventListener('click', function () { paused = !paused; update(); });
  canvas.addEventListener('webglcontextlost', function () { paused = true; update(); canvas.replaceWith(still); });
  if (window.IntersectionObserver) new IntersectionObserver(function (seen) { visible = seen[seen.length - 1].isIntersecting; update(); }).observe(canvas);
  still.replaceWith(canvas);
  update();
})();
