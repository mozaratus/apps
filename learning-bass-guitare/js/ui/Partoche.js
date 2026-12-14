//var Partoche.partoche_arr = [];

function Partoche() { }

Partoche.lecturePartoche_b = false;
Partoche.timerId = null;
Partoche.timerMetroId = null;
Partoche.speedPartoche = 0;
Partoche.msDownRangeSpeed_b = false;
Partoche.dureeMetronome = null;
Partoche.accEnCoursDeLecture = 0;
Partoche.numModeSelect = 0;
Partoche.partoche_arr = [];
Partoche.partocheArpeche_arr = [];
Partoche.ecouteResult_arr = [];

/**
 * Les valeurs de démarrage ou pour RAZ.
 */
Partoche.init = function () {
    Partoche.lecturePartoche_b = false;
    Partoche.timerId = null;
    Partoche.timerMetroId = null;
    Partoche.speedPartoche = 2000;
    Partoche.dureeMetronome = Partoche.speedPartoche / 4;
    Partoche.accEnCoursDeLecture = 0;
    Partoche.numModeSelect = 3;
    //
    Partoche.partoche_arr = [];
    Partoche.partoche_arr.length = 0
}

/*

Accords majeurs 7 (M7 ou ▲) 
Accords 7 (7) 
Accords mineurs 7 (m7 ou -7) 
Accords mineurs 7/5b (m7/5b ou Ø) 
Accords diminués (dim ou °)

*/
Partoche.typeAcc_arr = [
    { "num": 0, "mode": "Maj", "notes_arr": ["C", "E", "G"], "interv_arr": [1, 3, 5] },
    { "num": 1, "mode": "min", "notes_arr": ["C", "D#", "G"], "interv_arr": [1, 3, 5] },
    // 3ce Maj et 7ème min
    { "num": 2, "mode": "7", "notes_arr": ["C", "E", "G", "A#"], "interv_arr": [1, 3, 5, 7] },
    // 3ce et 7ème min
    { "num": 3, "mode": "m7", "notes_arr": ["C", "D#", "G", "A#"], "interv_arr": [1, 3, 5, 7] },
    // 3ce Maj et 7ème Maj
    { "num": 4, "mode": "M7", "notes_arr": ["C", "E", "G", "B"], "interv_arr": [1, 3, 5, 7] },
    { "num": 5, "mode": "m7/5b", "notes_arr": ["C", "D#", "F#", "A#"], "interv_arr": [1, 3, 5, 7] },
    { "num": 6, "mode": "5ta M", "notes_arr": ["C", "D", "E", "G", "A"], "interv_arr": [1, 2, 3, 5, 6] },
    { "num": 7, "mode": "5ta m", "notes_arr": ["C", "D#", "F", "G", "A#"], "interv_arr": [1, 3, 4, 5, 7] }
    // { "num": 8, "mode": "gam", "notes_arr": ["C", "D", "E", "F", "G", "A", "B"], "interv_arr": [1, 2, 3, 4, 5, 6, 7] }
];

/**
 * 
 * Clic sur le bouton plus (+) dans l'IHM
 * 
 */
Partoche.before_memorise = function (fdtal, num) {

    LogManager.debug("Menu.pageCourante " + Menu.pageCourante);
    //
    switch (Menu.pageCourante) {
        case 'exoArpege_sec':
            Partoche.memoriseUnSeul(fdtal, num);
            break;
        case 'choixNoteAccord_sec':
            Partoche.memoriseUnSeul(fdtal, num);
            break;
        case 'seq_sec':
            Partoche.memorise(fdtal, num);
            break;
        case 'sauvegarde_sec':

            break;
        case 'audioMicro_sec':

            break;
        default:
            break;
    }
}

Partoche.memoriseUnSeul = function (fdtal, num) {
    Partoche.partocheArpeche_arr = [];
    Partoche.partocheArpeche_arr.length = 0
    // LogManager.debug("fdtal : " + fdtal + " num : " + num);
    Partoche.partocheArpeche_arr.push({ "fdtal": fdtal, "numMode": num });
    //Partoche.affUnSeulAcc();
}

