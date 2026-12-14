//---------------------------------
function Ihm_PianoAcc_Bouton() { }

Ihm_PianoAcc_Bouton.btnActif = null;

Ihm_PianoAcc_Bouton.visuPianoLeftBox = false;
Ihm_PianoAcc_Bouton.leftBoxSousManche_b = true;


Ihm_PianoAcc_Bouton.creationBoutonsChoixNotes = function () {
    var html = "";
    //
    // Choix note
    //
    for (var i = Manche.nomNotesDiese_arr.length - 1; i >= 0; i--) {
        // pas de nom pour l'accord
        html += "<button class='choixNote " + "' " +
            "onclick='Ihm_PianoAcc_Bouton.afficheChoixNote(this, \"" + Manche.nomNotesDiese_arr[i] + "\");' " +
            "><span>" + Manche.nomNotesDiese_arr[i] + "</span></button>";
    }
    notes_btns.innerHTML = html;

    //
    // Choix mode
    //
    html = "";
    for (var i = 0; i < Partoche.typeAcc_arr.length; i++) {
        html += "<input type='button' class='choixMode_" + i + " cliclic' ";
        html += " onclick = 'Ihm_PianoAcc_Bouton.before_afficheChoixAcc(this, " + Partoche.typeAcc_arr[i].num + ");' ";

        html += " style='background:linear-gradient(to bottom, " +
            Ihm_Manche.couleurDflt_arr[i] + " 0%, " +
            "#000 30%, " +
            "#000 70%, " +
            "rgba(0,0,0,0.5) 90%, " +
            Ihm_Manche.couleurDflt_arr[i] + " 100%); " +
            " border-color:" + Ihm_Manche.couleurDflt_arr[i] + ";' ";
        html += " value = '" + Partoche.typeAcc_arr[i].mode + "' />&nbsp;&nbsp;";
    }

    mode_btns.innerHTML = html;
}


/**
 * 
 * Positionne les deux pointeurs (sur le piano et sur les btn accord)
 * 
 */
Ihm_PianoAcc_Bouton.activeToucheMarker = function () {
    DebugBox.addHtml("!!!!!   activeToucheMarker");
    //


    // B=1, A#=2, A=3, ... C=12
    Ihm_PianoAcc_Bouton.btnActif = document.querySelector("#notes_btns button:nth-child(" + Manche.tableauPiano[Manche.noteSelect] + ")");


    var posPiano = Ihm_PianoAcc_Bouton.btnActif.getBoundingClientRect();

    var posAccords = document.querySelector(".choixMode_" + Partoche.numModeSelect).getBoundingClientRect();
    // LogManager.debug("posPiano : %o", posPiano)
    // LogManager.debug("posAccords : %o", posAccords)
    //
    var posRefAcc = document.querySelector("#menuAcc").getBoundingClientRect();
    // pos marker2_lb pour les accords
    var centre = posAccords.width / 2;
    document.querySelector("#marker2_lb").style.display = "block";
    document.querySelector("#marker2_lb").style.left = (posAccords.x - posRefAcc.x + centre - 4) + "px";

    // Sous le manche ou à Gauche
    // Positionner en top, mais agit en left, because rotation.
    var markerPianoStyle = document.querySelector("#marker_lb").style;
    markerPianoStyle.display = "block";
    if (!Ihm_PianoAcc_Bouton.leftBoxSousManche_b) {
        var hauteurleftBox = 50; //_hauteurleftBox.style.top;
        //        LogManager.debug("hauteurleftBox " + hauteurleftBox);
        markerPianoStyle.top = (posPiano.y - hauteurleftBox + 4) + "px";

    } else {
        // piano sous le manche
        markerPianoStyle.top = (295 - posPiano.x) + "px";
    }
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
    DebugBox.addHtml("afficheChoixNote_ FX");
    //AMP.choixAccArpARP_b3 = "arpege";
    Manche.noteSelect = note;

    // affiche le cadre Acc, détail... (+)
    try {
        Ihm_PianoAcc_Bouton.afficheChoixAcc(btn);
        DebugBox.addHtml("afficheChoixAcc()");
    } catch (e) {
        DebugBox.addHtmlError("afficheChoixAcc()", e);
    }

    // met à jour le marker sur le piano
    Ihm_PianoAcc_Bouton.btnActif = btn;
    if (btn) {
        Ihm_PianoAcc_Bouton.activeToucheMarker();
    }
}

