/**
 * Manche.js
 * 
 * Ce module gère la représentation et l'interaction avec le manche de l'instrument.
 * Il contient la logique pour l'affichage des notes, des frettes, et la gestion
 * des interactions utilisateur sur le manche.
 * 
 * Variables globales principales :
 * - nbCordes : Nombre de cordes
 * - nbFrettes : Nombre de frettes
 * - cordes_arr : Tableau des cordes
 * - frette_arr : Tableau des frettes
 * - nomCordes_arr : Noms des cordes
 * - noteStrings : Liste des notes
 * - freq_all_arr : Tableau des fréquences
 * 
 * Fonctions principales :
 * 
 * Manche.init()
 * - Appelé par : Application principale au démarrage
 * - Fonction : Initialise les variables du manche
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * Manche.intervalCalc(noteDieze1, noteDieze2)
 * - Appelé par : Calculs d'intervalles
 * - Fonction : Calcule l'intervalle entre deux notes
 * - Paramètres : 
 *   - noteDieze1 : string (première note)
 *   - noteDieze2 : string (deuxième note)
 * - Retour : number (intervalle)
 * 
 * Manche.cercleNoteStyleDefaut(f, c)
 * - Appelé par : Mise à jour de l'affichage
 * - Fonction : Réinitialise le style d'une note
 * - Paramètres : 
 *   - f : number (index de frette)
 *   - c : number (index de corde)
 * - Retour : Aucun
 * 
 * Manche.cercleAccStyleDefaut(f, c)
 * - Appelé par : Mise à jour de l'affichage
 * - Fonction : Réinitialise le style d'un accord
 * - Paramètres : 
 *   - f : number (index de frette)
 *   - c : number (index de corde)
 * - Retour : Aucun
 * 
 * Manche.cercleAccStyleAllume(f, c)
 * - Appelé par : Sélection d'un accord
 * - Fonction : Met en évidence un accord
 * - Paramètres : 
 *   - f : number (index de frette)
 *   - c : number (index de corde)
 * - Retour : Aucun
 * 
 * Manche.cercleNoteStyleDefaut_all()
 * - Appelé par : Réinitialisation de l'affichage
 * - Fonction : Réinitialise le style de toutes les notes
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * Manche.cercleAccStyleDefaut_all()
 * - Appelé par : Réinitialisation de l'affichage
 * - Fonction : Réinitialise le style de tous les accords
 * - Paramètres : Aucun
 * - Retour : Aucun
 */

function Manche() {}

Manche.parent = null;
Manche.nbCordes = null;
Manche.width = 0;
Manche.width0 = 0;
Manche.height = 130;
Manche.heightMobile = 90; // Nouvelle hauteur pour mobile
Manche.cordes_arr = [];
Manche.freq2arrCordes_arr = [];

// tableau de ligne qui contient un tableau de cases
Manche.corde_arr = [];
Manche.frette_arr = [];
Manche.nbFrettes = 16;
Manche.diamsSize = 10;
Manche.posDiams_arr = [0, 3, 5, 7, 9, 12, 15];

// Contient la liste des notes ["C", "G"...]
Manche.accTrsp = [];
Manche.accAffiche_arr = [];

Manche.nomInstrument = "choixIns_B4";
Manche.grosseCordeEnHaut_b = false; // forcé: grosse corde en bas
Manche.sens = "left"; // droitier par défaut (rosas à droite)
Manche.opacity_sty = 3;
Manche.noteJouee = "";
Manche.noteJouee_arr = [];
Manche.noteJoueeTT_arr = [];

Manche.noteSelect = "C";
//
Manche.uneNoteCliquee_b = false;

Manche.freq_jouee = 0;
Manche.freq_amplitude = 0;
//Manche.choixVisuFreqNote = "note"; // freq

Manche.nomCordes_arr = ["G", "D", "A", "E"]; //, "B"];
Manche.nomCordesVal_arr = [7, 2, 9, 4]; //, 11];

