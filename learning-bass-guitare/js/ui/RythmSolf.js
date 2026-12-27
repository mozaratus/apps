function RythmSolf() { };

RythmSolf.numNoteRythme = 0;

RythmSolf.arrIndex = -1;
// RythmSolf.timerDemoIndex = 0;

RythmSolf.solfDiv = {};

RythmSolf.rythmeSeq_arr = [
  [240, 240, 240, 240],
  [30, 90, 30, 90],
  [30, 90, 30, 90],
  [30, 90, 30, 90],
  [30, 90, 30, 90],
  [30, 90, 30, 90],
  [30, 90, 30, 90]
];


RythmSolf.rythmeBass_arr = [
  [60, 60, 60, 60],
  [90, 30, 90, 30],
  [30, 90, 30, 90],
  [60, 30, 60, 30],
  [30, 60, 30, 60],
  [60, 30, 30]
];
RythmSolf.nbNote = 0;

/**
 * Figures de rythme, communes aux exercices de basse et de guitare
 * (dessins de img/icone/_noire.svg et _croche.svg, colorés par rythmSolf.css).
 * Clé = durée : 60 = noire, 30 = croche.
 */
RythmSolf.FIGURES = {
  30: { nom: 'croche', svg: '<svg viewBox="0 0 10.7 20.2" aria-hidden="true"><path fill="currentColor" d="M6.6,0.2c0,3.9,4.2,6.7,4.2,10.6c0,1.4-0.3,2.8-0.8,4.1c-0.1,0.2-0.2,0.2-0.4,0.2C9.2,15.2,9,15,9,14.6c0.5-1.2,0.8-2.5,0.8-3.8c0-2.1-1.9-4.1-3.3-5.6H6.2v-5H6.6z"/><path fill="currentColor" d="M6.1,0h0.2c0.1,0,0.2,0.1,0.2,0.2v16.1c0,0.1-0.1,0.2-0.2,0.2H6.1c-0.1,0-0.2-0.1-0.2-0.2V0.2C5.9,0.1,6,0,6.1,0z"/><path fill="currentColor" d="M4.4,14.7c1.1,0,2.2,0.6,2.2,1.8c0,1.4-1.1,2.4-2.1,3c-0.7,0.4-1.5,0.7-2.3,0.7c-1.1,0-2.2-0.6-2.2-1.8c0-1.4,1.1-2.4,2.1-3C2.8,15,3.6,14.7,4.4,14.7z"/></svg>' },
  60: { nom: 'noire', svg: '<svg viewBox="0 0 14.6 41.9" aria-hidden="true"><path fill="currentColor" d="M10.1,40.7c3.4-1.8,5.2-5.1,4.1-7.6c-1.2-2.6-5.3-3.4-9.1-1.7c-3.8,1.7-6,5.3-4.8,7.9C1.5,42,5.6,42.7,9.4,41C9.7,40.9,9.9,40.8,10.1,40.7z"/><path fill="none" stroke="currentColor" stroke-width="2.4" d="M13.2,34.3V0.8"/></svg>' },
  90: { nom: 'pointee', svg: '<svg viewBox="0 0 21 41.9" aria-hidden="true"><path fill="currentColor" d="M10.1,40.7c3.4-1.8,5.2-5.1,4.1-7.6c-1.2-2.6-5.3-3.4-9.1-1.7c-3.8,1.7-6,5.3-4.8,7.9C1.5,42,5.6,42.7,9.4,41C9.7,40.9,9.9,40.8,10.1,40.7z"/><path fill="none" stroke="currentColor" stroke-width="2.4" d="M13.2,34.3V0.8"/><circle fill="currentColor" cx="18.6" cy="36" r="2.2"/></svg>' }
};

/** HTML d'une note : le dessin et, dessous, son trait de durée */
RythmSolf.noteHtml = function (duree, balise, classe) {
  var f = RythmSolf.FIGURES[duree];
  if (!f) return '';
  return '<' + balise + ' class="' + (classe ? classe + ' ' : '') + 'rythme-note rythme-note--' + f.nom + '">' +
    f.svg + '<span class="duree"></span></' + balise + '>';
}

