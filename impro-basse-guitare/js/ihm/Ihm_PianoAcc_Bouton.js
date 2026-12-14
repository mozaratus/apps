//---------------------------------
function Ihm_PianoAcc_Bouton() { }

Ihm_PianoAcc_Bouton.btnActif = null;

Ihm_PianoAcc_Bouton.visuPianoLeftBox = false;
Ihm_PianoAcc_Bouton.leftBoxSousManche_b = true;
Ihm_PianoAcc_Bouton.cadre = {}
Ihm_PianoAcc_Bouton.posYManche = 0;
Ihm_PianoAcc_Bouton.cadreScro = {}
Ihm_PianoAcc_Bouton.cadreScroW = 0;
Ihm_PianoAcc_Bouton.choixRythmeNote = {}
Ihm_PianoAcc_Bouton.choixRyhtmeOpen_b = false;
Ihm_PianoAcc_Bouton.choixAccOpen_b = false;
Ihm_PianoAcc_Bouton.posYPiano = -36;
Ihm_PianoAcc_Bouton.posYCadre = -10;

Ihm_PianoAcc_Bouton.creationBoutonsChoixNotes = function () {
  Ihm_PianoAcc_Bouton.cadre = document.querySelector("#cadreMenuCreeAccP_div");
  Ihm_PianoAcc_Bouton.cadreScro = document.querySelector("#mode_btns");
  Ihm_PianoAcc_Bouton.cadreScro.style.width = (Partoche.typeAcc_arr.length * 70) + "px";


  Ihm_PianoAcc_Bouton.cadreScroBound = Ihm_PianoAcc_Bouton.cadreScro.getBoundingClientRect();
  Ihm_PianoAcc_Bouton.cadreScroW = Ihm_PianoAcc_Bouton.cadreScroBound.width;
  Ihm_PianoAcc_Bouton.choixRythmeNote = document.querySelector("#choixRyhtmeNoteP_div");

  var html = "";
  //
  // Choix note (piano)
  //
  for (var i = Manche.nomNotesDiese_arr.length - 1; i >= 0; i--) {
    var noteName = Manche.nomNotesDiese_arr[i];
    var keyClass = (noteName.indexOf("#") >= 0 || noteName.indexOf("b") >= 0)
      ? "black-key"
      : "white-key";
    // pas de nom pour l'accord
    html += "<button class='choixNote cliclic " + keyClass + "' data-num='" + i + "' " +
      // "onclick='Ihm_PianoAcc_Bouton.afficheChoixNote(this, \"" + Manche.nomNotesDiese_arr[i] + "\");' " +
      "><span>" + noteName + "</span></button>";
  }
  notes_btns.innerHTML = html;

  // Event choixNote1 ...2345
  document.querySelectorAll("button[class^='choixNote']").forEach(element => {
    element.addEventListener("click", function (event) {
      event.stopPropagation();
      var i = 1 * this.getAttribute('data-num');

      Ihm_PianoAcc_Bouton.afficheChoixNote(this, Manche.nomNotesDiese_arr[i]);
      // update ARR
      Partoche.partoche_arr[Partoche.numAccEdit].fdtal = Manche.nomNotesDiese_arr[i];
      Partoche.updateTextH4(Partoche.numAccEdit);
      // Joue l'accord avec la nouvelle fondamentale et le mode courant
      var modeCourant = Partoche.partoche_arr[Partoche.numAccEdit].numMode;
      for (var j = 0; j < Partoche.typeAcc_arr.length; j++) {
        if (modeCourant === Partoche.typeAcc_arr[j].num) {
          AMP.joueLAccord(Partoche.typeAcc_arr[j].notes_arr);
          break;
        }
      }
    });
  });


  //
  // Choix ryhtme (croche, noire...)
  //
  html = "";
  html += "<div class='ry_1 cliclic' data-d='30'>" +
    "<span>1/2</span>" +
    Imgs._croche +
    "</div>";
  html += "<div class='ry_2 cliclic' data-d='60'><span>1</span>" + Imgs._noire + "</div>";
  html += "<div class='ry_3 cliclic' data-d='90'><span>1.5</span>" + Imgs._noirePoint + "</div>";
  html += "<div class='ry_4 cliclic' data-d='120'><span>2</span>" + Imgs._blanche + "</div>";
  html += "<div class='ry_5 cliclic' data-d='180'><span>3</span>" + Imgs._blanchePoint + "</div>";
  html += "<div class='ry_6 cliclic' data-d='240'><span>4</span>" + Imgs._ronde + "</div>";

  Ihm_PianoAcc_Bouton.choixRythmeNote.innerHTML = html;
  // Event ry_
  document.querySelectorAll("div[class^='ry_']").forEach(element => {
    element.addEventListener("click", function (event) {
      event.stopPropagation();
      var d = 1 * this.getAttribute('data-d');
      // // console.log("duree " + d);
      Partoche.updateDureeAcc(d);
      AMP.fillARR_ScorePiano();
    });
  });

  //
  // Choix mode
  //
  html = "";
  for (var i = 0, max = Partoche.typeAcc_arr.length; i < max; i++) {
    html += "<input type='button' class='choixMode_" + i + " cliclic' data-num='" + i + "' ";
    // html += " onclick = 'Ihm_PianoAcc_Bouton.before_afficheChoixAcc(this, " + Partoche.typeAcc_arr[i].num + ");' ";            
    // if (i === 5) {
    //     // // console.log(colorHSL(i, max, 70, 50));
    // }

    html += " style='background-color:" + Partoche.typeAcc_arr[i].c + "'"; //colorHSL(i, max, 70, 50)
    html += " value = '" + Partoche.typeAcc_arr[i].mode + "' />&nbsp;&nbsp;";
  }

  mode_btns.innerHTML = html;
  // Event
  document.querySelectorAll("input[class^='choixMode_']").forEach(element => {
    element.addEventListener("click", function (event) {
      event.stopPropagation();
      var i = 1 * this.getAttribute('data-num');
      // // console.log("Partoche.numAccEdit  : " + Partoche.numAccEdit);

      Ihm_PianoAcc_Bouton.before_afficheChoixAcc(Partoche.typeAcc_arr[i].num);

      Partoche.partoche_arr[Partoche.numAccEdit].numMode = Partoche.typeAcc_arr[i].num;
      Partoche.updateTextH4(Partoche.numAccEdit);
      CloodSql.cssUpdateBtnON();
    });
  });

  //----------------------------
  // event sroll, update pos marker.
  // document.querySelector("#mode_btns").addEventListener("scroll", function () {
  //     // // console.log("scr : %o", this.scrollLeft);
  //     // var m = window.getComputedStyle(document.querySelector("#marker2_lb"));
  //     // document.querySelector("#marker2_lb").style.left = m.left - this.scrollLeft + "px";
  //     Ihm_PianoAcc_Bouton.activeToucheMarker(false);
  // });
  // event click, valide / ferme
  document.querySelector(".valideEtFerme").addEventListener("click", function () {
    Ihm_PianoAcc_Bouton.hideCadre();
  });

  document.querySelector(".valideEtNew").addEventListener("click", function (event) {
    event.stopPropagation();
    Partoche.ajouteAccord("insert");
  });



}
/**
 * Affichage d'un menu choix rythme
 */