// contient pour chaque corde le numéro de la case correspondant dans le tableau des freq Manche.freq_all_arr
Manche.nomCordesValMidi_arr = []; //, 11];
Manche.largeurDoigt = 35;
Manche.marge_frete_doigt = 25;
//
Manche.noteStrings = ["A", "A#", "B", "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#"];
Manche.noteStringsPos = [];
Manche.noteStringsPos["A"] = 0;
Manche.noteStringsPos["A#"] = 1;
Manche.noteStringsPos["B"] = 2;
Manche.noteStringsPos["C"] = 3;
Manche.noteStringsPos["C#"] = 4;
Manche.noteStringsPos["D"] = 5;
Manche.noteStringsPos["D#"] = 6;
Manche.noteStringsPos["E"] = 7;
Manche.noteStringsPos["F"] = 8;
Manche.noteStringsPos["F#"] = 9;
Manche.noteStringsPos["G"] = 10;
Manche.noteStringsPos["G#"] = 11;
//
Manche.tableauPiano = []
Manche.tableauPiano["B"] = 1;
Manche.tableauPiano["A#"] = 2;
Manche.tableauPiano["A"] = 3;
Manche.tableauPiano["G#"] = 4;
Manche.tableauPiano["G"] = 5;
Manche.tableauPiano["F#"] = 6;
Manche.tableauPiano["F"] = 7;
Manche.tableauPiano["E"] = 8;
Manche.tableauPiano["D#"] = 9;
Manche.tableauPiano["D"] = 10;
Manche.tableauPiano["C#"] = 11;
Manche.tableauPiano["C"] = 12;

//
Manche.nomNotesDiese_arr = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
Manche.nomNotesDieseVal_arr = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

// un tableau à deux dimensions, contenant pour chaque case
// le nom de la note. [].note ET la frequence [].freq et posX et posY
Manche.frette_corde_notes_arr = [];
for (var f = 0; f < Manche.nbFrettes; f++) {
  Manche.frette_corde_notes_arr[f] = [];
}

// Affichage des notes allumées sur le manche : false = intervalle (3,5,7...), true = nom de note (E,G,B...)
Manche.afficheNomNote_b = false;
Manche.toggleAffichageNomNote = function () {
  Manche.afficheNomNote_b = !Manche.afficheNomNote_b;
  if (Manche.accAffiche_arr && Manche.accAffiche_arr.mode) {
    Manche.afficheAccord(Manche.accAffiche_arr);
  }
};

Manche.lesGammes = [{ 'gamme': 'CM / Am', 'notes_arr': ["C", "D", "E", "F", "G", "A", "B"] },
  { 'gamme': 'GM / Em', 'notes_arr': ["C", "D", "E", "F#", "G", "A", "B"] },
  { 'gamme': 'DM / Bm', 'notes_arr': ["C#", "D", "E", "F#", "G", "A", "B"] },
  { 'gamme': 'AM / F#m', 'notes_arr': ["C#", "D", "E", "F#", "G#", "A", "B"] },
  { 'gamme': 'EM / C#m', 'notes_arr': ["C#", "D#", "E", "F#", "G#", "A", "B"] },
  { 'gamme': 'BM / G#m', 'notes_arr': ["C#", "D#", "E", "F#", "G#", "A#", "B"] },
  { 'gamme': 'F#M / D#m', 'notes_arr': ["C#", "D#", "F", "F#", "G#", "A#", "B"] },
  { 'gamme': 'C#M / A#m', 'notes_arr': ["C#", "D#", "F", "F#", "G#", "A#", "C"] }
];