/**
 * Affiche le cadre 'accMemo' contenant un accord sélectionné.
 * 
 * mort
 */
Partoche.affUnSeulAcc = function () {
    var html = "";

    for (var p = 0; p < Partoche.partocheArpeche_arr.length; p++) {
        var notesHtml = "";
        // Partoche.partoche_arr.push({ "fdtal": fdtal, "numMode": num });

        // LogManager.debug("Partoche.partoche_arr[0].fdtal : " + Partoche.partoche_arr[p].fdtal);
        // LogManager.debug("accTrsp : %o", typeAcc_arr[Partoche.partoche_arr[p].numMode].notes_arr);

        html += "<div class='accMemo partoche_" + p + "' data-p='" + p + "' ";
        // html += " onclick='Ihm_Manche.majManche(\"" + Partoche.partocheArpeche_arr[p].fdtal + "\", " + Partoche.partocheArpeche_arr[p].numMode + ")' ";
        html += ">";
        html += "<div class='progress'></div>";

        var n = Partoche.typeAcc_arr[Partoche.partocheArpeche_arr[p].numMode].num;
        html += "<h4 style='background-color:" + Ihm_Manche.couleurFdtalH4[n] +
            "; color:" + Ihm_Manche.borderForDegradeFdtal_arr[n] + ";'>";

        var m = Partoche.typeAcc_arr[Partoche.partocheArpeche_arr[p].numMode];
        html += Partoche.partocheArpeche_arr[p].fdtal + " " + m.mode;
        html += "</h4>";

        html += "<div class='contain'>";
        var accTrsp = AMP.transposage(Partoche.partocheArpeche_arr[p].fdtal, m.notes_arr);

        // LogManager.debug("APTRES accTrsp : %o", accTrsp);

        for (var i = 0; i < accTrsp.length; i++) {
            notesHtml += "<span class='uneNote' "; // cliclic
            //      notesHtml += " onclick='AMP.joueUneNoteNote(\"" + accTrsp[i] + "\")'";
            notesHtml += "style='color:" + Ihm_Manche.couleurDflt_arr[i] + ";'";
            notesHtml += ">" + accTrsp[i] + "</span>";
        }
        html += "<span class='col1'>";
        html += notesHtml;
        html += "</span>";

        // html += "<span class='col2'>";
        // html += "<span class='joueAccord cliclic' ";
        // html += " onclick='AMP.joueAccord_P(" + p + ")'";
        // html += ">Chord<br></span>";

        // html += "<span class='joueAccord arpege cliclic' ";
        // html += " onclick='AMP.joueArPege_P(" + p + ",500)'";
        // html += ">Arpèg<br></span>";
        // html += "</span>";

        html += "<span class='col3'>";
        html += notesHtml;
        html += "</span>";

        html += "</div>";

        // bouton supprimer
        //        html += "<div class='btnDel cliclic' onclick='Partoche.delAccPartoche(" + p + ")'>X</div>";

        html += "</div>";

    }

    accordWork_div.innerHTML = html;
    //
    // Event sur les cadres AccMemo (les acc à jouer dans partoche)
    for (var p = 0; p < Partoche.partocheArpeche_arr.length; p++) {
        document.querySelector(".accMemo .partoche_" + p).addEventListener("click", function () {
            var _p = this.getAttribute("data-p");
            Ihm_Manche.majManche(Partoche.partocheArpeche_arr[_p].fdtal, Partoche.partocheArpeche_arr[_p].numMode);
        });
    }

}


Partoche.memorise = function (fdtal, num) {
    // LogManager.debug("fdtal : " + fdtal + " num : " + num);
    Partoche.partoche_arr.push({ "fdtal": fdtal, "numMode": num });
    Partoche.affPartoche();
}

Partoche.cachePartoche = function () {
    // partoche_div.innerHTML = "";
    seq_sec.style.display = "none";
}

/**
 * Affiche (génère HTML) les acc de la partoche.
 * Puis, lance Partoche.detectionNoteCommune();
 */