Ihm_PianoAcc_Bouton.choixRythmeAff = function (event, duree) {
  // if (!Ihm_PianoAcc_Bouton.choixRyhtmeOpen_b) {
  // on RAZ toutes les touches
  document.querySelectorAll("div[class^='ry_']").forEach(element => {
    element.style.backgroundColor = "#fff";

  });
  // on allume celle au correspondant au bouton d'appel
  Ihm_PianoAcc_Bouton.choixRythmeNote.querySelector("div[data-d='" + duree + "']").style.backgroundColor = "#38F";

  // // console.log("  %o", event);
  var s = Ihm_PianoAcc_Bouton.choixRythmeNote.style;
  var w = window.getComputedStyle(Ihm_PianoAcc_Bouton.choixRythmeNote, null).getPropertyValue("width");
  w = w.substr(0, w.length - 2);
  var x = event.pageX - (w / 2);
  // // console.log("x " + x + " w : " + w);

  if (x + (w / 2) > Manche.width0) {
    x = Manche.width0 - (3 * w / 4);
  }
  // // console.log("x " + x);


  s.display = "block";
  s.left = x + "px";
  s.top = (event.pageY - 60) + "px";
  Ihm_PianoAcc_Bouton.choixRyhtmeOpen_b = true;
  //   } else {
  // Ihm_PianoAcc_Bouton.choixRythmeHide();
  //   }
}