//-----------------------------------------------------------------------------------------------
//
// Tableau de référénce, arrondi plus bas : Manche.freq_all_arr
//                                                                                   Basse |  5 Cordres
//----------------------- C     C#    D     D#    E     F     F#    G     G#   A     A#    B0
//                                                                                   Basse |  5 Cordres
//----------------------- 0     1     2     3     4     5     6     7     8    9     10    11
Manche.freq_all_arr000 = [16.3, 17.3, 18.3, 19.4, 20.5, 21.8, 23.1, 24.5, 26.0, 27.5, 29.1, 30.8,
  //                   Basse |  4 Cordres
  //C1  C#     D      D#     E1     F      F#     G   G#    A1     A#     B      
  //12  13     14     15     16    17     18     19  20     21    22     23
  32.7, 34.65, 36.71, 38.89, 41.2, 43.65, 46.25, 49, 51.91, 55.0, 58.27, 61.74,
  //C2   C#    D      D#     E      F      F#    G   G#      A    A#      B2  
  //24   25    26     27     28     29     30    31  32      33   34      35
  65.41, 69.3, 73.42, 77.78, 82.41, 87.31, 92.5, 98, 103.83, 110, 116.54, 123.47,
  //C     C#      D       D#      E       F       F#   G    G#      A    A#      B  
  //36    37      38      39      40      41      42   43   44      45   46      47
  130.81, 138.59, 146.83, 155.56, 164.81, 174.61, 185, 196, 207.65, 220, 233.08, 246.94,
  //C    C#      D       D#      E       F       F#   G    G#     A    A#      B  
  //48   49      50      51      52      53      54   55   56     57   58      59
  261.3, 277.18, 293.66, 311.13, 329.63, 349.23, 370, 392, 415.3, 440, 466.16, 493.88,
  //C     C#      D       D#      E       F       F#   G    G#      A    A#      B  
  //60    61      62      63      64      65      66   67   68      69   70      71
  523.25, 554.37, 587.33, 622.25, 659.26, 698.46, 740, 784, 830.61, 880, 932.33, 987.77,
  //C     C#    D     D#      E       F     F#    G     G#    A     A#    B  
  //72    73    74    75      76      77    78    79    80    81    82    83
  1046.5, 1109, 1175, 1244.5, 1318.5, 1397, 1480, 1568, 1661, 1760, 1865, 1975,
  2093, 2217, 2349, 2489, 2637, 2794, 2960, 3136, 3322, 3520, 3729, 3951,
  4186, 4435, 4698, 4978, 5274, 5588, 5920, 6272, 6645, 7040, 7458, 7902,
  8372, 8870, 9396, 9956, 10548, 11176, 11840, 12544, 13290, 14080, 14918, 15804,
  16744, 17740, 18792, 19912, 21098
];


/*********************************************
 * 
 */
Manche.init = function() {
  Manche.noteJouee = "";
  Manche.noteSelect = "C";
  
  // Ajuster la hauteur du manche en fonction de la taille de l'écran
  if (window.innerWidth <= 480) {
    Manche.height = Manche.heightMobile;
  } else {
    Manche.height = 130;
  }
};


/**
 * Deux notes en entées, un interval en sortie
 */
Manche.intervalCalc = function(noteDieze1, noteDieze2) {
  return Manche.noteStringsPos[noteDieze2] - Manche.noteStringsPos[noteDieze1];
}

// on arrondi les valeurs des fréquences
Manche.freq_all_arr = Manche.freq_all_arr000.map(freq => Math.floor(freq));

//
Manche.cercleNoteStyleDefaut = function(f, c) {
  var cercleStyle = document.querySelector("#noteAcc_" + f + "_" + c + " .cercleNote").style;
  // cercleStyle.transform = "scale(1, 1)";
  cercleStyle.border = "1px solid #000";
}
Manche.cercleAccStyleDefaut = function(f, c) {
  var cercleStyle = document.querySelector("#noteAcc_" + f + "_" + c + " .cercleNote").style;
  var nomStyle = document.querySelector("#noteAcc_" + f + "_" + c + " .cercleNote .nomNote").style;

  var localise = Manche.accTrsp.indexOf(Manche.frette_corde_notes_arr[f][c].note);

  cercleStyle.backgroundImage = "none";
  cercleStyle.borderColor = Ihm_Manche.borderForDegradeFdtal_arr[localise];
  cercleStyle.backgroundColor = Ihm_Manche.couleurDflt_arr[localise]; //"#888";
  // cercleStyle.color = Ihm_Manche.couleurDfltCOMP_arr[localise];
  // cercleStyle.transform = "scale(1, 1)";
  // cercleStyle.border = "0px solid #888";
  nomStyle.color = '#000';
  // Centrage géré par flexbox CSS sur .cercleNote
  nomStyle.left = "";
  nomStyle.top = "";
}

