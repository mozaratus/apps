/**
 * Gestion de l'affichage et positionnement de ce qui se passe sur le Manche.
 * 
 * @constructor
 */
function Ihm_Manche() { }

Ihm_Manche.premierPassageEvent_b = true;

/**
 * 
 */
Ihm_Manche.initWidth = function () {
  var leMain = document.querySelector("#main").getBoundingClientRect();
  Manche.width = leMain.width - 65;
  Manche.width0 = Manche.width;
  // // console.log('Manche.width : ' + Manche.width);
  try {
    Ihm_Manche.manche_sec.style.width = Manche.width + "px";
  } catch (error) {
    // // console.log('initWidth : ' + error); 
  }
}
Ihm_Manche.init = function () {
  Ihm_Manche.manche_sec = document.querySelector("#manche_sec");
  // --- DIMINUTION DE LA HAUTEUR DU MANCHE SUR PETITS TÉLÉPHONES ---
  if (window.innerWidth <= 480) {
    Manche.height = 80; // hauteur réduite (ajuste si besoin)
  } else {
    Manche.height = 130; // valeur par défaut desktop/tablette
  }
  Ihm_Manche.manche_sec.style.width = Manche.width + "px";
  Ihm_Manche.manche_sec.style.height = Manche.height + "px";

  var cc = document.querySelector("#manche_sec .cordeFretDiams_div");
  cc.style.width = Manche.width + "px";
  cc.style.height = Manche.height + "px";
  //
}

Ihm_Manche.manche_sec = {}
Ihm_Manche.divCercle = {}

Ihm_Manche.dad = null;
Ihm_Manche.div_cordeFretDiams = "#manche_sec .cordeFretDiams_div";
Ihm_Manche.div_notes = "#manche_sec .notes_div";
Ihm_Manche.div_freq = "#manche_sec .freq_div";
Ihm_Manche.div_accNotes = "#manche_sec .notesAcc_div";
Ihm_Manche.div_gammeNotes = "#manche_sec .notesGamme_div";
// couleur, hachure...
Ihm_Manche.modeNoteCouleur = 0;
// pos XY
Ihm_Manche.posNotePourFl_arr = [];
// dégardé dans la note
// Ihm_Manche.degradeFdtalAvecBlanc_arr = [
//     "linear-gradient(to bottom, hsla(0,0%,100%,1) 0%,hsla(0,0%,100%,1) 50%,hsla(0,0%,0%,1) 51%,hsla(0,0%,0%,1) 100%)",
//     "linear-gradient(-45deg, hsla(0,0%,40%,1) 0%,hsla(0,0%,40%,1) 50%,hsla(0,0%,100%,1) 51%,hsla(0,0%,100%,1) 100%)",
//     "linear-gradient(45deg, hsla(0,0%,40%,1) 0%,hsla(0,0%,40%,1) 50%,hsla(0,0%,100%,1) 51%,hsla(0,0%,100%,1) 100%)",
//     "linear-gradient(180deg, hsla(0,0%,40%,1) 0%,hsla(0,0%,40%,1) 50%,hsla(0,0%,100%,1) 51%,hsla(0,0%,100%,1) 100%)",
//     "linear-gradient(180deg, hsla(0,0%,40%,1) 0%,hsla(0,0%,40%,1) 10%,hsla(0,0%,100%,1) 21%,,hsla(0,0%,50%,1) 70%,hsla(0,0%,100%,1) 100%)"
// ]
//
Ihm_Manche.imgAcc_arr = ["0", // ,hsl(50,50%,100%) 51%
  "radial-gradient(ellipse at center, #000 0%, #800 20%, #F00 69%)", // fdtal
  //    "radial-gradient(ellipse at center, hsl(0,0%,0%) 0%, hsl(0,0%,50%) 50%, hsl(0,0%,100%) 100%)", // fdtal
  //"linear-gradient(to bottom, hsla(0,0%,60%,1) 0%,hsla(0,0%,60%,1) 50%,hsla(0,0%,0%,1) 51%,hsla(0,0%,0%,1) 100%)", // fdtal
  "linear-gradient(to bottom, hsl(0,0%,60%) 0%,hsl(0,0%,0%) 100%)", // 2de
  "url(img/noteGeom/_tierce.png)", // 3ce
  "linear-gradient(to top, hsl(0,0%,60%) 0%,hsl(0,0%,0%) 100%)", // 4te
  "url(img/noteGeom/_quinte.png) ",
  //  + "radial-gradient(ellipse at center, #000 0%, #000 50%, hsl(90, 90%,67%) 61%)", // 5te
  "linear-gradient(45deg, hsl(0,0%,60%) 0%,hsl(0,0%,0%) 100%)", // 6te
  "radial-gradient(ellipse at center, #000 0%, #000 50%, hsl(64, 90%,67%) 61%)", // 7ème
  //
  "linear-gradient(180deg, hsla(0,0%,50%,1) 0%,hsla(0,0%,50%,1) 10%,hsla(0,0%,20%,1) 21%,hsla(10,60%,60%,1) 70%, hsla(0,0%,20%,1) 100%)"
]



// Ihm_Manche.degradeFdtalGris_arr = ["0", // ,hsl(50,50%,100%) 51%
//     "radial-gradient(ellipse at center, #000 0%, #666 50%, #fff 80%, #fff 100%)", // fdtal
//     //    "radial-gradient(ellipse at center, hsl(0,0%,0%) 0%, hsl(0,0%,50%) 50%, hsl(0,0%,100%) 100%)", // fdtal
//     //"linear-gradient(to bottom, hsla(0,0%,60%,1) 0%,hsla(0,0%,60%,1) 50%,hsla(0,0%,0%,1) 51%,hsla(0,0%,0%,1) 100%)", // fdtal
//     "linear-gradient(to bottom, hsl(0,0%,60%) 0%,hsl(0,0%,0%) 100%)", // 2de
//     "linear-gradient(-30deg, hsla(0,0%,50%,1) 0%,hsla(0,0%,50%,1) 50%,hsla(0,0%,20%,1) 51%,hsla(0,0%,20%,1) 100%)", // 3ce
//     "linear-gradient(to top, hsl(0,0%,60%) 0%,hsl(0,0%,0%) 100%)", // 4te
//     "linear-gradient(90deg, hsla(0,0%,50%,1) 0%,hsla(0,0%,50%,1) 50%,hsla(0,0%,20%,1) 51%,hsla(0,0%,20%,1) 100%)", // 5te
//     "linear-gradient(45deg, hsl(0,0%,60%) 0%,hsl(0,0%,0%) 100%)", // 6te
//     "linear-gradient(180deg, hsla(0,0%,20%,1) 0%,hsla(0,0%,20%,1) 50%,hsla(0,0%,50%,1) 51%,hsla(0,0%,50%,1) 100%)", // 7ème
//     //
//     "linear-gradient(180deg, hsla(0,0%,50%,1) 0%,hsla(0,0%,50%,1) 10%,hsla(0,0%,20%,1) 21%,hsla(10,60%,60%,1) 70%, hsla(0,0%,20%,1) 100%)"
// ]

