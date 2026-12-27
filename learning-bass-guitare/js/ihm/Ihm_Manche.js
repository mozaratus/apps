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
    var leMain = document.querySelector("#main");
    if (leMain) {
        var rect = leMain.getBoundingClientRect();
        Manche.width = rect.width - 65;
        Manche.width0 = Manche.width;
        console.log('📏 Largeur calculée depuis #main:', Manche.width, 'px');
    } else {
        // Valeur par défaut si #main n'est pas trouvé
        Manche.width = 800;
        Manche.width0 = Manche.width;
        console.log('📏 Largeur par défaut utilisée:', Manche.width, 'px');
    }
}
Ihm_Manche.init = function () {
    try {
        console.log('🎸 Ihm_Manche.init() appelé');
        
        // AJOUT : Initialiser la largeur avant tout
        Ihm_Manche.initWidth();
        console.log('📏 Largeur initialisée:', Manche.width, 'px');
        
        Ihm_Manche.manche_sec = document.querySelector("#manche_sec");
        if (!Ihm_Manche.manche_sec) {
            console.error('❌ #manche_sec non trouvé dans Ihm_Manche.init');
            return;
        }
        
        console.log('✅ #manche_sec trouvé:', Ihm_Manche.manche_sec);
        console.log('📏 Dimensions Manche:', Manche.width, 'x', Manche.height);
        
        // Utiliser des classes CSS au lieu du style inline
        Ihm_Manche.manche_sec.className = 'manche-visible';
        
        // Supprimer tout style inline
        Ihm_Manche.manche_sec.removeAttribute('style');
        
        console.log('✅ Manche configuré:', Ihm_Manche.manche_sec.style.width, 'x', Ihm_Manche.manche_sec.style.height);

        var cc = document.querySelector("#manche_sec .cordeFretDiams_div");
        if (cc) {
            // Utiliser les classes CSS au lieu du style inline
            cc.classList.add('manche-dimensions');
            cc.removeAttribute('style');
        }
        
        //
        Ihm_Manche.flc = document.querySelector(".flecheCan canvas");
        if (Ihm_Manche.flc) {
            // S'assurer que Manche.width est à jour
            var mancheElement = document.querySelector('#manche_sec');
            if (mancheElement) {
                Manche.width = mancheElement.offsetWidth;
                Manche.height = mancheElement.offsetHeight;
                console.log('🎸 Canvas - Largeur:', Manche.width, 'Hauteur:', Manche.height);
            } else {
                console.error('❌ #manche_sec non trouvé pour le canvas');
            }
            
            // Utiliser les classes CSS pour les dimensions
            Ihm_Manche.flc.classList.add('manche-canvas');
            Ihm_Manche.flc.width = Manche.width;
            Ihm_Manche.flc.height = Manche.height;
            Ihm_Manche.flc_ctx = Ihm_Manche.flc.getContext("2d");
            Ihm_Manche.flc_ctx.lineWidth = 2;
            Ihm_Manche.flc_ctx.strokeStyle = "#FFF";
        }
        
        // Réinitialiser divCercle
        Ihm_Manche.divCercle = document.querySelector(".flecheCercleCan");
        if (!Ihm_Manche.divCercle) {
            console.warn('⚠️ Élément .flecheCercleCan non trouvé dans Ihm_Manche.init');
            // Créer l'élément s'il n'existe pas
            const mancheSec = document.getElementById('manche_sec');
            if (mancheSec) {
                Ihm_Manche.divCercle = document.createElement('div');
                Ihm_Manche.divCercle.className = 'flecheCercleCan manche-cercle';
                mancheSec.appendChild(Ihm_Manche.divCercle);
                console.log('✅ Élément .flecheCercleCan créé dynamiquement');
            } else {
                Ihm_Manche.divCercle = null;
                console.warn('⚠️ Conteneur manche_sec non trouvé');
            }
        } else {
            console.log('✅ Élément .flecheCercleCan trouvé');
        }
        
    } catch (error) {
        console.error('❌ Erreur dans Ihm_Manche.init():', error);
    }
}

Ihm_Manche.manche_sec = {}
Ihm_Manche.divCercle = null

Ihm_Manche.dad = null;
Ihm_Manche.div_cordeFretDiams = "#manche_sec .cordeFretDiams_div";
Ihm_Manche.div_notes = "#manche_sec .notes_div";
Ihm_Manche.div_freq = "#manche_sec .freq_div";
Ihm_Manche.div_accNotes = "#manche_sec .notesAcc_div";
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
    "hsl(0, 100%, 54%)", /* rouge */
    "hsl(210, 100%, 77%)", /* bleu */
    "hsl(170, 95%, 57%)", /* vert */
    "hsl(50, 100%, 67%)", /* jaune */
    "hsl(25, 100%, 59%)", /* orange */
    "hsl(250, 100%, 67%)", /* violet */
    "hsl(300, 100%, 52%)", /* rose */
    "hsl(190, 100%, 62%)", /* vert d'eau */
    "hsl(220, 100%, 52%)", /* bleu foncé */
    "hsl(100, 100%, 52%)", /* vert jaune */
    "hsl(140, 0%, 95%)100%"]; /*  */