Manche.cercleAccStyleAllume = function(f, c) {
  document.querySelector("#noteAcc_" + f + "_" + c).style.opacity = 1;
  var cercleStyle = document.querySelector("#noteAcc_" + f + "_" + c + " .cercleNote").style;
  // cercleStyle.transform = "scale(1.1, 1.1)";
  cercleStyle.border = "1px solid #fff";
  var nomStyle = document.querySelector("#noteAcc_" + f + "_" + c + " .cercleNote .nomNote").style;
  // Centrage géré par flexbox CSS sur .cercleNote
  nomStyle.left = "";
  nomStyle.top = "";
  //
  // on récupère posXY et stock
  var nomNote = document.querySelector("#noteAcc_" + f + "_" + c + " .cercleNote .nomNote");
  //
  Ihm_Manche.posNotePourFl_arr.push(nomNote.getBoundingClientRect());
}

Manche.cercleNoteStyleDefaut_all = function() {
  const cordes = Manche.nbCordes;
  const frettes = Manche.nbFrettes;
  for (let c = 0; c < cordes; c++) {
    for (let f = 0; f < frettes; f++) {
      Manche.cercleNoteStyleDefaut(f, c);
    }
  }
};

Manche.cercleAccStyleDefaut_all = function() {
  const cordes = Manche.nbCordes;
  const frettes = Manche.nbFrettes;
  for (let c = 0; c < cordes; c++) {
    for (let f = 0; f < frettes; f++) {
      Manche.cercleAccStyleDefaut(f, c);
    }
  }
};


/** ***************************************************************
 * 
 * Fait ressortir les notes sur la manche.
 * Mise à jour affichage du Détail (affDetail)
 * 
 */