// couleur du texte de la note... de l'accord.
Ihm_Manche.borderForDegradeFdtal_arr = [
  "#fff",
  "#000",
  "#000",
  "#000",
  "#000",
  "#000",
  "#000",
  "#000",
  "#000",
  "#000"
]

// BG Note (sur manche)
Ihm_Manche.colorRessortFdtal_arr = [
  "#C00",
  "#FFF",
  "#FFF",
  "#FFF",
  "#FFF",
  "#FFF",
  "#FFF",
  "#FFF",
  "#FFF",
  "#FFF"
]
/**
 * Utilisé des BG ou la couleur des notes
 */
Ihm_Manche.couleurFdtalH4_arr = [
  "hsl(18,  10%,50%)",
  "hsl(18,  10%,50%)",
  "hsl(18,  10%,50%)",
  "hsl(18,  10%,50%)",
  "hsl(18,  10%,50%)",
  "hsl(18,  10%,50%)",
  "hsl(18,  10%,50%)",
  "hsl(18,  10%,50%)",
  "hsl(18,  10%,50%)",
  "hsl(18,  10%,50%)",
  "hsl(18,  10%,50%)",
  "hsl(18,  10%,50%)"
];

// vois CSS.css xxx
// 1,3,5,7...
Ihm_Manche.couleurDflt_arr = [
  "hsl(0,     100%, 70%)", /* rouge */
  "hsl(0, 100%, 0%)", /* noir */
  "hsl(0, 100%, 0%)", /* noir */
  "hsl(0, 100%, 0%)", /* noir */
  "hsl(0, 100%, 0%)", /* noir */
  "hsl(0, 100%, 0%)", /* noir */
  "hsl(0, 100%, 0%)", /* noir */
  /* */
  "hsl(0,     100%, 70%)", /* rouge */
  "hsl(234, 100%, 75%)", /* bleu */
  "hsl(160, 95%, 50%)", /* vert */
  "hsl(50, 100%, 80%)", /* jaune */
  "hsl(25, 100%, 69%)", /* orange */
  "hsl(250, 100%, 87%)", /* violet */
  "hsl(300, 100%, 72%)", /* rose */
  "hsl(190, 100%, 82%)", /* vert d'eau */
  "hsl(220, 100%, 72%)", /* bleu foncé */
  "hsl(100, 100%, 72%)", /* vert jaune */
  "hsl(140, 0%, 95%)100%"
]; /*  */

Ihm_Manche.couleurDfltCanv_arr = [
  "hsl(0, 100%, 64%)", /* rouge */
  "hsl(210, 100%, 57%)", /* bleu */
  "hsl(170, 95%, 50%)", /* vert */
  "hsl(50, 100%, 97%)", /* jaune */
  "hsl(25, 100%, 59%)", /* orange */
  "hsl(250, 100%, 67%)", /* violet */
  "hsl(300, 100%, 52%)", /* rose */
  "hsl(190, 100%, 62%)", /* vert d'eau */
  "hsl(220, 100%, 52%)", /* bleu foncé */
  "hsl(100, 100%, 52%)", /* vert jaune */
  "hsl(140, 0%, 95%)100%"
]; /*  */

Ihm_Manche.switchBgColorAcc = function (check_b) {
  // var bool = check_b; //.querySelector("input").checked;
  // // console.log(bool);
  if (check_b) {
    Ihm_Manche.modeNoteCouleur = 0;
  } else {
    Ihm_Manche.modeNoteCouleur = 1;
  }
  Manche.afficheAccord(Manche.accAffiche_arr);
}

/**
 *  réinit la nom qui à pu être remplacé par l'interval
 */
Ihm_Manche.razNomNote = function () {
  for (var f = 0; f < Manche.nbFrettes; f++) {
    for (var c = 0; c < Manche.nbCordes; c++) {
      document.querySelector("#noteAcc_" + f + "_" + c + " .cercleNote .nomNote").innerHTML = Manche.frette_corde_notes_arr[f][c].note;
    }
  }
}
/**
 * 
 */
/*
Ihm_Manche.cerclesPos_arrow = function () {
    return;
    try {
        //
        var f = JoueExo.exoAccENCours_arr[JoueExo.numExo][0].fret;
        var c = JoueExo.exoAccENCours_arr[JoueExo.numExo][0].corde;
        var cote, haut;

        // div cercle WH = 90px
        Ihm_Manche.divCercle = document.querySelector(".flecheCercleCan")
        Ihm_Manche.divCercle.classList.add('tourneCerclesFleches');
        if (Manche.sens === "left") {
            //// // console.log("left");
            Ihm_Manche.divCercle.style.right = "auto";
            cote = (Manche.frette_arr[f].posX - 59);
            haut = (Manche.corde_arr[c].posY - 44);
            Ihm_Manche.divCercle.style.left = cote + "px";
            Ihm_Manche.divCercle.style.top = haut + "px";
        } else {
            //// // console.log("right");
            Ihm_Manche.divCercle.style.left = "auto";
            cote = (Manche.frette_arr[f].posX - 57);
            haut = (Manche.corde_arr[c].posY - 45);
            Ihm_Manche.divCercle.style.right = cote + "px";
            Ihm_Manche.divCercle.style.top = haut + "px";
        }
    } catch (error) {
        console.warn(error);
    }

}
*/
/**
 * Active ou non l'audio
 * affiche les flèches autour du cercle
 * "écoute" le micro et initialise Ihm_exo.joueExoFromBassiste_b si première note jouée
 */