// Tierce MINEURE : un autre bleu (plus soutenu) que la tierce majeure (couleurDflt_arr[1])
Ihm_Manche.couleurTierceMin = "hsl(228, 90%, 64%)";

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
    "hsl(140, 0%, 95%)100%"]; /*  */

Ihm_Manche.switchBgColorAcc = function (check_b) {
    // var bool = check_b; //.querySelector("input").checked;
    // LogManager.debug(bool);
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
Ihm_Manche.cerclesPos_arrow = function (noteIndex) {
    try {
        // CORRECTION : Utiliser noteIndex si fourni, sinon utiliser bassPartoche_idx
        const currentNoteIndex = noteIndex !== undefined ? noteIndex : JoueExo.bassPartoche_idx;
        
        console.log('🎯 cerclesPos_arrow appelé avec noteIndex:', noteIndex, 'currentNoteIndex:', currentNoteIndex);
        console.log('🎯 État de l\'exercice:', {
            exoAccENCours_arr: JoueExo.exoAccENCours_arr,
            numExo: JoueExo.numExo,
            exoAccENCours_current: JoueExo.exoAccENCours_arr?.[JoueExo.numExo]
        });
        
        // Vérifier que l'exercice est initialisé
        if (!JoueExo.exoAccENCours_arr || !JoueExo.exoAccENCours_arr[JoueExo.numExo] || !JoueExo.exoAccENCours_arr[JoueExo.numExo][currentNoteIndex]) {
            console.log('⚠️ Exercice non initialisé dans cerclesPos_arrow — garde, aucun redémarrage ici');
            return;
        }
        
        // CORRECTION : Utiliser currentNoteIndex (paramètre) au lieu de noteEncours
        var noteIndex = currentNoteIndex;
        
        // LOG : Vérifier quelle note est pointée
        // console.log('🎯 Cercle positionné sur note index:', noteIndex, 'noteEncours:', Ihm_exo.noteEncours);
        
        // Vérifier que la note existe
        if (!JoueExo.exoAccENCours_arr[JoueExo.numExo][noteIndex]) {
            console.warn('⚠️ Note non trouvée à l\'index', noteIndex);
            return;
        }
        
        var f = JoueExo.exoAccENCours_arr[JoueExo.numExo][noteIndex].fret;
        var c = JoueExo.exoAccENCours_arr[JoueExo.numExo][noteIndex].corde;

        // div cercle WH = 90px
        Ihm_Manche.divCercle = document.querySelector(".flecheCercleCan")
        if (!Ihm_Manche.divCercle) {
            console.warn('⚠️ Élément .flecheCercleCan non trouvé dans cerclesPos_arrow');
            return;
        }
        
        // Vérifier que les positions sont disponibles
        if (!Manche.frette_arr || !Manche.frette_arr[f] || !Manche.corde_arr || !Manche.corde_arr[c]) {
            console.warn('⚠️ Positions fret/corde non disponibles pour cerclesPos_arrow');
            return;
        }
        
        // Vérifier que les coordonnées sont valides
        if (typeof Manche.frette_arr[f].posX === 'undefined' || typeof Manche.corde_arr[c].posY === 'undefined') {
            console.warn('⚠️ Coordonnées non définies pour frette=' + f + ' corde=' + c);
            return;
        }
        
        // 🎯 Positionner le cercle (logique mutualisée avec le mode pratique)
        Ihm_Manche.positionneCercleFleches(f, c);
        // Retenu pour reposer le cercle sur la même note après une rotation de l'écran
        Ihm_Manche.idxFleche = noteIndex;
        
        // CORRECTION : Maintenir l'animation pendant l'exercice
        if (JoueExo.play_b && !Ihm_Manche.animationTimer) {
            Ihm_Manche.animationTimer = setInterval(() => {
                if (JoueExo.play_b && Ihm_Manche.divCercle) {
                    // Maintenir la classe d'animation
                    if (!Ihm_Manche.divCercle.classList.contains('tourneCerclesFleches')) {
                        Ihm_Manche.divCercle.classList.add('tourneCerclesFleches');
                    }
                } else {
                    // Arrêter le timer si l'exercice est terminé
                    if (Ihm_Manche.animationTimer) {
                        clearInterval(Ihm_Manche.animationTimer);
                        Ihm_Manche.animationTimer = null;
                    }
                }
            }, 100);
        }
        

        

        
    } catch (error) {
        console.error('❌ Erreur dans cerclesPos_arrow():', error);
    }

}

/**
 * Positionne le cercle de flèches (.flecheCercleCan, 90x90) centré sur la
 * case [fret][corde] du manche, et relance son animation de rotation.
 *
 * Mutualisé entre les exercices (cerclesPos_arrow) et le mode pratique, où le
 * cercle doit suivre la note fondamentale de chaque accord.
 *
 * @param {number} f Numéro de frette
 * @param {number} c Numéro de corde
 * @param {string} [prefixeId='note'] Préfixe de l'id de la case ('note' ou 'noteAcc')
 * @returns {boolean} true si le cercle a été positionné
 */
Ihm_Manche.positionneCercleFleches = function (f, c, prefixeId) {
    try {
        const divCercle = document.querySelector('.flecheCercleCan');
        if (!divCercle) {
            console.warn('⚠️ Élément .flecheCercleCan non trouvé pour le positionnement');
            return false;
        }

        Ihm_Manche.divCercle = divCercle;

        // Toujours visible quand on le positionne (le mode pratique l'utilise)
        divCercle.style.display = '';
        divCercle.style.visibility = 'visible';
        divCercle.style.opacity = '1';
        divCercle.classList.add('tourneCerclesFleches');

        const cercleWidth = 90;
        const cercleHeight = 90;

        // 1) Positionnement précis à partir du cercle de la note affiché
        const mancheElement = document.querySelector('#manche_sec');
        // prefixeId : 'note' (exercices) ou 'noteAcc' (notes d'accord affichées en pratique)
        const noteElement = document.querySelector('#' + (prefixeId || 'note') + '_' + f + '_' + c);
        const cercleNote = noteElement ? noteElement.querySelector('.cercleNote') : null;

        if (cercleNote && mancheElement) {
            const cercleRect = cercleNote.getBoundingClientRect();
            const mancheRect = mancheElement.getBoundingClientRect();

            // Si la note est réellement rendue (largeur > 0), on centre dessus
            if (cercleRect.width > 0 && cercleRect.height > 0) {
                const cercleCenterX = cercleRect.left - mancheRect.left + (cercleRect.width / 2);
                const cercleCenterY = cercleRect.top - mancheRect.top + (cercleRect.height / 2);

                divCercle.style.left = (cercleCenterX - (cercleWidth / 2)) + 'px';
                divCercle.style.top = (cercleCenterY - (cercleHeight / 2)) + 'px';
                divCercle.style.right = 'auto';
                return true;
            }
        }

        // 2) Fallback : coordonnées de la frette et de la corde
        if (!Manche.frette_arr || !Manche.frette_arr[f] ||
            !Manche.corde_arr || !Manche.corde_arr[c] ||
            typeof Manche.frette_arr[f].posX === 'undefined' ||
            typeof Manche.corde_arr[c].posY === 'undefined') {
            console.warn('⚠️ Positions fret/corde non disponibles pour positionner le cercle');
            return false;
        }

        divCercle.style.left = (Manche.frette_arr[f].posX - (cercleWidth / 2) + 13) + 'px';
        divCercle.style.top = (Manche.corde_arr[c].posY - (cercleHeight / 2) + 3) + 'px';
        divCercle.style.right = 'auto';
        return true;

    } catch (error) {
        console.warn('⚠️ Erreur dans positionneCercleFleches():', error);
        return false;
    }
};

/**
 * Active ou non l'audio
 * affiche les flèches autour du cercle
 * "écoute" le micro et initialise Ihm_exo.joueExoFromBassiste_b si première note jouée
 */
Ihm_Manche.timerEcoute5s = 0;
//
Ihm_Manche.cercles_arrowEcouteStart = function () {
    Ihm_Manche.timerEcoute5s = window.setTimeout(() => {
        if (!Ihm_exo.joueExoFromBassiste_b) {
            Ihm_Manche.stopAttenteEcoute();
            // Ne pas couper le micro : l'utilisateur peut mettre plus de 5s pour commencer,
            // et la coupure désactive aussi le diapason + bloque les exos (gate micro).
            if (AudioIN.audioActif_b && !JoueExo.play_b) {
                Ihm_exo.clignoteStopCercleVert();
            }
        }
    }, 5000);

    // LogManager.debug("Ihm_Manche.cercles_arrow");
    //
    if (!AudioIN.audioActif_b) {
        AudioIN.on();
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
                Ihm_exo.joueExoFromBassiste_b = true;
                break;
            }
        }
    }, 1000);
}
Ihm_Manche.stopAttenteEcoute = function () {
    Ihm_Manche.cercles_arrowHide();
    window.clearInterval(Ihm_listeExo.timerCercleStart);
    window.clearInterval(Ihm_Manche.timerCercleFl);
    window.clearTimeout(Ihm_Manche.timerEcoute5s);
}