//
Ihm_PianoAcc_Bouton.choixRythmeHide = function () {
  Ihm_PianoAcc_Bouton.choixRyhtmeOpen_b = false;

  var s = Ihm_PianoAcc_Bouton.choixRythmeNote.style;
  s.display = "none";
}
/**
 * Affiche le cadre avec les ACC et le piano
 */
Ihm_PianoAcc_Bouton.positionEditOverlay = function () {
  const ov = document.querySelector('#editAccOverlay');
  const manche = document.querySelector('#manche_sec');
  if (!ov) return;
  if (!Ihm_PianoAcc_Bouton.choixAccOpen_b) {
    ov.style.display = 'none';
    ov.style.height = '0px';
    return;
  }
  let bottom = 220;
  if (manche) {
    const r = manche.getBoundingClientRect();
    bottom = Math.max(0, Math.round(r.bottom + 8));
  }
  ov.style.display = 'block';
  ov.style.top = '0px';
  ov.style.left = '0px';
  ov.style.right = '0px';
  ov.style.height = bottom + 'px';
}

Ihm_PianoAcc_Bouton.affCadre = function () {
  // console.log('[DEBUG] !!! affCadre appelé');

  // Ihm_glob.hideIhm_P();
  // Partoche.cacheChoixNote();

  // document.querySelector(".btnJoueExo").style.display = "none";
  // tonalite.style.display = "none";

  Ihm_PianoAcc_Bouton.choixAccOpen_b = true;
  document.body.classList.add('edit-accord-open');
  // Masquer temporairement le bouton tutoriel pendant l'édition
  try {
    const tutoBtn = document.querySelector('#tutorialStartButton');
    if (tutoBtn) { tutoBtn.dataset.prevDisplay = tutoBtn.style.display || ''; tutoBtn.style.display = 'none'; }
  } catch (e) {}
  Ihm_PianoAcc_Bouton.positionEditOverlay();
  Ihm_PianoAcc_Bouton.cadre.style.top = Ihm_PianoAcc_Bouton.posYCadre + "px";

  const mancheSec = document.querySelector('#manche_sec');

  // Style du cadre (afficher AVANT de positionner les markers)
  // console.log('[DEBUG] affCadre : application des styles du cadre');
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.display = "block";
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.visibility = "visible";
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.opacity = "1";
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.zIndex = "120";

  // Calculer la position en dessous de #manche_sec
  const mancheSecRect = mancheSec.getBoundingClientRect();
  const topPosition = mancheSecRect.bottom - 100; // 30px plus haut que la position précédente

  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.top = topPosition + "px";
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.left = "50%";
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.transform = "translateX(-50%)";
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.width = "90%";
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.maxWidth = "1000px";
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.backgroundColor = "rgba(20, 20, 24, 0.94)";
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.borderRadius = "10px";
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.padding = "20px";
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.boxShadow = "0 12px 30px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.08)";
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.border = "1px solid rgba(255,255,255,0.12)";
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.transition = "all 0.3s ease-in-out";
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.position = "fixed";

  // positionne curseur Mode et note (après affichage pour avoir de bonnes mesures)
  var n = document.querySelector("#leftBox").style;
  n.bottom = Ihm_PianoAcc_Bouton.posYPiano + "px";
  Ihm_PianoAcc_Bouton.activeBtnsModeEtNote(true);
  // console.log('[DEBUG] affCadre : styles appliqués, position top:', topPosition);

  // Si le tutoriel n'est pas actif, s'assurer que la boîte de surbrillance du tutoriel n'apparaît pas
  if (typeof Tutoriel !== 'undefined' && !Tutoriel.isActive && Tutoriel.highlightBox) {
    Tutoriel.highlightBox.style.display = "none";
    if (Tutoriel.messageBox) Tutoriel.messageBox.style.display = "none";
  }

  // Jouer l'accord édité (court) - après reprise AudioContext + chargement piano si besoin
  try {
    var playNow = function () {
      try {
        if (typeof AMP !== 'undefined' && typeof AMP.joueAccord_P === 'function' && typeof Partoche !== 'undefined') {
          AMP.joueAccord_P(Partoche.numAccEdit, 0.5);
        }
      } catch (e) {}
    };
    if (typeof AMP !== 'undefined' && AMP.actx && AMP.actx.state === 'suspended' && typeof AMP.actx.resume === 'function') {
      AMP.actx.resume().then(function(){ window.setTimeout(playNow, 30); }).catch(playNow);
    } else {
      window.setTimeout(playNow, 30);
    }
  } catch (e) {}

  // S'assurer que le type d'accord sélectionné est visible dans la liste + markers positionnés.
  // Au tout premier affichage, la mise en page peut ne pas être stabilisée => on repositionne plusieurs fois.
  var positionMarkers = function () {
    try { Ihm_PianoAcc_Bouton.scrollModeIntoView(); } catch (e) {}
    try { Ihm_PianoAcc_Bouton.activeBtnsModeEtNote(true); } catch (e) {}
    try { Ihm_PianoAcc_Bouton.positionEditOverlay(); } catch (e) {}
  };
  window.setTimeout(positionMarkers, 0);
  window.setTimeout(positionMarkers, 60);
  window.setTimeout(positionMarkers, 180);
  window.setTimeout(positionMarkers, 350);
}