/*
Ihm_Manche.timerEcoute5s = 0;
//
Ihm_Manche.cercles_arrowEcouteStart = function () {
    Ihm_Manche.timerEcoute5s = window.setTimeout(() => {
        if (!Ihm_exo.joueExoFromBassiste_b) {
            Ihm_Manche.stopAttenteEcoute();
            if (AudioIN.audioActif_b && !JoueExo.play_b) {
                // // console.log("stopAttenteEcoute ++ !FRom Bass ");
                AudioIN.onOff();
                Ihm_exo.clignoteStopCercleVert();
            }
        }
    }, 5000);

    // // console.log("Ihm_Manche.cercles_arrow");
    //
    if (!AudioIN.audioActif_b) {
        // // console.log("!AudioIN.audioActif_b ");
        AudioIN.onOff();
    }

    Ihm_Manche.cerclesPos_arrow();

    Ihm_Manche.timerCercleFl = 0;
    Ihm_Manche.timerCercleFl = window.setInterval(() => {

        // if bonne FDTAL jouée... start 
        for (var nj = 0; nj < Manche.noteJouee_arr.length; nj++) {
            if (Manche.noteJouee_arr[nj].note === JoueExo.exoAccENCours_arr[JoueExo.numExo][0].note) {
                // window.setTimeout(() => {                    
                Ihm_Manche.stopAttenteEcoute();
                // }, 500);
                // on démarre l'exo
                // // console.log("Bonne Fdtal jouée");
                Ihm_exo.joueExoFromBassiste_b = true;
                break;
            }
        }
    }, 1000);
}
Ihm_Manche.stopAttenteEcoute = function () {
    // Ihm_Manche.cercles_arrowHide();
    window.clearInterval(Ihm_listeExo.timerCercleStart);
    window.clearInterval(Ihm_Manche.timerCercleFl);
    window.clearTimeout(Ihm_Manche.timerEcoute5s);
}

Ihm_Manche.cercles_arrowHide = function () {
    // // console.log("remove('tourneCerclesFleches')");
    Ihm_Manche.divCercle.classList.remove('tourneCerclesFleches');
    Ihm_Manche.divCercle.style.top = "-1000px";
}

Ihm_Manche.canvas_arrow = function (ctx, fromx, fromy, tox, toy) {
    if (fromx < tox) {
        tox -= 30;
    } else if (fromx > tox) {
        fromx -= 30;
        tox += 5;
    } else {
        if (fromy === toy) {
            // // console.log("===");
            fromx -= 40;
            fromy -= 25;
            tox -= 25;
            toy -= 15;
        } else {
            fromx -= 30;
            tox -= 30;
        }
    }
    var headlen = 10;   // length of head in pixels
    var angle = Math.atan2(toy - fromy, tox - fromx);
    var ac1 = headlen * Math.cos(angle - Math.PI / 6);
    var as1 = headlen * Math.sin(angle - Math.PI / 6)
    var ac2 = headlen * Math.cos(angle + Math.PI / 6);
    var as2 = headlen * Math.sin(angle + Math.PI / 6)
    ctx.moveTo(fromx, fromy);
    ctx.lineTo(tox, toy);
    ctx.lineTo(tox - ac1, toy - as1);
    ctx.moveTo(tox, toy);
    ctx.lineTo(tox - ac2, toy - as2);
}
*/
/**
 * Dessine lesfrettes sur le Manche.
 */
Ihm_Manche.dessinFrettes = function () {


  var cordeFretDiams = document.querySelector(Ihm_Manche.div_cordeFretDiams);

  var html = "";

  var compensationLargeur = 0;

  var largeurMoyFret = Math.round(Manche.width / Manche.nbFrettes);
  Manche.largeurDoigt = (Manche.width / Manche.nbFrettes) / 2;
  //// // console.log("largeurMoyFret : " + largeurMoyFret);

  // création des frettes
  for (var f = 0; f < Manche.nbFrettes; f++) {

    var max = 1.4;
    var min = max - 1.05;
    var k = max - min * (f + 1) / Manche.nbFrettes;
    // // console.log("k : " + k);

    Manche.frette_arr[f] = {};
    Manche.frette_arr[f].posX = Math.ceil((f + 0) * largeurMoyFret * k);
    //
    p = Manche.frette_arr[f].posX;

    // pour ne pas afficher de fret en dehors du manche.
    if (Manche.frette_arr[f].posX < Manche.width) {
      html += "<div id='frette_" + f + "' ";
      // hauteur
      html += "style='height:" + Manche.height + "px; ";

      if (!f) {
        html += "width:" + 5 + "px; ";
        html += Manche.sens + ":0px; ";
      } else {
        html += Manche.sens + ":" + Manche.frette_arr[f].posX + "px; ";
      }
      //
      html += "top:0px;'";
      html += "></div>";
    }
    //
    if (f) {
      var posNumF_X = (Manche.frette_arr[f].posX - Manche.frette_arr[f - 1].posX) / 2 + Manche.frette_arr[f - 1].posX;
      posY = -20; //Manche.height + 10;

      // num fret
      html += "<div id='numFret_" + f + "' ";
      // position X sur le manche
      html += "style='" + Manche.sens + ":" + (posNumF_X) + "px; ";
      html += "top:" + posY + "px;'";

      var t = "";
      if (f === 3 || f === 5 || f === 7 || f === 9 || f === 12) {
        t = "<b>" + f + "</b>";
      } else {
        t = f;
      }
      html += ">" + t + "</div>";
    }
  }

  //// // console.log("nomInstrument " + nomInstrument);
  if (Manche.nomInstrument !== "choixIns_V") {

    // création des diams
    for (var d = 1; d < Manche.posDiams_arr.length; d++) {

      var posDiamsX = (Manche.frette_arr[Manche.posDiams_arr[d]].posX + Manche.frette_arr[Manche.posDiams_arr[d] - 1].posX) / 2 - 10;

      if (Manche.posDiams_arr[d] !== 12) {
        html += "<div id='diams_" + d + "' ";
        // position X sur le manche
        html += "style='" + Manche.sens + ":" + posDiamsX + "px; ";
        // position Y
        html += "top:" + ((Manche.height / 2) - Manche.diamsSize) + "px;'";
        html += "></div>";
      } else {
        // l'OCTAVE
        html += "<div id='diams_" + d + "a' ";
        // position X sur le manche
        html += "style='" + Manche.sens + ":" + posDiamsX + "px; ";
        // position Y
        // sur la ligne du E
        var posY = Manche.height / 5;
        html += "top:" + posY + "px;'";
        html += "></div>";
        //
        html += "<div id='diams_" + d + "b' ";
        // position X sur le manche
        html += "style='" + Manche.sens + ":" + posDiamsX + "px; ";
        // position Y
        // sur la ligne du D
        posY = 3 * Manche.height / 5 + 4;
        html += "top:" + posY + "px;'";
        html += "></div>";
      }
    }
  }
  cordeFretDiams.innerHTML = html;

  // positionnement rosas (trou caisse)
  var rs = document.querySelector("#manche_sec .rosas");
  rs.style.width = 30 + "px";
  var leftRight = 15;
  rs.style.height = Manche.height + "px";
  if (Manche.sens !== "right") {
    rs.style.left = "auto";
    rs.style.right = -leftRight + "px";
  } else {
    rs.style.right = "auto";
    rs.style.left = -leftRight + "px";

  }
};
/**
 * 
 * Dessine les cordes et prépare la position du doigt indiquant la note jouée.
 * 
 */