Partoche.affPartoche = function () {
    seq_sec.style.display = "block";
    try {
        document.querySelectorAll('.fleche').forEach(function (ele) {
            ele.style.left = "-50px";
        });
    } catch (e) { }

    var html = "<table><tr>";

    if (Partoche.partoche_arr.length) {
        for (var p = 0; p < Partoche.partoche_arr.length; p++) {
            var notesHtml = "";
            // Partoche.partoche_arr.push({ "fdtal": fdtal, "numMode": num });

            // LogManager.debug("Partoche.partoche_arr[0].fdtal : " + Partoche.partoche_arr[p].fdtal);
            // LogManager.debug("accTrsp : %o", typeAcc_arr[Partoche.partoche_arr[p].numMode].notes_arr);

            html += "<td class='accMemo' id='partoche_" + p + "' ";
            html += ">";
            html += "<div class='progress'></div>";

            html += "<h4 style='background-color:" + Ihm_Manche.couleurFdtalH4_arr[Partoche.partoche_arr[p].numMode] + "; color:" +
                Ihm_Manche.borderForDegradeFdtal_arr[Partoche.partoche_arr[p].numMode] + ";'";
            // html += " onclick='Ihm_Manche.majManche(\"" + Partoche.partoche_arr[p].fdtal + "\", " + Partoche.partoche_arr[p].numMode + ", " + p + ")' ";
            html += " class='cliclic' data-p='" + p + "'>";
            html += Partoche.partoche_arr[p].fdtal + " " + Partoche.typeAcc_arr[Partoche.partoche_arr[p].numMode].mode;
            html += "</h4>";



            html += "<div class='contain'>";
            var accTrsp = AMP.transposage(Partoche.partoche_arr[p].fdtal, Partoche.typeAcc_arr[Partoche.partoche_arr[p].numMode].notes_arr);

            // LogManager.debug("APRES accTrsp : %o", accTrsp);

            for (var i = 0; i < accTrsp.length; i++) {
                notesHtml += "<span class='uneNote' ";
                //           notesHtml += " onclick='AMP.joueUneNoteNote(\"" + accTrsp[i] + "\")'";
                notesHtml += "style='color:" + Ihm_Manche.couleurDflt_arr[i] + ";'";
                notesHtml += ">" + accTrsp[i] + "</span>";
            }
            html += "<span class='col1'>";
            html += notesHtml;
            html += "</span>";

            html += "<span class='col2'>";
            html += "<span class='joueAccord cliclic' data-p='" + p + "'";
            // html += " onclick='AMP.joueAccord_P(" + p + ")'";
            html += " ><img src='img/icone/joueAccord.svg' class='cliclic' width='20' height='32'/></span>";
            html += "</span>";


            html += "<span class='col3'>";
            html += notesHtml;
            html += "</span>";

            html += "</div>";

            // bouton supprimer
            // html += "<div class='btnDel cliclic' onclick='Partoche.delAccPartoche(" + p + ")'>X</div>";

            // bouton exo
            // html += "<div class='btnAcc2Exo cliclic' onclick='Ihm_exo.Acc2Exo(" + p + ")'>exo</div>";

            html += "</td>";

        }

        window.setTimeout(function () {
            Partoche.detectionNoteCommuneSouligne();
        }, 500);
    }

    partoche_div.innerHTML = html + "</tr></table>";

    // event
    for (var p = 0; p < Partoche.partoche_arr.length; p++) {
        // clic H4 => majManche
        document.querySelector("#partoche_" + p + " h4").addEventListener("click", function () {
            var _p = this.getAttribute('data-p');
            // RAZ accMemo
            try {
                document.querySelectorAll("td[id^='partoche_']").forEach(function (e) {
                    e.style.borderColor = "#666";
                });
                // Select accMemo
                var acc = document.querySelector("#partoche_" + _p);
                acc.style.borderColor = "#F66";
            } catch (e) { }

            Ihm_Manche.majManche(Partoche.partoche_arr[_p].fdtal, Partoche.partoche_arr[_p].numMode, _p);
        });
        //
        document.querySelector("#partoche_" + p + " .col2 .joueAccord").addEventListener("click", function () {
            var _p = this.getAttribute('data-p');
            AMP.joueAccord_P(_p);
        });
    }


    //    Ihm_Manche.majManche("C", 0)
    document.querySelector("#partoche_div h4").click();
}