/** Allume la note k parmi celles du conteneur (-1 : aucune) */
RythmSolf.allumeNote = function (conteneur, k) {
  if (!conteneur || !conteneur.querySelectorAll) return;
  var notes = conteneur.querySelectorAll('.rythme-note');
  for (var i = 0; i < notes.length; i++) notes[i].classList.toggle('is-on', i === k);
}

/**
 * Créé une mini partoche pour indiquer le rythme à suivre pour l'exo
 */
RythmSolf.creeHtml = function () {
  var arrr = []
  // récupérer la rythme à jouer
  if (Menu.pageCourante === "seq_sec") {
    arrr = RythmSolf.rythmeSeq_arr[RythmSolf.arrIndex]; //JoueExo.exoS[JoueExo.numExo].rythmeBass_arr];
  } else {
    arrr = RythmSolf.rythmeBass_arr[RythmSolf.arrIndex]; //JoueExo.exoS[JoueExo.numExo].rythmeBass_arr];
  }

  RythmSolf.nbNote = arrr.length;
  
  // 🎯 DEBUG : Voir ce qui est récupéré
  console.log("🎯 [SOLFEGE] arrIndex:", RythmSolf.arrIndex);
  console.log("🎯 [SOLFEGE] Menu.pageCourante:", Menu.pageCourante);
  console.log("🎯 [SOLFEGE] rythmeBass_arr:", RythmSolf.rythmeBass_arr);
  console.log("🎯 [SOLFEGE] arrr récupéré:", arrr);

  // LogManager.debug("Num Exo : " + (JoueExo.numExo));

  // LogManager.debug("Num Rythm : " + JoueExo.exoS[JoueExo.numExo].rythmeBass_arr);
  // Solfège
  RythmSolf.solfDiv = document.querySelector("#cadreSolfege_div");

  var html_solf = "";
  // html_solf += "<span class='solfPointeur'>&#9650;</span>";

  for (let index = 0; index < arrr.length; index++) {
    html_solf += RythmSolf.noteHtml(arrr[index], 'div', 'solf_' + index);
  }

  html_solf += '<section id="bpm_sec" >' + // class="pour_exoArpege_sec">' +
    '<h2 id="bpm_h2">a</h2>' +
    '</section>';

  RythmSolf.solfDiv.innerHTML = html_solf;
  RythmSolf.solfDiv.style.display = "block";
  // Affichage seul : la zone n'est pas cliquable (l'animation est pilotée par l'exercice).

  //RythmSolf.pointeur = document.querySelector(".solfPointeur");
  //
  // taille du cadre
  RythmSolf.solfDiv.style.width = 1000 + "px";
  //LogManager.debug("\nRythmSolf.solfDiv.style.width : " + RythmSolf.solfDiv.style.width);
  
  // 🎯 CORRECTION : Vérifier que les éléments existent avant d'appeler getBoundingClientRect
  try {
    var posDeb = document.querySelector(".solf_0");
    var posFinal = document.querySelector(".solf_" + (arrr.length - 1));
    
    if (posDeb && posFinal) {
      var rectDeb = posDeb.getBoundingClientRect();
      var rectFinal = posFinal.getBoundingClientRect();
      var wCadre = (rectFinal.x + rectFinal.width + 10) - rectDeb.x;
      // Le cadre est en box-sizing: border-box : ajouter padding + bordures
      // pour que toutes les notes tiennent sur une seule ligne.
      var csSolf = window.getComputedStyle(RythmSolf.solfDiv);
      var chromeSolf = (parseFloat(csSolf.paddingLeft) || 0)
        + (parseFloat(csSolf.paddingRight) || 0)
        + (parseFloat(csSolf.borderLeftWidth) || 0)
        + (parseFloat(csSolf.borderRightWidth) || 0);
      var wCadreFinal = Math.ceil(wCadre + chromeSolf + 4);
      RythmSolf.solfDiv.style.width = wCadreFinal + "px";
      console.log("🎯 [SOLFEGE] Largeur calculée:", wCadreFinal + "px");
    } else {
      console.warn("⚠️ [SOLFEGE] Éléments .solf_0 ou .solf_" + (arrr.length - 1) + " non trouvés");
      // Garder la largeur par défaut
      RythmSolf.solfDiv.style.width = 1000 + "px";
    }
  } catch (error) {
    console.warn("⚠️ [SOLFEGE] Erreur lors du calcul de la largeur:", error.message);
    // Garder la largeur par défaut en cas d'erreur
    RythmSolf.solfDiv.style.width = 1000 + "px";
  }
  //LogManager.debug("RythmSolf.solfDiv.style.width : " + RythmSolf.solfDiv.style.width);
}
RythmSolf.hide = function () {
  try {
    document.querySelector("#cadreSolfege_div").style.display = "none";
  } catch (error) { }
}
RythmSolf.show = function () {
  RythmSolf.solfDiv.style.display = "block";
  RythmSolf.numNoteRythme = 0;
  // aucune note allumée tant que l'exercice n'a pas commencé
  RythmSolf.allumeNote(RythmSolf.solfDiv, -1);
}