/**
 * Au click sur un bouton
 * 
 * btn      : le btn cliqué, 
 * numMode  : le mode choisi
 */
Ihm_PianoAcc_Bouton.before_afficheChoixAcc = function (btn, numMode) {
    DebugBox.addHtml("Ihm_PianoAcc_Bouton .before_afficheChoixAcc()");
    Partoche.numModeSelect = numMode;

    // Partoche.memoriseUnSeul(Manche.noteSelect, Partoche.numModeSelect);

    switch (Menu.pageCourante) {
        case 'exoArpege_sec':
            //DebugBox.addHtml("@@@@ Partoche.memoriseUnSeul");
            Partoche.memoriseUnSeul(Manche.noteSelect, Partoche.numModeSelect);

            break;
        case 'choixNoteAccord_sec':
            //Partoche.memoriseUnSeul(Manche.noteSelect, Partoche.numModeSelect);
            break;
        case 'seq_sec':
            break;
        case 'sauvegarde_sec':
            break;
        case 'audioMicro_sec':
            break;
        default:
            break;
    }

    // var vv = AMP.choixAccArpARP_b3;
    // AMP.choixAccArpARP_b3 = "accord";
    //
    DebugBox.addHtml("@@@@ afficheChoixAcc");
    Ihm_PianoAcc_Bouton.afficheChoixAcc(btn);
    //    AMP.choixAccArpARP_b3 = vv;

    /// joue l'accord
    DebugBox.addHtml("@@@@ joue l'accord");
    for (var i = 0; i < Partoche.typeAcc_arr.length; i++) {
        if (Partoche.numModeSelect === Partoche.typeAcc_arr[i].num) {
            AMP.joueLAccord(Partoche.typeAcc_arr[i].notes_arr);
        }
    }

    DebugBox.addHtml("@@@@ activeToucheMarker()");
    Ihm_PianoAcc_Bouton.activeToucheMarker();
}

/***
 * 
 * joue un son
 * btn: le btn cliqué 
 */
Ihm_PianoAcc_Bouton.afficheChoixAcc = function (btn) {
    DebugBox.addHtml("Ihm_PianoAcc_Bouton .afficheChoixAcc()");
    for (var i = 0; i < Partoche.typeAcc_arr.length; i++) {
        if (Partoche.numModeSelect === Partoche.typeAcc_arr[i].num) {
            //partoche_arr[p].numMode
            Manche.afficheAccord({ "arr": Partoche.typeAcc_arr[i].notes_arr, "mode": Partoche.typeAcc_arr[i].mode });
            /*
            switch (AMP.choixAccArpARP_b3) {
                case "arpege":
                    AMP.joueArPege_I(i, 500);
                    break;
                case "accord":
                    AMP.joueLAccord(Partoche.typeAcc_arr[i].notes_arr);
                    break;
                case "none":
                // ben, rien;
            }
            */
            break;
        }
    }

    btnModeActif = btn;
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
        document.querySelector("#menuAcc").style.top = 140 + "px";
        document.querySelector("#menuAcc").style.left = 340 + "px";
        if (Ihm_PianoAcc_Bouton.leftBoxSousManche_b) {
            // sous
            //document.querySelector('#piano_img').style.border = "1px #999 solid";
            document.querySelector("#leftBox").style.top = 130 + "px";
            document.querySelector("#leftBox").style.left = 300 + "px";
        } else {
            // gauche
            //document.querySelector('#piano_img').style.border = "1px #999 solid";
            document.querySelector("#leftBox").style.left = -8 + "px";
        }
    }

    Ihm_PianoAcc_Bouton.visuPianoLeftBox = !Ihm_PianoAcc_Bouton.visuPianoLeftBox;
}