/**
 * 
 * Met en évidence avec des triangles, les notes communes à deux accords successifs.
 */
Partoche.detectionNoteCommuneSouligne = function () {
    //
    var accTrspP = AMP.transposage(Partoche.partoche_arr[0].fdtal, Partoche.typeAcc_arr[Partoche.partoche_arr[0].numMode].notes_arr);

    // On parcourt tout le tableau des accords, la partoche quoi.
    for (var p = 1; p < Partoche.partoche_arr.length; p++) {

        // accord précédent
        var accTrspPPrec = accTrspP;
        //
        accTrspP = AMP.transposage(Partoche.partoche_arr[p].fdtal, Partoche.typeAcc_arr[Partoche.partoche_arr[p].numMode].notes_arr);

        // on boucle sur l'accord courant et le précédent
        for (var i = 0; i < accTrspP.length; i++) {
            for (var j = 0; j < accTrspPPrec.length; j++) {

                if (accTrspP[i] === accTrspPPrec[j]) {
                    // .col1 = élément de gauche
                    var quiP = "#partoche_" + p + " .contain .col1 span:nth-child(" + (i + 1) + ")";
                    var leSpanRef = document.querySelector(quiP);
                    leSpanRef.style.borderLeft = "1px solid " + Ihm_Manche.couleurDflt_arr[i];

                    // on selectionne le span correspodant à la note traitée.
                    var quiPP = "#partoche_" + (p - 1) + " .contain .col3 span:nth-child(" + (j + 1) + ")";
                    var leSpanRefPlusUn = document.querySelector(quiPP);
                    leSpanRefPlusUn.style.borderRight = "5px solid " + Ihm_Manche.couleurDflt_arr[i];
                }
            }
        }
    }
}


/**
 * 
 * @param {Int} p : Numéro de l'accord à supprimer du tableau (Array) 
 */
Partoche.delAccPartoche = function (p) {

    LogManager.debug("Partoche.partoche_arr avant Del: %o", Partoche.partoche_arr);
    Partoche.partoche_arr.splice(p, 1);
    LogManager.debug("Partoche.partoche_arr et Après : %o", Partoche.partoche_arr);
    //

    Partoche.affPartoche();
}

Partoche.ecouteStart = function () {
    LogManager.debug("Partoche.ecouteStart");

    for (var nj = 0; nj < Manche.noteJouee_arr.length; nj++) {

        if (Manche.noteJouee_arr[nj].note === Partoche.partoche_arr[Partoche.accEnCoursDeLecture].fdtal) {

            // on mémorise note trouvée
            Partoche.ecouteResult_arr.push({ "a": 0 });

            LogManager.debug("note trouvée");

            break;
        }
    }
    Manche.noteJouee_arr = [];

}

Partoche.ecouteStop = function () {
    Partoche.ecouteResult_arr = [];

    // Ne pas couper le micro globalement ici (nécessaire pour les exos/diapason).
}


/*
Symboles	Code ASCII	Unicode	Description
▲	&#9650;	&#x25b2;	Flèche vers le haut
▴	&#9652;	&#x25b4;	Flèche vers le haut
▶	&#9654;	&#x25b6;	Flèche vers la droite
▸	&#9656;	&#x25b8;	Flèche vers la droite
►	&#9658;	&#x25ba;	Flèche vers la droite
▼	&#9660;	&#x25bc;	Flèche vers le bas
▾	&#9662;	&#x25be;	Flèche vers le bas
◀	&#9664;	&#x25c0;	Flèche vers la gauche
◂	&#9666;	&#x25c2;	Flèche vers la gauche
◄	&#9668;	&#x25c4;	Flèche vers la gauche
*/