RythmSolf.allume = function () {
  document.querySelector("#cadreSolfege_div").style.backgroundColor = "#000";
  document.querySelector("#cadreSolfege_div").style.border = "1px dotted #FFF";
}
RythmSolf.eteind = function () {
  document.querySelector("#cadreSolfege_div").style.backgroundColor = "#444";
  document.querySelector("#cadreSolfege_div").style.border = "0px dotted #FFF";
}

//
RythmSolf.positionnePointeur = function (n) {
  // CORRECTION : Utiliser directement le paramètre n au lieu de RythmSolf.numNoteRythme
  var k = n % RythmSolf.nbNote;

  console.log(`🎵 RythmSolf.positionnePointeur(${n}) - k=${k}, nbNote=${RythmSolf.nbNote}`);

  RythmSolf.allumeNote(RythmSolf.solfDiv, k);

  // CORRECTION : Mettre à jour numNoteRythme avec la valeur passée
  RythmSolf.numNoteRythme = n;
}

/**
 * Aperçu audio du tempo/rythme.
 */
RythmSolf.playDemo = function () {
  RythmSolf.allume();
  RythmSolf.nbNote = RythmSolf.rythmeBass_arr[RythmSolf.arrIndex].length;

  var arr_score = []
  arr_score.push(0);
  var old = 0;
  var arrr
  if (Menu.pageCourante === "seq_sec") {
    arrr = RythmSolf.rythmeSeq_arr[RythmSolf.arrIndex]; //JoueExo.exoS[JoueExo.numExo].rythmeBass_arr];
  } else {
    arrr = RythmSolf.rythmeBass_arr[RythmSolf.arrIndex]; //JoueExo.exoS[JoueExo.numExo].rythmeBass_arr];
  }

  for (let i = 0; i < RythmSolf.nbNote; i++) {
    arr_score.push(old + arrr[i]);
    old += arrr[i];
  }

  var valMax = arr_score[arr_score.length - 1];
  var pointeurPosTime = 0;
  var pointeurPosScore = 0;
  //
  var timerDemoIndex = window.setInterval(() => {

    // LogManager.debug("pointeurPosTime = " + pointeurPosTime);
    // var a = pointeurPosTime % (60); //Ihm_exo.delayBPMCroche * 2);
    if (pointeurPosTime % 60 === 0) {
      AMP.metronome_fx();
    }

    if (pointeurPosTime === arr_score[pointeurPosScore]) {
      // AMP.metronome_fx();

      pointeurPosScore++;

      // AMP.instruBass
      AMP.instruMonof.then(function (bass) {
        bass.play(36, AMP.actx.currentTime, { gain: AudioIN.volumeOut })
          .stop(AMP.actx.currentTime + .5);
      });

      if (pointeurPosScore >= arr_score.length) {
        window.clearInterval(timerDemoIndex);
        RythmSolf.eteind();
      }
    }
    //
    pointeurPosTime += Ihm_exo.pointeurPartoche_delta;
    if (pointeurPosTime > valMax) {
      window.clearInterval(timerDemoIndex);
      RythmSolf.eteind();
    }
    //

    RythmSolf.numNoteRythme = pointeurPosScore - 1;
    // LogManager.debug("RythmSolf.numNoteRythme = " + RythmSolf.numNoteRythme);
    RythmSolf.positionnePointeur();

  }, Ihm_exo.delayBPMCroche);

}