Ihm_Manche.cercles_arrowHide = function () {
    try {
        // Vérification de sécurité pour éviter l'erreur "Cannot read properties of undefined"
        if (!Ihm_Manche.divCercle) {
            console.warn('⚠️ divCercle non disponible dans cercles_arrowHide');
            return;
        }
        
        // CORRECTION : Ne plus supprimer la classe d'animation pour garder la rotation
        // Ihm_Manche.divCercle.classList.remove('tourneCerclesFleches');
        
        // CORRECTION : Ne jamais cacher le cercle complètement
        // Garder la flèche visible même après l'exercice
        // if (!JoueExo.play_b) {
        //     Ihm_Manche.divCercle.style.top = "-1000px";
        // }
        
        // CORRECTION : Forcer la visibilité de la flèche après l'exercice
        setTimeout(() => {
            if (Ihm_Manche.divCercle && Ihm_Manche.divCercle.style.top === "-1000px") {
                console.log('🔧 Forçage de la visibilité de la flèche après exercice');
                Ihm_Manche.divCercle.style.top = "";
                Ihm_Manche.cerclesPos_arrow();
            }
        }, 100);
    } catch (error) {
        console.warn('⚠️ Erreur dans cercles_arrowHide (ignorée):', error.message);
    }
}

Ihm_Manche.canvas_arrow = function (ctx, fromx, fromy, tox, toy) {
    try {
        // console.log('🎯 Coordonnées reçues:', fromx, fromy, '→', tox, toy);
        
        const distance = Math.sqrt(Math.pow(tox - fromx, 2) + Math.pow(toy - fromy, 2));
        const angle = Math.atan2(toy - fromy, tox - fromx);
        
        const noteRadius = 12.5;
        
        // Départ juste au bord extérieur du cercle source (très proche)
        const startDistance = noteRadius + 0.5;
        let startX = fromx;
        let startY = fromy;
        if (distance > Math.max(0, startDistance)) {
            startX = fromx + Math.cos(angle) * startDistance;
            startY = fromy + Math.sin(angle) * startDistance;
        }
        
        // Arrivée suffisamment avant la note cible pour que la pointe ne passe pas dessous
        const stopDistance = noteRadius + 12;
        let endX = tox;
        let endY = toy;
        if (distance > stopDistance) {
            endX = tox - Math.cos(angle) * stopDistance;
            endY = toy - Math.sin(angle) * stopDistance;
        }
        
        // Si même corde, aligner strictement sur la corde en utilisant la posY réelle de la corde
        const sameString = Math.abs(fromy - toy) <= 6;
        if (sameString && Array.isArray(Manche.corde_arr) && Manche.corde_arr.length > 0) {
            // Trouver la posY de corde la plus proche
            let yAligned = fromy;
            let minDiff = Infinity;
            for (let i = 0; i < Manche.corde_arr.length; i++) {
                const y = Manche.corde_arr[i].posY;
                const d = Math.abs(y - fromy);
                if (d < minDiff) { minDiff = d; yAligned = y; }
            }
            startY = yAligned;
            endY = yAligned;
            console.log('🎯 Même corde détectée, alignement strict sur posY corde:', yAligned);
        }
        
        ctx.save();
        try {
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2.5;

            // Dessiner la ligne principale
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(endX, endY);
            ctx.stroke();

            // Pointe de flèche
            const headlen = 12;
            const ac1 = headlen * Math.cos(angle - Math.PI / 6);
            const as1 = headlen * Math.sin(angle - Math.PI / 6);
            const ac2 = headlen * Math.cos(angle + Math.PI / 6);
            const as2 = headlen * Math.sin(angle + Math.PI / 6);
            ctx.beginPath();
            ctx.moveTo(endX, endY);
            ctx.lineTo(endX - ac1, endY - as1);
            ctx.moveTo(endX, endY);
            ctx.lineTo(endX - ac2, endY - as2);
            ctx.stroke();
        } finally {
            ctx.restore();
        }
        
        // console.log('🎯 Flèche dessinée: départ=(' + startX + ',' + startY + ') arrivée=(' + endX + ',' + endY + ')');
    } catch (error) {
        console.error('❌ Erreur dans canvas_arrow:', error);
    }
}

