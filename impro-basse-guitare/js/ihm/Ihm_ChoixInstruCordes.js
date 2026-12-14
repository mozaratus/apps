var sombre = "#666";
var clair = "#fff";

function Ihm_ChIC() {}

function swapGaucherDroitier(bool) {
  if (bool) {
    Manche.sens = "right";
  } else {
    Manche.sens = "left";
  }
}

Ihm_ChIC.allumeIhm_HautBas = function(hb) {
  // On conserve les classes des cartes de la modale (position-card, ...).
  document.querySelectorAll('#choix_hautBas_div_B, #choix_hautBas_div_H').forEach(element => {
    element.classList.remove('selectCase');
    element.classList.add('unSelectCase');
  });

  var selected = document.getElementById(hb === "haut" ? "choix_hautBas_div_H" : "choix_hautBas_div_B");
  if (selected) {
    selected.classList.remove('unSelectCase');
    selected.classList.add('selectCase');
  }

  Manche.grosseCordeEnHaut_b = (hb === "haut");
}

Ihm_ChIC.permuteHautBas = function(hb) {
  //    // // console.log("leDiv " + hb + " select");

  Ihm_ChIC.allumeIhm_HautBas(hb);
  Ihm_ChIC.swap4_5C(Manche.nomInstrument);
}

