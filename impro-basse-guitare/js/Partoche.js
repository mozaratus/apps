/**
 * Partoche.js
 * 
 * Ce module est le cœur de l'application de musique. Il gère la partition, la lecture,
 * le tempo, et les différents types d'accords. Il coordonne l'interaction entre
 * l'interface utilisateur et la logique musicale.
 * 
 * Variables globales principales :
 * - lecturePartoche_b : État de lecture de la partition
 * - timerId : Timer pour la lecture
 * - timerMetroId : Timer pour le métronome
 * - speedPartoche : Vitesse de lecture en BPM
 * - partoche_arr : Tableau contenant la partition
 * - typeAcc_arr : Définition des différents types d'accords
 * 
 * Fonctions principales :
 * 
 * Partoche.init()
 * - Appelé par : Application principale au démarrage
 * - Fonction : Initialise les variables et les écouteurs d'événements
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * Partoche.creeHTMLUnAcc(p)
 * - Appelé par : Partoche.updateAffichage()
 * - Fonction : Génère le HTML pour un accord
 * - Paramètres : 
 *   - p : number (index de l'accord dans partoche_arr)
 * - Retour : string (HTML généré)
 * 
 * Partoche.updateAffichage()
 * - Appelé par : Divers événements de mise à jour
 * - Fonction : Met à jour l'affichage de la partition
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * Partoche.joueAccord(p)
 * - Appelé par : Clic sur un accord
 * - Fonction : Joue un accord spécifique
 * - Paramètres : 
 *   - p : number (index de l'accord)
 * - Retour : Aucun
 * 
 * Partoche.lecturePartoche()
 * - Appelé par : Bouton lecture
 * - Fonction : Démarre la lecture de la partition
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * Partoche.stopPartoche()
 * - Appelé par : Bouton stop
 * - Fonction : Arrête la lecture de la partition
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * Partoche.updateOctaveDisplay()
 * - Appelé par : Changements d'octave
 * - Fonction : Met à jour l'affichage de l'octave
 * - Paramètres : Aucun
 * - Retour : Aucun
 */


function Partoche() { }

Partoche.lecturePartoche_b = false;
Partoche.timerId = null;
Partoche.timerMetroId = null;
Partoche.speedPartoche = 0;
Partoche.dureeNoteProgress = 0;
Partoche.msDownRangeSpeed_b = false;
Partoche.dureeMetronome = null;
Partoche.accEnCoursDeLecture = 0;
Partoche.numModeSelect = 0;
Partoche.partoche_arr = [];
Partoche.numAccEdit = 0;
Partoche.partocheArpeche_arr = [];
Partoche.ecouteResult_arr = [];
Partoche.dureeTotal_ms = 0;
Partoche.timeDernierAcc = 0;
Partoche.scrolleTimerId = 0;
Partoche.pointeurTimerId = 0;
Partoche.rangeBPM = {}
Partoche.typeLargeur = 0;
Partoche.defautW = 125;
Partoche.defautH = 125;
Partoche.nbDieze = 0;
Partoche.showGamme_b = false;

/*

Accords majeurs 7 (M7 ou ▲) 
Accords 7 (7) 
Accords mineurs 7 (m7 ou -7) 
Accords mineurs 7/5b (m7/5b ou Ø) 
Accords diminués (dim ou °)

*/
// les couleurs sont générées.
Partoche.typeAcc_arr = [
  { "num": 0, "mode": "Maj", "notes_arr": ["C", "E", "G"], "interv_arr": [1, 3, 5], "c": 'hsl(0, 80%, 70%)' },
  { "num": 1, "mode": "min -", "notes_arr": ["C", "D#", "G"], "interv_arr": [1, 3, 5], "c": 'hsl(180, 80%, 70%)' },
  // 3ce Maj et 7ème min
  { "num": 2, "mode": "7", "notes_arr": ["C", "E", "G", "A#"], "interv_arr": [1, 3, 5, 7], "c": 'hsl(270, 80%, 70%)' },
  // 3ce et 7ème min
  { "num": 3, "mode": "-7", "notes_arr": ["C", "D#", "G", "A#"], "interv_arr": [1, 3, 5, 7], "c": 'hsl(190, 50%, 50%)' },
  // 3ce Maj et 7ème Maj
  { "num": 4, "mode": "M7", "notes_arr": ["C", "E", "G", "B"], "interv_arr": [1, 3, 5, 7], "c": 'hsl(10, 50%, 50%)' },
  //  ½Dim Ø
  { "num": 5, "mode": "-7/5b", "notes_arr": ["C", "D#", "F#", "A#"], "interv_arr": [1, 3, 5, 7], "c": 'hsl(120, 50%, 70%)' },
  { "num": 6, "mode": "7/5#", "notes_arr": ["C", "E", "G#", "A#"], "interv_arr": [1, 3, 5, 7], "c": 'hsl(120, 70%, 70%)' },
  { "num": 7, "mode": "7/5b", "notes_arr": ["C", "E", "F#", "A#"], "interv_arr": [1, 3, 5, 7], "c": 'hsl(120, 80%, 60%)' },
  { "num": 8, "mode": "7/sus4", "notes_arr": ["C", "F", "G", "A#"], "interv_arr": [1, 4, 5, 7], "c": 'hsl(105, 30%, 70%)' },
  { "num": 9, "mode": "7/9#", "notes_arr": ["C", "E", "G", "A#", "D#"], "interv_arr": [1, 3, 5, 7, 9], "c": 'hsl(10, 50%, 50%)' },
  //
  { "num": 10, "mode": "5", "notes_arr": ["C", "G"], "interv_arr": [1, 5], "c": 'hsl(30, 50%, 0%)' },
  // Dim °
  { "num": 11, "mode": "-/5b", "notes_arr": ["C", "D#", "F#"], "interv_arr": [1, 3, 5], "c": 'hsl(195, 50%, 70%)' },
  // Aug
  { "num": 12, "mode": "5#", "notes_arr": ["C", "E", "G#"], "interv_arr": [1, 3, 5], "c": 'hsl(205, 70%, 70%)' },

  { "num": 13, "mode": "sus2", "notes_arr": ["C", "D", "G"], "interv_arr": [1, 2, 5], "c": 'hsl(330, 50%, 70%)' },
  { "num": 14, "mode": "sus4", "notes_arr": ["C", "F", "G"], "interv_arr": [1, 4, 5], "c": 'hsl(330, 80%, 60%)' },
  //
  { "num": 15, "mode": "M6", "notes_arr": ["C", "E", "G", "A"], "interv_arr": [1, 3, 5, 6], "c": 'hsl(30, 50%, 70%)' },
  { "num": 16, "mode": "-/6", "notes_arr": ["C", "D#", "G", "A"], "interv_arr": [1, 3, 5, 6], "c": 'hsl(45, 70%, 60%)' },
  { "num": 17, "mode": "-/6b", "notes_arr": ["C", "D#", "G", "G#"], "interv_arr": [1, 3, 5, 6], "c": 'hsl(60, 90%, 40%)' },
  //

  { "num": 18, "mode": "M9", "notes_arr": ["C", "E", "G", "B", "D"], "interv_arr": [1, 3, 5, 7, 9], "c": 'hsl(30, 50%, 0%)' },
  { "num": 19, "mode": "-9", "notes_arr": ["C", "D#", "G", "A#", "D"], "interv_arr": [1, 3, 5, 7, 9], "c": 'hsl(30, 50%, 0%)' },
  { "num": 20, "mode": "9", "notes_arr": ["C", "E", "G", "A#", "D"], "interv_arr": [1, 3, 5, 7, 9], "c": 'hsl(30, 50%, 0%)' },
  { "num": 21, "mode": "9/5b", "notes_arr": ["C", "E", "F#", "A#", "D"], "interv_arr": [1, 3, 5, 7, 9], "c": 'hsl(30, 50%, 0%)' },
  { "num": 22, "mode": "9/5#", "notes_arr": ["C", "E", "A#", "D"], "interv_arr": [1, 3, 5, 7, 9], "c": 'hsl(30, 50%, 0%)' }
];

// 12 notes, 
// color auto
for (let acc of Partoche.typeAcc_arr) {
  acc.c = acc.notes_arr.reduce((sum, note) => {
    const index = Manche.nomNotesDiese_arr.indexOf(note);
    return sum + (index !== -1 ? index * index : 0);
  }, 0);

  const c = (acc.c * acc.interv_arr.length) % 360;
  acc.c = `hsl(${c}, 60%, ${acc.interv_arr.length * 15}%)`;
}

/**
 * Les valeurs de démarrage ou pour RAZ.
 */