Manche.afficheAccord = function(acc_arr) {
  // trop appelé !!
  //    // // console.log("Manche.afficheAccord ");

  // Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);

  //   Ihm_Manche.flcc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);

  //
  //  // // console.log("===  Manche.afficheAccord");

  Manche.accTrsp = [];
  Manche.accAffiche_arr = acc_arr;
  // Tous les accords de reférences (typeAcc_arr) sont en "C"
  // on va transposer le schema par rapport à la fondamentale choisie.
  //
  // transpose
  var posRefSelect = Manche.nomNotesDiese_arr.indexOf(Manche.noteSelect);
  var posNoteAcc = 0;

  if (acc_arr.mode !== "Note") {
    // on récupère la position de chaque note de l'accord
    // et on l'additionne avec position de référence. (noteSelect)
    try {
      for (var i = 0; i < acc_arr.arr.length; i++) {
        posNoteAcc = Manche.nomNotesDiese_arr.indexOf(acc_arr.arr[i]);
        Manche.accTrsp[i] = Manche.nomNotesDiese_arr[(posNoteAcc + posRefSelect) % 12];
      }
    } catch (e) {}

  } else {
    for (var i = 0; i < Partoche.typeAcc_arr[Partoche.numModeSelect].notes_arr.length; i++) {
      posNoteAcc = Manche.nomNotesDiese_arr.indexOf(Partoche.typeAcc_arr[Partoche.numModeSelect].notes_arr[i]);
      Manche.accTrsp[i] = Manche.nomNotesDiese_arr[(posNoteAcc + posRefSelect) % 12];
    }
    acc_arr.mode = Partoche.typeAcc_arr[Partoche.numModeSelect].mode;
  }


  // Génération de l'affichage HTML des notes sur le manche
  //var html = "";
  for (var f = 0; f < Manche.nbFrettes; f++) {
    for (var c = 0; c < Manche.nbCordes; c++) {
      // on réinit la nom qui à pu être remplacé par l'interval
      var nomNote = document.querySelector("#noteAcc_" + f + "_" + c + " .cercleNote .nomNote");
      nomNote.innerHTML = Manche.frette_corde_notes_arr[f][c].note;

      // localise la note sur le manche, -1 si pas dans l'accord.
      var localise = Manche.accTrsp.indexOf(Manche.frette_corde_notes_arr[f][c].note);

      // Les notes (HTML) sont déjà crées.
      var noteEvent = eval("noteAcc_" + f + "_" + c); // document.querySelector("#note_" + f + "_" + c);

      // on a trouvé une note qui fait partie de l'accord
      if (localise !== -1) {
        //
        noteEvent.style.opacity = 1;

        var noteStyle = document.querySelector("#noteAcc_" + f + "_" + c + " .cercleNote");

        // Mode couleurs/aspect notes sur manche
        switch (Ihm_Manche.modeNoteCouleur) {
          case 0:
            // // console.log("Ihm_Manche.modeNoteCouleur " + Ihm_Manche.modeNoteCouleur + " hachure");
            // Hachures
            // // console.log("degradeFdtal_arr[intervCol] : " + Ihm_Manche.imgAcc_arr[intervCol]);

            var intervCol = Partoche.typeAcc_arr[Partoche.numModeSelect].interv_arr[localise];

            noteStyle.style.backgroundImage = Ihm_Manche.imgAcc_arr[intervCol];
            noteStyle.style.borderColor = Ihm_Manche.borderForDegradeFdtal_arr[localise];

            nomNote.style.color = '#FFF';
            // Double-clic sur une note allumée => alterne intervalle (3,5,7...) / nom de note (E,G,B...)
            if (Manche.afficheNomNote_b) {
              nomNote.innerHTML = Manche.frette_corde_notes_arr[f][c].note;
            } else if (intervCol !== 1) {
              nomNote.innerHTML = intervCol;
            }
            break;
          case 1:
            // n'est plus utilisé.
            // // console.log("? Ihm_Manche.modeNoteCouleur " + Ihm_Manche.modeNoteCouleur + " Gris");
            noteStyle.style.backgroundImage = "none";
            noteStyle.style.backgroundColor = Ihm_Manche.colorRessortFdtal_arr[localise]; //"#fff";
            noteStyle.style.borderColor = Ihm_Manche.borderForDegradeFdtal_arr[localise];
            nomNote.style.color = Ihm_Manche.borderForDegradeFdtal_arr[localise];
            if (Manche.afficheNomNote_b) {
              nomNote.innerHTML = Manche.frette_corde_notes_arr[f][c].note;
            }
            break;
        }
      } else {
        noteEvent.style.opacity = 0;
      }

    }
  }

  // mise à jour affDetail.
  // // console.log("Menu.pageCourante : " + Menu.pageCourante);
  //   switch (Menu.pageCourante) {
  //     case 'exoArpege_sec':
  //       Ihm_Manche.affDetailAccExo();
  //       JoueExo.recupBaseExoSmart(JoueExo.numExo);
  //       Ihm_Manche.modeDetailAccHide();
  //       //            document.querySelector("#exoArpege_div div.actif").click();
  //       break;
  //     case 'seq_sec':
  //Ihm_Manche.affDetailAcc();
  //       break;
  //   }
};

//--------------------------------------------------------------------------------------------
//
// SONS MP3 (Bass...)
// "C0", "Db0", "D0", "Eb0", "E0", "F0", "Gb0", "G0", "Ab0", 
//
Manche.ddd = ["A0", "Bb0", "B0",
  "C1", "Db1", "D1", "Eb1", "E1", "F1", "Gb1", "G1", "Ab1", "A1", "Bb1", "B1",
  "C2", "Db2", "D2", "Eb2", "E2", "F2", "Gb2", "G2", "Ab2", "A2", "Bb2", "B2",
  "C3", "Db3", "D3", "Eb3", "E3", "F3", "Gb3", "G3", "Ab3", "A3", "Bb3", "B3",
  "C4", "Db4", "D4", "Eb4", "E4", "F4", "Gb4", "G4", "Ab4", "A4", "Bb4", "B4"
];
Manche.nbSonCharge = 0;
/**
 * 
 * Lance la génération des balises audio dans la page HTML.
 * 
 * + écouteur audio est chargé (loadeddata) et fait avancer la progressB.
 *  
 */