//-------------------------------------------- EVENT CLICK 
Ihm_ChIC.swap4_5C = function(_typeInstrument) {
  Manche.nomInstrument = _typeInstrument;

  switch (Manche.nomInstrument) {
    case "choixIns_B4":
      Manche.nbCordes = 4;
      if (Manche.grosseCordeEnHaut_b) {
        Manche.nomCordes_arr = ["E", "A", "D", "G"];
        Manche.nomCordesVal_arr = [4, 9, 2, 7];
        Manche.nomCordesValMidi_arr = [16, 21, 26, 31];
      } else {
        Manche.nomCordes_arr = ["G", "D", "A", "E"];
        Manche.nomCordesVal_arr = [7, 2, 9, 4];
        Manche.nomCordesValMidi_arr = [31, 26, 21, 16];
      }
      break;

    case "choixIns_B5":
      Manche.nbCordes = 5;
      if (Manche.grosseCordeEnHaut_b) {
        Manche.nomCordes_arr = ["B", "E", "A", "D", "G"];
        Manche.nomCordesVal_arr = [11, 4, 9, 2, 7];
        Manche.nomCordesValMidi_arr = [11, 16, 21, 26, 31]; // + 12  ou + 24
      } else {
        Manche.nomCordes_arr = ["G", "D", "A", "E", "B"];
        Manche.nomCordesVal_arr = [7, 2, 9, 4, 11];
        Manche.nomCordesValMidi_arr = [31, 26, 21, 16, 11]; // + 12  ou + 24
      }
      break;
    case "choixIns_B6":
      Manche.nbCordes = 6;
      //Manche.nomInstrument = "Basse";
      if (Manche.grosseCordeEnHaut_b) {
        Manche.nomCordes_arr = ["B", "E", "A", "D", "G", "C"];
        Manche.nomCordesVal_arr = [11, 4, 9, 2, 7, 0];
        Manche.nomCordesValMidi_arr = [11, 16, 21, 26, 31, 36];
      } else {
        Manche.nomCordes_arr = ["C", "G", "D", "A", "E", "B"];
        Manche.nomCordesVal_arr = [0, 7, 2, 9, 4, 11];
        Manche.nomCordesValMidi_arr = [36, 31, 26, 21, 16, 11];
      }
      break;

    case "choixIns_G":
      Manche.nbCordes = 6;
      // Manche.nomInstrument = "Guitare";
      if (Manche.grosseCordeEnHaut_b) {
        Manche.nomCordes_arr = ["E", "A", "D", "G", "B", "E"];
        Manche.nomCordesVal_arr = [4, 9, 2, 7, 11, 16];
        Manche.nomCordesValMidi_arr = [28, 33, 38, 43, 47, 52];
        // Manche.nomCordesValMidi_arr = [40, 45, 50, 55, 59, 64];
      } else {
        Manche.nomCordes_arr = ["E", "B", "G", "D", "A", "E"];
        Manche.nomCordesVal_arr = [16, 11, 7, 2, 9, 4];
        Manche.nomCordesValMidi_arr = [52, 47, 43, 38, 33, 28];
      }
      break;

    case "choixIns_V":
      // Violon
      Manche.nbCordes = 4;
      if (Manche.grosseCordeEnHaut_b) {
        Manche.nomCordes_arr = ["G", "D", "A", "E"];
        Manche.nomCordesVal_arr = [7, 2, 9, 4];
        Manche.nomCordesValMidi_arr = [41, 36, 31, 26];
      } else {
        Manche.nomCordes_arr = ["E", "A", "D", "G"];
        Manche.nomCordesVal_arr = [4, 9, 2, 7];
        Manche.nomCordesValMidi_arr = [26, 31, 36, 41];
      }
      break;
    case "choixIns_Bj":
      // Banjo
      Manche.nbCordes = 5;
      if (Manche.grosseCordeEnHaut_b) {
        Manche.nomCordes_arr = ["D", "B", "G", "D", "G"];
        Manche.nomCordesVal_arr = [2, 11, 7, 2, 7];
        Manche.nomCordesValMidi_arr = [38, 47, 55, 62, 67];
      } else {
        Manche.nomCordes_arr = ["G", "D", "G", "B", "D"];
        Manche.nomCordesVal_arr = [7, 2, 7, 11, 2];
        Manche.nomCordesValMidi_arr = [67, 62, 55, 47, 38];
      }
      break;
  }



  // on réinitialise le tableau de toutes les notes et fréquences
  Manche.frette_corde_notes_arr = [];
  //
  for (var f = 0; f < Manche.nbFrettes; f++) {
    Manche.frette_corde_notes_arr[f] = [];
    //
    for (var c = 0; c < Manche.nbCordes; c++) {
      // frequence
      var indexFreq = Manche.nomCordesValMidi_arr[c] + f;
      var freqVal = Manche.freq_all_arr[indexFreq];
      // nom de la corde + nombre de case
      var noteVal = Manche.nomCordesVal_arr[c] + f;
      var noteVal12 = Manche.nomNotesDieseVal_arr[noteVal % 12];
      // Octave de la note
      var octaveNote = Math.floor(indexFreq / 12);
      // Midi
      var valMidi = Manche.nomCordesValMidi_arr[c] + f;
      // note : "G"...
      var note = Manche.nomNotesDiese_arr[noteVal12];
      //
      Manche.frette_corde_notes_arr[f][c] = {};
      Manche.frette_corde_notes_arr[f][c].note = note;
      Manche.frette_corde_notes_arr[f][c].freq = freqVal;
      Manche.frette_corde_notes_arr[f][c].noteVal = noteVal;
      Manche.frette_corde_notes_arr[f][c].noteMidi = valMidi;
      Manche.frette_corde_notes_arr[f][c].noteOctave = note + octaveNote;
    }
  }
  //// // console.log("Manche.frette_corde_notes_arr : %o", Manche.frette_corde_notes_arr);

  dessineManche();
  //
  //
  if (_typeInstrument === "choixIns_V") {
    // fret-less
    // // console.log("_typeInstrument : " + _typeInstrument);

    document.querySelectorAll("div[id^='frette_']").forEach(function(elem) {
      elem.style.opacity = 0;
    });
  } else {
    document.querySelectorAll("div[id^='frette_']").forEach(function(elem) {
      elem.style.opacity = 1;
    });
  }

  AMP.sonParInstr();

  // Après changement d'instrument/gaucher-droitier : réafficher l'accord sélectionné (sinon manche vide)
  try {
    if (typeof Partoche !== 'undefined' && Partoche.partoche_arr && Partoche.partoche_arr.length > 0) {
      var _pSel = (typeof Partoche.numAccEdit === 'number' && Partoche.partoche_arr[Partoche.numAccEdit]) ? Partoche.numAccEdit : 0;
      Partoche.numAccEdit = _pSel;
      if (typeof Partoche.selectAButton === 'function') Partoche.selectAButton(_pSel);
      if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.majManche === 'function') {
        Ihm_Manche.majManche(Partoche.partoche_arr[_pSel].fdtal, Partoche.partoche_arr[_pSel].numMode, _pSel);
      }
    }
  } catch (e) { console.warn('Reselect accord après swap instrument:', e); }

}