Ihm_PianoAcc_Bouton.hideCadre = function () {
  // console.log('[DEBUG] hideCadre appelé depuis:', new Error().stack);


  // console.log('[DEBUG] hideCadre : fermeture du cadre');
  Ihm_PianoAcc_Bouton.choixAccOpen_b = false;
  Ihm_PianoAcc_Bouton.choixRythmeOpen_b = false;
  document.body.classList.remove('edit-accord-open');
  try {
    const tutoBtn = document.querySelector('#tutorialStartButton');
    if (tutoBtn) { tutoBtn.style.display = (tutoBtn.dataset.prevDisplay !== undefined ? tutoBtn.dataset.prevDisplay : ''); delete tutoBtn.dataset.prevDisplay; }
  } catch (e) {}
  try { Ihm_PianoAcc_Bouton.positionEditOverlay(); } catch (e) {}

  // Si le tutoriel n'est pas actif, s'assurer que la boîte de surbrillance du tutoriel disparaît
  if (typeof Tutoriel !== 'undefined' && !Tutoriel.isActive && Tutoriel.highlightBox) {
    Tutoriel.highlightBox.style.display = "none";
    if (Tutoriel.messageBox) Tutoriel.messageBox.style.display = "none";
  }

  // Vérifier si les éléments existent avant d'accéder à leurs propriétés
  if (Ihm_PianoAcc_Bouton.choixRythmeNote) {
    Ihm_PianoAcc_Bouton.choixRythmeNote.style.display = "none";
  }

  if (Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div) {
    // console.log('[DEBUG] hideCadre : application des styles de fermeture');
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.display = "none";
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.visibility = "hidden";
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.opacity = "0";
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.zIndex = "-1";
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.top = "-250px";
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.left = "50%";
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.transform = "translateX(-50%)";
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.width = "90%";
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.maxWidth = "1000px";
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.backgroundColor = "rgba(20, 20, 24, 0.94)";
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.borderRadius = "10px";
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.padding = "20px";
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.border = "1px solid rgba(255,255,255,0.12)";
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.boxShadow = "0 12px 30px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.08)";
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.transition = "all 0.3s ease-in-out";
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.style.position = "fixed";
    // console.log('[DEBUG] hideCadre : styles de fermeture appliqués');
    // posiition manche
  }
}

