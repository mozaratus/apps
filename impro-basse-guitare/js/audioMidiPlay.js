/**
 * audioMidiPlay.js
 * 
 * Ce module gère la lecture audio et MIDI de l'application. Il s'occupe de la
 * génération des sons, du métronome, et de la synchronisation de la lecture
 * des partitions.
 * 
 * Variables globales principales :
 * - trsp_val : Valeur de transposition
 * - volumeMidi : Volume du son MIDI
 * - volumeMetronome : Volume du métronome
 * - metroSound : Élément audio du métronome
 * - instruMonof : Instrument monophonique
 * - instruBass : Instrument basse
 * - instruPiano : Instrument piano
 * - scorePiano_arr : Partition pour le piano
 * 
 * Fonctions principales :
 * 
 * AMP.init()
 * - Appelé par : Application principale au démarrage
 * - Fonction : Initialise le module audio
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * AMP.initSound()
 * - Appelé par : AMP.init()
 * - Fonction : Initialise le contexte audio et charge les instruments
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * AMP.sonParInstr()
 * - Appelé par : Changement d'instrument
 * - Fonction : Charge le son approprié pour l'instrument sélectionné
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * AMP.upDown(v)
 * - Appelé par : Contrôles de transposition
 * - Fonction : Ajuste la valeur de transposition
 * - Paramètres : 
 *   - v : number (valeur de changement)
 * - Retour : Aucun
 * 
 * AMP.metronome_fx()
 * - Appelé par : Timer du métronome
 * - Fonction : Joue le son du métronome
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * AMP.playPartocheIHM()
 * - Appelé par : Bouton play/stop
 * - Fonction : Gère la lecture/arrêt de la partition
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * AMP.fillARR_ScorePiano()
 * - Appelé par : AMP.playPartoche()
 * - Fonction : Prépare la partition pour le piano
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * AMP.playPartoche()
 * - Appelé par : AMP.playPartocheIHM()
 * - Fonction : Démarre la lecture de la partition
 * - Paramètres : Aucun
 * - Retour : Aucun
 */

function AMP() {}


AMP.trsp_val = 24;
AMP.volumeMidi = 2.4;
AMP.volumeBasse = 2.4; // notes jouées sur le manche (curseur « Basse / Guitare » des réglages)
AMP.volumeMetronome = .6;
AMP.metroSound = {};
// le bouton déclenche arpège ou accord ou rien.
AMP.choixAccArpARP_b3 = "none";
AMP.errorVolontaire = false;
AMP.instruMonof = {}
AMP.instruBass = {}
AMP.instruPiano = {}
AMP.sfCharge_b = false;
AMP.scorePiano_arr = [];
AMP.actx = {}
AMP.lastAccordTime = 0;

/**
 * 
 */
AMP.init = function() {
  AMP.choixAccArpARP_b3 = "none";
  AMP.metroSound = document.querySelector('#metronome_wav');
  AMP.upDown(0);
  //
  AMP.initSound();
};

AMP.initSound = function() {
  AMP.actx = new (window.AudioContext || window.webkitAudioContext)();
  AMP.instruPiano = null;
  AMP.instruBass = null;
  // Précharger en douceur (non bloquant)
  window.setTimeout(() => {
    try { AMP.ensureBass(); } catch (e) {}
    try { AMP.ensurePiano(); } catch (e) {}
  }, 1000);
}