Ihm_Manche.dessinCordes = function () {

  var cordeFretDiams = document.querySelector(Ihm_Manche.div_cordeFretDiams);
  var html = "";

  // --- ESPACEMENT ADAPTATIF POUR PETITS TÉLÉPHONES ET NOMBRE DE CORDES ---
  var resserrement = 4;
  var decalageBas = 0;
  if (window.innerWidth <= 480) {
    if (Manche.nbCordes === 4) {
      resserrement = 45;
      decalageBas = 17; // Décalage de toutes les cordes vers le bas pour 4 cordes
    } else if (Manche.nbCordes === 5) {
      resserrement = 35;
      decalageBas = 30; 
    } else if (Manche.nbCordes === 6) {
      resserrement = 30;
      decalageBas = 40; 
    } else {
      resserrement = 8;
    }
  }

  // création des cordes
  for (var c = 0; c < Manche.nbCordes; c++) {
    Manche.corde_arr[c] = {};
    Manche.corde_arr[c].case = [];

    html += "\n<div id='corde_" + c + "' ";
    if (Manche.grosseCordeEnHaut_b) {
      html += "style='height:" + (Manche.nbCordes - c) + "px; ";
    } else {
      html += "style='height:" + (c + 1) + "px; ";
    }

    // Calcul de l'espacement vertical selon le nombre de cordes
    var posY = Math.ceil(c * (Manche.height / (Manche.nbCordes - 1) - resserrement) + resserrement + decalageBas);
    Manche.corde_arr[c].posY = posY;
    html += "top:" + posY + "px;'";
    html += ">";

    html += "<span class='nomNote'>" + Manche.frette_corde_notes_arr[0][c].note + "</span>";
    html += "</div>";
  }
  //
  for (var c = 0; c < Manche.nbCordes; c++) {
    html += "<div class='blinkDoigt' id='unDoigt_" + c + "'>" +
      "<span></span>" +
      "</div>";
  }
  //
  cordeFretDiams.innerHTML += html;
  //
  //
  for (var c = 0; c < Manche.nbCordes; c++) {
    //        document.querySelector("#unDoigt_" + c).style.top = (Manche.corde_arr[Manche.nbCordes - c - 1].posY - 15) + "px";
    document.querySelector("#unDoigt_" + c).style.top = (Manche.corde_arr[c].posY - 15) + "px";
  }

  Ihm_Manche.positionOpenStringLabels();

  // if (!Manche.largeurDoigt) {
  //     var bbox = document.querySelector("#unDoigt_0");
  //     var box = bbox.getBoundingClientRect();
  //     Manche.largeurDoigt = box.width;
  // }

};

/**
 * Positionne les noms de cordes à vide en X sur la case 0 (corde à vide),
 * un peu en dehors du manche (côté sillet / rosace).
 */
Ihm_Manche.positionOpenStringLabels = function () {
  var manche = document.querySelector("#manche_sec");
  if (!manche) return;
  var mancheRect = manche.getBoundingClientRect();

  for (var c = 0; c < Manche.nbCordes; c++) {
    var label = document.querySelector("#corde_" + c + " .nomNote");
    if (!label) continue;

    // Frette 0 = corde à vide (un peu en dehors du manche)
    var ref = document.querySelector("#noteAcc_0_" + c + " .cercleNote")
      || document.querySelector("#noteAcc_0_" + c);
    var x = null;
    var labelW = label.offsetWidth || 14;

    if (ref) {
      var r = ref.getBoundingClientRect();
      // Aligner le centre du label sur le centre du cercleNote de la frette 0
      x = (r.left - mancheRect.left) + (r.width / 2) - (labelW / 2);
    } else if (Manche.frette_arr && Manche.frette_arr[0] && typeof Manche.frette_arr[0].posX === "number") {
      var fret0Left = Manche.frette_arr[0].posX - 25;
      x = fret0Left + ((25 - labelW) / 2);
    }

    if (x !== null && isFinite(x)) {
      label.style.left = Math.round(x) + "px";
    }
  }
};

Ihm_Manche.ptiMancheShow = function () {
  // affiche
  Manche.nbFrettes = 13;
  Ihm_Manche.manche_sec.style.zIndex = 10000;
  Ihm_Manche.manche_sec.style.left = "auto";

  // L'ancien panneau coulissant n'existe plus : pas de réduction du manche.
  var ww = document.querySelector('#settingsModalContent');
  var panelWidth = ww ? ww.getBoundingClientRect().width : 0;
  Ihm_Manche.manche_sec.style.right = -(panelWidth + 30) + "px";
  Manche.width = Manche.width0 - panelWidth;

  // JoueExo.numExo = 1;
  reDessineManche(); //0);
  // Ihm_Manche.creeNotesEtAcc();
}
Ihm_Manche.ptiMancheHide = function () {
  if (Manche.nbFrettes !== 16) {
    // cache
    Manche.nbFrettes = 16;
    Ihm_Manche.manche_sec.style.zIndex = 10;
    Ihm_Manche.manche_sec.style.right = "auto";
    Ihm_Manche.manche_sec.style.left = "25px";
    Manche.width = Manche.width0;
    Ihm_Manche.manche_sec.style.width = Manche.width + "px";
    reDessineManche(); //0);
    // Ihm_Manche.creeNotesEtAcc();

    document.querySelector("#paartoche_div h4").click();
  }
}



/**
 * Zone in diquant l'accord sélectionné :
 * On Affiche le nom de l'accord : C min
 *  et les notes qui le constitue.
 * 
 *  (+) le bouton (+) pour ajouter un accord à la partoche.
 * 
 */