Partoche.init = function () {
  const paartocheDiv = document.querySelector('#paartoche_div');
  const speedPartocheRange = document.querySelector('#speedPartoche_range');
  const speedSpan = document.querySelector('#speedspan');

  Partoche.div_p = paartocheDiv;
  Partoche.rangeBPM = speedPartocheRange;
  Partoche.lecturePartoche_b = false;
  Partoche.timerId = null;
  Partoche.timerMetroId = null;
  Partoche.lookaheadMancheTimerId = null;
  Partoche.speedPartoche = 60 * 4;
  Partoche.dureeMetronome = Partoche.speedPartoche / 4;
  Partoche.accEnCoursDeLecture = 0;
  Partoche.numModeSelect = 3;
  Partoche.partoche_arr = [];
  Partoche.partoche_arr.length = 0;
  Partoche.reorderMode = false;
  Partoche.reorderSelected = new Set();
  Partoche.reorderPickTarget = false;

  Partoche.rangeBPM.addEventListener('mousedown', function () {
    Partoche.msDownRangeSpeed_b = true;
  });
  Partoche.rangeBPM.addEventListener('mouseup', function () {
    Partoche.msDownRangeSpeed_b = false;
  });

  Partoche.rangeBPM.addEventListener('change', updateRangeSpeedPartoche);
  Partoche.rangeBPM.addEventListener('mousemove', updateRangeSpeedPartoche);
  Partoche.rangeBPM.addEventListener('input', updateRangeSpeedPartoche);

  function updateRangeSpeedPartoche() {
    // Correction : toujours réagir à l'input, même sans msDownRangeSpeed_b ni Tablette.mobile_b
      const bpmValue = Math.round(60000 / (1 * this.value));
      if (Partoche.speedPartoche !== bpmValue * 4) {
        Partoche.speedPartoche = bpmValue * 4;
        Partoche.dureeMetronome = Partoche.speedPartoche / 4;
        speedSpan.innerHTML = `${this.value}&nbsp;BPM`;
        if (Partoche.lecturePartoche_b && !waitDeja_b) {
          waitUneSecondePlayStop();
        }
      }
      AMP.fillARR_ScorePiano();
  }

  const bpm = 90;
  const bpmValue = Math.round(60000 / bpm);
  Partoche.speedPartoche = bpmValue * 4;
  Partoche.dureeMetronome = Partoche.speedPartoche / 4;
  speedSpan.innerHTML = `${bpm}&nbsp;BPM`;
  speedPartocheRange.value = bpm;

  Partoche.updateOctaveDisplay();

  // Ajouter l'écouteur d'événement pour #tonalite
  const tonaliteElement = document.querySelector("#tonalite");
  if (tonaliteElement) {
    tonaliteElement.addEventListener("click", function (event) {
      event.stopPropagation();

      // // console.log("tonalite : Partoche.showGamme_b " + Partoche.showGamme_b);

      if (Partoche.showGamme_b) {
        Ihm_Manche.cacheToutes_Gamme_Notes();
        tonaliteElement.style.color = "#ddd";
      } else {
        Ihm_Manche.afficheGamme();
        tonaliteElement.style.color = "#ff0";
      }
      Partoche.showGamme_b = !Partoche.showGamme_b;
    });
  }
}

Partoche.creeHTMLUnAcc = function (p) {
  var html = "",
    notesHtml = "";

  html += "<div class='accMemo' id='partoche_XX' ";
  html += " style='background-color:" + Partoche.typeAcc_arr[Partoche.partoche_arr[p].numMode].c + "'";
  html += ">";

  html += "<div class='boite' data-p='" + p + "'>";

  html += "<h4 style=''";

  html += " class='cliclic' data-p='" + p + "'>";

  html += Partoche.typeAcc_arr[Partoche.partoche_arr[p].numMode].mode;
  html += "</h4>";

  html += "<div class='contain'>";
  var accTrsp = AMP.transposage(Partoche.partoche_arr[p].fdtal, Partoche.typeAcc_arr[Partoche.partoche_arr[p].numMode].notes_arr);

  // col1 2 et 3
  for (var i = accTrsp.length - 1; i >= 0; i--) {
    // for (var i = 0; i < accTrsp.length; i++) {
    notesHtml += "<span class='uneNote' ";
    notesHtml += "style='color:" + Ihm_Manche.couleurDflt_arr[i] + ";'";
    notesHtml += ">";
    if (i) {
      notesHtml += accTrsp[i];
    } else {
      notesHtml += "<b>" + accTrsp[i] + "</b>";
    }
    notesHtml += "</span>";
  }
  html += "<span class='col1'>";
  html += notesHtml;
  html += "</span>";

  // col2
  html += "<span class='col2'>";
  html += "  <span class='joueAccord ' data-p='" + p + "'";
  html += " >&#127929;</span>";
  html += "</span>";

  // col3
  notesHtml = ""
  for (var i = accTrsp.length - 1; i >= 0; i--) {
    notesHtml += "<span class='uneNote' ";
    notesHtml += "style='color:" + Ihm_Manche.couleurDflt_arr[i] + ";'";
    const accord = Partoche.getAccordByNumMode(Partoche.partoche_arr[p].numMode);
    if (!accord) {
      console.error("Accord non trouvé pour numMode:", Partoche.partoche_arr[p].numMode);
      continue;
    }
    notesHtml += ">" + accord.interv_arr[i] + "</span>";
  }

  html += "<span class='col3'>";
  notesHtml = "";
  for (var i = accTrsp.length - 1; i >= 0; i--) {
    notesHtml += "<span class='uneNote' ";
    notesHtml += "style='color:" + Ihm_Manche.couleurDflt_arr[i] + ";'";
    notesHtml += ">";
    if (i) {
      notesHtml += accTrsp[i];
    } else {
      notesHtml += "<b>" + accTrsp[i] + "</b>";
    }
    notesHtml += "</span>";
  }
  html += notesHtml;
  html += "</span>";

  html += "</div>";

  // rythme (sous l'accord, pleine largeur)
  var _r = Partoche.partoche_arr[p].rythme || null;
  var _isDef = !_r;
  var _rid = _r || ((window.PratiqueControls && PratiqueControls.getRythmeId) ? PratiqueControls.getRythmeId() : 'balancier');
  html += "<div class='rythmeAccordRow'>";
  html += "  <span class='rythmeAccord cliclic" + (_isDef ? " is-default" : "") + "' data-p='" + p + "' data-rythme='" + (_r || '') + "' title='Rythme'>";
  html += "    <span class='rythmeAccord-pic' data-rythme-id='" + _rid + "'></span>";
  html += "  </span>";
  html += "</div>";

  html += "</div>";
  html += "</div>";
  return html;
}

/**
 * Affiche (génère HTML) les acc de la partoche.
 * Puis, lance Partoche.detectionNoteCommune();
 */