Manche.preloadAudio = function() {
  var i = 0;
  var chemin = "electric_bass_finger-mp3/"; // "electric_bass_pick-mp3/"; // "razzo/bassMp3/"

  if (!Manche.nbSonCharge) {
    // attente
    document.querySelector("#loadMP3").innerHTML += "<span class='tourne'>.</span>" +
      "&nbsp;&nbsp;<span id='prgLoadRpt'></span>"

    function charge() {
      //        DebugBox.addHtml("Charge MP3 : " + i);
      recupMP3.innerHTML += "<audio preload='metadata' id='" + Manche.ddd[i] + "_mp3'>" +
        "<source src='soundfont/" + chemin + Manche.ddd[i] + ".mp3' type='audio/mpeg' />" +
        // "<source src='soundfont/" + chemin + Manche.ddd[i] + ".wav' type='audio/wav' />" +
        "</audio>";
      //// // console.log("Charge son : " + Manche.ddd[i]);

      eval(Manche.ddd[i] + "_mp3").addEventListener("loadeddata", function() {
        Manche.nbSonCharge++;
        var barChargementMp3 = document.querySelector("#barChargementMp3");
        //// // console.log("Chargés " + Manche.nbSonCharge + " / " + Manche.ddd.length);
        try {
          var prgLoadRpt = document.querySelector("#prgLoadRpt");
          prgLoadRpt.innerHTML = Manche.nbSonCharge + " / " + Manche.ddd.length;
        } catch (error) {

        }


        try {
          if (Manche.nbSonCharge === 45) {
            barChargementMp3.style.opacity = 0.4;
          }

          barChargementMp3.style.width = 100 * Manche.nbSonCharge / (Manche.ddd.length - 1) + "%";
          if (Manche.nbSonCharge >= Manche.ddd.length - 3) {
            barChargementMp3.style.opacity = 0;
            prgLoadRpt.innerHTML = "";
            // // console.log("Sons Chargés");
            //
            // MAJ BTN :: &# audio / guitare
            document.querySelector("#loadMP3").innerHTML = "<label>&#128264; &#127928;</label><span>MP3 : <b class='on'>&#10003</b></span>";
          }
        } catch (e) {}

      });

    }
    // on charge un à un, temporisé.
    var indexInter = window.setInterval(function() {
      // // console.log("--Interval");
      if (i < Manche.ddd.length) {
        charge(i);
        i++;
      } else {
        window.clearInterval(indexInter);
      }
      // !!! 1000... 5 
      // }, Tablette.mobile_b ? 1000 : 5);
      //}, Tablette.mobile_b ? 10 : 5);
    }, Tablette.mobile_b ? 5 : 1);

  }
}

Manche.preloadAudio000 = function() {
  //    var i = 0;
  var chemin = "electric_bass_finger-mp3/"; // "electric_bass_pick-mp3/"; // "razzo/bassMp3/"

  if (!Manche.nbSonCharge) {
    // attente
    document.querySelector("#loadMP3").innerHTML += "<span class='tourne'>.</span>" +
      "&nbsp;&nbsp;<span id='prgLoadRpt'></span>"


    Manche.creeHtmlChargeMp3(chemin);

    // on charge un à un, temporisé.
    // var indexInter = window.setInterval(function () {
    //     if (i < Manche.ddd.length) {
    //         charge(i);
    //         i++;
    //     } else {
    //         window.clearInterval(indexInter);
    //     }
    //     // !!! 1000... 5 
    //     // }, Tablette.mobile_b ? 1000 : 5);
    //     //}, Tablette.mobile_b ? 10 : 5);
    // }, Tablette.mobile_b ? 5 : 1);

  }
}

