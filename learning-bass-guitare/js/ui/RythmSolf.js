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
  console.log("🎯 [SOLFEGE] Imgs.noire:", Imgs.noire);

  // LogManager.debug("Num Exo : " + (JoueExo.numExo));

  // LogManager.debug("Num Rythm : " + JoueExo.exoS[JoueExo.numExo].rythmeBass_arr);
  // Solfège
  RythmSolf.solfDiv = document.querySelector("#cadreSolfege_div");

  var html_solf = "";
  // html_solf += "<span class='solfPointeur'>&#9650;</span>";

  for (let index = 0; index < arrr.length; index++) {
    switch (arrr[index]) {
      case 30:
        html_solf += "<div class='solf_" + index + " croche'>";
        html_solf += "<span>" + Imgs.croche + "</span>";
        html_solf += "<span class='duree'></span>";
        html_solf += "</div>";
        break;
      case 60:
        html_solf += "<div class='solf_" + index + " noire'>";;
        html_solf += "<span>" + Imgs.noire + "</span>";
        html_solf += "<span class='duree'></span>";
        html_solf += "</div>";
        break;
      case 90:
        html_solf += "<div class='solf_" + index + " noire point'>";;
        html_solf += "<span>" + Imgs.noirePoint + "</span>";
        html_solf += "<span class='duree'></span>";
        html_solf += "</div>";
        break;
      case 120:
        html_solf += "<div class='solf_" + index + " blanche point'>";;
        html_solf += "<span>" + Imgs.blanche + "</span>";
        html_solf += "<span class='duree'></span>";
        html_solf += "</div>";
        break;
      default:
        html_solf += "Pbm";
        break;
    }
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
  RythmSolf.positionnePointeur(0);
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

  // RAZ de toutes les durées
  document.querySelectorAll("div[class^='solf_']").forEach(element => {
    const duree = element.querySelector(".duree");
    if (duree) {
      duree.style.backgroundColor = "#FFF";
    }
  });
  
  // Allumer la durée correspondante
  var posAllume = document.querySelector(".solf_" + k + " .duree");
  if (posAllume) {
    posAllume.style.backgroundColor = "#F00";
    console.log(`✅ Animation solfège: note ${k} allumée`);
  } else {
    console.warn('⚠️ Élément .solf_' + k + ' .duree non trouvé');
  }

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