/**
 * Dessine lesfrettes sur le Manche.
 */
Ihm_Manche.dessinFrettes = function () {


    var cordeFretDiams = document.querySelector(Ihm_Manche.div_cordeFretDiams);

    var html = "";

    // Récupérer la largeur réelle du manche
    var mancheElement = document.querySelector('#manche_sec');
    if (mancheElement) {
        Manche.width = mancheElement.offsetWidth;
        console.log('🎸 Largeur réelle du manche:', Manche.width, 'px');
    }

    var largeurMoyFret = Math.round(Manche.width / Manche.nbFrettes);
    Manche.largeurDoigt = (Manche.width / Manche.nbFrettes) / 2;
    //LogManager.debug("largeurMoyFret : " + largeurMoyFret);

    // création des frettes
    for (var f = 0; f < Manche.nbFrettes; f++) {

        var max = 1.4;
        var min = max - 1.05;
        var k = max - min * (f + 1) / Manche.nbFrettes;
        // LogManager.debug("k : " + k);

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
            posY = Manche.height + 10;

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

    //// LogManager.debug("nomInstrument " + nomInstrument);
    if (Manche.nomInstrument !== "choixIns_V") {

        // création des diams
        for (var d = 1; d < Manche.posDiams_arr.length; d++) {

            if (Manche.posDiams_arr[d] < Manche.nbFrettes) {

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

    // S'assurer que Manche.width est à jour
    var mancheElement = document.querySelector('#manche_sec');
    if (mancheElement) {
        Manche.width = mancheElement.offsetWidth;
        console.log('🎸 Largeur du manche pour les cordes:', Manche.width, 'px');
    }

    // création des cordes
    console.log('🎸 Manche.nbCordes:', Manche.nbCordes);
    console.log('🎸 Manche.width:', Manche.width);
    
    // Valeur par défaut si nbCordes n'est pas défini
    if (!Manche.nbCordes) {
        Manche.nbCordes = 4; // Valeur par défaut pour une basse 4 cordes
        console.log('🎸 Manche.nbCordes défini par défaut:', Manche.nbCordes);
    }
    
    for (var c = 0; c < Manche.nbCordes; c++) {
        //// LogManager.debug("Corde : " + c);

        Manche.corde_arr[c] = {};
        // un tableau pour les cases de cette ligne
        Manche.corde_arr[c].case = [];
        // Position X de la corde (centre du manche)
        Manche.corde_arr[c].posX = Math.ceil(Manche.width / 2);

        html += "\n<div id='corde_" + c + "' ";
        // epaisseur de la corde et couleur
        console.log('🎸 Manche.grosseCordeEnHaut_b:', Manche.grosseCordeEnHaut_b);
        
        // Valeur par défaut si grosseCordeEnHaut_b n'est pas défini
        if (typeof Manche.grosseCordeEnHaut_b === 'undefined') {
            Manche.grosseCordeEnHaut_b = false; // Corde la plus grosse en bas par défaut
            console.log('🎸 Manche.grosseCordeEnHaut_b défini par défaut:', Manche.grosseCordeEnHaut_b);
        }
        
        if (Manche.grosseCordeEnHaut_b) {
            html += "style='height:" + (Manche.nbCordes - c) + "px; ";
        } else {
            html += "style='height:" + (c + 1) + "px; ";
        }

        // Seuls height et top sont posés en inline : l'aspect de la corde vient de manche.css

        var posY = Math.ceil(c * (Manche.height / (Manche.nbCordes - 1) - 4) + 4);
        Manche.corde_arr[c].posY = posY;
        html += "top:" + posY + "px;'";
        html += ">";

        // Sécurisation : vérifier que la note existe
        if (Manche.frette_corde_notes_arr && Manche.frette_corde_notes_arr[0] && Manche.frette_corde_notes_arr[0][c] && Manche.frette_corde_notes_arr[0][c].note) {
            html += "<span class='nomNote'>" + Manche.frette_corde_notes_arr[0][c].note + "</span>";
        } else {
            html += "<span class='nomNote'>?</span>";
        }
        html += "</div>";

    }
    // 🚫 SUPPRIMÉ : Anciens éléments blinkDoigt qui ne sont plus utilisés
    // for (var c = 0; c < Manche.nbCordes; c++) {
    //     html += "<div class='blinkDoigt' id='unDoigt_" + c + "'>" +
    //         "<span></span>" +
    //         "</div>";
    // }
    //
    cordeFretDiams.innerHTML += html;
    console.log('🎸 Cordes créées:', Manche.nbCordes, 'cordes');
    console.log('🎸 HTML des cordes:', html.substring(0, 200) + '...');
    // 🚫 SUPPRIMÉ : Positionnement des anciens éléments blinkDoigt
    // for (var c = 0; c < Manche.nbCordes; c++) {
    //     var doigtElem = document.querySelector("#unDoigt_" + c);
    //     if (doigtElem) {
    //         doigtElem.style.top = (Manche.corde_arr[c].posY - 15) + "px";
    //     }
    // }

    // if (!Manche.largeurDoigt) {
    //     var bbox = document.querySelector("#unDoigt_0");
    //     var box = bbox.getBoundingClientRect();
    //     Manche.largeurDoigt = box.width;
    // }

};

Ihm_Manche.ptiMancheShow = function () {
    try {
        Manche.nbFrettes = 13;
        
        var manche_sec = document.querySelector("#manche_sec");
        if (!manche_sec) {
            console.error('❌ #manche_sec non trouvé');
            return;
        }
        
        manche_sec.style.zIndex = 10000;
        manche_sec.style.left = "auto";
        manche_sec.style.display = "block"; // S'assurer qu'il est visible

        var statusRightBox = document.querySelector("#statusRightBox");
        if (!statusRightBox) {
            console.error('❌ #statusRightBox non trouvé');
            return;
        }
        
        var ww = statusRightBox.getBoundingClientRect();
        
        manche_sec.style.right = -(ww.width + 30) + "px";
        Manche.width = Manche.width0 - ww.width;

        reDessineManche(); //0);
        Ihm_Manche.creeNotesEtAcc();
        
    } catch (error) {
        console.error('❌ Erreur dans ptiMancheShow():', error);
    }
}
Ihm_Manche.ptiMancheHide = function () {
    // cache
    Manche.nbFrettes = 16;
    Ihm_Manche.manche_sec.style.zIndex = 10;
    Ihm_Manche.manche_sec.style.right = "auto";
    Ihm_Manche.manche_sec.style.left = "25px";
    Manche.width = Manche.width0;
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
    try {
        detailAccord_div.style.display = "none";
    } catch (error) { }
}
Ihm_Manche.modeDetailAccShow = function () {
    try {
        detailAccord_div.style.display = "block";
    } catch (error) { }
}
Ihm_Manche.affDetailAcc = function () {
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
    // html += "   onclick='AMP.joueAccord_P(0)'";
    html += " ><img src='img/icone/joueAccord.svg' class='cliclic' width='20' height='32'/></span>";

    html += " <span class='joueAccord arpege cliclic' ";
    // html += "   onclick='AMP.joueArPege_P(0,500)'";
    html += " ><img src='img/icone/joueArpege.svg' class='cliclic' width='40' height='32'/></span>";
    html += "</span>";

    // html += "<span class='pour_seq_sec valid cliclic' ";
    // html += " onclick = 'Partoche.before_memorise(\"" + Manche.accTrsp[0] + "\", " + Partoche.typeAcc_arr[Partoche.numModeSelect].num + ");' ";
    // html += " /> + </span>";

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

Ihm_Manche.affDetailAccExo = function () {
    return;
    if (JoueExo.exoAccENCours_arr[JoueExo.numExo].length) {
        var html = "";
        // Aff Récap Fondamentale et accord
        html += "<div id='affModeDetail' " +
            "class='detailAccord pour_seq_sec pour_exoArpege_sec pour_choixNoteAccord_sec' ><b>" +
            JoueExo.exoAccENCours_arr[JoueExo.numExo][0].note + "</b>"; // + " " + Partoche.typeAcc_arr[Partoche.numModeSelect].mode + "<br />";

        for (var i = 1; i < JoueExo.exoAccENCours_arr[JoueExo.numExo].length; i++) {
            var interv = 0; //Partoche.typeAcc_arr[Partoche.numModeSelect].interv_arr[i];
            html += "<span>";
            html += "<span>&nbsp;" + JoueExo.exoAccENCours_arr[JoueExo.numExo][i].note;
            html += "</span>";
        }

        html += "</div>";

        detailAccord_div.innerHTML = html;

        detailAccord_div.style.background = "linear-gradient(to bottom, " +
            Ihm_Manche.couleurDflt_arr[8] + " 0%, " +
            Ihm_Manche.couleurDflt_arr[8] + " 36%, " +
            "#000 90%, " +
            Ihm_Manche.couleurDflt_arr[8] + " 100%)";
    }
};

/**
 * 
 * Positionne les notes à la construction du manche
 * 
 */
Ihm_Manche.creeNotesEtAcc = function () {
    console.time('[PERF][creeNotesEtAcc] total');
    // CORRECTION : S'assurer que Manche.frette_arr est initialisé
    if (!Manche.frette_arr || Manche.frette_arr.length === 0) {
        console.time('[PERF][creeNotesEtAcc] dessinFrettes');
        console.log('🔧 Manche.frette_arr non initialisé, appel de dessinFrettes()');
        Ihm_Manche.dessinFrettes();
        console.timeEnd('[PERF][creeNotesEtAcc] dessinFrettes');
    }

    
    // Vérifier que les notes sont disponibles
    if (!Manche.frette_corde_notes_arr || !Manche.frette_corde_notes_arr[0] || !Manche.frette_corde_notes_arr[0][0]) {
        if (!Ihm_Manche.creeNotesEtAcc._regenTried) {
            console.warn('⚠️ Manche.frette_corde_notes_arr non prêt, tentative unique de régénération...');
            Ihm_Manche.creeNotesEtAcc._regenTried = true;
            // Essayer de régénérer les notes une seule fois, sans boucle
            console.time('[PERF][creeNotesEtAcc] regen notes');
            if (typeof Ihm_ChIC !== 'undefined' && typeof Ihm_ChIC.swap4_5C === 'function') {
                Ihm_ChIC.swap4_5C(Manche.nomInstrument || 'choixIns_B4');
            } else if (typeof Ihm_ChoixInstruCordes !== 'undefined' && typeof Ihm_ChoixInstruCordes.generateNotes === 'function') {
                Ihm_ChoixInstruCordes.generateNotes(Manche.nomInstrument || 'choixIns_B4');
            } else if (typeof Manche !== 'undefined' && typeof Manche.generateNotes === 'function') {
                Manche.generateNotes();
            }
            console.timeEnd('[PERF][creeNotesEtAcc] regen notes');
        }
        console.timeEnd('[PERF][creeNotesEtAcc] total');
        return; // Sortir proprement; l'appelant réessaiera plus tard via un flux valide
    }
    
    var notes_div = document.querySelector(Ihm_Manche.div_notes);
    var accNotes_div = document.querySelector(Ihm_Manche.div_accNotes);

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

    //reset event
    if (!Ihm_Manche.premierPassageEvent_b) {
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
                    // + "onmouseover='Ihm_Manche.showNote(this, 1);' "
                    // + "onmouseout='Ihm_Manche.showNote(this, 0.01);' ";
                    // html += " onmousedown='Manche.mouseDwnUneNote(\"" + Manche.frette_corde_notes_arr[f][c].note + "\", " + f + "," + c + ")' ";
                    // html += " onmousedown='Manche.clickUneNote(\"" + Manche.frette_corde_notes_arr[f][c].note + "\", " + f + "," + c + ")' ";
                    // html += " onmousemove='Manche.clickBougeNote(\"" + Manche.frette_corde_notes_arr[f][c].note + "\", " + f + "," + c + ")' ";
                }

                html += "style='opacity:0; top:" + (Manche.corde_arr[c] && Manche.corde_arr[c].posY ? Manche.corde_arr[c].posY - 10 : 0) + "px; ";
                //            html += sens + ":" + (Manche.frette_arr[f].posX - marge_frete_doigt) + "px; ";

                // on positionne et dimensionne la zone réactive à la souris.
                if (!f) {
                    if (Manche.frette_arr[f] && Number.isFinite(Manche.frette_arr[f].posX)) {
                        html += Manche.sens + ":" + (Manche.frette_arr[f].posX - 25) + "px; ";
                    } else {
                        // console.warn('⚠️ Manche.frette_arr[' + f + '] ou posX non défini');
                        html += Manche.sens + ":0px; ";
                    }
                } else {
                    if (Manche.frette_arr[f] && Manche.frette_arr[f].posX && Manche.frette_arr[f - 1] && Manche.frette_arr[f - 1].posX) {
                        if (Manche.sens === "right") { // inverse du musicien.
                            html += Manche.sens + ":" + (Manche.frette_arr[f - 1].posX) + "px; ";
                        } else {
                            html += Manche.sens + ":" + (Manche.frette_arr[f - 1].posX) + "px; ";
                        }
                        html += " height:25px;  width:" + (Manche.frette_arr[f].posX - Manche.frette_arr[f - 1].posX) + "px; ";
                    } else {
                        // console.warn('⚠️ Manche.frette_arr[' + f + '] ou Manche.frette_arr[' + (f-1) + '] non défini');
                        html += Manche.sens + ":0px; height:25px; width:50px; ";
                    }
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
                if (Manche.frette_corde_notes_arr && Manche.frette_corde_notes_arr[f] && Manche.frette_corde_notes_arr[f][c] && typeof Manche.frette_corde_notes_arr[f][c].note !== 'undefined') {
                    html += Manche.frette_corde_notes_arr[f][c].note;
                } else {
                    html += '?';
                }
                // }
                html += "   </span>";
                html += "</span>";
                html += "</div>";

            }
        }
        return html;
    }

    console.time('[PERF][creeNotesEtAcc] build HTML notes');
    notes_div.innerHTML = misEnPlaceHTML("note");
    accNotes_div.innerHTML = misEnPlaceHTML("noteAcc");
    console.timeEnd('[PERF][creeNotesEtAcc] build HTML notes');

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
        }
    }

    Ihm_Manche.premierPassageEvent_b = false;
    // }

    // CORRECTION : Positionner les cercles APRÈS que les notes soient créées
    setTimeout(() => {
        console.time('[PERF][creeNotesEtAcc] cerclesPos_arrow');
        
        // 🎯 PROTECTION : Ne pas appeler cerclesPos_arrow si pas d'exercice actif
        if (typeof Ihm_Manche.cerclesPos_arrow === 'function' && 
            typeof JoueExo !== 'undefined' && 
            JoueExo.exoAccENCours_arr && 
            JoueExo.exoAccENCours_arr[JoueExo.numExo] && 
            JoueExo.exoAccENCours_arr[JoueExo.numExo].length > 0) {
            Ihm_Manche.cerclesPos_arrow();
        } else {
            console.log('🔍 cerclesPos_arrow ignoré - exercice non actif');
        }
        console.timeEnd('[PERF][creeNotesEtAcc] cerclesPos_arrow');

        // Tracer la flèche 0→1 dès l'affichage de la page exo, en même temps
        try {
            // 🎯 PROTECTION : Ne pas appeler majCerclesManche si pas d'exercice actif
            if (typeof JoueExo !== 'undefined' && 
                typeof JoueExo.majCerclesManche === 'function' &&
                JoueExo.exoAccENCours_arr && 
                JoueExo.exoAccENCours_arr[JoueExo.numExo] && 
                JoueExo.exoAccENCours_arr[JoueExo.numExo].length > 0) {
                JoueExo.majCerclesManche();
            } else {
                console.log('🔍 majCerclesManche ignoré - exercice non actif');
            }
            if (Ihm_Manche && Ihm_Manche.posNotePourFl_arr && Ihm_Manche.posNotePourFl_arr.length >= 2 && Ihm_Manche.flc_ctx && Ihm_Manche.flc) {
                const a = Ihm_Manche.posNotePourFl_arr[0];
                const b = Ihm_Manche.posNotePourFl_arr[1];
                const rEl = document.querySelector('#manche_sec');
                const r = rEl && typeof rEl.getBoundingClientRect === 'function' ? rEl.getBoundingClientRect() : null;
                if (a && b && r) {
                    Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);
                    Ihm_Manche.flc_ctx.beginPath();
                    Ihm_Manche.canvas_arrow(Ihm_Manche.flc_ctx, a.x - r.x, a.y - r.y, b.x - r.x, b.y - r.y);
                    Ihm_Manche.flc_ctx.stroke();
                    console.log('✅ Flèche init (creeNotesEtAcc) tracée 0→1');
                }
            } else {
                console.warn('⚠️ Flèche init (creeNotesEtAcc): positions/canvas indisponibles');
            }
        } catch (_e) { }

        console.timeEnd('[PERF][creeNotesEtAcc] total');
    }, 200); // Délai augmenté pour s'assurer que tout est initialisé

    document.querySelectorAll('.doigt').forEach(function (e) {
        //LogManager.debug("e : %o", e);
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

    // document.querySelectorAll("td[id^='partoche_']").forEach(element => {
    //     element.style.borderColor = "#666";
    // });
};

/**
 * Met à jour le manche en fonction de l'accord en cours de lecture.
 */
Ihm_Manche.majDuManche = function () {
    Ihm_Manche.majManche(partoche_arr[accEnCoursDeLecture].fdtal, partoche_arr[accEnCoursDeLecture].numMode);
};

/**
 * Affiche une note sur le manche.
 * @param {strings} note La note à faire ressortir sur le manche.
 */
Ihm_Manche.afficheNote = function (note) {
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
    document.querySelector(div_note).style.opacity = 1;
};

/**
 * On éteind toutes les notes du manche
 */
Ihm_Manche.cacheToutesNotes = function () {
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
    var op = op || 0;
    var ppp = 0;
    //
    Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);
    //
    for (var c = 0; c < Manche.nbCordes; c++) {
        for (var f = 0; f < Manche.nbFrettes; f++) {
            for (var i = 0; i < Manche.accTrsp.length; i++) {
                //                if (Manche.frette_corde_notes_arr[f][c].note === Manche.accTrsp[i]) {
                if (Manche.frette_corde_notes_arr[f][c].note === acc_arr[i]) {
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



/**
 * 
 * afficheToutesNotes
 * 
 */
Ihm_Manche.afficheToutesNotes = function () {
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
    document.querySelector("#" + note_div.id).style.opacity = opacity;
};


/*************************************************************************************************************
 * 
 * Calcul de la position du doigt de l'utilisateur, sur le manche.
 * 
 */
Ihm_Manche.calcPosDoigt = function () {

    var dataNoteJouee_arr = [];
    //
    for (var c = 0; c < Manche.nbCordes; c++) {
        var doigtElem = document.querySelector("#unDoigt_" + c);
        if (doigtElem) {
            doigtElem.style.display = "none";
        }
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
// 🚫 FONCTION VIDE : Ancienne fonction affPositionNoteJouee (blinkDoigt supprimés)
Ihm_Manche.affPositionNoteJouee = function (arr) {
    // 🎯 Fonction laissée vide pour éviter les erreurs
    // Les blinkDoigt ont été supprimés du système
    console.log('🔍 affPositionNoteJouee appelée mais blinkDoigt supprimés');
    return;
}

// 🚫 FONCTION VIDE : Ancienne fonction cacheNoteJouees (blinkDoigt supprimés)
Ihm_Manche.cacheNoteJouees = function () {
    // 🎯 Fonction laissée vide pour éviter les erreurs
    // Les blinkDoigt ont été supprimés du système
    console.log('🔍 cacheNoteJouees appelée mais blinkDoigt supprimés');
    return;
}

/**
 * Recalcule les positions quand la fenêtre est redimensionnée
 */
Ihm_Manche.handleResize = function () {
    console.log('🔄 Redimensionnement détecté, recalcul des positions...');
    
    // Éviter les appels multiples
    if (Ihm_Manche.resizeInProgress) {
        console.log('⏳ Redimensionnement déjà en cours, ignoré');
        Ihm_Manche.resizePending = true;
        return;
    }
    
    Ihm_Manche.resizeInProgress = true;
    
    // Recalculer la largeur du manche
    var mancheElement = document.querySelector('#manche_sec');
    if (mancheElement) {
        Manche.width = mancheElement.offsetWidth;
        console.log('🎸 Nouvelle largeur du manche:', Manche.width, 'px');
        
        // CORRECTION : Utiliser reDessineManche() qui gère tout le processus
        if (typeof reDessineManche === 'function') {
            console.log('🎸 Appel de reDessineManche() pour redimensionnement...');
            reDessineManche();
            
            // Réinitialiser le flag après un délai
            setTimeout(() => {
                Ihm_Manche.finishResize();
                console.log('✅ Redimensionnement terminé');
            }, 500);
        } else {
            // Fallback : processus manuel
            console.log('🎸 Processus manuel de redimensionnement...');
            
            // Vider TOUS les conteneurs existants
            var cordeFretDiams = document.querySelector(Ihm_Manche.div_cordeFretDiams);
            var notesDiv = document.querySelector(Ihm_Manche.div_notes);
            var notesAccDiv = document.querySelector(Ihm_Manche.div_accNotes);
            
            if (cordeFretDiams) {
                cordeFretDiams.innerHTML = '';
            }
            if (notesDiv) {
                notesDiv.innerHTML = '';
            }
            if (notesAccDiv) {
                notesAccDiv.innerHTML = '';
            }
            
            // CORRECTION : Recalculer les positions des frettes et cordes
            Ihm_Manche.dessinFrettes();
            Ihm_Manche.dessinCordes();
            
            // CORRECTION : Forcer la régénération des notes
            if (typeof Ihm_ChoixInstruCordes !== 'undefined' && typeof Ihm_ChoixInstruCordes.generateNotes === 'function') {
                console.log('🎸 Régénération des notes...');
                Ihm_ChoixInstruCordes.generateNotes(Manche.nomInstrument);
                
                // Attendre que les notes soient générées
                setTimeout(() => {
                    Ihm_Manche.creeNotesEtAcc();
                    Ihm_Manche.finishResize();
                    console.log('✅ Redimensionnement terminé');
                }, 300);
            } else {
                // Fallback direct
                Ihm_Manche.creeNotesEtAcc();
                Ihm_Manche.finishResize();
                console.log('✅ Redimensionnement terminé (fallback)');
            }
        }
        
    } else {
        console.error('❌ #manche_sec non trouvé lors du redimensionnement');
        Ihm_Manche.finishResize();
    }
}

Ihm_Manche.finishResize = function () {
    Ihm_Manche.resizeInProgress = false;
    if (Ihm_Manche.resizePending) {
        Ihm_Manche.resizePending = false;
        setTimeout(() => Ihm_Manche.handleResize(), 50);
    }
};