Ihm_Manche.modeDetailAccHide = function () {
  //// // console.log("Hide mode");
  try {
    detailAccord_div.style.display = "none";
  } catch (error) { }
}
Ihm_Manche.modeDetailAccShow = function () {
  //// // console.log("Show mode");
  try {
    detailAccord_div.style.display = "block";
  } catch (error) { }
}
Ihm_Manche.affDetailAcc = function () {
  // return;
  // // console.log("Cree Show mode : fx Ihm_Manche.affDetailAcc()");
  // return;
  //---------------------------------------------------------------
  // Permet l'ajout (+) de cet acc à la partoche. 
  html = "";
  // Aff Récap Fondamentale et accord
  html += "<div id='affModeDetail' " +
    "class='detailAccord pour_seq_sec pour_exoArpege_sec pour_choixNoteAccord_sec' >" +
    Manche.accTrsp[0] + " " + Partoche.typeAcc_arr[Partoche.numModeSelect].mode + "<br />";

  for (var i = 0; i < Manche.accTrsp.length; i++) {
    var interv = Partoche.typeAcc_arr[Partoche.numModeSelect].interv_arr[i];
    html += "<span>";
    html += "<span ";
    html += "style='color:" + Ihm_Manche.couleurDflt_arr[i] + ";'";
    html += ">" + Manche.accTrsp[i];
    html += "<span class='nomNote' " +
      "style='background-image:" + Ihm_Manche.imgAcc_arr[interv] + "; " +
      "border-color:#fff;'><span>" + interv + "</span></span>";
    html += "   </span> ";
    html += "</span>";
  }

  html += "<span class='joueAccCourant_btn'>";
  html += " <span class='joueAccord acc cliclic' ";
  html += " ><img src='img/icone/joueAccord.svg' class='cliclic' width='20' height='32'/></span>";

  html += " <span class='joueAccord arpege cliclic' ";
  html += " ><img src='img/icone/joueArpege.svg' class='cliclic' width='40' height='32'/></span>";
  html += "</span>";

  html += "</div>";

  detailAccord_div.innerHTML = html;

  // Event
  document.querySelector(".joueAccCourant_btn .joueAccord.acc").addEventListener("click", function () {
    AMP.joueAccord_P(0);
  });
  document.querySelector(".joueAccCourant_btn .joueAccord.arpege").addEventListener("click", function () {
    AMP.joueAccord_P(0, 500);
  });


  //
  detailAccord_div.style.background = "linear-gradient(to bottom, " +
    Ihm_Manche.couleurFdtalH4_arr[Partoche.numModeSelect] + " 0%, " +
    Ihm_Manche.couleurFdtalH4_arr[Partoche.numModeSelect] + " 36%, " +
    "#000 90%, " +
    Ihm_Manche.couleurFdtalH4_arr[Partoche.numModeSelect] + " 100%)";
  detailAccord_div.style.width = "180px";
};


/**
 * 
 * Positionne les notes à la construction du manche
 * 
 */
Ihm_Manche.creeNotesEtAcc = function () {
  var notes_div = document.querySelector(Ihm_Manche.div_notes);
  var accNotes_div = document.querySelector(Ihm_Manche.div_accNotes);
  var gammeNote_div = document.querySelector(Ihm_Manche.div_gammeNotes);

  function Ihm_Manche_showNote1() {
    Ihm_Manche.showNote(this, 1);
  }

  function Ihm_Manche_showNote01() {
    Ihm_Manche.showNote(this, 0.01);
  }

  function Manche_clickUneNote() {
    // console.warn('this %o', this)
    var _f = this.getAttribute("data-f");
    var _c = this.getAttribute("data-c");
    Manche.clickUneNote(Manche.frette_corde_notes_arr[_f][_c].note, _f, _c);
  }

  function Manche_clickBougeNote() {
    // console.warn('this %o', this)
    var _f = this.getAttribute("data-f");
    var _c = this.getAttribute("data-c");
    Manche.clickBougeNote(Manche.frette_corde_notes_arr[_f][_c].note, _f, _c);
  }

  function Manche_toggleNomNote() {
    var _f = this.getAttribute("data-f");
    var _c = this.getAttribute("data-c");
    var noteName = Manche.frette_corde_notes_arr[_f][_c].note;
    // Bascule uniquement si la note fait partie de l'accord affiché
    if (Manche.accTrsp && Manche.accTrsp.indexOf(noteName) !== -1) {
      Manche.toggleAffichageNomNote();
    }
  }

  // // console.log("Ihm_Manche.premierPassageEvent_b " + Ihm_Manche.premierPassageEvent_b);
  //reset event
  if (!Ihm_Manche.premierPassageEvent_b) {
    // // console.log("Ihm_Manche.premierPassageEvent_b " + Ihm_Manche.premierPassageEvent_b);
    for (var c = 0; c < Manche.nbCordes; c++) {
      for (var f = 0; f < Manche.nbFrettes; f++) {
        //
        var note = document.querySelector("#note_" + f + "_" + c + ".cliclic");
        //
        try {
          note.removeEventListener("mouseover", Ihm_Manche_showNote1);
          note.removeEventListener("mouseout", Ihm_Manche_showNote01);
          note.removeEventListener("mousedown", Manche_clickUneNote);
          note.removeEventListener("mousemove", Manche_clickBougeNote);
          note.removeEventListener("dblclick", Manche_toggleNomNote);
        } catch (e) { }
      }
    }
  }




  function misEnPlaceHTML(qui) {
    var html = "";
    for (var c = 0; c < Manche.nbCordes; c++) {
      for (var f = 0; f < Manche.nbFrettes; f++) {

        html += "<div id='" + qui + "_" + f + "_" + c + "' ";

        if (qui !== "noteAcc") {
          html += "class='cliclic' data-f='" + f + "' data-c='" + c + "' ";
        }

        html += "style='";
        // if (qui !== "noteGamme") {
        html += "opacity:0; ";
        // }
        html += "top:" + (Manche.corde_arr[c].posY - 10) + "px; ";

        // on positionne et dimensionne la zone réactive à la souris.
        if (!f) {
          html += Manche.sens + ":" + (Manche.frette_arr[f].posX - 25) + "px; ";
        } else {
          if (Manche.sens === "right") { // inverse du musicien.
            html += Manche.sens + ":" + (Manche.frette_arr[f - 1].posX) + "px; ";
          } else {
            html += Manche.sens + ":" + (Manche.frette_arr[f - 1].posX) + "px; ";
          }

          html += " height:25px;  width:" + (Manche.frette_arr[f].posX - Manche.frette_arr[f - 1].posX) + "px; ";
        }
        html += "'>";

        //----------------------------------------
        // blanc par défaut
        html += "<span class='cercleNote'";
        //couleur
        html += "style='background-color:" + Ihm_Manche.couleurDflt_arr[Ihm_Manche.couleurDflt_arr.length - 1] + "; ";

        if (Manche.sens !== "right") {
          html += " position:absolute; right:0; ";
        }

        html += "border:1px solid " + "#fff;'";
        //Ihm_Manche.couleurDfltCOMP_arr[Ihm_Manche.couleurDflt_arr.length - 1] + ";'";
        html += ">";
        html += "   <span class='nomNote' >";

        //on affiche la note ou la freq dans le cercle.
        // 
        // if (Manche.choixVisuFreqNote === "freq") {
        //     html += Math.round(Manche.frette_corde_notes_arr[f][c].freq);
        // } else {
        html += Manche.frette_corde_notes_arr[f][c].note;
        // }
        html += "   </span>";
        html += "</span>";
        html += "</div>";

      }
    }
    return html;
  }

  notes_div.innerHTML = misEnPlaceHTML("note");
  accNotes_div.innerHTML = misEnPlaceHTML("noteAcc");
  gammeNote_div.innerHTML = misEnPlaceHTML("noteGamme");

  // Repositionner les noms de cordes à vide sur la 1ère case (premier cercleNote)
  Ihm_Manche.positionOpenStringLabels();

  // LEs events des touches (note_) sur le manche
  // if (Ihm_Manche.premierPassageEvent_b) {
  for (var c = 0; c < Manche.nbCordes; c++) {
    for (var f = 0; f < Manche.nbFrettes; f++) {
      //
      var note = document.querySelector("#note_" + f + "_" + c + ".cliclic");
      //
      note.addEventListener("mouseover", Ihm_Manche_showNote1);
      note.addEventListener("mouseout", Ihm_Manche_showNote01);
      note.addEventListener("mousedown", Manche_clickUneNote);
      note.addEventListener("mousemove", Manche_clickBougeNote);
      note.addEventListener("dblclick", Manche_toggleNomNote);
    }
  }

  Ihm_Manche.premierPassageEvent_b = false;
  // }



  document.querySelectorAll('.doigt').forEach(function (e) {
    //// // console.log("e : %o", e);
    e.style.width = Math.round(Manche.width / (Manche.nbFrettes + 1)) + "px";

  });

  //
};

