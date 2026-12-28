/**
 * TestAudio.js : aperçu sonore des volumes (Paramètres > Audio et Paramètres > Batterie).
 *
 * Quand on bouge un curseur de volume, l'instrument réglé se fait entendre au nouveau volume.
 * Pendant la lecture ou l'écoute de la batterie, rien n'est ajouté : le changement s'entend déjà.
 */
(function () {
  'use strict';

  var ECART = 250; // ms entre deux sons pendant que le curseur glisse
  var DUREE = 0.6; // s
  var dernier = 0, timer = null, voix = [];

  // Toujours les mêmes notes, pour bien comparer les volumes (do majeur, do grave à la basse)
  function notes(promesse, hauteurs, volume) {
    if (!promesse) return;
    promesse.then(function (instrument) {
      voix.forEach(function (v) { v.stop(AMP.actx.currentTime); });
      voix = hauteurs.map(function (h) {
        return instrument.play(h, AMP.actx.currentTime, { gain: volume, duration: DUREE });
      });
    }).catch(function () {});
  }

  /** Son qui correspond au curseur, ou null si ce n'est pas un curseur de volume. */
  function sonDe(curseur) {
    if (curseur.id === 'range_midiVol') return function () { notes(AMP.ensurePiano(), [60, 64, 67], AMP.volumeMidi); };
    if (curseur.id === 'range_guitareVol') return function () { notes(AMP.ensureGuitare(), [48, 52, 55, 60, 64], AMP.volumeGuitare); };
    if (curseur.id === 'range_basseVol') return function () { notes(AMP.ensureBass(), [36], AMP.volumeBasse); };
    if (curseur.dataset.batterie || curseur.id === 'range_metronomeVol') {
      return function () { Batterie.apercu(curseur.dataset.batterie); };
    }
    return null;
  }

  function joue(son) {
    timer = null;
    if (Partoche.lecturePartoche_b) return;
    dernier = Date.now();
    if (AMP.actx.state === 'suspended') AMP.actx.resume();
    son();
  }

  // En capture : certains curseurs arrêtent la propagation. Le délai laisse d'abord régler le volume,
  // et le dernier son est toujours joué au volume final.
  document.addEventListener('input', function (e) {
    var son = e.target.type === 'range' ? sonDe(e.target) : null;
    if (!son) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(joue, Math.max(0, dernier + ECART - Date.now()), son);
  }, true);
})();
