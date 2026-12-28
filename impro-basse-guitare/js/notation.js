/**
 * notation.js : écriture des notes à l'écran (♯ ou ♭) selon la tonalité et l'accord.
 *
 * L'app continue de calculer, jouer et enregistrer avec les 12 noms en dièses
 * (Manche.nomNotesDiese_arr). Ce module ne change que ce qui est affiché.
 *
 * - Note de la tonalité : nom de la gamme (si bémol majeur : B♭ C D E♭ F G A).
 * - Note d'un accord : une lettre par degré, à partir de la fondamentale
 *   (Cm7 = C E♭ G B♭, E7 = E G♯ B D), quelle que soit la tonalité.
 * - Pas de double altération : on écrit le nom simple (G plutôt que F𝄪).
 */
var Notation = (function () {
  'use strict';

  var LETTRES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  var HAUTEURS = [0, 2, 4, 5, 7, 9, 11];
  var DIESES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  var BEMOLS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];

  function hauteur(note) { return Manche.nomNotesDiese_arr.indexOf(note); }

  /** Écart, en demi-tons (-6 à 5), entre une hauteur et la lettre qui la porte. */
  function alteration(h, lettre) { return (h - HAUTEURS[lettre] + 18) % 12 - 6; }

  function ecrit(lettre, alt) {
    return LETTRES[lettre] + (alt === 1 ? '♯' : alt === -1 ? '♭' : '');
  }

  function gammeCourante() { return Manche.lesGammes[Partoche.nbDieze] || Manche.lesGammes[0]; }

  function enBemols(gamme) { return gamme.nom.indexOf('♭') >= 0 || gamme.nom === 'F'; }

  /** Noms des 12 hauteurs dans une tonalité. */
  function nomsDansGamme(gamme) {
    if (gamme._noms) return gamme._noms;
    var noms = (enBemols(gamme) ? BEMOLS : DIESES).slice();
    var lettre = LETTRES.indexOf(gamme.nom.charAt(0));
    [0, 2, 4, 5, 7, 9, 11].forEach(function (pas, i) {
      var h = (hauteur(gamme.tonique) + pas) % 12;
      var l = (lettre + i) % 7;
      noms[h] = ecrit(l, alteration(h, l));
    });
    gamme._noms = noms;
    return noms;
  }

  /** Note seule, écrite dans la tonalité en cours. */
  function note(n) {
    var h = hauteur(n);
    return h < 0 ? n : nomsDansGamme(gammeCourante())[h];
  }

  /** Écrit un accord à partir du nom de sa fondamentale ; cout = lisibilité (plus petit = mieux). */
  function ecritAccord(nomFdtal, hFdtal, type, secours) {
    var lettre = LETTRES.indexOf(nomFdtal.charAt(0));
    var cout = 0;
    var noms = type.notes_arr.map(function (n, i) {
      var h = (hFdtal + hauteur(n)) % 12;
      var l = (lettre + type.interv_arr[i] - 1) % 7;
      var alt = alteration(h, l);
      if (Math.abs(alt) > 1) { cout += 10; return secours[h]; }
      cout += Math.abs(alt);
      return ecrit(l, alt);
    });
    return { noms: noms, cout: cout };
  }

  /** Noms des notes d'un accord, dans l'ordre de type.notes_arr (la fondamentale en premier). */
  function accord(fdtal, type) {
    var h = hauteur(fdtal);
    if (h < 0 || !type) return [];
    var gamme = gammeCourante();
    var bemols = enBemols(gamme);
    var secours = bemols ? BEMOLS : DIESES;
    if (gamme.notes_arr.indexOf(fdtal) >= 0 || DIESES[h] === BEMOLS[h]) {
      return ecritAccord(nomsDansGamme(gamme)[h], h, type, secours).noms;
    }
    // Fondamentale étrangère à la tonalité : l'écriture la plus simple des deux.
    var d = ecritAccord(DIESES[h], h, type, DIESES);
    var b = ecritAccord(BEMOLS[h], h, type, BEMOLS);
    if (d.cout === b.cout) return bemols ? b.noms : d.noms;
    return d.cout < b.cout ? d.noms : b.noms;
  }

  /** Tonalité affichée : « B♭M / Gm ». */
  function tonalite() {
    var g = gammeCourante();
    return g.gamme;
  }

  function ecritDans(el, texte) {
    if (el && el.textContent !== texte) el.textContent = texte;
  }

  /** Notes des cartes d'accord (de l'aiguë à la fondamentale). */
  function majCartes() {
    Partoche.partoche_arr.forEach(function (acc, p) {
      var noms = accord(acc.fdtal, Partoche.typeAcc_arr[acc.numMode]);
      ['col1', 'col3'].forEach(function (col) {
        var spans = document.querySelectorAll('#partoche_' + p + ' .contain .' + col + ' .uneNote');
        for (var i = 0; i < spans.length; i++) {
          var nom = noms[noms.length - 1 - i];
          if (nom) ecritDans(spans[i].querySelector('b') || spans[i], nom);
        }
      });
    });
  }

  /** Notes du manche : note touchée et gamme (celles de l'accord sont écrites par Manche.afficheAccord). */
  function majManche() {
    for (var f = 0; f < Manche.nbFrettes; f++) {
      for (var c = 0; c < Manche.nbCordes; c++) {
        var cellule = Manche.frette_corde_notes_arr[f] && Manche.frette_corde_notes_arr[f][c];
        if (!cellule) continue;
        var nom = note(cellule.note);
        ecritDans(document.querySelector('#note_' + f + '_' + c + ' .nomNote'), nom);
        ecritDans(document.querySelector('#noteGamme_' + f + '_' + c + ' .nomNote'), nom);
      }
    }
  }

  /** Touches du choix de la fondamentale (fenêtre d'édition d'un accord). */
  function majEdition() {
    document.querySelectorAll('#notes_btns button.choixNote').forEach(function (b) {
      ecritDans(b.querySelector('span'), note(Manche.nomNotesDiese_arr[Number(b.getAttribute('data-num'))]));
    });
  }

  /** À appeler quand la tonalité ou un accord a changé. */
  function applique() {
    majCartes();
    majManche();
    majEdition();
    if (Manche.accAffiche_arr && Manche.accAffiche_arr.mode) Manche.afficheAccord(Manche.accAffiche_arr);
  }

  return { note: note, accord: accord, tonalite: tonalite, applique: applique, majCartes: majCartes, majManche: majManche };
})();