Partoche.creePartocheHTML = function () {
  const seqSec = document.querySelector('#seq_sec');
  if (seqSec) {
    seqSec.style.display = "block";
  }

  var html = "<div id='lesAccMemo'>"; // dropzone=''>";
  // // // console.log("Partoche.partoche_arr %o", Partoche.partoche_arr);
  if (Partoche.partoche_arr.length) {
    for (var p = 0; p < Partoche.partoche_arr.length; p++) {
      var notesHtml = "";

      // // // console.log("numMode : " + Partoche.partoche_arr[p].numMode);
      // draggable='true'
      html += "<div class='accMemo' id='partoche_" + p + "' data-p='" + p + "' ";
/*
      // console.log("Partoche.partoche_arr %o", Partoche.partoche_arr);
      // console.log("Partoche.typeAcc_arr %o", Partoche.typeAcc_arr);

      // console.log("Partoche.partoche_arr[" + p + "].numMode : " + Partoche.partoche_arr[p].numMode);
*/
      const accord = Partoche.getAccordByNumMode(Partoche.partoche_arr[p].numMode);
      if (!accord) {
        console.error("Accord non trouvé pour numMode:", Partoche.partoche_arr[p].numMode);
        return;
      }

      html += " style='background-color:" + accord.c + "'";

      html += ">";

      html += "<div class='boite' data-p='" + p + "'>";

      html += "<h4 style=''";

      html += " class='cliclic' data-p='" + p + "'>";

      html += accord.mode;
      html += "</h4>";

      html += "<div class='contain'>";
      var accTrsp = AMP.transposage(Partoche.partoche_arr[p].fdtal, accord.notes_arr);

      // col1 2 et 3
      for (var i = accTrsp.length - 1; i >= 0; i--) {
        // for (var i = 0; i < accTrsp.length; i++) {
        notesHtml += "<span class='uneNote' ";
        notesHtml += "style='color:" + Ihm_Manche.couleurDflt_arr[i] + ";'";
        notesHtml += ">";
        if (i) {
          notesHtml += accTrsp[i];
        } else {
          notesHtml += "<b>" + accTrsp[i] + "</b>";
        }
        notesHtml += "</span>";
      }
      html += "<span class='col1'>";
      html += notesHtml;
      html += "</span>";

      // col2
      html += "<span class='col2'>";
      html += "  <span class='joueAccord cliclic' data-p='" + p + "'";
      html += " >&#127929;</span>";
      html += "</span>";

      // col3
      notesHtml = ""
      for (var i = accTrsp.length - 1; i >= 0; i--) {
        notesHtml += "<span class='uneNote' ";
        notesHtml += "style='color:" + Ihm_Manche.couleurDflt_arr[i] + ";'";
        const accord = Partoche.getAccordByNumMode(Partoche.partoche_arr[p].numMode);
        if (!accord) {
          console.error("Accord non trouvé pour numMode:", Partoche.partoche_arr[p].numMode);
          continue;
        }
        notesHtml += ">" + accord.interv_arr[i] + "</span>";
      }

      html += "<span class='col3'>";
      notesHtml = "";
      for (var i = accTrsp.length - 1; i >= 0; i--) {
        notesHtml += "<span class='uneNote' ";
        notesHtml += "style='color:" + Ihm_Manche.couleurDflt_arr[i] + ";'";
        notesHtml += ">";
        if (i) {
          notesHtml += accTrsp[i];
        } else {
          notesHtml += "<b>" + accTrsp[i] + "</b>";
        }
        notesHtml += "</span>";
      }
      html += notesHtml;
      html += "</span>";


      html += "</div>";

      // rythme (sous l'accord, pleine largeur)
      var _r = Partoche.partoche_arr[p].rythme || null;
      var _isDef = !_r;
      var _rid = _r || ((window.PratiqueControls && PratiqueControls.getRythmeId) ? PratiqueControls.getRythmeId() : 'balancier');
      html += "<div class='rythmeAccordRow'>";
      html += "  <span class='rythmeAccord cliclic" + (_isDef ? " is-default" : "") + "' data-p='" + p + "' data-rythme='" + (_r || '') + "' title='Rythme'>";
      html += "    <span class='rythmeAccord-pic' data-rythme-id='" + _rid + "'></span>";
      html += "  </span>";
      html += "</div>";

      // bouton supprimer
      html += "<div class='btnDel cliclic' data-p='" + p + "'>" +
        '<img src="img/icone/poubs.svg" width="15px" alt="" />' +
        "</div>";

      // bouton Editer
      html += "<div class='btnEdit cliclic' data-p='" + p + "'>" + Imgs.crayon + "</div>";

      html += "</div>";
      html += "</div>";
    }


    window.setTimeout(function () {
      Partoche.detectionNoteCommuneSouligne();
    }, 500);
  }
  html += "<div class='accMemo cliclic' id='plusAcc_btn'>" +
    "<div class='boite'>" +
    "<img src='img/icone/add.svg' alt='' /></div></div>";

  // html += "<div class='accMemo cliclic' id='plusAcc_btn'><div class='boite'><span>+</span></div></div>";
  html += "</div>";

  //  html += "<div id='curseurLecture'></div>";
  Partoche.div_p.innerHTML = html;

  if (window.TutorielTextes && typeof TutorielTextes.applyControlTooltips === 'function') {
    TutorielTextes.applyControlTooltips();
  }

  var contenur = document.querySelector("#lesAccMemo");
  const lesAccMemo = contenur;
  if (!lesAccMemo) {
    console.error("L'élément #lesAccMemo est introuvable dans le DOM.");
    return;
  }


  // longueur du contenur.
  if (hhh < 360 || ratio === 3) {
    // smartphone
    contenur.style.width = (Partoche.partoche_arr.length * (Partoche.defautW + 8)) + "px";

    document.querySelectorAll(".accMemo .boite").forEach(el => {
      el.style.left = "1px";
      el.style.top = "1px";
    });

    // Correction critique : forcer display flex sur mobile
    document.querySelectorAll(".accMemo").forEach(el => {
      el.style.display = "flex";
      el.style.flexDirection = "column";
      el.style.margin = "2px";
      el.style.width = "80px";
      el.style.height = "90px";
      el.style.position = "relative";
      el.style.top = "0";
      el.style.left = "0";
      el.style.transform = "none";
      el.style.alignSelf = "flex-start";
      el.style.boxSizing = "border-box";
    });

    // Correction : forcer display flex-wrap sur le conteneur
    contenur.style.display = "flex";
    contenur.style.flexWrap = "wrap";
    contenur.style.gap = "8px";
    contenur.style.justifyContent = "flex-start";
    contenur.style.alignItems = "flex-start";
    contenur.style.overflowX = "hidden";
    contenur.style.overflowY = "auto";
    contenur.style.width = "100%";
    contenur.style.minWidth = "0";
    contenur.style.maxWidth = "100vw";
  } else {
    // tablette, pc
    lesAccMemo.style.height = "100%";
    // curseurLecture.style.top = "-400px";
    // curseurLecture.style.left = "1px";
  }

  Partoche.divWidthBound = Partoche.div_p.getBoundingClientRect(); // 
  Partoche.divWidth_W = Partoche.divWidthBound.width;
  Partoche.divWidth_W2 = Partoche.divWidthBound.width / 2;
  Partoche.divWidth_W3 = Partoche.divWidthBound.width / 3;
  //
  //-----------------------------------------
  // FORMAT
  if (hhh < 360 || ratio === 3) {
    document.querySelectorAll(".separator").forEach(el => {
      el.style.display = "table-cell";
    });
    document.querySelectorAll(".accMemo").forEach(el => {
      el.style.display = "table-cell";
      el.style.top = "0";
    });
  } else {
    // // // console.log(" :: ");
    document.querySelectorAll(".separator").forEach(el => {
      el.style.display = "inline-block";
    });
    document.querySelectorAll(".accMemo").forEach(el => {
      el.style.display = "inline-block";
      el.style.margin = "2px";
      el.style.width = "101px";
      el.style.height = "120px";
      el.style.top = "0";
    });

    plusAcc_btn.style.width = "101px";
    plusAcc_btn.style.height = "120px";
    plusAcc_btn.style.display = "inline-block";
    plusAcc_btn.style.top = "0";
    plusAcc_btn.style.position = "relative";

    lesAccMemo.style.overflowY = "auto";
  }


  //---------------------------------------------------------------------------------------------
  // event
  // BTN Add Acc
  document.querySelector("#plusAcc_btn").addEventListener("click", function (event) {
    event.stopPropagation();
    Partoche.ajouteAccord("add");
  });

  // (Mode déplacement déclenché par appui long sur un accord)

  // var erer = getEventListeners(tonalite);
  //
  // var tt = getEventListeners(tonalite);
  // // console.log(tt);

  // largeur BTN P
  Partoche.largeurBtnP(); //"scale");
  Partoche.syncAllRythmeAccordUI();


  // 
  for (var p = 0; p < Partoche.partoche_arr.length; p++) {

    // BTN Edit
    document.querySelector("#partoche_" + p + " .btnEdit").addEventListener("click", function (e) {
      var _p = this.getAttribute('data-p');

      e.stopPropagation();
      if (Partoche.reorderMode) { Partoche.handleReorderClick(_p); return; }

      // console.log('[DEBUG !!!!] btnEdit click');
      if (!Ihm_PianoAcc_Bouton.choixAccOpen_b || Partoche.numAccEdit !== _p) {
        // affiche cadreMenuCreeAccP_div et le rempli
        Partoche.selectAButton(_p);
        Partoche.numAccEdit = _p;
        Partoche.selectAButton(_p);
        // Débloquer l'audio dès le geste utilisateur (1ère ouverture)
        try {
          if (typeof AMP !== 'undefined' && AMP.actx && AMP.actx.state === 'suspended' && typeof AMP.actx.resume === 'function') {
            AMP.actx.resume();
          }
        } catch (err) {}
        Ihm_PianoAcc_Bouton.affCadre();
        // // console.log("cache S 4");
        Ihm_glob.cacheSauvegarde();
        // Ihm_PianoAcc_Bouton.activeBtnsModeEtNote(true);
      } else {
        // console.log('[DEBUG] hideCadre appelé depuis btnEdit click');
        Ihm_PianoAcc_Bouton.hideCadre();
      }
    });

    // BTN rythmeAccord : choisir un rythme propre à cet accord (ou "par défaut")
    var _ry = document.querySelector("#partoche_" + p + " .rythmeAccord");
    if (_ry) _ry.addEventListener("click", function (event) {
      event.stopPropagation();
      if (Partoche.reorderMode) { Partoche.handleReorderClick(this.getAttribute('data-p')); return; }
      var idx = parseInt(this.getAttribute('data-p'), 10);
      var current = (Partoche.partoche_arr[idx] && Partoche.partoche_arr[idx].rythme) ? Partoche.partoche_arr[idx].rythme : null;
      if (window.PratiqueControls && typeof PratiqueControls.openChordRythmPicker === 'function') {
        PratiqueControls.openChordRythmPicker(this, idx, current, function (newId) {
          if (!Partoche.partoche_arr[idx]) return;
          if (newId) Partoche.partoche_arr[idx].rythme = newId;
          else delete Partoche.partoche_arr[idx].rythme; // retour au rythme global
          Partoche.syncRythmeAccordUI(idx);
          // Reconstruire la timeline si en lecture
          if (window.AMP && typeof AMP.surChangementRythme === 'function' && Partoche.lecturePartoche_b) {
            AMP.surChangementRythme();
          } else if (window.AMP && typeof AMP.fillARR_ScorePiano === 'function') {
            AMP.fillARR_ScorePiano();
          }
          Partoche.flagModifications();
        });
      }
    });
    function clicSelect(_p) {
      // console.log('[DEBUG] hideCadre appelé depuis clicSelect');
      Ihm_PianoAcc_Bouton.hideCadre();
      Ihm_PianoAcc_Bouton.choixRythmeNote.style.display = "none";

      Partoche.selectAButton(_p);
      Ihm_Manche.majManche(Partoche.partoche_arr[_p].fdtal, Partoche.partoche_arr[_p].numMode, _p);
    }
    // clic H4 => majManche
    document.querySelector("#partoche_" + p + " h4").addEventListener("click", function (event) {
      event.stopPropagation();
      const _p = this.getAttribute('data-p');
      if (Partoche._suppressNextChordClick === String(_p)) { Partoche._suppressNextChordClick = null; return; }
      if (Partoche.reorderMode) {
        Partoche.handleReorderClick(_p);
        return;
      }
      
      // Si le menu d'édition est ouvert, on met à jour l'accord sélectionné
      if (Ihm_PianoAcc_Bouton.choixAccOpen_b) {
        Partoche.numAccEdit = _p;
        Partoche.selectAButton(_p);
        Ihm_PianoAcc_Bouton.activeBtnsModeEtNote(true);
        // Son + scroll du type d'accord visible lors du changement d'accord édité
        try { if (typeof AMP !== 'undefined' && typeof AMP.joueAccord_P === 'function') AMP.joueAccord_P(_p, 0.5); } catch (err) {}
        try { if (typeof Ihm_PianoAcc_Bouton !== 'undefined' && Ihm_PianoAcc_Bouton.scrollModeIntoView) Ihm_PianoAcc_Bouton.scrollModeIntoView(); } catch (err) {}
      } else {
        clicSelect(_p);
      }
    });
    
    // clic dans la boite, idem H4 => majManche
    document.querySelector("#partoche_" + p + " .boite").addEventListener("click", function (event) {
      event.stopPropagation();
      const _p = this.getAttribute('data-p');
      if (Partoche._suppressNextChordClick === String(_p)) { Partoche._suppressNextChordClick = null; return; }
      if (Partoche.reorderMode) {
        Partoche.handleReorderClick(_p);
        return;
      }
      
      // Si le menu d'édition est ouvert, on met à jour l'accord sélectionné
      if (Ihm_PianoAcc_Bouton.choixAccOpen_b) {
        Partoche.numAccEdit = _p;
        Partoche.selectAButton(_p);
        Ihm_PianoAcc_Bouton.activeBtnsModeEtNote(true);
        // Son + scroll du type d'accord visible lors du changement d'accord édité
        try { if (typeof AMP !== 'undefined' && typeof AMP.joueAccord_P === 'function') AMP.joueAccord_P(_p, 0.5); } catch (err) {}
        try { if (typeof Ihm_PianoAcc_Bouton !== 'undefined' && Ihm_PianoAcc_Bouton.scrollModeIntoView) Ihm_PianoAcc_Bouton.scrollModeIntoView(); } catch (err) {}
      } else {
        clicSelect(_p);
      }
    });

    // Appui long => mode déplacement + sélection de cet accord
    Partoche.attachLongPress(document.querySelector("#partoche_" + p), p);

    //
    document.querySelector("#partoche_" + p + " .col2 .joueAccord").addEventListener("click", function (event) {
      event.stopPropagation();
      var _p = this.getAttribute('data-p');
      if (Partoche.reorderMode) { Partoche.handleReorderClick(_p); return; }
      AMP.joueAccord_P(_p);
      Partoche.selectAButton(_p);
      Ihm_Manche.majManche(Partoche.partoche_arr[_p].fdtal, Partoche.partoche_arr[_p].numMode, _p);
      if (Ihm_PianoAcc_Bouton.choixAccOpen_b) {
        // console.log('[DEBUG] hideCadre appelé depuis joueAccord click');
        Ihm_PianoAcc_Bouton.hideCadre();
      }
    });
  }

  // try {
  //  document.querySelector("#partoche_" + Partoche.numAccEdit + " h4").click();
  // } catch (error) {}
  // // // console.log(" Fin Créa : Partoche.partoche_arr %o", Partoche.partoche_arr);

  // Réappliquer l'UI du mode déplacement après reconstruction du DOM
  if (Partoche.reorderMode) {
    Partoche.refreshReorderUI();
  }
}

