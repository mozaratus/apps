/**
 * OPTIONS DE PRATIQUE (ImproBasseGuitare)
 * =======================================
 * Cinq options, réglées dans Paramètres > Audio > Pratique, appliquées pendant la lecture :
 *   - tempoAuto  : le tempo monte de TEMPO_PAS BPM à chaque tour de la grille (jusqu'au max du curseur)
 *   - tonaliteTourne : la grille est transposée d'une quarte (+5 demi-tons) à chaque tour
 *   - sansFondamentale : le piano ne joue pas la fondamentale (le bassiste la joue)
 *   - guitareAuPiano : instrument « Piano », l'app joue les accords à la guitare (js/guitare.js), cochée au départ
 *   - accordsGuitare : instrument « Guitare », l'app joue les accords au piano, cochée au départ
 *
 * API (window.JamOptions) :
 *   init()               relie les cases à cocher (#jamOpt_*) et restaure les choix
 *   isRootless()         true si le piano doit omettre la fondamentale
 *   onStart()            appelé par AMP au lancement de la lecture
 *   onLoopEnd()          appelé par AMP à la fin de chaque tour ; renvoie { tempoChanged: bool }
 *                        Au 2e tour complet d'une même lecture, compte une « réussite » pour la demande d'avis.
 *
 * Les libellés viennent de CloodSql.i18n (clés jamPractice, jamTempoAuto, jamKeyCycle, jamRootless, jamAddGuitar, jamAddPiano).
 */
(function () {
  'use strict';

  var PREFIX = 'improBasseGuitare_jam_';
  var TEMPO_PAS = 5; // = le pas (step) du curseur #speedPartoche_range
  var DEMI_TONS_PAR_TOUR = 5;
  var OPTIONS = ['tempoAuto', 'tonaliteTourne', 'sansFondamentale', 'guitareAuPiano', 'accordsGuitare'];
  var etat = { tempoAuto: false, tonaliteTourne: false, sansFondamentale: false, guitareAuPiano: true, accordsGuitare: true };

  function charge() {
    OPTIONS.forEach(function (k) {
      try {
        var choix = window.localStorage.getItem(PREFIX + k);
        if (choix !== null) etat[k] = choix === '1';
      } catch (_e) {}
    });
  }
  function sauve(k) {
    try { window.localStorage.setItem(PREFIX + k, etat[k] ? '1' : '0'); } catch (_e) {}
  }

  function init() {
    charge();
    OPTIONS.forEach(function (k) {
      var box = document.getElementById('jamOpt_' + k);
      if (!box) return;
      box.checked = etat[k];
      box.addEventListener('change', function () {
        etat[k] = !!box.checked;
        sauve(k);
      });
    });
  }

  function isRootless() {
    if (window.LigneBasse && LigneBasse.active()) return false; // option réservée aux bassistes
    return !!etat.sansFondamentale && typeof Partoche !== 'undefined' && !!Partoche.lecturePartoche_b;
  }

  /** Premier accord du prochain tour : transposé si la tonalité tourne. */
  function premierAccordSuivant(accord) {
    if (!etat.tonaliteTourne) return accord;
    return { fdtal: AMP.transposageNote(DEMI_TONS_PAR_TOUR, accord.fdtal), numMode: accord.numMode };
  }

  /** Monte le tempo de TEMPO_PAS BPM. Renvoie true si le tempo a changé. */
  function monteTempo() {
    var range = document.getElementById('speedPartoche_range');
    if (!range || typeof Partoche === 'undefined') return false;
    var max = parseInt(range.max, 10) || 320;
    var bpm = parseInt(range.value, 10) || 90;
    if (bpm >= max) return false;
    bpm = Math.min(max, bpm + TEMPO_PAS);
    range.value = bpm;
    var bpmValue = Math.round(60000 / bpm);
    Partoche.speedPartoche = bpmValue * 4;
    Partoche.dureeMetronome = Partoche.speedPartoche / 4;
    var speedSpan = document.getElementById('speedspan');
    if (speedSpan) speedSpan.innerHTML = bpm + '&nbsp;BPM';
    return true;
  }

  /** Transpose la grille en cours (sans l'enregistrer). */
  function tourneTonalite() {
    if (typeof Partoche === 'undefined' || typeof AMP === 'undefined') return;
    if (!Partoche.partoche_arr || !Partoche.partoche_arr.length) return;
    if (typeof AMP.transposageNote !== 'function' || typeof Partoche.creePartocheHTML !== 'function') return;
    for (var p = 0; p < Partoche.partoche_arr.length; p++) {
      Partoche.partoche_arr[p].fdtal = AMP.transposageNote(DEMI_TONS_PAR_TOUR, Partoche.partoche_arr[p].fdtal);
    }
    Partoche.creePartocheHTML();
  }

  var toursJoues = 0;
  function onStart() { toursJoues = 0; }

  function onLoopEnd() {
    var res = { tempoChanged: false };
    toursJoues++;
    if (toursJoues === 2 && window.AutresApps && typeof AutresApps.noteSuccess === 'function') AutresApps.noteSuccess();
    if (etat.tempoAuto) res.tempoChanged = monteTempo();
    if (etat.tonaliteTourne) tourneTonalite();
    return res;
  }

  window.JamOptions = { init: init, isRootless: isRootless, premierAccordSuivant: premierAccordSuivant,
    accordsGuitare: function () { return etat.accordsGuitare; },
    guitareAuPiano: function () { return etat.guitareAuPiano; }, onStart: onStart, onLoopEnd: onLoopEnd };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