Ihm_PianoAcc_Bouton.activeBtnsModeEtNote = function (pourLibre) {
  //// // console.log("Manche.noteSelect : " + Manche.noteSelect);
  Manche.noteSelect = Partoche.partoche_arr[Partoche.numAccEdit].fdtal;
  Partoche.numModeSelect = Partoche.partoche_arr[Partoche.numAccEdit].numMode;

  // Garder le cadre vert sur l'accord en cours d'édition
  try {
    if (typeof Partoche !== 'undefined' && typeof Partoche.selectAButton === 'function') {
      Partoche.selectAButton(Partoche.numAccEdit);
    }
  } catch (e) {}

  // marker note et mode
  Ihm_PianoAcc_Bouton.activeToucheMarker(pourLibre);
  // S'assurer que le mode sélectionné est visible
  try { Ihm_PianoAcc_Bouton.scrollModeIntoView(); } catch (e) {}
  // Partoche.partoche_arr = [
  //     { "fdtal": "G#", "numMode": 0, "duree": 30 },

}

/**
 * Fait défiler #menuAcc pour centrer le type d'accord sélectionné (mode_btns).
 */
Ihm_PianoAcc_Bouton.scrollModeIntoView = function () {
  var scrrr = document.querySelector("#menuAcc");
  var btn = document.querySelector(".choixMode_" + Partoche.numModeSelect);
  if (!scrrr || !btn) return;

  var menuRect = scrrr.getBoundingClientRect();
  var btnRect = btn.getBoundingClientRect();

  // Centrer le bouton sélectionné dans la zone visible de #menuAcc
  var delta = (btnRect.left - menuRect.left) - ((menuRect.width / 2) - (btnRect.width / 2));
  var target = scrrr.scrollLeft + delta;
  var maxScroll = Math.max(0, scrrr.scrollWidth - scrrr.clientWidth);
  if (target < 0) target = 0;
  if (target > maxScroll) target = maxScroll;

  try {
    scrrr.scrollTo({ left: target, behavior: 'smooth' });
  } catch (e) {
    scrrr.scrollLeft = target;
  }
};

/**
 * 
 * Positionne les deux pointeurs (sur le piano et sur les btn accord)
 * libre_b : on controle ou non le scroll
 */