AMP.ensurePiano = function() {
  try { if (!AMP.actx) AMP.actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  if (!AMP.instruPiano || typeof AMP.instruPiano.then !== 'function') {
    try {
      AMP.instruPiano = Sampler.instrument(AMP.actx, 'piano');
      AMP.instruPiano.catch(function () { AMP.instruPiano = null; });
    } catch (e) {
      AMP.instruPiano = null;
    }
  }
  return AMP.instruPiano;
}

AMP.ensureBass = function() {
  try { if (!AMP.actx) AMP.actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  if (!AMP.instruBass || typeof AMP.instruBass.then !== 'function') {
    try {
      AMP.instruBass = Sampler.instrument(AMP.actx, 'basse');
      AMP.instruBass.catch(function () { AMP.instruBass = null; });
    } catch (e) {
      AMP.instruBass = null;
    }
  }
  return AMP.instruBass;
}

AMP.sonParInstr = function() {
    if (!AMP.sfCharge_b) {
      AMP.sfCharge_b = true;
      // // console.log("--- Load soudFont Load ----------------------->>");
      window.setTimeout(() => {
        AMP.sfCharge_b = true;

        fx();
      }, 400);
    } else {
      fx();
    }

    function fx() {
      // // console.log("Update instruMonof :: Load soudFont FX");
      switch (Manche.nomInstrument) {
        case "choixIns_B4":
        case "choixIns_B5":
        case "choixIns_B6":
        case "choixIns_G":
        case "choixIns_V":
        case "choixIns_Bj":
          AMP.instruMonof = Sampler.instrument(AMP.actx, 'basse');
          break;
          // case "choixIns_G":
          //     AMP.instruMonof = new Soundfont.instrument(AMP.actx,
          //         './soundfont/asset/acoustic_guitar_nylon-ogg.js');
          //     break;
          // case "choixIns_V":
          //     // Violon
          //     AMP.instruMonof = new Soundfont.instrument(AMP.actx,
          //         './soundfont/asset/viola-ogg.js');
          //     break;
          // case "choixIns_Bj":
          //     // Banjo
          //     AMP.instruMonof = new Soundfont.instrument(AMP.actx,
          //         './soundfont/asset/banjo-ogg.js');
          //     break;
        default:
          // // console.log("**** Boulette " + Manche.nomInstrument);
      }
    }
  }
  //---------------------------- IHM
  //
AMP.upDown = function(v) {
  AMP.trsp_val += v;
  if (AMP.trsp_val < 0) {
    AMP.trsp_val = 0;
  }
  if (AMP.trsp_val > 60) {
    AMP.trsp_val = 60;
  }
  //upDwn_span.innerHTML = AMP.trsp_val;
};


AMP.metronome_fx = function() {
  AMP.metroSound.currentTime = 0;
  AMP.metroSound.volume = AMP.volumeMetronome;

  var playPromise = AMP.metroSound.play();

  if (playPromise !== undefined) {
    playPromise
      .then(_ => {})
      .catch(error => {
        console.log("Play PAAAAAS l'metro %o", error);
      });
  }
};

// if (playPromise !== null){
//     playPromise.catch(() => { media.play(); })
// }

//---------------------------------
// Appelé parle bouton sur l'IHM
//
AMP.playPartocheIHM = function() {
  //    var btn = document.querySelector("#playStop_btn");
  //Partoche.dureeMetronome = Ihm_exo.delayBPM; // Math.round(Partoche.speedPartoche / 4);
  // // console.log("Partoche.dureeMetronome " + Partoche.dureeMetronome);

  if (!Partoche.lecturePartoche_b) {
    // btn.innerHTML = " &#11200 ";
    // btn.style.backgroundColor = "#C40";
    Partoche.lecturePartoche_b = true;
    AMP.playPartoche();
    // Ihm_exo.joueExoClick();
  } else {
    Partoche.lecturePartoche_b = false;
    // btn.innerHTML = " &#10148 ";
    // btn.style.backgroundColor = "#0C4";
    AMP.stopPartoche();
    Ihm_glob.stopClick();
  }
};

AMP.fillARR_ScorePiano = function() {
  // Prépare la partition globale.
  // Si un rythme est sélectionné (PratiqueControls), chaque accord = 1 mesure de 4 temps
  // découpée en "coups" selon le rythme. Rythme par accord (override) prioritaire,
  // sinon rythme global. Repli sur la durée propre à chaque accord si pas de contrôle.
  AMP.scorePiano_arr = [];
  AMP.scoreChordIndex_arr = []; // index d'accord pour chaque coup
  AMP.scoreHitIndex_arr = [];   // index du coup dans le rythme (pour le surlignage)
  AMP.scorePiano_arr.push(0);
  var old_v = 0;

  var useRhythm = !!(window.PratiqueControls && typeof PratiqueControls.getBeatsFor === 'function');
  var globalBeats = (useRhythm && window.PratiqueControls.getBeats) ? PratiqueControls.getBeats() : null;

  for (var c = 0; c < Partoche.partoche_arr.length; c++) {
    var own = Partoche.partoche_arr[c] ? Partoche.partoche_arr[c].rythme : null;
    var beats = null;
    if (useRhythm) {
      beats = own ? PratiqueControls.getBeatsFor(own) : globalBeats;
    }
    if (useRhythm && beats && beats.length) {
      for (var b = 0; b < beats.length; b++) {
        AMP.scoreChordIndex_arr.push(c);
        AMP.scoreHitIndex_arr.push(b);
        var v = beats[b] * 30; // 1 temps (noire) = 30 unités = 1 tick (delta 15)
        v += old_v;
        AMP.scorePiano_arr.push(v);
        old_v = v;
      }
    } else {
      AMP.scoreChordIndex_arr.push(c);
      AMP.scoreHitIndex_arr.push(0);
      var v2 = Partoche.partoche_arr[c].duree;
      v2 += old_v;
      AMP.scorePiano_arr.push(v2);
      old_v = v2;
    }
  }
  // durée de la partition
  Partoche.timeDernierAcc = AMP.scorePiano_arr[AMP.scorePiano_arr.length - 1] || 0;
  Partoche.dureeTotal_ms = Partoche.timeDernierAcc / 30 * Partoche.dureeMetronome;
  var dureeEl = document.querySelector(".dureeP_div");
  if (dureeEl) dureeEl.innerHTML = Number((Partoche.dureeTotal_ms / 1000).toFixed(2)) + "s";
}


/****************************************************************************************
 * 
 */
AMP.playPartoche = function() {
  // Sécurité : éviter un double timer (qui ferait défiler le décompte/lecture 2x trop vite)
  try { clearInterval(Partoche.timerMetroId); } catch (e) {}
  Partoche.timerMetroId = null;

  JoueExo.nbRepeat = 10;
  var nbTour = 0;

  JoueExo.totalNotesSeq = 2;
  // Résolution demi-temps (15 unités) pour supporter les croches (0.5 temps).
  // 1 temps (noire) = 30 unités ; 2 ticks de 15 = 1 temps.
  Ihm_exo.pointeurPartoche_delta = 15;

  AMP.fillARR_ScorePiano();

  // 4 temps de décompte (1,2,3,4) avant le 1er accord = 4 beats.
  // Résolution x2 (delta 15, interval dureeMetronome/2) pour supporter les croches des rythmes.
  // => 2 ticks = 1 temps (30 unités), lead-in = 4 temps = 120 unités.
  Ihm_exo.pointeurPartoche_idx = -30 * 4; // 4 temps de lead-in
  Ihm_exo.pianoPartoche_idx = 0;
  Partoche.accEnCoursDeLecture = 0;
  AMP._currentHitIndex = 0;
  if (window.JamOptions && typeof JamOptions.onStart === 'function') JamOptions.onStart();
  if (window.Batterie && typeof Batterie.surDepart === 'function') {
    Batterie.surDepart();      // peut changer le rythme des accords (option « adapter ») :
    AMP.fillARR_ScorePiano();  // on reconstruit la grille après
  }

  // Réinitialiser le décompte pour chaque lecture (sinon 2e lecture = pas de décompte)
  if (typeof Decompte !== 'undefined') {
    if (typeof Decompte.init === 'function') Decompte.init();
    else Decompte.pos = 0;
  }

  // quand : instant prévu sur l'horloge audio. Les sons sont programmés à cet instant ;
  // l'affichage, lui, est différé jusqu'à ce même instant (AMP.afficheA).
  var tick = function(quand) {
    nbTour++;
    // Métronome (ou batterie) + décompte : 1 fois par temps, quand le pointeur tombe sur un temps
    // (multiple de 30). Se baser sur le pointeur plutôt que sur la parité des ticks garde le clic
    // calé sur la grille même après un repositionnement en cours de lecture.
    if (Ihm_exo.pointeurPartoche_idx % 30 === 0) {
      if (window.Batterie && Batterie.actif()) Batterie.surTemps(Ihm_exo.pointeurPartoche_idx, quand);
      else AMP.afficheA(quand, AMP.metronome_fx);
      if (typeof Decompte !== 'undefined' && Decompte.pos !== 1000) {
        AMP.afficheA(quand, function () { Decompte.go(); });
      }
    }

    if (Ihm_exo.pianoPartoche_idx < AMP.scorePiano_arr.length) {
      // Un coup (ou la borne de fin) est atteint ?
      if (AMP.scorePiano_arr[Ihm_exo.pianoPartoche_idx] == Ihm_exo.pointeurPartoche_idx) {
        var hitIdx = Ihm_exo.pianoPartoche_idx;
        var lastHit = AMP.scorePiano_arr.length - 2; // dernier index de coup valide

        if (hitIdx <= lastHit && Partoche.partoche_arr.length > 0) {
          // Jouer le coup courant
          var chordIdx = (AMP.scoreChordIndex_arr && AMP.scoreChordIndex_arr[hitIdx] !== undefined)
            ? AMP.scoreChordIndex_arr[hitIdx]
            : hitIdx;
          if (chordIdx >= Partoche.partoche_arr.length) chordIdx = 0;
          Partoche.accEnCoursDeLecture = chordIdx;
          AMP._currentHitIndex = (AMP.scoreHitIndex_arr && AMP.scoreHitIndex_arr[hitIdx] !== undefined)
            ? AMP.scoreHitIndex_arr[hitIdx] : 0;
          Partoche.dureeNoteProgress = (AMP.scorePiano_arr[hitIdx + 1] - AMP.scorePiano_arr[hitIdx]);
          AMP.litPartitionLoop(quand);
          Ihm_exo.pianoPartoche_idx++;
        } else {
          // Borne de fin (pointeur == durée totale) : reboucler
          Ihm_exo.pianoPartoche_idx = 0;
          Partoche.accEnCoursDeLecture = 0;
          AMP._currentHitIndex = 0;
          Ihm_exo.pointeurPartoche_idx = 0;

          // Options de pratique (tempo qui monte, tonalité qui tourne) : fin d'un tour
          if (window.JamOptions && typeof JamOptions.onLoopEnd === 'function') {
            JamOptions.onLoopEnd(); // un nouveau tempo est pris en compte dès le tick suivant
          }

          if (Partoche.partoche_arr.length > 0) {
            var chordIdx0 = (AMP.scoreChordIndex_arr && AMP.scoreChordIndex_arr[0] !== undefined)
              ? AMP.scoreChordIndex_arr[0] : 0;
            Partoche.accEnCoursDeLecture = chordIdx0;
            AMP._currentHitIndex = (AMP.scoreHitIndex_arr && AMP.scoreHitIndex_arr[0] !== undefined)
              ? AMP.scoreHitIndex_arr[0] : 0;
            Partoche.dureeNoteProgress = (AMP.scorePiano_arr[1] - AMP.scorePiano_arr[0]);
            AMP.posCurseurY = -10000;
            AMP.ligneCurseur = 0;
            AMP.oldLigneCurseur = 0;
            AMP.afficheA(quand, function () {
              var memo = document.querySelector("#lesAccMemo");
              if (memo) memo.scrollTop = 0;
              var partDiv = document.querySelector("#paartoche_div");
              if (partDiv) partDiv.scrollLeft = 0;
            });
            AMP.litPartitionLoop(quand);
            AMP.afficheA(quand, function () { Partoche.scrolle(); });
          }
          Ihm_exo.pianoPartoche_idx++;
        }
      }
      Ihm_exo.pointeurPartoche_idx += Ihm_exo.pointeurPartoche_delta;
    }
  };

  // Lancer immédiatement le 1er temps (décompte "1") puis poursuivre au tempo.
  // Un minuteur JS seul est en retard dès que l'affichage occupe le téléphone : il ne sert ici qu'à
  // remplir l'avance, et chaque temps est calculé à partir du précédent (pas de dérive).
  var prochain = AMP.horloge() + 0.08;
  var boucle = function() {
    if (AMP.actx && AMP.actx.state === 'suspended' && AMP.actx.resume) { try { AMP.actx.resume(); } catch (e) {} }
    var maintenant = AMP.horloge();
    // Gros blocage (app en arrière-plan...) : repartir de maintenant plutôt que rattraper en rafale
    if (prochain < maintenant - 0.1) prochain = maintenant + 0.05;
    while (Partoche.timerMetroId === id && prochain < maintenant + AMP.AVANCE) {
      tick(prochain);
      prochain += (Partoche.dureeMetronome > 0 ? Partoche.dureeMetronome / 2 : 250) / 1000;
    }
  };
  var id = setInterval(boucle, 25);
  Partoche.timerMetroId = id;
  boucle();
};

// Avance (s) avec laquelle les sons sont confiés au moteur audio
AMP.AVANCE = 0.25;
AMP.affichages = []; // minuteurs d'affichage en attente

// Horloge de référence (s) : celle de l'audio
AMP.horloge = function() {
  return AMP.actx ? AMP.actx.currentTime : performance.now() / 1000;
};

// Exécute fx (affichage) à l'instant "quand" de l'horloge audio ; annulé par AMP.stopPartoche()
AMP.afficheA = function(quand, fx) {
  var id = window.setTimeout(function () {
    var i = AMP.affichages.indexOf(id);
    if (i !== -1) AMP.affichages.splice(i, 1);
    fx();
  }, Math.max(0, (quand - AMP.horloge()) * 1000));
  AMP.affichages.push(id);
};

// Changement de rythme en cours de lecture : on reconstruit la timeline
AMP.surChangementRythme = function() {
  if (!Partoche.lecturePartoche_b) return;
  var currentChord = Partoche.accEnCoursDeLecture || 0;
  AMP.fillARR_ScorePiano();
  // Repositionner sur le premier coup de l'accord courant
  var newHit = 0;
  for (var i = 0; i < (AMP.scoreChordIndex_arr || []).length; i++) {
    if (AMP.scoreChordIndex_arr[i] === currentChord) { newHit = i; break; }
  }
  Ihm_exo.pianoPartoche_idx = newHit;
  Ihm_exo.pointeurPartoche_idx = AMP.scorePiano_arr[newHit] || 0;
  Partoche.accEnCoursDeLecture = currentChord;
  AMP._currentHitIndex = (AMP.scoreHitIndex_arr && AMP.scoreHitIndex_arr[newHit] !== undefined) ? AMP.scoreHitIndex_arr[newHit] : 0;
};


AMP.stopPartoche = function() {
  // // console.log("Stop partoche");

  Partoche.scrolleStop();
  if (window.Batterie && typeof Batterie.surArret === 'function') Batterie.surArret();
  if (typeof Decompte !== 'undefined') {
    Decompte.pos = 1000;
    if (typeof Decompte.stop === 'function') Decompte.stop();
  }
  clearInterval(Partoche.timerMetroId);
  Partoche.timerMetroId = null;
  AMP.affichages.forEach(function (id) { window.clearTimeout(id); });
  AMP.affichages = [];
  try { window.clearTimeout(Partoche.lookaheadMancheTimerId); } catch (e) {}
  Partoche.lookaheadMancheTimerId = null;
  Partoche._lookaheadForIndex = -1;
  try { window.clearInterval(Partoche.pointeurTimerId); } catch (e) {}
  //
  try {
    document.querySelectorAll(".accMemo.is-playing").forEach(function (e) { e.classList.remove("is-playing"); });
  } catch (e) {}
  // Ne pas refermer la liste ni réinitialiser le choix de rythme : on éteint juste le surlignage du coup.
  if (window.PratiqueControls && typeof PratiqueControls.setActiveHit === 'function') {
    PratiqueControls.setActiveHit(-1);
  }
  if (typeof Partoche.clearActiveHitsOnChords === 'function') {
    Partoche.clearActiveHitsOnChords();
  }
  if (Partoche.partoche_arr && Partoche.partoche_arr[0]) {
    Ihm_Manche.majManche(Partoche.partoche_arr[0].fdtal, Partoche.partoche_arr[0].numMode, 0);
  }
  // Masquer le cercle tournant à l'arrêt
  if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.cercles_arrowHide === 'function') {
    Ihm_Manche.cercles_arrowHide();
  }
  //
  //
  Ihm_exo.pianoPartoche_idx = 0;
  Partoche.accEnCoursDeLecture = 0;
  AMP._currentHitIndex = 0;
  Partoche.lecturePartoche_b = false;
//  document.querySelector("#curseurLecture").style.display = "none";
};


//--------------------------------
/***
 * appel en boucle pour la lecture de la partition
 * 
 * Déplacement de #paartoche_div
 * et du curseur
 *
 */
AMP.posCurseurY = -10000;
AMP.ligneCurseur = 0;
AMP.oldLigneCurseur = 0;
AMP.litPartitionLoop = function(quand) {
  var duree = ((Partoche.dureeNoteProgress / 30) * Partoche.dureeMetronome) / 1000;
  var curIndex = Partoche.accEnCoursDeLecture;
  var hitIdxNow = (typeof AMP._currentHitIndex === 'number') ? AMP._currentHitIndex : 0;
  var dureeNote = Partoche.dureeNoteProgress;

  AMP.joueAccord_P(curIndex, duree, quand);
  if (typeof quand === 'number') AMP.afficheA(quand, function () { AMP.afficheCoup(curIndex, hitIdxNow, dureeNote); });
  else AMP.afficheCoup(curIndex, hitIdxNow, dureeNote);
};

// Partie visuelle d'un coup : partoche, rythme et manche
AMP.afficheCoup = function(curIndex, hitIdxNow, dureeNote) {
  var acc;
  if (!Partoche.partoche_arr || !Partoche.partoche_arr[curIndex]) return; // grille modifiée entre-temps

  // Mettre en évidence le coup de rythme en cours
  var hasOverride = false;
  if (Partoche.partoche_arr) {
    for (var oi = 0; oi < Partoche.partoche_arr.length; oi++) {
      if (Partoche.partoche_arr[oi] && Partoche.partoche_arr[oi].rythme) { hasOverride = true; break; }
    }
  }
  if (window.PratiqueControls && typeof PratiqueControls.setActiveHit === 'function') {
    // Animer le contrôle global seulement si tous les accords sont en rythme par défaut
    PratiqueControls.setActiveHit(hasOverride ? -1 : hitIdxNow);
  }
  // Animer le rythme sous l'accord en cours (toujours)
  if (typeof Partoche.setActiveHitOnChord === 'function') {
    Partoche.setActiveHitOnChord(curIndex, hitIdxNow);
  }

  // coup précédent
  try {
    window.clearInterval(Partoche.pointeurTimerId);
  } catch (e) {}

  // nouveau bouton allumé
  Partoche.selectAButton(curIndex);

  // position partoche
  acc = document.querySelector("#partoche_" + curIndex + " .boite");
  if (!acc) return; // Si l'accord n'existe pas, on sort de la fonction
  var acc_p = acc.getBoundingClientRect();

  if (hhh < 360 || ratio === 3) {
    // smartphone
    var py0 = -127;
  } else {
    // tablette PC
    var py0 = acc_p.top - 730;
  }

  // 
  var d = Partoche.partoche_arr[curIndex].duree / 30 * Partoche.dureeMetronome;
  var speed = 50;

  //
  var pasPts = acc_p.width / (d / speed);

  // // // console.log("pasPts : " + pasPts + " scroll " + scroool0);
  //
  // Curseur
  var left = 0;
  //
  //
  // var topRef = lesAccMemo.scrollTop;
  Partoche.pointeurTimerId = window.setInterval(() => {
    left += pasPts;
    //var ssss = 0; //(document.querySelector("#paartoche_div").scrollLeft);// - scroool0);
    // // // console.log("ssss " + ssss)
    // if (topRef != lesAccMemo.scrollTop) {
    //     topRef = lesAccMemo.scrollTop;
    // }
    // alert();
  }, speed);

  // Mise à jour du manche + anticipation 1 TEMPS AVANT le changement d'accord.
  // On affiche l'accord courant, puis on bascule vers le suivant 1 temps avant la fin
  // de la mesure de l'accord (ex. accord 4 temps => bascule au 3e temps). Cela laisse
  // à l'utilisateur le temps de se préparer. (Comportement d'origine, adapté au mode rythme.)
  try { window.clearTimeout(Partoche.lookaheadMancheTimerId); } catch (e) {}
  Partoche.lookaheadMancheTimerId = null;

  var nextIndex = curIndex + 1;
  if (nextIndex >= Partoche.partoche_arr.length) nextIndex = 0; // la lecture boucle
  var cur = Partoche.partoche_arr[curIndex];
  var next = Partoche.partoche_arr[nextIndex];

  // Toujours afficher l'accord courant au début du coup
  if (cur) {
    Ihm_Manche.majManche(cur.fdtal, cur.numMode);
  }

  if (cur && next) {
    var sameChord = (cur.fdtal === next.fdtal && parseInt(cur.numMode, 10) === parseInt(next.numMode, 10));
    if (!sameChord) {
      var useRhythm = !!(window.PratiqueControls && typeof PratiqueControls.getBeatsFor === 'function');
      var lookaheadBeats = 1; // 1 temps avant le changement
      var delayBeats = null;  // délai (en temps) depuis le début de CE coup

      if (useRhythm) {
        var ownR = (Partoche.partoche_arr[curIndex] && Partoche.partoche_arr[curIndex].rythme) ? Partoche.partoche_arr[curIndex].rythme : null;
        var beats = PratiqueControls.getBeatsFor(ownR);
        var totalBeats = 0;
        for (var bi = 0; bi < beats.length; bi++) totalBeats += beats[bi];
        var elapsedBefore = 0;
        for (var bj = 0; bj < hitIdxNow && bj < beats.length; bj++) elapsedBefore += beats[bj];
        var hitBeats = (beats[hitIdxNow] !== undefined) ? beats[hitIdxNow] : (dureeNote / 30);
        // moment d'anticipation = (totalBeats - lookaheadBeats) depuis le début de la mesure
        var anticipFromStart = totalBeats - lookaheadBeats;
        var delayFromHit = anticipFromStart - elapsedBefore; // en temps, depuis le début de ce coup
        if (delayFromHit >= 0 && delayFromHit < hitBeats) {
          delayBeats = delayFromHit;
        }
        // si le coup entier est après le moment d'anticipation (déjà dépassé), basculer tout de suite
        if (delayFromHit < 0) {
          delayBeats = 0;
        }
      } else {
        // Mode sans rythme : durée propre de l'accord
        var chordBeats = (cur.duree / 30);
        var delayFromHit2 = chordBeats - lookaheadBeats;
        if (delayFromHit2 <= 0) delayBeats = 0;
        else delayBeats = delayFromHit2; // coup unique = toute la durée
        // dans ce cas le "coup" dure chordBeats, donc si delayFromHit2 < chordBeats c'est bon
        if (delayBeats !== 0 && delayBeats >= chordBeats) delayBeats = null;
      }

      if (delayBeats !== null) {
        var delayMs = delayBeats * Partoche.dureeMetronome;
        if (delayMs <= 0) {
          Ihm_Manche.majManche(next.fdtal, next.numMode);
          Partoche._lookaheadShownForChord = curIndex;
        } else {
          Partoche._lookaheadForIndex = curIndex;
          Partoche.lookaheadMancheTimerId = window.setTimeout(function () {
            if (!Partoche.lecturePartoche_b) return;
            if (Partoche._lookaheadForIndex !== curIndex) return;
            Ihm_Manche.majManche(next.fdtal, next.numMode);
            Partoche._lookaheadShownForChord = curIndex;
          }, delayMs);
        }
      }
    }
  }
};

//-----------------------------------------------
// click sur le bouton de choix d'un accord
//
AMP.joueLAccord = function(notes_arr) {
  //DebugBox.addHtml("MIDI ::: AMP.joueLAccord");
  var acc_trsp = AMP.transposage(Manche.noteSelect, notes_arr);

  var hauteur_acc = [];
  // note (C) to valeur Midi (12)
  for (var i = 0; i < acc_trsp.length; i++) {
    hauteur_acc[i] = Manche.nomNotesDiese_arr.indexOf(acc_trsp[i]) + AMP.trsp_val + 24;
  }
  AMP.joueUnAccord_P(hauteur_acc);
};

//-----------------------------------------------
// click sur le bouton Accord, dans la partoche. :: peut-être dans un séquence. (_P : Partoche)
//
AMP.joueAccord_P = function(p, duree, quand) {
  var acc_trsp;
  if (Partoche.partoche_arr[p]) {
    acc_trsp = AMP.transposage(Partoche.partoche_arr[p].fdtal, Partoche.typeAcc_arr[Partoche.partoche_arr[p].numMode].notes_arr);
  } else {
    acc_trsp = AMP.transposage(Partoche.partocheArpeche_arr[p].fdtal, Partoche.typeAcc_arr[Partoche.partocheArpeche_arr[p].numMode].notes_arr);
  }
  // Option « sans fondamentale » : pendant la lecture, le piano laisse la fondamentale au bassiste
  if (window.JamOptions && typeof JamOptions.isRootless === 'function' && JamOptions.isRootless() && acc_trsp.length > 2) {
    acc_trsp = acc_trsp.slice(1);
  }
  var hauteur_acc = [];
  for (var i = 0; i < acc_trsp.length; i++) {
    hauteur_acc[i] = Manche.nomNotesDiese_arr.indexOf(acc_trsp[i]) + AMP.trsp_val + 24;
    // Appliquer la transposition d'un octave si nécessaire
    if (Partoche.partoche_arr[p].octaveShift) {
      hauteur_acc[i] += Partoche.partoche_arr[p].octaveShift;
    }
  }
  AMP.joueUnAccord_P(hauteur_acc, duree, quand);
};

//-------------------------------------- MIDI
// Joue l'accord
AMP.joueUnAccord_P = function(acc_arr, duree, quand) {
  var duree = duree ? duree : 10.75;
  var doPlay = function () {
    var pianoPromise = AMP.ensurePiano ? AMP.ensurePiano() : AMP.instruPiano;
    if (!pianoPromise || typeof pianoPromise.then !== 'function') return;
    for (let n = 0; n < acc_arr.length; n++) {
      try {
        pianoPromise.then(function(piano) {
          var debut = Math.max(quand || 0, AMP.actx.currentTime);
          piano.play(acc_arr[n], debut, { gain: AMP.volumeMidi })
            .stop(debut + duree);
        }).catch(function(){});
      } catch (error) {}
    }
  };

  // S'assurer que l'AudioContext est actif (sinon 1er clic muet)
  try {
    if (AMP.actx && AMP.actx.state === 'suspended' && typeof AMP.actx.resume === 'function') {
      AMP.actx.resume().then(doPlay).catch(doPlay);
      return;
    }
  } catch (e) {}
  doPlay();
};

//------------------------------------------------------
// Appelé parle bouton du MEnu
//
AMP.joueArPege_I = function(p, speed) {
  // // // console.log("p : " + p);
  var acc_trsp = AMP.transposage(Manche.noteSelect, Partoche.typeAcc_arr[p].notes_arr);
  AMP.joueAccordNoteANote(acc_trsp, speed)
};

//------------------------------------------------------
// Appelé parle bouton dans la partoche ARPEGE
//
AMP.joueArPege_P = function(p, speed) {
  //DebugBox.addHtml("MIDI ::: AMP.joueArPege_P");
  var acc_trsp;

  if (Partoche.partoche_arr[p]) {
    acc_trsp = AMP.transposage(Partoche.partoche_arr[p].fdtal, Partoche.typeAcc_arr[Partoche.partoche_arr[p].numMode].notes_arr);
  } else {
    acc_trsp = AMP.transposage(Partoche.partocheArpeche_arr[p].fdtal, Partoche.typeAcc_arr[Partoche.partocheArpeche_arr[p].numMode].notes_arr);
  }

  AMP.joueAccordNoteANote(acc_trsp, speed)
};

//---------------------------------- 
// Mini séquenceur
//
AMP.joueAccordNoteANote = function(acc_arr, speed) {
  //DebugBox.addHtml("MIDI ::: AMP.joueAccordNoteANote");

  // // // console.log("acc_arr.length : " + acc_arr.length);

  var numNoteAccJouee = 0;
  var delaiEntreChaqueNoteDelAccord = speed;
  var oldHauteur = -1;
  //
  // on joue une à une les notes de l'accord

  hauteurNote = Manche.nomNotesDiese_arr.indexOf(acc_arr[numNoteAccJouee]) + AMP.trsp_val;
  AMP.sonAccMidi(hauteurNote);
  // // // console.log("joue(" + numNoteAccJouee + ") : " + hauteurNote);

  numNoteAccJouee++;
  oldHauteur = hauteurNote;

  window.setTimeout(function() {
    hauteurNote = Manche.nomNotesDiese_arr.indexOf(acc_arr[numNoteAccJouee]) + AMP.trsp_val;
    if (hauteurNote < oldHauteur) {
      hauteurNote += 12;
    }
    AMP.sonAccMidi(hauteurNote);
    //  // // console.log("joue(" + numNoteAccJouee + ") : " + hauteurNote);
    numNoteAccJouee++;
    oldHauteur = hauteurNote;

    window.setTimeout(function() {
      hauteurNote = Manche.nomNotesDiese_arr.indexOf(acc_arr[numNoteAccJouee]) + AMP.trsp_val;
      if (hauteurNote < oldHauteur) {
        hauteurNote += 12;
      }
      AMP.sonAccMidi(hauteurNote);
      // // // console.log("joue(" + numNoteAccJouee + ") : " + hauteurNote);
      numNoteAccJouee++;
      oldHauteur = hauteurNote;

      if (numNoteAccJouee < acc_arr.length) {
        window.setTimeout(function() {
          hauteurNote = Manche.nomNotesDiese_arr.indexOf(acc_arr[numNoteAccJouee]) + AMP.trsp_val;
          if (hauteurNote < oldHauteur) {
            hauteurNote += 12;
          }
          AMP.sonAccMidi(hauteurNote);
          //    // // console.log("joue(" + numNoteAccJouee + ") : " + hauteurNote);
          numNoteAccJouee++;
          oldHauteur = hauteurNote;

          if (numNoteAccJouee < acc_arr.length) {
            window.setTimeout(function() {
              hauteurNote = Manche.nomNotesDiese_arr.indexOf(acc_arr[numNoteAccJouee]) + AMP.trsp_val;
              if (hauteurNote < oldHauteur) {
                hauteurNote += 12;
              }
              AMP.sonAccMidi(hauteurNote);
              //       // // console.log("joue(" + numNoteAccJouee + ") : " + hauteurNote);
              numNoteAccJouee++;
              oldHauteur = hauteurNote;

              if (numNoteAccJouee < acc_arr.length) {
                alert(" 6 notes ?");
              }

            }, delaiEntreChaqueNoteDelAccord);
          }

        }, delaiEntreChaqueNoteDelAccord);
      }

    }, delaiEntreChaqueNoteDelAccord);
  }, delaiEntreChaqueNoteDelAccord);

};

//------------------------------------------------ MIDI
// Joue une NOTE.
AMP.sonAccMidi = function(hauteurNote) {
  //DebugBox.addHtml("MIDI ::: AMP.sonAccMidi");
  // var delay = 0; // play one note every quarter second
  var note = hauteurNote + AMP.trsp_val; // the MIDI note
  // var velocity = 60; // how hard the note hits
  // play the note
  // MIDI.setVolume(0, AMP.volumeMidi);
  // MIDI.noteOn(0, note, velocity, delay);
  // MIDI.noteOff(0, note, delay + 4.75);

  (AMP.ensurePiano ? AMP.ensurePiano() : AMP.instruPiano).then(function(piano) {
    piano.play(note, AMP.actx.currentTime, { gain: AMP.volumeMidi }).stop(AMP.actx.currentTime + 4.75);
  })
};

// idem précédent, sauf velocitiy et delay...
AMP.joueUneNote = function(hauteurNote) {
  var note = hauteurNote + AMP.trsp_val;
  // AMP.instruBass
  AMP.instruMonof.then(function(bass) {
    bass.play(note, AMP.actx.currentTime, { gain: AMP.volumeBasse }).stop(AMP.actx.currentTime + .75);
  })
};


AMP.joueUneNoteDuree = function(hauteurNote, duree) {
  // // // console.log("AudioIN.volumeOut : " + AudioIN.volumeOut)
  var note = hauteurNote + AMP.trsp_val;
  // AMP.instruBass
  AMP.instruMonof.then(function(bass) {
    bass.play(note, AMP.actx.currentTime, { gain: AMP.volumeBasse }).stop(AMP.actx.currentTime + duree);
  });
};


// AMP.joueUneNoteMp3 = function (hauteurNote) {
//     ////DebugBox.addHtml("MP3 ::: AMP.joueUneNoteMp3");
//     try {
//         var sonAJouer = eval(Manche.ddd[hauteurNote] + "_mp3");
//         sonAJouer.volume = AudioIN.volumeOut;
//         sonAJouer.currentTime = 0;
//         sonAJouer.play();
//     } catch (e) {
//         // // console.log("MP3 ::: AMP.joueUneNoteMp3 : %o", e);
//     }
// };

/**
 * 
 * Appelé au clic sur une note (isolée) de la partoche
 * 
 * note : "C"...
 */
AMP.joueUneNoteNote = function(note) {

  hauteurNote = Manche.nomNotesDiese_arr.indexOf(note) + AMP.trsp_val;

  AMP.joueUneNote(hauteurNote);
};



AMP.transposage = function(noteDeRef, accRef) {
  // // // console.log("noteDeRef : " + noteDeRef + " accRef : " + accRef);
  var accTrsp = [];
  // Tous les accords de reférences (typeAcc_arr) sont en C
  // on va transposer l'accord par rapport à la fondamentale choisie.
  var posRefSelect = Manche.nomNotesDiese_arr.indexOf(noteDeRef);
  //// // // console.log("posRefSelect : " + posRefSelect);
  var posNoteAcc = 0;
  // on récupère la position de chaque note de l'accord
  // et on l'additionne avec position de référence. (noteDeRef)
  for (var i = 0; i < accRef.length; i++) {
    posNoteAcc = Manche.nomNotesDiese_arr.indexOf(accRef[i]);
    accTrsp[i] = Manche.nomNotesDiese_arr[(posNoteAcc + posRefSelect) % 12];
  }
  return accTrsp;
};
/**
 * note : C... G
 */
AMP.transposageNote = function(deg, note) {
  return Manche.nomNotesDiese_arr[(Manche.nomNotesDiese_arr.indexOf(note) + deg + 12) % 12];
};