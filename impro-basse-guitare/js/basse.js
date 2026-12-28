/**
 * LIGNE DE BASSE (ImproBasseGuitare)
 *
 * L'app joue une ligne de basse pendant la lecture, sauf si l'utilisateur est bassiste :
 *   - piano   : basse et batterie, car l'utilisateur joue les accords
 *   - guitare : basse, accords au piano et batterie
 * Option « jouer aussi les accords », réglée à part pour chacun des deux instruments :
 * Paramètres > Audio > Pratique (js/jam-options.js). L'affichage ne change pas.
 *
 * La ligne suit le style de batterie choisi (js/batterie.js) : chaque style a deux mesures,
 * jouées en alternance et calées sur sa grosse caisse. Le rythme propre d'un accord (petit menu
 * sous sa carte) concerne le piano : la basse, elle, reste avec la batterie.
 *
 * Écriture d'une mesure de 4/4, comme pour la batterie : 16 cases = doubles croches,
 * 12 cases = croches en triolet.
 *   1 3 5 7 = note de l'accord   6 = sixte (septième si l'accord est mineur)   8 = octave
 *   a = note d'approche, un demi-ton à côté de la fondamentale suivante
 *   - = la note continue         . = silence
 *
 * API :
 *   LigneBasse.active()              true si la basse accompagne la lecture
 *   LigneBasse.accordsAussi()        true si le piano joue encore les accords
 *   LigneBasse.surTemps(pointeur, quand)   appelé par AMP.playPartoche() à chaque temps
 */
(function () {
  'use strict';

  var MOTIFS = {
    rock:    ['1---..1-1-1-..5-', '1---..1-1-1-5-a-'],
    pop:     ['1-----1-1---5---', '1-----1-1---5-a-'],
    blues:   ['1-13-35-56-5',     '1-13-35-53-a'],
    funk:    ['1-....1-..8..7..', '1-....1-..8.7-a-'],
    bossa:   ['1--55--11--55--1', '1--55--11--55--a'],
    jazz:    ['1--3--5--a--',     '8--7--5--a--'],
    ballade: ['1-------5-------', '1-------5---a---']
  };

  // Notes étouffées : part de la case tenue, puis extinction (s). Sans cela, les notes graves
  // rapprochées du rock se chevauchent et la basse résonne en continu.
  var ETOUFFE = { rock: { part: 0.6, release: 0.08 } };

  // Fondamentales entre sol 1 et fa# 2 : assez grave pour une basse,
  // assez haut pour s'entendre sur un haut-parleur de téléphone.
  var PLUS_GRAVE = 31;

  function active() {
    return typeof Manche !== 'undefined' &&
      (Manche.nomInstrument === 'choixIns_P' || Manche.nomInstrument === 'choixIns_G');
  }
  function accordsAussi() {
    if (!window.JamOptions || !JamOptions.accordsAvecBasse) return false;
    return JamOptions.accordsAvecBasse(Manche.nomInstrument === 'choixIns_G');
  }

  function fondamentale(nom) {
    var pc = Manche.nomNotesDiese_arr.indexOf(nom);
    return PLUS_GRAVE + (((pc - PLUS_GRAVE) % 12) + 12) % 12;
  }

  /** Écart en demi-tons d'un degré de l'accord avec sa fondamentale (null si l'accord ne l'a pas). */
  function ecart(type, degre) {
    var i = type.interv_arr.indexOf(degre);
    return i < 0 ? null : Manche.nomNotesDiese_arr.indexOf(type.notes_arr[i]);
  }

  /** Hauteur MIDI d'une case du motif pour l'accord acc ; suivant : accord d'après. */
  function hauteur(signe, acc, suivant) {
    var type = Partoche.typeAcc_arr[acc.numMode];
    var base = fondamentale(acc.fdtal);
    var quinte = ecart(type, 5);
    if (quinte === null) quinte = 7;
    // accord sans tierce : quarte ou seconde des accords suspendus, sinon quinte
    var tierce = [ecart(type, 3), ecart(type, 4), ecart(type, 2), quinte].filter(function (e) { return e !== null; })[0];
    var septieme = ecart(type, 7);
    switch (signe) {
      case '1': return base;
      case '8': return base + 12;
      case '5': return base + quinte;
      case '3': return base + tierce;
      case '7': return base + (septieme !== null ? septieme : 12);
      case '6':
        if (ecart(type, 6) !== null) return base + ecart(type, 6);
        if (tierce === 4 && quinte === 7) return base + 9;
        return base + (septieme !== null ? septieme : 12);
      case 'a':
        var but = suivant ? fondamentale(suivant.fdtal) : base;
        if (but === base) return base + quinte; // même fondamentale : pas d'approche
        return but > base ? but - 1 : but + 1;
    }
    return null;
  }

  function styleCourant() {
    var style = window.Batterie && Batterie.getStyle ? Batterie.getStyle() : 'rock';
    return MOTIFS[style] ? style : 'rock';
  }

  /** Motif de la mesure, selon le style de batterie. */
  function motifPour(mesure) {
    var motifs = MOTIFS[styleCourant()];
    return motifs[mesure % motifs.length];
  }

  /** Notes d'un temps : [{ note, debut, duree }], debut et duree en temps. */
  function notesDuTemps(pointeur) {
    var accords = Partoche.partoche_arr, bornes = AMP.scorePiano_arr, index = AMP.scoreChordIndex_arr;
    if (!accords || !accords.length || !index) return [];
    var coup = -1;
    for (var i = 0; i < index.length && bornes[i] <= pointeur; i++) coup = i;
    if (coup < 0 || pointeur >= bornes[bornes.length - 1]) return [];
    var p = index[coup], premier = index.indexOf(p);
    var acc = accords[p];
    if (!acc) return [];

    var suivant = accords[(p + 1) % accords.length];
    // la grille va changer de tonalité : l'approche vise le premier accord déjà transposé
    if (p === accords.length - 1 && window.JamOptions && JamOptions.premierAccordSuivant) suivant = JamOptions.premierAccordSuivant(accords[0]);

    var tempsAccord = Math.floor((pointeur - bornes[premier]) / 30);
    var motif = motifPour(p + Math.floor(tempsAccord / 4));
    var parTemps = motif.length / 4;
    var debut = (tempsAccord % 4) * parTemps;
    var notes = [];
    for (var s = debut; s < debut + parTemps; s++) {
      var signe = motif.charAt(s);
      if (signe === '-' || signe === '.') continue;
      var fin = s + 1;
      while (motif.charAt(fin) === '-') fin++;
      notes.push({ note: hauteur(signe, acc, suivant), debut: (s - debut) / parTemps, duree: (fin - s) / parTemps });
    }
    return notes;
  }

  function surTemps(pointeur, quand) {
    if (!active() || pointeur < 0) return;
    var notes = notesDuTemps(pointeur);
    var promesse = notes.length ? AMP.ensureBass() : null;
    if (!promesse) return;
    var temps = Partoche.dureeMetronome / 1000;
    var jeu = ETOUFFE[styleCourant()] || { part: 0.92 }; // un peu plus court que la case : les notes répétées restent détachées
    promesse.then(function (basse) {
      notes.forEach(function (n) {
        var debut = quand + n.debut * temps;
        basse.play(n.note, debut, { gain: AMP.volumeBasse, duration: n.duree * temps * jeu.part, release: jeu.release });
      });
    }).catch(function () {});
  }

  window.LigneBasse = { active: active, accordsAussi: accordsAussi, surTemps: surTemps, notesDuTemps: notesDuTemps };
})();