Manche.creeHtmlChargeMp3 = function(chemin) {

  //        DebugBox.addHtml("Charge MP3 : " + i);
  for (var i = 0; i < Manche.ddd.length; i++) {
    recupMP3.innerHTML += "<audio preload='metadata' id='" + Manche.ddd[i] + "_mp3'>" +
      "<source src='soundfont/" + chemin + Manche.ddd[i] + ".mp3' type='audio/mpeg' />" +
      "<source src='soundfont/" + chemin + Manche.ddd[i] + ".wav' type='audio/wav' />" +
      "</audio>";
    // }
    //// // console.log("Charge son : " + Manche.ddd[i]);

    // for (var i = 0; i < Manche.ddd.length; i++) {
    eval(Manche.ddd[i] + "_mp3").addEventListener("loadeddata", function() {
      Manche.nbSonCharge++;
      var barChargementMp3 = document.querySelector("#barChargementMp3");
      //// // console.log("Chargés " + Manche.nbSonCharge + " / " + Manche.ddd.length);
      try {
        // var prgLoadRpt = document.querySelector("#prgLoadRpt");
        // prgLoadRpt.innerHTML = Manche.nbSonCharge + " / " + Manche.ddd.length;
        //

        if (Manche.nbSonCharge === 45) {
          // barChargementMp3.style.opacity = 0.4;
        }

        barChargementMp3.style.width = 100 * Manche.nbSonCharge / (Manche.ddd.length - 1) + "%";
        if (Manche.nbSonCharge >= Manche.ddd.length - 3) {
          //barChargementMp3.style.opacity = 0;
          prgLoadRpt.innerHTML = "";
          // // console.log("Sons Chargés");
          //
          // MAJ BTN :: &# audio / guitare
          document.querySelector("#loadMP3").innerHTML = "<label>&#128264; &#127928;</label><span>MP3 : <b class='on'>&#10003</b></span>";
        }
      } catch (e) {
        // // console.log("err %o", e);
      }

    });
  }
}



/**
 * 
 * Click sur le manche :
 * 
 * Affiche la note cliquée et ... ses octaves ou frangines.
 * Mémorise la note cliquée.
 * 
 */
Manche.clickUneNote = function(note, fret, corde) {
  function noteClick() {
    Manche.uneNoteCliquee_b = false;
    window.removeEventListener("mouseup", noteClick);
  }
  window.addEventListener("mouseup", noteClick);

  Manche.uneNoteCliquee_b = true;
  Ihm_Manche.afficheNoteTempo(note);

  // try {
  //     if (Manche.nbSonCharge) {
  //         // joue son bass MP3
  //         AMP.joueUneNoteMp3(Manche.frette_corde_notes_arr[fret][corde].noteMidi);
  //     } else {
  // joue Piano MIDI
  AMP.joueUneNote(Manche.frette_corde_notes_arr[fret][corde].noteMidi);
  // }
  // } catch (error) {

  // }
}



Manche.clickBougeNote = function(note, fret, corde) {
  if (Manche.uneNoteCliquee_b) {
    //     if (Manche.nbSonCharge) {
    //         AMP.joueUneNoteMp3(Manche.frette_corde_notes_arr[fret][corde].noteVal);
    //     } else {
    // joue Piano MIDI
    AMP.joueUneNoteNote(note);
    //     }
  }
}



Manche.mouseDwnUneNote = function(note, fret, corde) {
  AMP.joueUneNoteNote(note);
  // AMP.joueUneNoteMp3(Manche.frette_corde_notes_arr[fret][corde].noteVal);

  Ihm_Manche.afficheNoteTempo(note);
  //    " + Manche.frette_corde_notes_arr[f][c].note + "
}

Manche.setOpacity = function(v) {
  Manche.opacity_sty = v;
  document.querySelector("#manche_sec .cordeFretDiams_div").style.backgroundColor = "rgba(0, 0, 0, " + v / 100 + ")";

  document.querySelectorAll("div[id^='frette_']").forEach(function(elem) {
    // 1 -> 0.3
    elem.style.opacity = (1 - v / 100) * 2 / 3 + 0.333;

    // 0.5 -> 1
    // elem.style.opacity = (v / 100) / 2 + 0.5;
  });

}