Ihm_PianoAcc_Bouton.activeToucheMarker = function (libre_b) {
  var scrrr = document.querySelector("#menuAcc");

  // B=1, A#=2, A=3, ... C=12
  // // console.log(" xxx : Partoche.partoche_arr %o", Partoche.partoche_arr);
  Ihm_PianoAcc_Bouton.btnActif = document.querySelector("#notes_btns button:nth-child(" + Manche.tableauPiano[Manche.noteSelect] + ")");

  var notesBtns = document.querySelector("#notes_btns");
  var modeBtns = document.querySelector("#mode_btns");
  if (!notesBtns || !modeBtns || !Ihm_PianoAcc_Bouton.btnActif || !scrrr) return;

  var posRefNote = notesBtns.getBoundingClientRect();
  var posPiano = Ihm_PianoAcc_Bouton.btnActif.getBoundingClientRect();
  // // console.log("posPiano : %o", posPiano);
  // // console.log("posRefNote : %o", posRefNote);

  // Accord cliqué
  var selectedModeButton = document.querySelector(".choixMode_" + Partoche.numModeSelect);
  if (!selectedModeButton) return;
  document.querySelectorAll("#mode_btns input[type='button']").forEach(function (button) {
    button.classList.remove("selected");
  });
  selectedModeButton.classList.add("selected");
  var posAccords = selectedModeButton.getBoundingClientRect();
  var menuRect = scrrr.getBoundingClientRect();
  var marker2 = document.querySelector("#marker2_lb");

  // pos marker2_lb pour les accords (centré sur le bouton sélectionné)
  if (marker2) {
    var centre = posAccords.width / 2;
    var marker2W = marker2.offsetWidth || 50;
    marker2.style.display = "block";
    // position relative au conteneur scrollable (#menuAcc), en incluant scrollLeft
    var m2 = (posAccords.left - menuRect.left) + scrrr.scrollLeft + centre - (marker2W / 2);
    marker2.style.left = m2 + "px";
    marker2.style.top = "6px";
    marker2.classList.add("animSoucoupe");
  }

  // Garder le type d'accord sélectionné visible
  try { Ihm_PianoAcc_Bouton.scrollModeIntoView(); } catch (e) {}

  // Positionner le marqueur sur la touche (coordonnées locales, robustes même avec rotation)
  var marker = document.querySelector("#marker_lb");
  if (!marker || !Ihm_PianoAcc_Bouton.btnActif) return;
  var btn = Ihm_PianoAcc_Bouton.btnActif;
  var markerPianoStyle = marker.style;
  markerPianoStyle.display = "block";

  // Centrage sur la touche sélectionnée dans le repère de #leftBox
  var top = notesBtns.offsetTop + btn.offsetTop + (btn.offsetHeight / 2) - (marker.offsetHeight / 2);
  var left = notesBtns.offsetLeft + btn.offsetLeft + (btn.offsetWidth / 2) - (marker.offsetWidth / 2);
  markerPianoStyle.top = (top-5) + "px";
  markerPianoStyle.left = (left-20) + "px";
};


/**
 * 
 * Affiche temporairement et joue la note demandée.
 *  
 * btn:  le bouton cliqué sur le piano avec positionnement du marker.
 * note : "C"...
 * 
 */
Ihm_PianoAcc_Bouton.afficheChoixNote = function (btn, note) {
  // // console.log(" affChoix Note : Partoche.partoche_arr %o", Partoche.partoche_arr);

  // DebugBox.addHtml("afficheChoixNote_ FX");
  //AMP.choixAccArpARP_b3 = "arpege";
  Manche.noteSelect = note;

  // affiche le cadre Acc, détail... (+)
  try {
    Ihm_PianoAcc_Bouton.afficheChoixAcc(); //btn);
    // DebugBox.addHtml("afficheChoixAcc()");
  } catch (e) {
    // DebugBox.addHtmlError("afficheChoixAcc()", e);
  }

  // met à jour le marker sur le piano
  Ihm_PianoAcc_Bouton.btnActif = btn;
  if (btn) {
    Ihm_PianoAcc_Bouton.activeToucheMarker(true);
  }
}

/**
 * Au click sur un bouton
 * 
 * btn      : le btn cliqué, 
 * numMode  : le mode choisi
 */
Ihm_PianoAcc_Bouton.before_afficheChoixAcc = function (numMode) {
  // // console.log(" Fin Créa : Partoche.partoche_arr %o", Partoche.partoche_arr);

  Partoche.numModeSelect = numMode;

  Ihm_PianoAcc_Bouton.afficheChoixAcc(); //btn);
  /// joue l'accord
  for (var i = 0; i < Partoche.typeAcc_arr.length; i++) {
    if (Partoche.numModeSelect === Partoche.typeAcc_arr[i].num) {
      AMP.joueLAccord(Partoche.typeAcc_arr[i].notes_arr);
    }
  }

  Ihm_PianoAcc_Bouton.activeToucheMarker(true);
}

/***
 * 
 * Manche.afficheAccord
 */