Partoche.cacheChoixNote = function () {
  Partoche.removeListenerChoixNote();
  Ihm_PianoAcc_Bouton.choixRythmeHide();
}

Partoche.addListenerChoixNote = function () {
  document.querySelector("body").addEventListener("click", Partoche.cacheChoixNote);
}
Partoche.removeListenerChoixNote = function () {
  document.querySelector("body").removeEventListener("click", Partoche.cacheChoixNote);
}


Partoche.titreUpdate = function (t) {
  Partoche.nameP = "" + t;
  document.querySelector('#titreP').innerHTML = t;
}


Partoche.memoriseUnSeul = function (fdtal, num) {
  Partoche.partocheArpeche_arr = [];
  Partoche.partocheArpeche_arr.length = 0
  // // // console.log("fdtal : " + fdtal + " num : " + num);
  Partoche.partocheArpeche_arr.push({ "fdtal": fdtal, "numMode": num });
  //Partoche.affUnSeulAcc();
}

Partoche.memorise = function (fdtal, num) {
  // // // console.log("fdtal : " + fdtal + " num : " + num);
  Partoche.partoche_arr.push({ "fdtal": fdtal, "numMode": num });
  Partoche.creePartocheHTML();
  try {
    document.querySelector("#partoche_" + Partoche.numAccEdit + " h4").click();
  } catch (error) { }

}

Partoche.cachePartoche = function () {
  seq_sec.style.display = "none";
}


Partoche.initEvents = function () {

}

/**
 * Mode déplacement des accords (mobile friendly) : 1 seul accord à la fois.
 * - Bouton ⇄ : active/désactive le mode.
 * - Appui long sur un accord : active le mode et sélectionne l'accord.
 * - Tap sur un accord en mode déplacement : le sélectionne.
 * - Quand un accord est sélectionné, des flèches/cibles apparaissent entre les accords :
 *   tap sur une cible => déplace l'accord à cet endroit, puis le désélectionne.
 */
Partoche.getReorderHintTexts = function () {
  const tt = function (key) {
    try {
      if (window.TutorielTextes && typeof window.TutorielTextes.getText === 'function') {
        return window.TutorielTextes.getText(key, 'button') || '';
      }
    } catch (e) {}
    return '';
  };
  return {
    title: tt('reorderHintTitle'),
    l1: tt('reorderHint1'),
    l2: tt('reorderHint2')
  };
}

Partoche.updateReorderHintText = function () {
  const hint = document.querySelector('#reorderHint');
  if (!hint) return;
  const t = Partoche.getReorderHintTexts();
  const title = hint.querySelector('#reorderHintTitle');
  const l1 = hint.querySelector('#reorderHint1');
  const l2 = hint.querySelector('#reorderHint2');
  if (title) title.textContent = t.title;
  if (l1 && l2) {
    l1.textContent = t.l1;
    l2.textContent = t.l2;
  } else {
    hint.textContent = t.title + " " + t.l1 + " " + t.l2;
  }
}

Partoche.toggleReorderMode = function (forceOff) {
  if (forceOff) {
    Partoche.reorderMode = false;
  } else {
    Partoche.reorderMode = !Partoche.reorderMode;
  }
  Partoche.reorderSelected = new Set();
  Partoche.reorderPickTarget = false;
  Partoche._suppressNextChordClick = null;
  Partoche._suppressBackgroundCancelUntil = 0;

  const on = Partoche.reorderMode;
  const sec = document.querySelector('#seq_sec');
  const hint = document.querySelector('#reorderHint');
  if (sec) sec.classList.toggle('reorder-mode', on);
  document.body.classList.toggle('reorder-mode', on);
  if (hint) {
    hint.style.display = on ? 'block' : 'none';
    if (on) Partoche.updateReorderHintText();
  }
  Partoche.refreshReorderUI();
}

Partoche.getSelectedReorderIndex = function () {
  if (!Partoche.reorderSelected || Partoche.reorderSelected.size === 0) return null;
  return Array.from(Partoche.reorderSelected)[0];
}

Partoche.refreshReorderUI = function () {
  const selected = Partoche.getSelectedReorderIndex();

  // Marquer l'accord sélectionné
  document.querySelectorAll("div[id^='partoche_']").forEach(function (el) {
    const p = parseInt(el.getAttribute('data-p'), 10);
    el.classList.toggle('reorder-selected', selected === p);
    el.classList.remove('reorder-target');
    el.removeAttribute('data-reorder-pos');
  });

  // Nettoyer les anciennes cibles
  document.querySelectorAll('.reorder-slot').forEach(function (el) { el.remove(); });

  const cont = document.querySelector('#lesAccMemo');
  const hint = document.querySelector('#reorderHint');
  if (!Partoche.reorderMode || !cont) {
    if (hint) hint.style.display = 'none';
    return;
  }

  if (hint) {
    hint.style.display = 'block';
    Partoche.updateReorderHintText();
  }

  // Permettre de quitter le mode en tapant le fond (hors accord/cible/+)
  if (cont && !cont._reorderCancelBound) {
    cont._reorderCancelBound = true;
    cont.addEventListener('click', function (e) {
      if (!Partoche.reorderMode) return;
      if (e.target.closest('.accMemo') || e.target.closest('.reorder-slot') || e.target.closest('#plusAcc_btn')) return;
      // Ignorer le clic "fantôme" qui suit un appui long (le layout peut avoir bougé)
      if (Partoche._suppressBackgroundCancelUntil && Date.now() < Partoche._suppressBackgroundCancelUntil) return;
      Partoche.toggleReorderMode(true);
    });
  }

  // N'afficher les cibles que si un accord est sélectionné
  if (selected == null) return;

  const cards = Array.from(cont.querySelectorAll("div[id^='partoche_']"));
  if (!cards.length) return;

  const insertSlot = function (index, refNode) {
    // Pas de cible juste avant/après l'accord sélectionné (inutile)
    if (index === selected || index === selected + 1) return;
    const slot = document.createElement('div');
    slot.className = 'reorder-slot';
    slot.setAttribute('data-insert-index', String(index));
    slot.title = (window.TutorielTextes && TutorielTextes.getText('placeHere', 'button')) || '';
    slot.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      Partoche.applyReorder(index);
    });
    cont.insertBefore(slot, refNode || null);
  };

  // Cible avant chaque accord + cible fin
  cards.forEach(function (card) {
    const idx = parseInt(card.getAttribute('data-p'), 10);
    insertSlot(idx, card);
  });
  const plusBtn = cont.querySelector('#plusAcc_btn');
  insertSlot(cards.length, plusBtn || null); // fin (avant le bouton +)
}

