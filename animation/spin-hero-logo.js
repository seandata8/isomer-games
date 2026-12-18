/* Makes the logo in the home page banner spin. Needs fluorobullvalene-spin.js, and fluorobullvalene-egg.js for the
 * easter egg.
 *
 * The page has the still logo. This puts the spinning one, which starts in the same pose, in its place.
 * The still logo stays if the animation can't run, or if the visitor has asked for less motion.
 * A click plays the easter egg: the molecule goes through its four isomers and back. The line about the logo gets
 * "(Try clicking it.)" added, only when the egg can play.
 * It rests while it's scrolled out of view.
 */
(function () {
  'use strict';
  var still = document.querySelector('.hero img');
  if (!still || !window.BullvaleneSpin || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var canvas = document.createElement('canvas'), px = Math.round(96 * Math.min(3, window.devicePixelRatio || 1)), player;
  canvas.width = canvas.height = px;
  canvas.className = 'spinning-logo';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', still.alt);
  try { player = new BullvaleneSpin.Player(canvas); player.draw(0); } catch (e) { return; }      // no WebGL

  var EGG = window.BullvaleneEgg;
  var time = 0, egg = -1, last = null, visible = true, lost = false, frame = 0;

  function tick(now) {
    var dt = last === null ? 0 : Math.min(0.1, (now - last) / 1000), s = null;
    last = now;
    if (egg >= 0) {
      egg += dt;
      s = EGG.scene(egg, 2 * Math.PI * time / BullvaleneSpin.turn);
      player.setZoom(s ? EGG.zoom(egg) : 1);
      if (s) player.drawSticks(s); else egg = -1;
    }
    if (!s) { time += dt; player.draw(time); }
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame); last = null;
    if (visible && !lost) frame = requestAnimationFrame(tick);
  }
  if (EGG) {
    canvas.title = 'Click to see all four isomers';
    canvas.addEventListener('click', function () { if (egg < 0) egg = 0; });
    var fact = document.querySelector('.hero .logo-fact');            // only offered when clicking does something
    if (fact) fact.appendChild(document.createTextNode(' (Try clicking it.)'));
  }
  canvas.addEventListener('webglcontextlost', function () { lost = true; update(); canvas.replaceWith(still); });
  if (window.IntersectionObserver) new IntersectionObserver(function (seen) { visible = seen[seen.length - 1].isIntersecting; update(); }).observe(canvas);
  still.replaceWith(canvas);
  update();
})();