/**
 * 
 * Met à jour les notes sur le manche
 * @param {string} note     la note sélectionnée
 * @param {number} numMode  Le mode de l'accord
 * 
 */
Ihm_Manche.majManche = function (note, numMode, partoche) {
  Manche.noteSelect = note;
  Partoche.numModeSelect = numMode;
  //
  // pas visible...
  // Ihm_PianoAcc_Bouton.activeToucheMarker();

  Manche.afficheAccord({
    "note": note,
    "arr": Partoche.typeAcc_arr[numMode].notes_arr,
    "mode": Partoche.typeAcc_arr[numMode].mode
  });

  // Positionner le cercle tournant sur la fondamentale de l'accord
  // (même moment que la mise à jour du manche, y compris l'anticipation 1 temps avant)
  Ihm_Manche.positionnerCercleFondamentale(note);

  // document.querySelectorAll("div[id^='partoche_']").forEach(element => {
  //     element.style.borderColor = "#666";
  // });
};

/**
 * Positionne le cercle de flèches (.flecheCercleCan, 90x90) centré sur la
 * case [fret][corde] du manche, et relance son animation de rotation.
 * (Porté depuis learningStrings)
 */
Ihm_Manche.positionneCercleFleches = function (f, c, prefixeId) {
  try {
    var divCercle = document.querySelector('.flecheCercleCan');
    if (!divCercle) return false;

    Ihm_Manche.divCercle = divCercle;
    divCercle.style.display = '';
    divCercle.style.visibility = 'visible';
    divCercle.style.opacity = '1';
    divCercle.classList.add('tourneCerclesFleches');

    var cercleWidth = 90;
    var cercleHeight = 90;
    var mancheElement = document.querySelector('#manche_sec');
    var noteElement = document.querySelector('#' + (prefixeId || 'noteAcc') + '_' + f + '_' + c);
    var cercleNote = noteElement ? noteElement.querySelector('.cercleNote') : null;

    if (cercleNote && mancheElement) {
      var cercleRect = cercleNote.getBoundingClientRect();
      var mancheRect = mancheElement.getBoundingClientRect();
      if (cercleRect.width > 0 && cercleRect.height > 0) {
        var cercleCenterX = cercleRect.left - mancheRect.left + (cercleRect.width / 2);
        var cercleCenterY = cercleRect.top - mancheRect.top + (cercleRect.height / 2);
        divCercle.style.left = (cercleCenterX - (cercleWidth / 2)) + 'px';
        divCercle.style.top = (cercleCenterY - (cercleHeight / 2)) + 'px';
        divCercle.style.right = 'auto';
        return true;
      }
    }

    // Fallback : coordonnées frette/corde
    if (typeof Manche === 'undefined' || !Manche.frette_arr || !Manche.corde_arr) return false;
    if (!Manche.frette_arr[f] || !Manche.corde_arr[c]) return false;
    var posX = Manche.frette_arr[f].posX;
    var posY = Manche.corde_arr[c].posY;
    if (typeof posX !== 'number' || typeof posY !== 'number') return false;
    divCercle.style.left = (posX - (cercleWidth / 2)) + 'px';
    divCercle.style.top = (posY - (cercleHeight / 2)) + 'px';
    divCercle.style.right = 'auto';
    return true;
  } catch (e) {
    console.warn('⚠️ Erreur positionneCercleFleches:', e);
    return false;
  }
};

/**
 * Place le cercle tournant sur la fondamentale de l'accord affiché.
 * Choisit la fondamentale la plus GRAVE parmi les cases visibles (noteAcc),
 * pour rester cohérent avec l'affichage de l'accord sur le manche.
 */