Partoche.handleReorderClick = function (_p) {
  const p = parseInt(_p, 10);
  if (Number.isNaN(p)) return;
  const current = Partoche.getSelectedReorderIndex();
  if (current === p) {
    // désélectionner
    Partoche.reorderSelected = new Set();
  } else {
    Partoche.reorderSelected = new Set([p]);
  }
  Partoche.refreshReorderUI();
}

/**
 * Appui long sur un accord : active le mode déplacement et sélectionne l'accord.
 */
Partoche.attachLongPress = function (el, p) {
  if (!el || el._longPressBound) return;
  el._longPressBound = true;
  let timer = null;
  let startX = 0;
  let startY = 0;
  let fired = false;
  const CLEAR = () => { if (timer) { clearTimeout(timer); timer = null; } };

  const onStart = (e) => {
    if (Partoche.lecturePartoche_b) return; // pas de déplacement pendant la lecture
    if (e.touches && e.touches.length > 1) return;
    fired = false;
    const pt = e.touches ? e.touches[0] : e;
    startX = pt.clientX; startY = pt.clientY;
    CLEAR();
    timer = setTimeout(() => {
      timer = null;
      fired = true;
      Partoche._suppressNextChordClick = String(p);
      // Le hint pousse le layout vers le bas : le "mouseup/click" de cet appui long
      // peut tomber sur le fond => annulation. On ignore ce clic fantôme.
      Partoche._suppressBackgroundCancelUntil = Date.now() + 800;
      if (!Partoche.reorderMode) {
        // activer le mode sans toggle-off
        Partoche.reorderMode = true;
        const sec = document.querySelector('#seq_sec');
        const hint = document.querySelector('#reorderHint');
        if (sec) sec.classList.toggle('reorder-mode', true);
        document.body.classList.toggle('reorder-mode', true);
        if (hint) { hint.style.display = 'block'; Partoche.updateReorderHintText(); }
      }
      Partoche.reorderSelected = new Set([parseInt(p, 10)]);
      Partoche.refreshReorderUI();
      try { if (navigator.vibrate) navigator.vibrate(20); } catch (err) {}
    }, 450);
  };
  const onMove = (e) => {
    if (!timer) return;
    const pt = e.touches ? e.touches[0] : e;
    if (Math.abs(pt.clientX - startX) > 8 || Math.abs(pt.clientY - startY) > 8) {
      CLEAR(); // l'utilisateur scrolle
    }
  };
  const onEnd = (e) => {
    CLEAR();
    if (fired) {
      // Empêcher le click de relâchement de déclencher une action derrière
      if (e && e.cancelable) e.preventDefault();
      e && e.stopPropagation && e.stopPropagation();
      // garde-fou supplémentaire pour le click synthétique suivant
      Partoche._suppressBackgroundCancelUntil = Date.now() + 800;
      // on laisse fired=true jusqu'au click suivant (géré par _suppressNextChordClick)
      setTimeout(() => { fired = false; }, 0);
    }
  };

  el.addEventListener('touchstart', onStart, { passive: true });
  el.addEventListener('touchmove', onMove, { passive: true });
  el.addEventListener('touchend', onEnd, { passive: false });
  el.addEventListener('touchcancel', onEnd, { passive: false });
  // souris (desktop) : mousedown long
  el.addEventListener('mousedown', function (e) {
    if (e.button !== 0) return;
    onStart(e);
  });
  el.addEventListener('mousemove', onMove);
  el.addEventListener('mouseup', onEnd);
  el.addEventListener('mouseleave', onEnd);
  // Bloquer le click suivant l'appui long (sinon click sur le fond après décalage layout)
  el.addEventListener('click', function (e) {
    if (Partoche._suppressNextChordClick === String(p)) {
      Partoche._suppressNextChordClick = null;
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
  el.addEventListener('contextmenu', function (e) {
    if (Partoche.reorderMode) e.preventDefault();
  });
}

Partoche.applyReorder = function (targetIndex) {
  const selected = Array.from(Partoche.reorderSelected || []).sort((a, b) => a - b);
  if (!selected.length) return;
  const moving = selected.map(i => Partoche.partoche_arr[i]).filter(Boolean);
  if (!moving.length) return;

  // Retirer les éléments sélectionnés (du plus grand index au plus petit)
  const remaining = Partoche.partoche_arr.filter((_, i) => !Partoche.reorderSelected.has(i));

  // Ajuster l'index cible après retrait des éléments situés avant la cible
  let insertAt = parseInt(targetIndex, 10);
  if (Number.isNaN(insertAt)) insertAt = remaining.length;
  const removedBefore = selected.filter(i => i < insertAt).length;
  insertAt = insertAt - removedBefore;
  if (insertAt < 0) insertAt = 0;
  if (insertAt > remaining.length) insertAt = remaining.length;

  remaining.splice(insertAt, 0, ...moving);
  Partoche.partoche_arr = remaining;

  // Déplacement terminé : sortir du mode déplacement
  const movedFirstNewIndex = insertAt;
  Partoche.toggleReorderMode(true);
  Partoche.numAccEdit = Math.min(movedFirstNewIndex, Partoche.partoche_arr.length - 1);
  Partoche.creePartocheHTML();
  try {
    Partoche.selectAButton(Partoche.numAccEdit);
    const el = document.querySelector("#partoche_" + Partoche.numAccEdit);
    if (el) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  } catch (e) { }
  Partoche.autoSave();
}
/**
 * 
 * action : add (à la fin) ou insert
 */
Partoche.ajouteAccord = function (action) {
  if (action === "add") {
    Partoche.partoche_arr.push({});
    var l = Partoche.partoche_arr.length - 1;
    if (l) {
      // Copier les propriétés de l'accord précédent
      Partoche.partoche_arr[l].fdtal = Partoche.partoche_arr[l - 1].fdtal;
      Partoche.partoche_arr[l].numMode = parseInt(Partoche.partoche_arr[l - 1].numMode, 10);
      Partoche.partoche_arr[l].duree = Partoche.partoche_arr[l - 1].duree;
    } else {
      // Premier accord : C Majeur par défaut
      Partoche.partoche_arr[l].fdtal = "C";
      Partoche.partoche_arr[l].numMode = 0; // Accord majeur
      Partoche.partoche_arr[l].duree = 120;
    }
  } else {
    // Insertion d'un accord
    var a = {};
    a.fdtal = Partoche.partoche_arr[Partoche.numAccEdit].fdtal;
    a.numMode = parseInt(Partoche.partoche_arr[Partoche.numAccEdit].numMode, 10);
    a.duree = Partoche.partoche_arr[Partoche.numAccEdit].duree;
    Partoche.partoche_arr.splice(++Partoche.numAccEdit, 0, a);
  }

  // Vérifier que tous les numMode sont des nombres valides
  Partoche.partoche_arr = Partoche.partoche_arr.map(accord => ({
    ...accord,
    numMode: parseInt(accord.numMode, 10) || 0
  }));

  Partoche.creePartocheHTML();
  try {
    document.querySelector("#partoche_" + Partoche.numAccEdit + " h4").click();
  } catch (error) { }

  if (action === "add") {
    if (hhh < 360 || ratio === 3) {
      document.querySelector("#lesAccMemo").scrollLeft = 1000000;
    } else {
      document.querySelector("#lesAccMemo").scrollTop = 10000;
    }
    Partoche.numAccEdit = Partoche.partoche_arr.length - 1;
    Partoche.selectAButton(Partoche.partoche_arr.length - 1);
  } else {
    Partoche.selectAButton(Partoche.numAccEdit);
  }
  
  Ihm_PianoAcc_Bouton.affCadre();

  // La grille a changé : le nouvel accord suit le rythme par défaut (donc celui du style de
  // batterie si l'option « adapter » est cochée). On met la lecture à jour tout de suite.
  Partoche.surGrilleModifiee(action === "add" ? Partoche.partoche_arr.length - 1 : Partoche.numAccEdit, 1);

  // Sauvegarde automatique après ajout
  Partoche.autoSave();
}

/**
 * Après un ajout, une insertion ou une suppression d'accord : reconstruit la timeline.
 * Pendant la lecture, l'accord en cours garde sa place (son index est décalé si besoin).
 * @param {Int} index : position de l'accord ajouté (delta 1) ou supprimé (delta -1)
 */
Partoche.surGrilleModifiee = function (index, delta) {
  if (typeof AMP === 'undefined' || typeof AMP.fillARR_ScorePiano !== 'function') return;
  var enLecture = Partoche.lecturePartoche_b && typeof Ihm_exo !== 'undefined' && Ihm_exo.pointeurPartoche_idx >= 0;
  if (!enLecture) { AMP.fillARR_ScorePiano(); return; }

  // Où en est-on dans l'accord en cours (ancienne grille) ?
  var oldCur = Partoche.accEnCoursDeLecture || 0;
  var oldStart = 0;
  for (var i = 0; i < (AMP.scoreChordIndex_arr || []).length; i++) {
    if (AMP.scoreChordIndex_arr[i] === oldCur) { oldStart = AMP.scorePiano_arr[i]; break; }
  }
  var decalage = Math.max(0, Ihm_exo.pointeurPartoche_idx - oldStart);

  var cur = oldCur;
  if (delta > 0 && cur >= index) cur += delta;
  else if (delta < 0 && cur > index) cur += delta;
  cur = Math.max(0, Math.min(cur, Partoche.partoche_arr.length - 1));

  AMP.fillARR_ScorePiano();

  // Même position dans le même accord, sur la nouvelle grille : la lecture continue sans saut
  var first = 0;
  for (var j = 0; j < AMP.scoreChordIndex_arr.length; j++) {
    if (AMP.scoreChordIndex_arr[j] === cur) { first = j; break; }
  }
  var pointeur = AMP.scorePiano_arr[first] + decalage;
  var k = first;
  while (k < AMP.scorePiano_arr.length - 1 && AMP.scorePiano_arr[k] < pointeur) k++;
  Ihm_exo.pointeurPartoche_idx = pointeur;
  Ihm_exo.pianoPartoche_idx = k;
  Partoche.accEnCoursDeLecture = cur;
}

//
Partoche.updateTextH4 = function (_p) {

  document.querySelector("#partoche_" + _p).style.backgroundColor = Partoche.typeAcc_arr[Partoche.partoche_arr[_p].numMode].c;
  //colorHSL(Partoche.partoche_arr[_p].numMode, Partoche.typeAcc_arr.length - 1, 70, 50);

  //Partoche.partoche_arr[_p].fdtal + 

  var t = Partoche.typeAcc_arr[Partoche.partoche_arr[_p].numMode].mode;
  document.querySelector("#partoche_" + _p + " h4").innerHTML = t;

  // update col1 et 3.
  var notesHtml = "";
  var accTrsp = AMP.transposage(Partoche.partoche_arr[_p].fdtal, Partoche.typeAcc_arr[Partoche.partoche_arr[_p].numMode].notes_arr);
  for (var i = accTrsp.length - 1; i >= 0; i--) {
    notesHtml += "<span class='uneNote' ";
    notesHtml += "style='color:" + Ihm_Manche.couleurDflt_arr[i] + ";'";
    notesHtml += ">";
    if (i) {
      notesHtml += accTrsp[i];
    } else {
      notesHtml += "<b>" + accTrsp[i] + "</b>";
    }
    notesHtml += "</span>";
  }
  document.querySelector("#partoche_" + _p + " .col1").innerHTML = notesHtml;

  notesHtml = "";
  for (var i = accTrsp.length - 1; i >= 0; i--) {
    notesHtml += "<span class='uneNote' ";
    notesHtml += "style='color:" + Ihm_Manche.couleurDflt_arr[i] + ";'";
    // note et degré
    notesHtml += ">";
    if (i) {
      notesHtml += accTrsp[i];
    } else {
      notesHtml += "<b>" + accTrsp[i] + "</b>";
    }
    notesHtml += "</span>";
    // + "<div>" + Partoche.typeAcc_arr[[Partoche.partoche_arr[_p].numMode]].interv_arr[i] + "</div>"
    notesHtml += "</span>";
  }
  document.querySelector("#partoche_" + _p + " .col3").innerHTML = notesHtml;

  Partoche.detectionNoteCommuneSouligne();
  
  // Sauvegarde automatique après modification du type d'accord
  Partoche.autoSave();
}

/**
 * Sélectionne un accord
 */
Partoche.selectAButton = function (_p) {
  // RAZ accMemo
  try {
    document.querySelectorAll("div[id^='partoche_']").forEach(function (e) {
      var _p2 = e.getAttribute('data-p');
      e.style.backgroundColor = Partoche.typeAcc_arr[Partoche.partoche_arr[_p2].numMode].c
      // colorHSL(Partoche.partoche_arr[_p2].numMode, Partoche.typeAcc_arr.length - 1, 70, 50);
    });
    document.querySelectorAll("div[id^='partoche_'] .boite").forEach(function (e) {
      e.style.borderColor = "#333";
      e.style.backgroundColor = "rgba(255,255,255,0)";

      var hhh = e.querySelector('h4').style;
      hhh.color = "#fff";
      hhh.backgroundColor = 'rgb(46, 23, 2)';
    });
    // Retirer la mise en évidence de lecture précédente
    document.querySelectorAll(".accMemo.is-playing").forEach(function (e) {
      e.classList.remove("is-playing");
    });

    // Select accMemo
    var hh = document.querySelector("#partoche_" + _p + " h4").style;
    hh.color = "rgb(46, 23, 2)";
    hh.backgroundColor = '#fff';

    var accMemo = document.querySelector("#partoche_" + _p);
    if (accMemo) accMemo.classList.add("is-playing");

    var acc = document.querySelector("#partoche_" + _p + " .boite");
    acc.style.borderColor = "#FFF";
    acc.style.backgroundImage = "none";
    // acc.style.backgroundColor = "rgba(255,255,255,0.6)";
  } catch (e) { }

}


//
Partoche.updateDureeAcc = function (duree) {
  CloodSql.cssUpdateBtnON();
  Partoche.partoche_arr[Partoche.numAccEdit].duree = duree;
  //    
  Ihm_PianoAcc_Bouton.choixRythmeHide();
  //
  var span = document.querySelector("#partoche_" + Partoche.numAccEdit + " .col2 .dureeAccord");
  span.innerHTML = Imgs.recupImg(duree)

  span.setAttribute('data-refD', duree);

  Partoche.largeurBtnP()
  //    Partoche.creePartocheHTML();
  
  // Sauvegarde automatique après modification de la durée
  Partoche.autoSave();
}



/**
 * 
 * v = 'scale' ou '';
 */
/**
 * Met à jour l'affichage du pictogramme de rythme d'un accord (carte).
 */
Partoche.syncRythmeAccordUI = function (idx) {
  var el = document.querySelector("#partoche_" + idx + " .rythmeAccord");
  if (!el) return;
  var hasOwn = !!(Partoche.partoche_arr[idx] && Partoche.partoche_arr[idx].rythme);
  var rid = hasOwn ? Partoche.partoche_arr[idx].rythme : ((window.PratiqueControls && PratiqueControls.getRythmeId) ? PratiqueControls.getRythmeId() : 'balancier');
  el.classList.toggle('is-default', !hasOwn);
  el.setAttribute('data-rythme', hasOwn ? rid : '');
  var picHost = el.querySelector('.rythmeAccord-pic');
  if (picHost && window.PratiqueControls && typeof PratiqueControls.makePic === 'function') {
    var pic = PratiqueControls.makePic(rid);
    pic.classList.add('np-pic-sm');
    picHost.innerHTML = '';
    picHost.appendChild(pic);
  }
};

Partoche.syncAllRythmeAccordUI = function () {
  if (!Partoche.partoche_arr) return;
  for (var i = 0; i < Partoche.partoche_arr.length; i++) {
    Partoche.syncRythmeAccordUI(i);
  }
};

/**
 * Surligne le coup (hitIndex) du rythme sur la carte de l'accord chordIndex,
 * et éteint les autres cartes.
 */
Partoche.setActiveHitOnChord = function (chordIndex, hitIndex) {
  if (!Partoche.partoche_arr) return;
  for (var i = 0; i < Partoche.partoche_arr.length; i++) {
    var pic = document.querySelector('#partoche_' + i + ' .rythmeAccord .np-pic');
    if (!pic) continue;
    var hits = pic.children;
    var isCurrent = (i === chordIndex);
    for (var h = 0; h < hits.length; h++) {
      hits[h].classList.toggle('is-active', isCurrent && h === hitIndex);
    }
  }
};

Partoche.clearActiveHitsOnChords = function () {
  var pics = document.querySelectorAll('.accMemo .rythmeAccord .np-pic .np-hit.is-active');
  pics.forEach(function (el) { el.classList.remove('is-active'); });
};

Partoche.largeurBtnP = function (v) {
  // // // console.log("v : " + v);
  // largeur BTN P
  document.querySelectorAll("div[id^='partoche_']").forEach(element => {
    var p = element.getAttribute('data-p');
    var h = element.querySelector("h4");
    h.style.fontSize = "1em";
  });
}

Partoche.transpose = function (upDwn) {
  var decal = upDwn === 'up' ? 1 : -1;
  for (var p = 0; p < Partoche.partoche_arr.length; p++) {
    Partoche.partoche_arr[p].fdtal = AMP.transposageNote(decal, Partoche.partoche_arr[p].fdtal);
  }
  Partoche.creePartocheHTML();
  try {
    document.querySelector("#partoche_" + Partoche.numAccEdit + " h4").click();
  } catch (error) { }

  // Sauvegarde automatique après transposition (sauf morceaux par défaut protégés)
  if (CloodSql.numPSelect && !CloodSql.isPresetId(CloodSql.numPSelect)) {
    CloodSql.actionEncours = "UPDATE";
    CloodSql.updatePartoche_db(CloodSql.numPSelect, Partoche.partoche_arr);
    CloodSql.cssUpdateBtnOff();
  }
}
/**
 * Détermine la tonalité à partir des accords choisis par l'utilisateur.
 *
 * Principe : chaque gamme possible est scorée avec ses notes et sa fondamentale.
 *   +2 par note d'accord appartenant à la gamme, -2 par note hors gamme,
 *   +3 si la fondamentale de l'accord est la tonique ou la relative mineure.
 * Le meilleur score donne Partoche.nbDieze (index dans Manche.lesGammes).
 * Contrairement à l'ancien comptage des dièses, cela permet d'obtenir F#M et C#M,
 * de gérer un accord isolé et d'éviter qu'un accord répété fausse le résultat.
 */
Partoche.detecteTonalite = function () {
  var gammes = Manche.lesGammes;
  var notesParGamme = gammes.map(function (g) { return g.notes_arr; });
  // "CM / Am" -> tonique "C", relative mineure "A"
  var toniques = gammes.map(function (g) { return g.gamme.split('/')[0].replace(/M$/, '').trim(); });
  var relatives = gammes.map(function (g) { return g.gamme.split('/')[1].replace(/m$/, '').trim(); });

  var NOTE_DANS = 2;
  var NOTE_DEHORS = -2;
  var FONDAMENTALE = 3;
  var scores = gammes.map(function () { return { score: 0, fondamental: 0, dehors: 0 }; });

  Partoche.partoche_arr.forEach(function (accord) {
    var typeAcc = Partoche.typeAcc_arr[accord.numMode];
    if (!typeAcc || Manche.nomNotesDiese_arr.indexOf(accord.fdtal) < 0) return;

    var notes = AMP.transposage(accord.fdtal, typeAcc.notes_arr);
    for (var g = 0; g < gammes.length; g++) {
      notes.forEach(function (note) {
        if (notesParGamme[g].indexOf(note) >= 0) {
          scores[g].score += NOTE_DANS;
        } else {
          scores[g].score += NOTE_DEHORS;
          scores[g].dehors++;
        }
      });
      if (accord.fdtal === toniques[g] || accord.fdtal === relatives[g]) {
        scores[g].score += FONDAMENTALE;
        scores[g].fondamental++;
      }
    }
  });

  var meilleur = 0;
  for (var g = 1; g < scores.length; g++) {
    var s = scores[g];
    var best = scores[meilleur];
    if (s.score > best.score ||
      (s.score === best.score && s.fondamental > best.fondamental) ||
      (s.score === best.score && s.fondamental === best.fondamental && s.dehors < best.dehors)) {
      meilleur = g;
    }
  }

  Partoche.nbDieze = meilleur;
  return scores;
};

/**
 * 
 * Met en évidence avec des triangles, les notes communes à deux accords successifs.
 */
Partoche.detectionNoteCommuneSouligne = function () {
  // Tonalité déduite des accords choisis (score d'appartenance aux gammes).
  Partoche.detecteTonalite();
  tonalite.innerHTML = "<span class='tonalite-clef' aria-hidden='true'>&#119070;</span>" +
    "<span class='tonalite-label'>" + Manche.lesGammes[Partoche.nbDieze].gamme + "</span>";
  // Grille surtout faite d'accords de 7e de dominante (blues...) : la tonalité majeure/mineure
  // déduite n'a pas de sens (ex. "DM / Bm" pour un blues en A). On masque alors l'étiquette.
  var nbDom7 = 0;
  Partoche.partoche_arr.forEach(function (acc) { if ([2, 6, 7, 8, 9].indexOf(Number(acc.numMode)) >= 0) nbDom7++; });
  var grilleBlues = Partoche.partoche_arr.length > 0 && nbDom7 * 2 > Partoche.partoche_arr.length;
  if (grilleBlues && Partoche.showGamme_b) {
    Ihm_Manche.cacheToutes_Gamme_Notes();
    tonalite.style.color = "#ddd";
    Partoche.showGamme_b = false;
  }
  tonalite.style.visibility = grilleBlues ? "hidden" : "";
  // Ihm_Manche.afficheGamme();
  // Ihm_Manche.clignotage_gamme_Notes();

  //----------------------------------------
  // Detection
  try {
    if (!Partoche.partoche_arr || Partoche.partoche_arr.length === 0) return;

    var arr_NC = ["dotted", "double", "dashed", "groove", "solid"];

    // RAZ des bordures sur tous les accords (important pour le wrap-around last<->first)
    for (var p0 = 0; p0 < Partoche.partoche_arr.length; p0++) {
      var accTmp = AMP.transposage(Partoche.partoche_arr[p0].fdtal, Partoche.typeAcc_arr[Partoche.partoche_arr[p0].numMode].notes_arr);
      for (var ii = 0; ii < accTmp.length; ii++) {
        var spanL = document.querySelector("#partoche_" + p0 + " .contain .col1 span:nth-child(" + (ii + 1) + ")");
        if (spanL) spanL.style.borderLeft = "0px solid ";
        var spanR = document.querySelector("#partoche_" + p0 + " .contain .col3 span:nth-child(" + (ii + 1) + ")");
        if (spanR) spanR.style.borderRight = "0px solid ";
      }
    }

    function marquerNotesCommunes(pCourant, pPrec) {
      var accTrspP = AMP.transposage(Partoche.partoche_arr[pCourant].fdtal, Partoche.typeAcc_arr[Partoche.partoche_arr[pCourant].numMode].notes_arr);
      var accTrspPPrec = AMP.transposage(Partoche.partoche_arr[pPrec].fdtal, Partoche.typeAcc_arr[Partoche.partoche_arr[pPrec].numMode].notes_arr);
      var nbNC = 0;
      for (var i = 0; i < accTrspP.length; i++) {
        for (var j = 0; j < accTrspPPrec.length; j++) {
          if (accTrspP[i] === accTrspPPrec[j]) {
            var h = Math.round(Math.random() * 330000) % 360;
            var s = 100;
            var l = 70;
            var bordColor = "hsl(" + h + ", " + s + "%, " + l + "% )";

            // côté gauche de l'accord courant
            var quiP = "#partoche_" + pCourant +
              " .contain .col1 span:nth-child(" + (accTrspP.length - i) + ")";
            var leSpanRef = document.querySelector(quiP);
            if (leSpanRef) leSpanRef.style.borderLeft = "5px " + arr_NC[nbNC] + " " + bordColor;

            // côté droit de l'accord précédent
            var quiPP = "#partoche_" + pPrec +
              " .contain .col3 span:nth-child(" + (accTrspPPrec.length - j) + ")";
            var leSpanRefPlusUn = document.querySelector(quiPP);
            if (leSpanRefPlusUn) leSpanRefPlusUn.style.borderRight = "5px " + arr_NC[nbNC] + " " + bordColor;
            nbNC++;
          }
        }
      }
    }

    // Comparaisons successives
    for (var p = 1; p < Partoche.partoche_arr.length; p++) {
      marquerNotesCommunes(p, p - 1);
    }

    // Lien entre le dernier accord (droite) et le premier (gauche)
    if (Partoche.partoche_arr.length > 1) {
      var last = Partoche.partoche_arr.length - 1;
      marquerNotesCommunes(0, last);
    }

  } catch (e) { }
}


/**
 * 
 * @param {Int} p : Numéro de l'accord à supprimer du tableau (Array) 
 */
Partoche.delAccPartoche = function (p) {
  CloodSql.cssUpdateBtnON();
  
  // Supprimer l'accord du tableau
  Partoche.partoche_arr.splice(p, 1);
  if (Partoche.partoche_arr.length > 0) Partoche.surGrilleModifiee(p, -1);

  // Recréer l'interface complète
  Partoche.creePartocheHTML();

  // Mettre à jour l'index de l'accord sélectionné
  if (Partoche.numAccEdit >= p) {
    Partoche.numAccEdit = Math.max(0, p - 1);
  }
  
  // Sélectionner l'accord précédent ou le premier
  try {
    document.querySelector("#partoche_" + Partoche.numAccEdit + " h4").click();
  } catch (error) {
    // Si l'accord n'existe pas, sélectionner le premier
    if (Partoche.partoche_arr.length > 0) {
      Partoche.numAccEdit = 0;
      document.querySelector("#partoche_0 h4").click();
    }
  }
  
  // Sauvegarde automatique après suppression
  Partoche.autoSave();
}


/**
 * scroll auto en X
 */
Partoche.scrolle = function () {
  // rattrapage / curseur

  var speed = 50;
  // 500 décalage avant démarrage dans AMP.playPartoche (timeOut)
  var decal = AMP.scorePiano_arr[Math.ceil(AMP.scorePiano_arr.length / 2)]; + 500 + Partoche.dureeMetronome * 8;
  var reste = Partoche.dureeTotal_ms - decal;
  // // // console.log("Decal : " + decal);
  //

  var nbAcc = Partoche.partoche_arr.length + 2;

  // peut-etre fait avant une seule fois... !!!!
  // if (switch_cb.checked) {
  //     // tailles différentes
  //     var ww = 0;
  //     document.querySelectorAll("#paartoche_div .accMemo h4").forEach element => {
  //         var w = element.style.width;
  //         w = w.substr(0, w.length - 2);
  //         ww += 1 * w + 16;
  //         // // // console.log(w + " ww : " + ww);
  //     });;
  //     var pas = Math.ceil((ww - Partoche.divWidth_W) / (reste / speed));
  // } else {
  var a = document.querySelector("#partoche_0");
  var acc = a.getBoundingClientRect();
  var pas = (nbAcc * (acc.width + 19) - Partoche.divWidth_W) / (reste / speed);
  // }
  // // // console.log("pas : " + pas);
  //
  // Scroll LEFT
  // document.querySelector("#paartoche_div").scrollLeft = 0;
  // document.querySelector("#lesAccMemo").scrollLeft = 0;
  // //stop au cas ou
  // try {
  //   window.clearInterval(Partoche.scrolleTimerId);
  //   // // // console.log("stop timer 2");
  // } catch (e) {}


  // window.setTimeout(() => {
  //   //scroll
  //   Partoche.scrolleTimerId = window.setInterval(() => {
  //     if (Partoche.lecturePartoche_b) {
  //       var ptS = document.querySelector("#curseurLecture").style.left;
  //       ptS = 1 * ptS.substr(0, (ptS.length - 2));

  //       // // // console.log("curseur : " + ptS
  //       //     + " : w : " + Partoche.divWidth_W
  //       //     + " scrol " + document.querySelector("#lesAccMemo").width);

  //       if (ptS > Partoche.divWidth_W2) {
  //         if (ptS - document.querySelector("#paartoche_div").scrollLeft > Partoche.divWidth_W3) {
  //           document.querySelector("#paartoche_div").scrollLeft += pas;
  //         }
  //         if (ptS - document.querySelector("#paartoche_div").scrollLeft > Partoche.divWidth_W2) {
  //           document.querySelector("#paartoche_div").scrollLeft += pas;
  //         }
  //       }

  //     }
  //   }, speed);

  // }, decal);
}

/**
 * Stop ...
 */
Partoche.scrolleStop = function () {
  // // // console.log("Partoche.scrolleStop");

  window.clearInterval(Partoche.pointeurTimerId);

  Partoche.selectAButton(0);

  document.querySelector("#paartoche_div").scrollLeft = 0;
  window.setTimeout(() => {
    try {
      window.clearInterval(Partoche.scrolleTimerId);
      // // // console.log("stop timer 1");
    } catch (e) { }
  }, 100);
  //
  // var ptS = document.querySelector("#curseurLecture").style;
  // ptS.left = '0px';

}

// Centralisation des gestionnaires d'événements pour Partoche
Partoche.initEventListeners = function () {
  // Gestionnaire pour le bouton Ajouter un Accord
  const plusAccBtn = document.querySelector("#plusAcc_btn");
  if (plusAccBtn) {
    plusAccBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      Partoche.ajouteAccord("add");
    });
  }

  // Gestionnaire pour les boutons d'édition
  document.querySelectorAll(".btnEdit").forEach(button => {
    button.addEventListener("click", function (event) {
      event.stopPropagation();
      // console.log('[DEBUG] btnEdit click');
      const _p = this.getAttribute('data-p');
      if (!Ihm_PianoAcc_Bouton.choixAccOpen_b || Partoche.numAccEdit !== _p) {
        Partoche.selectAButton(_p);
        Partoche.numAccEdit = _p;
        Ihm_PianoAcc_Bouton.affCadre();
        Ihm_glob.cacheSauvegarde();
      } else {
        // console.log('[DEBUG] hideCadre appelé depuis btnEdit click');
        Ihm_PianoAcc_Bouton.hideCadre();
      }
    });
  });

  // Les accords sont recréés dynamiquement : déléguer le clic au document.
  document.addEventListener("click", function (event) {
    const button = event.target.closest(".btnDel");
    if (!button || Confirm.numAcc !== -1) {
      return;
    }

    event.stopPropagation();
    event.preventDefault();

    Confirm.numPartoche = -1;
    const numAcc = Number(button.getAttribute('data-p'));
    if (!Number.isInteger(numAcc) || numAcc < 0) {
      return;
    }
    Confirm.numAcc = numAcc;
    Confirm.send(
      "<img src='img/confirm/questionTriangle.svg' width='50' />",
      "<div class='confDelAcc'>" +
        Partoche.creeHTMLUnAcc(Confirm.numAcc) +
        "<img src='img/confirm/_accPoubs.svg' width='260' />" +
        "</div>",
      function () {
        Ihm_PianoAcc_Bouton.hideCadre();
        Partoche.delAccPartoche(Confirm.numAcc);
        Confirm.numAcc = -1;
      },
      function () {
        Confirm.numAcc = -1;
      }
    );
  }, true);
};

document.addEventListener('DOMContentLoaded', Partoche.initEventListeners);

// Ajout des fonctions pour transposer d'un octave
Partoche.transposeOctave = function (direction) {
  const octaveShift = direction === "up" ? 12 : -12;
  
  // Vérifier si le changement d'octave est possible
  let currentOctave = 4; // Octave par défaut
  if (Partoche.partoche_arr.length > 0 && Partoche.partoche_arr[0].octaveShift) {
    currentOctave += Partoche.partoche_arr[0].octaveShift / 12;
  }
  
  const newOctave = currentOctave + (direction === "up" ? 1 : -1);
  
  // Limiter les octaves entre 2 et 7
  if (newOctave < 2 || newOctave > 7) {
    // Jouer quand même un son à la limite
    if (Partoche.partoche_arr.length > 0) {
      const accord = Partoche.partoche_arr[0];
      const accordType = Partoche.typeAcc_arr[accord.numMode];
      const notes = AMP.transposage(accord.fdtal, accordType.notes_arr);
      const hauteur_acc = notes.map(note => {
        const baseNote = Manche.nomNotesDiese_arr.indexOf(note);
        const octaveOffset = accord.octaveShift || 0;
        return baseNote + AMP.trsp_val + 24 + octaveOffset;
      });
      AMP.joueUnAccord_P(hauteur_acc);
    }
    return; // Ne pas changer l'octave si on est à la limite
  }
  
  // Appliquer le changement d'octave
  for (let p = 0; p < Partoche.partoche_arr.length; p++) {
    if (!Partoche.partoche_arr[p].octaveShift) {
      Partoche.partoche_arr[p].octaveShift = 0;
    }
    Partoche.partoche_arr[p].octaveShift += octaveShift;
  }
  
  // Jouer un accord de référence pour entendre le changement
  if (Partoche.partoche_arr.length > 0) {
    const accord = Partoche.partoche_arr[0];
    const accordType = Partoche.typeAcc_arr[accord.numMode];
    const notes = AMP.transposage(accord.fdtal, accordType.notes_arr);
    const hauteur_acc = notes.map(note => {
      const baseNote = Manche.nomNotesDiese_arr.indexOf(note);
      const octaveOffset = accord.octaveShift || 0;
      return baseNote + AMP.trsp_val + 24 + octaveOffset;
    });
    AMP.joueUnAccord_P(hauteur_acc);
  }
  
  Partoche.creePartocheHTML();
  Partoche.updateOctaveDisplay();
  try {
    document.querySelector(`#partoche_${Partoche.numAccEdit} h4`).click();
  } catch (error) { }
};

// Modification pour supprimer le zéro initial dans l'affichage de l'octave
Partoche.updateOctaveDisplay = function () {
  const octaveDisplay = document.querySelector('#octaveDisplay');
  if (!octaveDisplay) {
    console.error("L'élément #octaveDisplay est introuvable dans le DOM.");
    return;
  }

  let currentOctave = 4; // Par défaut, on commence à l'octave 4
  if (Partoche.partoche_arr.length > 0 && Partoche.partoche_arr[0].octaveShift) {
    currentOctave += Partoche.partoche_arr[0].octaveShift / 12;
  }

  octaveDisplay.textContent = `O${currentOctave}`;
};

Partoche.getAccordByNumMode = function (numMode) {
  if (numMode === undefined || isNaN(numMode)) {
    console.warn("numMode invalide:", numMode, "utilisation de l'accord majeur par défaut");
    numMode = 0;
  }
  const accord = Partoche.typeAcc_arr.find(acc => acc.num === numMode);
  if (!accord) {
    console.warn("Accord non trouvé pour numMode:", numMode, "utilisation de l'accord majeur par défaut");
    return Partoche.typeAcc_arr[0]; // Retourner l'accord majeur par défaut
  }
  return accord;
}

// Variable pour éviter les sauvegardes multiples simultanées
Partoche.isAutoSaving = false;

// Fonction de débogage pour afficher l'état actuel
Partoche.debugState = function() {
  console.log("=== ÉTAT ACTUEL ===");
  console.log("numPSelect:", CloodSql.numPSelect);
  console.log("Partitions disponibles:", CloodSql.recup_arr.map(p => `${p.id}: ${p.nom}`));
  console.log("Partoche actuelle:", Partoche.partoche_arr);
  console.log("Nom de la partition actuelle:", Partoche.nameP);
  console.log("Titre affiché:", document.querySelector('#titreP').innerHTML);
  console.log("===================");
}

// Ajouter la fonction de sauvegarde automatique
Partoche.autoSave = function() {
  // Éviter les sauvegardes multiples simultanées
  if (Partoche.isAutoSaving) {
    console.log("Sauvegarde automatique déjà en cours, ignorée");
    return;
  }
  
  // Afficher l'état de débogage
  Partoche.debugState();
  
  // Vérifier que numPSelect est valide et qu'une partition est sélectionnée
  if (CloodSql.numPSelect && CloodSql.numPSelect > 0) {
    // Vérifier que la partition existe dans recup_arr
    const partition = CloodSql.recup_arr.find(p => p.id === CloodSql.numPSelect);
    if (partition) {
      if (CloodSql.isPreset && CloodSql.isPreset(partition)) {
        console.log("Morceau par défaut protégé : auto-sauvegarde ignorée pour", partition.nom);
        return;
      }
      console.log("Sauvegarde automatique de la partition:", partition.nom, "ID:", CloodSql.numPSelect);
      console.log("Partoche actuelle:", Partoche.partoche_arr);
      Partoche.isAutoSaving = true;
      CloodSql.actionEncours = "UPDATE";
      CloodSql.updatePartoche_db(CloodSql.numPSelect, Partoche.partoche_arr);
      CloodSql.cssUpdateBtnOff();
      
      // Réinitialiser le flag après un délai
      setTimeout(() => {
        Partoche.isAutoSaving = false;
      }, 100);
    } else {
      console.warn("Partition non trouvée pour l'ID:", CloodSql.numPSelect);
      console.warn("Partitions disponibles:", CloodSql.recup_arr.map(p => `${p.id}: ${p.nom}`));
    }
  } else {
    console.warn("Aucune partition sélectionnée pour la sauvegarde automatique. numPSelect:", CloodSql.numPSelect);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Partoche;
}
