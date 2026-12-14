/**
 * CountdownOverlay (reusable)
 * ---------------------------
 * Simple reusable visual countdown overlay.
 *
 * Usage:
 *   const cd = new CountdownOverlay({ container: '.modalDecompte4', itemSelector: '.sp{n}', values: [1,2,3,4] });
 *   cd.show(1); // show "1" with animation
 *   cd.hide();
 *
 * It animates the displayed number by scaling it up and fading it out, while keeping
 * a faint "trail" (a ghost copy) behind it.
 */
(function (global) {
  'use strict';

  function CountdownOverlay(options) {
    options = options || {};
    this.containerSelector = options.container || '.modalDecompte4';
    this.itemSelectorPattern = options.itemSelector || '.sp{n} span, .sp{n}'; // fallback handled
    this.values = options.values || [1, 2, 3, 4];
    this._lastIndex = -1;
  }

  CountdownOverlay.prototype._getContainer = function () {
    return document.querySelector(this.containerSelector);
  };

  CountdownOverlay.prototype._getItem = function (n) {
    // Prefer the inner span (legacy structure: .sp1 > span) for animation, fallback to container span
    // Attention : la « traînée » (clone) est insérée AVANT le chiffre dans le même parent.
    // Il faut donc exclure .countdown-trail, sinon au 2e affichage on animait l'ancienne
    // traînée (aussitôt supprimée) et le vrai chiffre restait caché : décompte 1 fois sur 2.
    var wrapper = document.querySelector(this.containerSelector + ' .sp' + n);
    if (!wrapper) return { wrapper: null, inner: null };
    var inner = wrapper.querySelector('span:not(.countdown-trail)');
    return { wrapper: wrapper, inner: inner || wrapper };
  };

  CountdownOverlay.prototype._ensureTrail = function (inner, wrapper) {
    if (!inner) return null;
    var host = (wrapper && wrapper !== inner) ? wrapper : inner.parentNode;
    // remove old trails in host to avoid accumulation
    var oldTrails = host.querySelectorAll('.countdown-trail');
    for (var i = 0; i < oldTrails.length; i++) {
      if (oldTrails[i].parentNode) oldTrails[i].parentNode.removeChild(oldTrails[i]);
    }
    var trail = inner.cloneNode(true);
    // Ne pas copier la classe spN (sinon hideAll le traite comme un chiffre)
    trail.className = 'countdown-trail';
    trail.removeAttribute('id');
    trail.textContent = inner.textContent;
    // place trail behind
    if (inner.parentNode) inner.parentNode.insertBefore(trail, inner);
    return trail;
  };

  CountdownOverlay.prototype.hideAll = function () {
    var container = this._getContainer();
    if (!container) return;
    var nodes = container.querySelectorAll("span[class^='sp']");
    for (var i = 0; i < nodes.length; i++) nodes[i].style.display = 'none';
    var trails = container.querySelectorAll('.countdown-trail');
    for (var j = 0; j < trails.length; j++) { trails[j].style.display = 'none'; }
  };

  CountdownOverlay.prototype.show = function (value, options) {
    options = options || {};
    var container = this._getContainer();
    if (!container) return;

    var n = Number(value);
    if (!isFinite(n)) return;

    container.style.display = 'block';
    this.hideAll();

    var parts = this._getItem(n);
    var wrapper = parts.wrapper;
    var inner = parts.inner;
    if (!wrapper || !inner) return;

    wrapper.style.display = 'block';
    inner.style.display = 'inline-block';

    // The visible countdown elements are absolutely positioned at 50%/50% (translate(-50%,-50%)).
    // Always preserve that centering during the scale animation to avoid drifting.
    var centered = true;

    // Reset any previous inline animation state
    inner.classList.remove('countdown-pop', 'countdown-pop-centered');
    inner.style.opacity = '1';
    inner.style.transform = 'translate(-50%, -50%) scale(0.6)';
    inner.style.transformOrigin = 'center center';

    var trail = this._ensureTrail(inner, wrapper);
    if (trail) {
      trail.style.display = 'inline-block';
      trail.classList.remove('countdown-trail-pop');
      trail.style.opacity = '0.35';
      trail.style.transform = 'translate(-50%, -50%) scale(0.6)';
      trail.style.transformOrigin = 'center center';
    }

    // Force reflow then animate
    // eslint-disable-next-line no-unused-expressions
    inner.offsetWidth;
    inner.classList.add('countdown-pop-centered');
    if (trail) trail.classList.add('countdown-trail-pop');

    this._lastIndex = n;
  };

  CountdownOverlay.prototype.hide = function () {
    var container = this._getContainer();
    if (!container) return;
    container.style.display = 'none';
    this.hideAll();
  };

  global.CountdownOverlay = CountdownOverlay;
})(window);