Ihm_Manche.positionnerCercleFondamentale = function (fondamentale) {
  try {
    if (!fondamentale || typeof Manche === 'undefined' || !Manche.frette_corde_notes_arr) return false;

    var meilleur = null;
    for (var f = 0; f < Manche.nbFrettes; f++) {
      var ligne = Manche.frette_corde_notes_arr[f];
      if (!ligne) continue;
      for (var c = 0; c < Manche.nbCordes; c++) {
        var cellule = ligne[c];
        if (!cellule || cellule.note !== fondamentale) continue;

        var element = document.querySelector('#noteAcc_' + f + '_' + c);
        if (!element || parseFloat(element.style.opacity) < 0.5) continue;

        var midi = (typeof cellule.noteMidi === 'number') ? cellule.noteMidi : (f * 100 + c);
        if (!meilleur || midi < meilleur.midi || (midi === meilleur.midi && f < meilleur.f)) {
          meilleur = { f: f, c: c, midi: midi };
        }
      }
    }

    if (meilleur) {
      return Ihm_Manche.positionneCercleFleches(meilleur.f, meilleur.c, 'noteAcc');
    }

    // Fallback : première occurrence de la fondamentale sur le manche
    for (var f2 = 0; f2 < Manche.nbFrettes; f2++) {
      var ligne2 = Manche.frette_corde_notes_arr[f2];
      if (!ligne2) continue;
      for (var c2 = 0; c2 < Manche.nbCordes; c2++) {
        var cellule2 = ligne2[c2];
        if (cellule2 && cellule2.note === fondamentale) {
          return Ihm_Manche.positionneCercleFleches(f2, c2, 'noteAcc');
        }
      }
    }
    return false;
  } catch (e) {
    console.warn('⚠️ Erreur positionnerCercleFondamentale:', e);
    return false;
  }
};

/**
 * Masque le cercle tournant (remise au repos).
 */
Ihm_Manche.cercles_arrowHide = function () {
  var divCercle = document.querySelector('.flecheCercleCan');
  if (!divCercle) return;
  divCercle.classList.remove('tourneCerclesFleches');
  divCercle.style.top = '-4000px';
  divCercle.style.left = '';
};

/**
 * Met à jour le manche en fonction de l'accord en cours de lecture.
 */
Ihm_Manche.majDuManche = function () {
  console.warn("Ihm_Manche.majDuManche");
  Ihm_Manche.majManche(partoche_arr[accEnCoursDeLecture].fdtal, partoche_arr[accEnCoursDeLecture].numMode);
};

/**
 * Affiche une note sur le manche.
 * @param {strings} note La note à faire ressortir sur le manche.
 */
Ihm_Manche.afficheNote = function (note) {
  //console.warn("Ihm_Manche.afficheNote");
  Ihm_Manche.cacheToutesNotes();
  //
  for (var c = 0; c < Manche.nbCordes; c++) {
    for (var f = 0; f < Manche.nbFrettes; f++) {
      if (Manche.frette_corde_notes_arr[f][c].note === note) {
        //                Ihm_Manche.visuTempo("#note_" + f + "_" + c);
        Ihm_Manche.visuPasTempo("#note_" + f + "_" + c);
      }
    }
  }
};
/**
 * Affiche une note TEMPORAIREMENT sur le manche.
 * @param {strings} note La note à faire ressortir sur le manche.
 */
Ihm_Manche.afficheNoteTempo = function (note) {
  //// // console.log("Ihm_Manche.afficheNoteTempo : " + note);
  Ihm_Manche.cacheToutesNotes();
  //
  for (var c = 0; c < Manche.nbCordes; c++) {
    for (var f = 0; f < Manche.nbFrettes; f++) {
      if (Manche.frette_corde_notes_arr[f][c].note === note) {
        //                Ihm_Manche.visuTempo("#note_" + f + "_" + c);
        Ihm_Manche.visuTempo("#note_" + f + "_" + c);
      }
    }
  }
};

/**
 * Affiche une note TEMPORAIREMENT sur le manche.
 * @param {IDBaliseHTML} div_note La note à faire ressortir sur le manche.
 */
Ihm_Manche.visuTempo = function (div_note) {
  //console.warn("Ihm_Manche.visuTempo");
  document.querySelector(div_note).style.opacity = 1;

  window.setTimeout(function () {
    document.querySelector(div_note).style.opacity = 0.01;
  }, 2000);
};

/**
 * Affiche une note sur le manche.
 * @param {IDBaliseHTML} div_note La note à faire ressortir sur le manche.
 */
Ihm_Manche.visuPasTempo = function (div_note) {
  //    console.warn("Ihm_Manche.visuPasTempo");
  document.querySelector(div_note).style.opacity = 1;
};

/**
 * On éteind toutes les notes du manche
 */
Ihm_Manche.cacheToutesNotes = function () {
  //console.warn("Ihm_Manche.cacheToutesNotes");
  for (var c = 0; c < Manche.nbCordes; c++) {
    for (var f = 0; f < Manche.nbFrettes; f++) {
      document.querySelector("#note_" + f + "_" + c).style.opacity = 0.01;
    }
  }
};

/**
 * On éteind toutes les notes du manche
 */
Ihm_Manche.cacheToutes_ACC_Notes = function () {
  //console.warn("Ihm_Manche.cacheToutesNotes");
  for (var c = 0; c < Manche.nbCordes; c++) {
    for (var f = 0; f < Manche.nbFrettes; f++) {
      document.querySelector("#noteAcc_" + f + "_" + c).style.opacity = 0.01;
    }
  }
};

/**
 * Modification de l'opacité toutes les notes ACCORD sur le manche.
 * Mise en avant Fdtal
 * 
 * @param {float} op   l'opacité des notes. ACCORD
 */
Ihm_Manche.opacityToutesNotesAcc = function (op, acc_arr) {
  acc_arr = acc_arr || Manche.accTrsp;
  // console.warn("Ihm_Manche.opacityToutesNotesAcc");
  var op = op || 0;
  //
  // Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);
  //
  for (var c = 0; c < Manche.nbCordes; c++) {
    for (var f = 0; f < Manche.nbFrettes; f++) {
      for (var i = 0; i < Manche.accTrsp.length; i++) {
        //                if (Manche.frette_corde_notes_arr[f][c].note === Manche.accTrsp[i]) {
        if (Manche.frette_corde_notes_arr[f][c].note === acc_arr[i]) {
          // // console.log(Manche.accTrsp[i]);
          document.querySelector("#noteAcc_" + f + "_" + c).style.opacity = op;
        }
      }

      if (Manche.frette_corde_notes_arr[f][c].note === JoueExo.notes_arr[JoueExo.numExo][0]) {
        // Fdtal
        document.querySelector("#noteAcc_" + f + "_" + c).style.opacity = .5;
      }
    }
  }

};