Ihm_PianoAcc_Bouton.afficheChoixAcc = function () {
  for (var i = 0; i < Partoche.typeAcc_arr.length; i++) {
    if (Partoche.numModeSelect === Partoche.typeAcc_arr[i].num) {
      Manche.afficheAccord({ "arr": Partoche.typeAcc_arr[i].notes_arr, "mode": Partoche.typeAcc_arr[i].mode });
      break;
    }
  }
}

/**
 * Le piano sous le manche ou non
 */
Ihm_PianoAcc_Bouton.initLB_SousMouPas = function () {

  if (Ihm_PianoAcc_Bouton.leftBoxSousManche_b) {
    document.querySelector("#leftBox").className = 'positionSousManche';
  } else {
    //        document.querySelector("#leftBox").className = '';
  }
}

/**
 * Cache, Affiche, positionne, le menu Piano et les Accords Btn.
 * 
 */
Ihm_PianoAcc_Bouton.pianoLeftBoxShow = function () {
  // // console.log("Ihm_PianoAcc_Bouton.pianoLeftBoxShow");
  if (Ihm_PianoAcc_Bouton.visuPianoLeftBox) {
    // hide
    document.querySelector("#menuAcc").style.top = 40 + "px";
    document.querySelector("#menuAcc").style.left = 140 + "px";

    if (Ihm_PianoAcc_Bouton.leftBoxSousManche_b) {
      // sous
      //document.querySelector('#piano_img').style.border = "1px #000 solid";
      document.querySelector("#leftBox").style.top = 40 + "px";
      document.querySelector("#leftBox").style.left = 300 + "px";
    } else {
      // gauche
      //document.querySelector('#piano_img').style.border = "1px #000 solid";
      document.querySelector("#leftBox").style.top = 50 + "px"; // css
      document.querySelector("#leftBox").style.left = -136 + "px";
    }
  } else {
    // show
    document.querySelector("#menuAcc").style.top = 200 + "px";
    document.querySelector("#menuAcc").style.left = 340 + "px";
    if (Ihm_PianoAcc_Bouton.leftBoxSousManche_b) {
      // sous
      //document.querySelector('#piano_img').style.border = "1px #999 solid";
      document.querySelector("#leftBox").style.top = 200 + "px";
      document.querySelector("#leftBox").style.left = 300 + "px";
    } else {
      // gauche
      //document.querySelector('#piano_img').style.border = "1px #999 solid";
      document.querySelector("#leftBox").style.left = -8 + "px";
    }
  }

  Ihm_PianoAcc_Bouton.visuPianoLeftBox = !Ihm_PianoAcc_Bouton.visuPianoLeftBox;
}

Ihm_PianoAcc_Bouton.init = function () {
  // Initialiser les éléments du DOM
  Ihm_PianoAcc_Bouton.choixRythmeNote = document.querySelector("#choixRyhtmeNoteP_div");
  Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div = document.querySelector("#cadreMenuCreeAccP_div");

  // Créer les éléments s'ils n'existent pas
  if (!Ihm_PianoAcc_Bouton.choixRythmeNote) {
    Ihm_PianoAcc_Bouton.choixRythmeNote = document.createElement('div');
    Ihm_PianoAcc_Bouton.choixRythmeNote.id = 'choixRyhtmeNoteP_div';
    document.body.appendChild(Ihm_PianoAcc_Bouton.choixRythmeNote);
  }

  if (!Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div) {
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div = document.createElement('div');
    Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div.id = 'cadreMenuCreeAccP_div';
    document.body.appendChild(Ihm_PianoAcc_Bouton.cadreMenuCreeAccP_div);
  }

  // Initialiser les styles par défaut
  // Ihm_PianoAcc_Bouton.hideCadre();
}

// Appeler l'initialisation au chargement du DOM
document.addEventListener('DOMContentLoaded', Ihm_PianoAcc_Bouton.init);
window.addEventListener('resize', function () {
  try { if (Ihm_PianoAcc_Bouton && Ihm_PianoAcc_Bouton.positionEditOverlay) Ihm_PianoAcc_Bouton.positionEditOverlay(); } catch (e) {}
});
