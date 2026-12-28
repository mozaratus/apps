/**
 * GUITARE D'ACCOMPAGNEMENT
 * ========================
 * Avec l'instrument « Piano », l'utilisateur tient le piano : pendant la lecture, l'app joue les
 * accords à la guitare, en plus de la basse et de la batterie. Le rythme suivi est celui de la grille.
 * Une case (Paramètres > Audio > Pratique) permet de la couper, un curseur règle son volume.
 *
 * Les accords sont placés comme sur un vrai manche : une note par corde, la main sur quatre cases,
 * la fondamentale sur la corde de mi grave ou de la. Les cordes sont grattées l'une après l'autre,
 * vers le bas sur les temps et vers le haut entre les temps.
 *
 * API (window.AccordsGuitare) :
 *   active()                          true si la guitare joue les accords
 *   position(accord)                  notes MIDI de l'accord, de la corde grave à la corde aiguë
 *   joue(accord, duree, quand, bas)   gratte l'accord ; bas : false pour un coup vers le haut
 */
(function () {
  'use strict';

  var CORDES = [40, 45, 50, 55, 59, 64]; // mi la ré sol si mi
  var PLUS_GRAVE = 41;    // fa : le mi grave se mélange à la ligne de basse
  var ECART = 0.008;      // s entre deux cordes, coup vers le bas
  var ECART_HAUT = 0.006; // s entre deux cordes, coup vers le haut
  var RELEASE = 0.18;     // s, la main étouffe les cordes avant l'accord suivant
  var CLE_VOLUME = 'impro_volumeGuitare';
  var memo = {};

  function active() {
    return typeof Manche !== 'undefined' && Manche.nomInstrument === 'choixIns_P' &&
      !!window.JamOptions && JamOptions.guitareAuPiano();
  }

  /** Note la position : plus c'est petit, mieux c'est. */
  function cout(notes, frettes, ecarts, fondamentale) {
    var c = 0, compte = {};
    notes.forEach(function (n) {
      var e = (((n - fondamentale) % 12) + 12) % 12;
      compte[e] = (compte[e] || 0) + 1;
    });
    ecarts.forEach(function (e) {
      if (!compte[e]) c += e === 7 ? 4 : 20;               // la quinte peut manquer, pas les autres
      else if (compte[e] > 1 && e !== 0 && e !== 7) c += 3; // une seule tierce, une seule septième
    });
    c += (5 - notes.length) * 2;                           // un accord bien rempli : cinq cordes ou plus
    frettes.forEach(function (f) { if (f < frettes[0]) c += 0.5; });
    for (var i = 1; i < notes.length; i++) if (notes[i] <= notes[i - 1]) c += 15;
    var serrees = frettes.filter(function (f) { return f > 0; });
    if (serrees.length) {
      var etendue = Math.max.apply(null, serrees) - Math.min.apply(null, serrees);
      c += etendue > 3 ? 30 : etendue; // quatre cases au plus
    }
    return c;
  }

  function position(accord) {
    var cle = accord.fdtal + '|' + accord.numMode;
    if (!memo[cle]) memo[cle] = cherche(accord);
    var octave = accord.octaveShift || 0;
    return memo[cle].map(function (n) { return n + octave; });
  }

  function cherche(accord) {
    var pc = Manche.nomNotesDiese_arr.indexOf(accord.fdtal);
    var ecarts = Partoche.typeAcc_arr[accord.numMode].notes_arr.map(function (n) { return Manche.nomNotesDiese_arr.indexOf(n); });
    var meilleur = null, moindre = Infinity;

    // fondamentale sur la corde de mi grave ou sur celle de la, plutôt en bas du manche
    [0, 1].forEach(function (corde) {
      var caseF = ((pc - CORDES[corde]) % 12 + 12) % 12;
      var malus = caseF > 7 ? 10 : caseF * 0.3;
      if (CORDES[corde] + caseF < PLUS_GRAVE) malus += 5;
      var debut = Math.max(0, caseF - 2), fin = Math.max(4, caseF + 3);

      (function essaie(c, notes, frettes) {
        if (c === CORDES.length) {
          var v = malus + cout(notes, frettes, ecarts, pc);
          if (v < moindre) { moindre = v; meilleur = notes; }
          return;
        }
        for (var f = debut; f <= fin; f++) {
          if (ecarts.indexOf((((CORDES[c] + f - pc) % 12) + 12) % 12) < 0) continue;
          essaie(c + 1, notes.concat(CORDES[c] + f), frettes.concat(f));
        }
        essaie(c + 1, notes, frettes); // corde non jouée
      })(corde + 1, [CORDES[corde] + caseF], [caseF]);
    });
    return meilleur;
  }

  function joue(accord, duree, quand, bas) {
    if (!accord) return;
    var promesse = AMP.ensureGuitare();
    if (!promesse) return;
    var notes = position(accord);
    // vers le haut, la main ne touche que les cordes aiguës
    if (bas === false) notes = notes.slice(-4).reverse();
    var ecart = bas === false ? ECART_HAUT : ECART;
    var force = bas === false ? 0.75 : 1;
    promesse.then(function (guitare) {
      var debut = Math.max(quand || 0, AMP.actx.currentTime);
      notes.forEach(function (n, i) {
        var t = debut + i * ecart;
        guitare.play(n, t, { gain: AMP.volumeGuitare * force, release: RELEASE })
          .stop(Math.max(t + 0.05, debut + duree - 0.03));
      });
    }).catch(function () {});
  }

  // Curseur « Guitare » : même échelle que les autres instruments (24 % = 2,4), mémorisé dans localStorage
  function initVolume() {
    var curseur = document.getElementById('range_guitareVol');
    if (!curseur) return;
    var valeur = curseur.parentNode.querySelector('.volume-value');
    var v = 0;
    try { v = Number(window.localStorage.getItem(CLE_VOLUME)); } catch (e) {}
    if (v >= 1 && v <= 100) curseur.value = Math.round(v);
    function applique() {
      AMP.volumeGuitare = curseur.value / 10;
      valeur.textContent = curseur.value + '%';
    }
    function change(e) {
      e.stopPropagation();
      applique();
      try { window.localStorage.setItem(CLE_VOLUME, curseur.value); } catch (err) {}
    }
    applique();
    curseur.addEventListener('input', change);
    curseur.addEventListener('change', change);
  }

  window.AccordsGuitare = { active: active, position: position, joue: joue };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initVolume);
  else initVolume();
})();