Ihm_Manche.afficheGamme = function () {
  // // console.log("afficheGamme");
  Ihm_Manche.cacheToutes_Gamme_Notes();
  for (var c = 0; c < Manche.nbCordes; c++) {
    for (var f = 0; f < Manche.nbFrettes; f++) {
      for (var i = 0; i < Manche.lesGammes[Partoche.nbDieze].notes_arr.length; i++) {

        if (Manche.frette_corde_notes_arr[f][c].note === Manche.lesGammes[Partoche.nbDieze].notes_arr[i]) {
          // // console.log(Manche.accTrsp[i]);
          document.querySelector("#noteGamme_" + f + "_" + c).style.opacity = 1;
        }
      }
    }
  }
}

Ihm_Manche.cacheToutes_Gamme_Notes = function () {
  for (var c = 0; c < Manche.nbCordes; c++) {
    for (var f = 0; f < Manche.nbFrettes; f++) {
      document.querySelector("#noteGamme_" + f + "_" + c).style.opacity = 0;
    }
  }
};
Ihm_Manche.clignotage_gamme_Notes = function () {
  var interGamme;
  var hideShow_b = false;
  window.setTimeout(() => {
    window.clearInterval(interGamme);
    Ihm_Manche.cacheToutes_Gamme_Notes();
    tonalite.style.color = "#FFF";
  }, 3000);
  interGamme = window.setInterval(() => {
    if (hideShow_b) {
      Ihm_Manche.cacheToutes_Gamme_Notes();
      tonalite.style.color = "#FFF";
    } else {
      Ihm_Manche.afficheGamme();
      tonalite.style.color = "#0F0";
    }
    hideShow_b = !hideShow_b;
  }, 1000);
}
/**
 * 
 * afficheToutesNotes
 * 
 */
Ihm_Manche.afficheToutesNotes = function () {
  console.warn("Ihm_Manche.afficheToutesNotes");
  for (var c = 0; c < Manche.nbCordes; c++) {
    for (var f = 0; f < Manche.nbFrettes; f++) {
      document.querySelector("#note_" + f + "_" + c).style.opacity = 1;
    }
  }
};

/**
 * 
 * 
 * @param {baliseHTML} note_div la balise HTML à modifier.
 * @param {float} opacity       valeur de la nouvelle opacité
 */
Ihm_Manche.showNote = function (note_div, opacity) {
  //console.warn("Ihm_Manche.showNote");
  // // // console.log(note_div.id + " : %o", note_div);
  document.querySelector("#" + note_div.id).style.opacity = opacity;
};


/*************************************************************************************************************
 * 
 * Calcul de la position du doigt de l'utilisateur, sur le manche.
 * 
 */
Ihm_Manche.calcPosDoigt = function () {

  var dataNoteJouee_arr = [];
  // // console.log("-------------------- Préparation du tableau de toutes les notes valides");
  //
  for (var c = 0; c < Manche.nbCordes; c++) {
    document.querySelector("#unDoigt_" + c).style.display = "none";

    for (var f = 0; f < Manche.nbFrettes; f++) {
      try {
        // ff1 freq plus faible
        var ff1 = Manche.frette_corde_notes_arr[f][c].freq;
        var ff2 = Manche.frette_corde_notes_arr[f + 1][c].freq;

        if (ff1 < Manche.freq_jouee && Manche.freq_jouee <= ff2) {

          var delta_Freq = 1 / ((ff2 - ff1) / (Manche.freq_jouee - ff1));

          // largeur du doigt
          var delta_posX = delta_Freq * (Manche.frette_arr[f + 1].posX - Manche.frette_arr[f].posX) + Manche.frette_arr[f].posX - (Manche.largeurDoigt + 25);

          dataNoteJouee_arr.push({ "c": (c), "f": f, "delta_posX": delta_posX });
        }
      } catch (e) { }
    }


  }
  //
  Ihm_Manche.affPositionNoteJouee(dataNoteJouee_arr);

};


/**
 * Met en évidence la note jouée.
 * 
 * @param {Array} arr : la Corde, la Frete et le Delta Position.
 * arr : { 
 *      "c": laCorde, 
 *      "f": laFrete, 
 *      "delta_posX": la position du doigt sur le manche.
 * }
 *  
 */
Ihm_Manche.affPositionNoteJouee = function (arr) {

  // // console.log("--------------------- Affichage des notes valides");

  for (var i = 0; i < arr.length; i++) {
    //    // // console.log(i + " : f(" + arr[i].f + ")");
    if (arr[i].f) {
      // // console.log("Corde : " + arr[i].c + " fret : " + arr[i].f + " note : " + Manche.frette_corde_notes_arr[arr[i].f][arr[i].c].note);

      document.querySelector("#unDoigt_" + arr[i].c).style.display = "block";

      // on part de la dernière corde...
      document.querySelector("#unDoigt_" + arr[i].c + " span").innerHTML = Manche.noteJouee;
      //

      if (Manche.sens === "right") {
        document.querySelector('#unDoigt_' + arr[i].c).style.right = arr[i].delta_posX + "px";
      } else {
        document.querySelector('#unDoigt_' + arr[i].c).style.left = (arr[i].delta_posX - 0) + "px";
      }
    } else {
      // // // console.log("00 :: Corde : " + arr[i].c + " fret : " + arr[i].f + " note : " + Manche.frette_corde_notes_arr[arr[i].f][arr[i].c].note);

      document.querySelector("#unDoigt_" + arr[i].c).style.display = "block";

      // on part de la dernière corde...
      document.querySelector("#unDoigt_" + arr[i].c + " span").innerHTML = Manche.noteJouee;
      //

      if (Manche.sens === "right") {
        document.querySelector('#unDoigt_' + arr[i].c).style.right = (Manche.frette_arr[0].posX - 25) + "px"; // 
      } else {
        document.querySelector('#unDoigt_' + arr[i].c).style.left = (Manche.frette_arr[0].posX - 25) + "px"; // 
      }

    }
    //Ihm_Manche.visuTempo("#note_" + arr[i].f + "_" + (arr[i].c));
  }
}

Ihm_Manche.cacheNoteJouees = function () {
  for (let c = 0; c < Manche.nbCordes; c++) {
    document.querySelector("#unDoigt_" + c).style.display = "none";
  }
}