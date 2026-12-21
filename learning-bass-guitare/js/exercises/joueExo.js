//-----------------------------------------------------
//                   EXOSs
//
function JoueExo() { }

JoueExo.play_b = false;
JoueExo.timerPlay_id = null;
JoueExo.speed = null;
JoueExo.speedBpm = 120;
//
JoueExo.modeReactUserError = "countError";
//JoueExo.modeReactUserError = "repeat";
JoueExo.nbError = 0;
JoueExo.countRepeat = 0;

// CORRECTION : Variable unique pour le nombre de coups de l'exercice
// Cette variable remplace toutes les autres variables de comptage
JoueExo.totalCoupExo = 0;

// CORRECTION : Unifier niveau et difficulté - utiliser seulement "niveau"
JoueExo.niveau = 0; // Remplace numDiff et niv
JoueExo.numExo = 0;

//
JoueExo.notesBienJouees = 0;
JoueExo.notesMalJouees = 0;

// CORRECTION : Supprimer les variables redondantes
// JoueExo.totalNotesAJouer = 0; // SUPPRIMÉ - remplacé par totalCoupExo
// JoueExo.totalNotesAccExo = 0; // SUPPRIMÉ - remplacé par totalCoupExo
// JoueExo.totalNotesSeq = 0; // SUPPRIMÉ - remplacé par totalCoupExo
// JoueExo.nbRepeat = 2; // SUPPRIMÉ - calculé dynamiquement selon le niveau

/**
 * Libellés traduits (recalculés à chaque lecture pour suivre la langue courante)
 */
JoueExo.trTexte = function (path) {
    const lm = window.LanguageManager;
    if (!lm || !lm.texts) return null;
    const langs = [lm.currentLanguage, lm.fallbackLanguage, 'fr'];
    for (const lang of langs) {
        let v = lm.texts[lang];
        for (const k of path) v = (v && typeof v === 'object') ? v[k] : undefined;
        if (typeof v === 'string') return v;
    }
    return null;
};
/** Nom d'exercice traduit (le champ "nom" reste la clé interne, ex. mode d'accord) */
JoueExo.nomTraduit = function (nom) {
    if (typeof nom !== 'string' || nom.trim().startsWith('<')) return nom;
    return JoueExo.trTexte(['exercises', 'names', nom.trim()]) || nom;
};
/** Version courte du détail d'un nom d'exercice (ex. "min.", "Penta mineure") */
JoueExo.nomCourt = function (nom) {
    if (typeof nom !== 'string') return null;
    return JoueExo.trTexte(['exercises', 'namesShort', nom.trim()]);
};
JoueExo.typeExo_arr = [
    { get lbl() { return JoueExo.trTexte(['exercises', 'technique']) || ''; }, unicode: "&#9817;" /* 23 pion */ },
    { get lbl() { return JoueExo.trTexte(['exercises', 'harmonic']) || ''; }, unicode: "&#9813;" /* 19) reine */ },
    { get lbl() { return JoueExo.trTexte(['exercises', 'tech']) || ''; }, unicode: "&#9815;" /* 21)fou */ },
    { get lbl() { return JoueExo.trTexte(['exercises', 'top']) || ''; }, unicode: "&#9812;" /* 18)roi */ },
    { get lbl() { return JoueExo.trTexte(['exercises', 'scale']) || ''; }, unicode: "&#9814;" /* tour */ }
];
//
// { "num": 0, "mode": "Maj", "notes_arr": ["C", "E", "G"], "interv_arr": [1, 3, 5] },
// { "num": 1, "mode": "min", "notes_arr": ["C", "D#", "G"], "interv_arr": [1, 3, 5] },
// // 3ce Maj et 7ème min
// { "num": 2, "mode": "7", "notes_arr": ["C", "E", "G", "A#"], "interv_arr": [1, 3, 5, 7] },
// // 3ce et 7ème min
// { "num": 3, "mode": "m7", "notes_arr": ["C", "D#", "G", "A#"], "interv_arr": [1, 3, 5, 7] },
// // 3ce Maj et 7ème Maj
// { "num": 4, "mode": "M7", "notes_arr": ["C", "E", "G", "B"], "interv_arr": [1, 3, 5, 7] },
// { "num": 5, "mode": "m7/5b", "notes_arr": ["C", "D#", "F#", "A#"], "interv_arr": [1, 3, 5, 7] },
// { "num": 6, "mode": "5ta M", "notes_arr": ["C", "D", "E", "G", "A"], "interv_arr": [1, 2, 3, 5, 6] },
// { "num": 7, "mode": "5ta m", "notes_arr": ["C", "D#", "F", "G", "A#"], "interv_arr": [1, 3, 4, 5, 7] }

//
var imgHaltere = "<img src='img/haletre.png'/>";
JoueExo.exoSTest = [
    //  notes_arr: ["G1", "E2", "F#2", "G2", "G1", "B2", "C2"], "rythme": 0, "typeExo": 0 
    { "nom": "apas", notes_arr: ["G1", "B1", "D2", "F2"], "rythme": 1, "typeExo": 1 },
    // l'exo ZERO [0], au dessus, n'est pas utilisé...
    // M
    // {
    //     "nom": "Maj",
    //     notes_arr: ["G1", "B1", "D2", "B1"],
    //     "rythme": 0,
    //     "typeExo": 1,
    //     partoche: [
    //         { "fdtal": "G", "numMode": 0 },
    //         { "fdtal": "C", "numMode": 0 },
    //         { "fdtal": "G", "numMode": 0 },
    //         { "fdtal": "F", "numMode": 0 }
    //     ]
    // },
    // // m
    // {
    //     "nom": "min", notes_arr: ["G1", "A#1", "D2", "A#1"], "rythme": 1, "typeExo": 1,
    //     partoche: [
    //         { "fdtal": "D", "numMode": 1 },
    //         { "fdtal": "F", "numMode": 1 },
    //         { "fdtal": "A", "numMode": 1 },
    //         { "fdtal": "F", "numMode": 1 }
    //     ]
    // },
    // // 7M
    // {
    //     "nom": "7M", notes_arr: ["G1", "B1", "D2", "F#2"], "rythme": 2, "typeExo": 1,
    //     partoche: [
    //         { "fdtal": "G", "numMode": 4 },
    //         { "fdtal": "C", "numMode": 4 },
    //         { "fdtal": "G", "numMode": 4 },
    //         { "fdtal": "F", "numMode": 4 }
    //     ]
    // },
    // // { "nom": "7M &#8596;", notes_arr: ["G1", "B1", "D2", "F#2", "D2", "B1"], "rythme": 3, "typeExo": 1 },
    // // 7
    // {
    //     "nom": "7", notes_arr: ["G1", "B1", "D2", "F2"], "rythme": 4, "typeExo": 1,
    //     partoche: [
    //         { "fdtal": "G", "numMode": 2 },
    //         { "fdtal": "C", "numMode": 2 },
    //         { "fdtal": "G", "numMode": 2 },
    //         { "fdtal": "F", "numMode": 2 }
    //     ]
    // },
    // // { "nom": "7 &#8596;", notes_arr: ["G1", "B1", "D2", "F2", "D2", "B1"], "rythme": 0, "typeExo": 1 },
    // // 7m
    {
        "nom": "7m", notes_arr: ["G1", "A#1", "D2", "F2"], "rythme": 0, "typeExo": 1,
        partoche: [
            { "fdtal": "A", "numMode": 3 },
            { "fdtal": "D", "numMode": 3 },
            { "fdtal": "E", "numMode": 3 },
            { "fdtal": "D", "numMode": 3 }
        ]
    },
    // // { "nom": "7m &#8596;", notes_arr: ["G1", "A#1", "D2", "F2", "D2", "A#1"], "rythme": 0, "typeExo": 1 },
    // // m7/5b
    // {
    //     "nom": "m7/5b", notes_arr: ["G1", "A#1", "C#2", "F2"], "rythme": 0, "typeExo": 1,
    //     partoche: [
    //         { "fdtal": "G", "numMode": 5 },
    //         { "fdtal": "C", "numMode": 5 },
    //         { "fdtal": "G", "numMode": 5 },
    //         { "fdtal": "F", "numMode": 5 }
    //     ]
    // },

    // //
    // {
    //     "nom": imgHaltere, notes_arr: ["C2", "D2", "E2", "F2", "G2", "A2", "B2", "C3"], "rythme": 0, "typeExo": 0,
    //     partoche: [
    //         { "fdtal": "G", "numMode": 1 },
    //         { "fdtal": "C", "numMode": 2 },
    //         { "fdtal": "G", "numMode": 4 },
    //         { "fdtal": "F", "numMode": 3 }
    //     ]
    // },

    {
        "nom": imgHaltere, notes_arr: ["G1", "B1", "C2", "C#2", "D2", "C#2", "C2", "B1"], "rythme": 0, "typeExo": 4,
        partoche: [
            { "fdtal": "G", "numMode": 4 },
            { "fdtal": "C", "numMode": 3 },
            { "fdtal": "G", "numMode": 1 },
            { "fdtal": "F", "numMode": 0 }
        ]
    },
    
    {
        "nom": imgHaltere, notes_arr: ["G1", "C#2", "D2", "D#2", "G1", "F#2", "G2", "G#2", "G1", "B2", "C3", "C#3"], "rythme": 0, "typeExo": 2,
        partoche: [
            { "fdtal": "G", "numMode": 0 },
            { "fdtal": "C", "numMode": 0 },
            { "fdtal": "G", "numMode": 0 },
            { "fdtal": "F", "numMode": 0 }
        ]
    }
    // ,
    // {
    //     "nom": imgHaltere, notes_arr: ["A#1", "D2", "D2", "E2", "E2", "G2", "A2", "A#2"], "rythme": 0, "typeExo": 2,
    //     partoche: [
    //         { "fdtal": "G", "numMode": 0 },
    //         { "fdtal": "C", "numMode": 0 },
    //         { "fdtal": "G", "numMode": 0 },
    //         { "fdtal": "F", "numMode": 0 }
    //     ]
    // }


    //,
    // { notes_arr: ["A1", "A2", "E2", "G2", "G2", "E2"], "rythme": 0, "typeExo": 1 },
    // { notes_arr: ["G1", "B1", "D2", "F2", "G2", "B2", "D3", "F3"], "rythme": 0, "typeExo": 1 },
    // { notes_arr: ["A1", "A2", "G2", "A2", "C3"], "rythme": 0, "typeExo": 1 },

    // { notes_arr: ["G1", "B1", "D2", "F2", "G2", "B2", "D3", "F3"], "rythme": 0, "typeExo": 3 },
    // { notes_arr: ["G1", "B1", "D2", "F#2", "D2", "B1", "G1"], "fondamentaleExo": { corde: 3, fret: 3 }, "rythme": 0, "typeExo": 3 }
];

JoueExo.exoS = [
    // M
    {
        "nom": "Maj",
        notes_arr: ["G1", "B1", "D2", "B1"], // Source : 4 notes de base
        "rythme": 0,
        "typeExo": 1,
        partoche: [
            { "fdtal": "C", "numMode": 0 },
            { "fdtal": "G", "numMode": 0 },
            { "fdtal": "F", "numMode": 0 },
            { "fdtal": "G", "numMode": 0 }
        ]
    },
    // m
    {
        "nom": "min", notes_arr: ["G1", "A#1", "D2", "A#1"], "rythme": 1, "typeExo": 1,
        partoche: [
            { "fdtal": "D", "numMode": 1 },
            { "fdtal": "A", "numMode": 1 },
            { "fdtal": "G", "numMode": 0 },
            { "fdtal": "C", "numMode": 0 }
        ]
    },
    
    // 7M
    {
        "nom": "7M", notes_arr: ["G1", "B1", "D2", "F#2"], "rythme": 2, "typeExo": 1,
        partoche: [
            { "fdtal": "G", "numMode": 4 },
            { "fdtal": "C", "numMode": 4 },
            { "fdtal": "G", "numMode": 4 },
            { "fdtal": "F", "numMode": 4 }
        ]
    },
    /*
    // { "nom": "7M &#8596;", notes_arr: ["G1", "B1", "D2", "F#2", "D2", "B1"], "rythme": 3, "typeExo": 1 },
    // 7
    {
        "nom": "7", notes_arr: ["G1", "B1", "D2", "F2"], "rythme": 4, "typeExo": 1,
        partoche: [
            { "fdtal": "G", "numMode": 2 },
            { "fdtal": "C", "numMode": 2 },
            { "fdtal": "G", "numMode": 2 },
            { "fdtal": "F", "numMode": 2 }
        ]
    },
    // { "nom": "7 &#8596;", notes_arr: ["G1", "B1", "D2", "F2", "D2", "B1"], "rythme": 0, "typeExo": 1 },
    // 7m
    {
        "nom": "7m", notes_arr: ["G1", "A#1", "D2", "F2"], "rythme": 0, "typeExo": 1,
        partoche: [
            { "fdtal": "A", "numMode": 3 },
            { "fdtal": "D", "numMode": 3 },
            { "fdtal": "E", "numMode": 3 },
            { "fdtal": "D", "numMode": 3 }
        ]
    },
    // { "nom": "7m &#8596;", notes_arr: ["G1", "A#1", "D2", "F2", "D2", "A#1"], "rythme": 0, "typeExo": 1 },
    // m7/5b
    {
        "nom": "m7/5b", notes_arr: ["G1", "A#1", "C#2", "F2"], "rythme": 0, "typeExo": 1,
        partoche: [
            { "fdtal": "G", "numMode": 5 },
            { "fdtal": "C", "numMode": 5 },
            { "fdtal": "G", "numMode": 5 },
            { "fdtal": "F", "numMode": 5 }
        ]
    },
*/
    // 
    {
        "nom": "C", notes_arr: ["C2", "D2", "E2", "F2", "G2", "A2", "B2", "C3"], "rythme": 0, "typeExo": 4,
        partoche: [
            { "fdtal": "G", "numMode": 1 },
            { "fdtal": "C", "numMode": 2 },
            { "fdtal": "G", "numMode": 4 },
            { "fdtal": "F", "numMode": 3 }
        ]
    },
    {
        "nom": "A mineure naturelle", notes_arr: ["A1", "B1", "C2", "D2", "E2", "F2", "G2", "A2"], "rythme": 0, "typeExo": 4,
        partoche: [
            { "fdtal": "A", "numMode": 1 },
            { "fdtal": "D", "numMode": 1 },
            { "fdtal": "E", "numMode": 1 },
            { "fdtal": "A", "numMode": 1 }
        ]
    },
    {
        "nom": "G pentatonique majeure", notes_arr: ["G1", "A1", "B1", "D2", "E2", "G2"], "rythme": 0, "typeExo": 4,
        partoche: [
            { "fdtal": "G", "numMode": 0 },
            { "fdtal": "C", "numMode": 0 },
            { "fdtal": "D", "numMode": 0 },
            { "fdtal": "G", "numMode": 0 }
        ]
    },
    {
        "nom": "E pentatonique mineure", notes_arr: ["E1", "G1", "A1", "B1", "D2", "E2"], "rythme": 0, "typeExo": 4,
        partoche: [
            { "fdtal": "E", "numMode": 1 },
            { "fdtal": "A", "numMode": 1 },
            { "fdtal": "D", "numMode": 0 },
            { "fdtal": "E", "numMode": 1 }
        ]
    },
    {
        "nom": "E blues", notes_arr: ["E1", "G1", "A1", "A#1", "B1", "D2", "E2"], "rythme": 0, "typeExo": 4,
        partoche: [
            { "fdtal": "E", "numMode": 2 },
            { "fdtal": "A", "numMode": 2 },
            { "fdtal": "E", "numMode": 2 },
            { "fdtal": "B", "numMode": 2 }
        ]
    },

    {
        "nom": imgHaltere, notes_arr: ["G1", "B1", "C2", "C#2", "D2", "C#2", "C2", "B1"], "rythme": 0, "typeExo": 0,
        partoche: [
            { "fdtal": "G", "numMode": 4 },
            { "fdtal": "C", "numMode": 3 },
            { "fdtal": "G", "numMode": 1 },
            { "fdtal": "F", "numMode": 0 }
        ]
    },
    {
        "nom": "Chromatique 1-2-3-4", notes_arr: ["E1", "F1", "F#1", "G1", "A1", "A#1", "B1", "C2"], "rythme": 0, "typeExo": 0,
        partoche: [
            { "fdtal": "G", "numMode": 0 },
            { "fdtal": "C", "numMode": 0 },
            { "fdtal": "D", "numMode": 0 },
            { "fdtal": "G", "numMode": 0 }
        ]
    },
    {
        "nom": "Alternance des doigts", notes_arr: ["G1", "B1", "G1", "B1", "A1", "C2", "A1", "C2"], "rythme": 0, "typeExo": 0,
        partoche: [
            { "fdtal": "G", "numMode": 0 },
            { "fdtal": "D", "numMode": 0 },
            { "fdtal": "C", "numMode": 0 },
            { "fdtal": "G", "numMode": 0 }
        ]
    },
    {
        "nom": "Sauts de cordes", notes_arr: ["G1", "D2", "A1", "E2", "G1", "D2", "A1", "E2"], "rythme": 0, "typeExo": 0,
        partoche: [
            { "fdtal": "E", "numMode": 1 },
            { "fdtal": "A", "numMode": 1 },
            { "fdtal": "D", "numMode": 0 },
            { "fdtal": "E", "numMode": 1 }
        ]
    },
    {
        "nom": "Déplacement en position", notes_arr: ["G1", "A1", "B1", "C2", "D2", "E2", "F#2", "G2"], "rythme": 0, "typeExo": 0,
        partoche: [
            { "fdtal": "G", "numMode": 0 },
            { "fdtal": "D", "numMode": 0 },
            { "fdtal": "C", "numMode": 0 },
            { "fdtal": "G", "numMode": 0 }
        ]
    },
/*
    {
        "nom": imgHaltere, notes_arr: ["G1", "C#2", "D2", "D#2", "G1", "F#2", "G2", "G#2", "G1", "B2", "C3", "C#3"], "rythme": 0, "typeExo": 2,
        partoche: [
            { "fdtal": "G", "numMode": 0 },
            { "fdtal": "C", "numMode": 0 },
            { "fdtal": "G", "numMode": 0 },
            { "fdtal": "F", "numMode": 0 }
        ]
    }*/
    /*,
    {
        "nom": imgHaltere, notes_arr: ["A#1", "D2", "D2", "E2", "E2", "G2", "A2", "A#2"], "rythme": 0, "typeExo": 2,
        partoche: [
            { "fdtal": "G", "numMode": 0 },
            { "fdtal": "C", "numMode": 0 },
            { "fdtal": "G", "numMode": 0 },
            { "fdtal": "F", "numMode": 0 }
        ]
    }*/
];


JoueExo.cordeFD_exo = 0;
JoueExo.fretFD_exo = 0;
//
//-----------------------------------------------------
// JoueExo.exoAccENCours_arr :: l'exercice en cours : 
// 0: {corde: 2, fret: 3}
// 1: {corde: 1, fret: 2}
// 2: {corde: 1,fret: 5 }
JoueExo.exoAccENCours_arr = [];
//-------------------------------
// les fretes de tout les exos
// 0: []
// 1: (3) [8, 7, 10]
// 2: (3) [8, 11, 10]
// 3: (4) [8, 7, 10, 9]
// 4: (3) [8, 7, 10]
JoueExo.fretUsed_arr = [];
//-------------------------------
// JoueExo.notes_arr[numExo][idxNote] = note;
// 1: (4) ["G", "B", "D", "B"]
// 2: (4) ["G", "A#", "D", "A#"]
// 3: (4) ["G", "B", "D", "F#"]
// 4: (4) ["G", "B", "D", "F"]
JoueExo.notes_arr = [];
//-------------------------------
// clone de JoueExo.exoS[];
JoueExo.exoSClone = [];
//
// Init []
for (let numExo = 0; numExo < JoueExo.exoS.length; numExo++) {
    JoueExo.exoAccENCours_arr[numExo] = [];
    JoueExo.fretUsed_arr[numExo] = [];
    JoueExo.notes_arr[numExo] = [];
    JoueExo.exoSClone[numExo] = {};
    JoueExo.exoSClone[numExo].notes_arr = [];
    
    // Vérifier que l'exercice existe (éviter l'erreur avec la case 0 vide)
    if (JoueExo.exoS[numExo] && JoueExo.exoS[numExo].notes_arr) {
        for (let i = 0; i < JoueExo.exoS[numExo].notes_arr.length; i++) {
            JoueExo.exoSClone[numExo].notes_arr[i] = JoueExo.exoS[numExo].notes_arr[i];
        }
    }
}
//
// Les intervalles entre chaque notre de l'exo
JoueExo.intervalArrp_arr = [];
// Toutes les fdtals sur le manche
JoueExo.fdtalManche_arr = [];
// Les notes possible à jouée hors fdtal
JoueExo.arpegeScore_arr = [];
// les notes ["C", "D" ...] de l'accord en cours
JoueExo.notesAccEnCours_arr = [];

JoueExo.typeMelodie = 0;

/****************************************************
 * 
 */
JoueExo.raz = function () {
    // on arrête la musique 
    if (JoueExo.play_b) {
        JoueExo.stop();
    }
    //    JoueExo.razValideInvalide();
    //

    // on met ou remet à zéro les arrays
    JoueExo.intervalArrp_arr = [];
    JoueExo.fdtalManche_arr = [];
    JoueExo.arpegeScore_arr = [];
    JoueExo.notesAccEnCours_arr = [];

    Manche.accTrsp = [];
}

/**
 * 
 */
JoueExo.aleatoiriseAcc = function () {
    // FONCTION DÉSACTIVÉE - Plus de modification des notes
    LogManager.debug("ALEATOIRISE DÉSACTIVÉ - Plus de modification des notes");
    return; // Sortie immédiate
    
    // CODE ORIGINAL COMMENTÉ :
    // LogManager.debug("Aléatoirise exo : " + JoueExo.numExo);
    // var numExo = JoueExo.numExo;
    // var exoTest = 1;
    // //on récupère le clone de départ.

    // visuArr(JoueExo.exoS);

    for (let i = 0; i < JoueExo.exoS[numExo].notes_arr.length; i++) {
        JoueExo.exoS[numExo].notes_arr[i] = JoueExo.exoSClone[numExo].notes_arr[i];
    }

    if (exoTest === JoueExo.numExo) {
        LogManager.debug("Bases Exo : ");
        visuArr(JoueExo.exoS);
    }

    // accord aléatoire.
    var al = Math.round(Math.random() * 10) + 1;
    LogManager.debug("\nRandom = " + al);
    var delta = 0;

    var octaveRef, noteRef_txt;
    // On arcourt toutes les notes de l'acc à jouer.
    for (var i = 0; i < JoueExo.exoS[JoueExo.numExo].notes_arr.length; i++) {
        // on décale la note...
        // a = note "C2";
        var a = JoueExo.exoS[JoueExo.numExo].notes_arr[i];
        // C
        noteRef_txt = ("" + a + "").substr(0, a.length - 1);
        // 2
        octaveRef = ("" + a + "").substr(noteRef_txt.length, a.length);
        // 24
        var laNote_idx = Manche.nomNotesDiese_arr.indexOf(noteRef_txt);

        // Trouver position de la note 
        var posNote = laNote_idx + 12 * octaveRef;
        if (exoTest === JoueExo.numExo) {
            //   LogManager.debug("\nNote(" + i + ") avant : " + a + " pos :" + posNote);
            //   LogManager.debug("delta : " + delta);
        }

        var ddd = (12 * delta);
        posNote += al + ddd;

        laNote = Manche.nomNotesDiese_arr[posNote % 12];
        var octaveRefModif = Math.floor(posNote / 12);
        // var posNoteRdm = posNote;

        // octaveRef += delta;
        if (exoTest === JoueExo.numExo) {
            //LogManager.debug("Après : " + laNote + octaveRefModif + " pos :" + posNote);
        }
        // A gérer selon la basse 4C, 5C...
        // 4C : E1 : 16
        // 5C : B0 : 11

        // Position mini pour la Fdtal
        if (i === 0) {
            switch (Manche.nomInstrument) {
                case "choixIns_B4":
                    if (octaveRefModif === 0) {  //} || octaveRefModif === 1) {
                        // LogManager.debug("octaveRefModif " + octaveRefModif);
                        octaveRefModif = 1;
                    }
                    if (octaveRefModif === 2) {
                        // octaveRefModif = 1;
                        // delta = -1;
                        // LogManager.debug("Delta " + delta);
                    }
                    if (octaveRefModif === 1) {
                        switch (laNote) {
                            case "C":
                            case "C#":
                            case "D":
                            case "D#":
                                octaveRefModif = 2;
                                delta = 0;
                                // LogManager.debug("Delta " + delta);
                                break;
                            default:
                                break;
                        }
                    }
                    break;
                case "choixIns_B5":
                    if (octaveRefModif === 0) {
                        // if (laNote !== "B") {
                        octaveRefModif = 1;
                        // delta = 1;
                        // LogManager.debug("Delta " + delta);
                        // }
                    }
                    if (octaveRefModif === 2) {
                        octaveRefModif = 1;
                        delta = -1;
                        // LogManager.debug("Delta " + delta);
                    }
                    break;

                case "choixIns_B6":
                    break;

                case "choixIns_G":
                    // Manche.nomInstrument = "Guitare";
                    break;

                case "choixIns_V":
                    // Violon
                    break;

                case "choixIns_Bj":
                    // Banjo
                    break;

                default:
                    break;
            }

        }



        // Position max pour basse 4 cordres : G3;
        if (Manche.nbCordes === 4 && octaveRefModif === 3) {
            switch (laNote) {
                // case "G#":
                // case "A":
                case "A#":
                case "B":
                    octaveRef--;
                    break;

                default:
                    break;
            }
        }

        var r = laNote + "" + octaveRefModif;
        // LogManager.debug("Note après : " + r);

        // oldNote = laNote;
        // oldNote_idx = laNote_idx;
        // oldOctaveRef = octaveRefModif;

        // Manche.nomNotesDiese_arr = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
        // Manche.nomNotesDieseVal_arr = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];


        JoueExo.exoS[JoueExo.numExo].notes_arr[i] = r;
    }
    //
    // LogManager.debug("Alea : " + visuArr(JoueExo.exoS));

    JoueExo.raz();
    JoueExo.generationArray();
}


/**
 * Construit le tableau d'exercice en répétant la source selon la difficulté
 */
JoueExo.buildExerciseArray = function (numExo, nbRepeat) {
    LogManager.debug(`🔧 Construction tableau exercice ${numExo} avec ${nbRepeat} répétitions`);
    
    // Récupérer la source de l'exercice
    const sourceNotes = JoueExo.exoS[numExo].notes_arr;
    const sourceLength = sourceNotes.length;
    
    // Vérifier que les notes sources existent
    if (!sourceNotes || sourceLength === 0) {
        LogManager.error(`❌ buildExerciseArray: Notes sources manquantes pour l'exercice ${numExo}`);
        return [];
    }
    
    // Construire le tableau d'exercice en répétant la source
    const exerciseNotes = [];
    for (let repeat = 0; repeat < nbRepeat; repeat++) {
        for (let i = 0; i < sourceLength; i++) {
            exerciseNotes.push(sourceNotes[i]);
        }
    }

    if (JoueExo.exoS[numExo].typeExo === 1) {
        exerciseNotes.push(sourceNotes[0]);
    }
    
    LogManager.debug(`📋 Source: [${sourceNotes.join(', ')}] (${sourceLength} notes)`);
    LogManager.debug(`📋 Exercice: [${exerciseNotes.join(', ')}] (${exerciseNotes.length} notes)`);
    
    return exerciseNotes;
};

JoueExo.assignFingerings = function (notes, phraseLength) {
    if (!Array.isArray(notes) || !Number.isInteger(phraseLength) || phraseLength < 1) {
        return;
    }

    for (let phraseStart = 0; phraseStart < notes.length; phraseStart += phraseLength) {
        const phrase = notes.slice(phraseStart, phraseStart + phraseLength);
        const frettedNotes = phrase.filter(note => note && Number.isFinite(note.fret) && note.fret > 0);

        if (frettedNotes.length === 0) {
            phrase.forEach(note => {
                if (note) note.doigt = null;
            });
            continue;
        }

        const minFret = Math.min(...frettedNotes.map(note => note.fret));
        const maxFret = Math.max(...frettedNotes.map(note => note.fret));
        let handPosition = maxFret - minFret <= 3
            ? minFret
            : frettedNotes[0].fret;

        phrase.forEach(note => {
            if (!note || !Number.isFinite(note.fret) || note.fret <= 0) {
                if (note) note.doigt = null;
                return;
            }

            if (note.fret < handPosition) {
                handPosition = note.fret;
            } else if (note.fret > handPosition + 3) {
                handPosition = note.fret - 3;
            }

            note.doigt = note.fret - handPosition + 1;
        });
    }
};

/**
 * Rempli le tableau : JoueExo.fretUsed_arr[] et exoAccENCours_arr[]
 */
JoueExo.generationArray = function () {
    LogManager.debug('🔧 Début de generationArray...');
    
    // Vérifier que les données nécessaires sont disponibles
    if (!Manche.frette_corde_notes_arr || !Manche.frette_corde_notes_arr[0] || !Manche.frette_corde_notes_arr[0][0]) {
        LogManager.error('❌ Manche.frette_corde_notes_arr non prêt pour generationArray');
        LogManager.debug('📊 État de Manche.frette_corde_notes_arr:', Manche.frette_corde_notes_arr);
        return false;
    }
    
    if (!JoueExo.exoS || JoueExo.exoS.length === 0) {
        LogManager.error('❌ JoueExo.exoS non prêt pour generationArray');
        return false;
    }

    JoueExo.fretUsed_arr = [];
    JoueExo.exoAccENCours_arr = [];
    for (let numExo = 0; numExo < JoueExo.exoS.length; numExo++) {
        JoueExo.fretUsed_arr[numExo] = [];
        JoueExo.exoAccENCours_arr[numExo] = [];
    }
    //-------------------------------------
    // recherche des notes sur le manche pour tout les exos
    //

    for (let numExo = 0; numExo < JoueExo.exoS.length; numExo++) {
        console.log(`🔍 DEBUG: Traitement exercice ${numExo}:`, JoueExo.exoS[numExo]?.nom || 'undefined');
        //LogManager.debug("------------------- num Exo : " + numExo);

        // CORRECTION : Construire le tableau d'exercice avec répétitions selon la difficulté
        // Utiliser la logique corrigée de calcul de nbRepeat basée sur le niveau
        let nbRepeat = 2; // Valeur par défaut (niv = 0)
        
        // CORRECTION : Utiliser le niveau de l'exercice, ou niveau 0 par défaut pour les miniCadres
        const niveau = JoueExo.niveau !== undefined ? JoueExo.niveau : 0; // Niveau 0 par défaut pour les miniCadres
        if (niveau === 0) {
            nbRepeat = 2; // 8 coups = 2 × 4 notes
        } else if (niveau === 1) {
            nbRepeat = 4; // 16 coups = 4 × 4 notes
        } else if (niveau === 2) {
            nbRepeat = 4; // 16 coups = 4 × 4 notes
        } else if (niveau === 3) {
            nbRepeat = 6; // 24 coups = 6 × 4 notes
        } else {
            nbRepeat = 6; // Par défaut pour les niveaux supérieurs
        }
        
        console.log(`🔧 Niveau exercice ${numExo}: ${JoueExo.niveau}, nbRepeat: ${nbRepeat}`);
        const exerciseNotes = JoueExo.buildExerciseArray(numExo, nbRepeat);

        // Exercices guitare donnés en tablature (js/exercises/exos-guitare.js) :
        // positions exactes, pas de recherche automatique sur le manche.
        if (JoueExo.exoS[numExo] && JoueExo.exoS[numExo].tabPos && Manche.nomInstrument === 'choixIns_G'
            && typeof JoueExo.remplirDepuisTab === 'function' && JoueExo.remplirDepuisTab(numExo, exerciseNotes.length)) {
            continue;
        }
        
        // DEBUG : Voir ce que contient exerciseNotes
        console.log('🔍 DEBUG generationArray - exerciseNotes:', exerciseNotes);
        console.log('🔍 DEBUG generationArray - Manche.frette_corde_notes_arr[0][0]:', Manche.frette_corde_notes_arr[0]?.[0]);
        
        // DEBUG : Identifier le tableau utilisé pour l'audio
        console.log('🎵 DEBUG AUDIO - Notes sources avec octaves:', JoueExo.exoS[numExo].notes_arr);
        console.log('🎵 DEBUG AUDIO - Notes exercice construites:', exerciseNotes);
        console.log('🎵 DEBUG AUDIO - Notes finales stockées:', JoueExo.notes_arr[numExo]);
        
        // CORRECTION : totalCoupExo est déjà calculé dans prepareExo()
        // Ne pas le redéfinir ici car cela écrase le calcul correct
        console.log('🎯 totalCoupExo confirmé:', JoueExo.totalCoupExo, 'coups totaux');
        
        var indexFret_arr = [];
        var memoFret = -1;

        // LogManager.debug(numExo + " Fdtal %o", JoueExo.exoAccENCours_arr[numExo]);
        // les notes d'un exo (maintenant avec répétitions)
        for (let idxNote = 0; idxNote < exerciseNotes.length; idxNote++) {
            var uneNote = exerciseNotes[idxNote]; // "G1" - Utiliser le tableau d'exercice construit
            
            // ADAPTATION : Transposer les notes selon l'instrument
            // Les exercices sont définis pour les basses (octaves 1-2)
            // Il faut les adapter pour tous les instruments
            const noteOriginale = uneNote;
            if (Manche.nomInstrument === 'choixIns_G') {
                // Guitare : transposer de 1 octave vers le haut (G1 → G2, B1 → B2, D2 → D3)
                uneNote = uneNote.replace(/(\d+)$/, (match, octave) => {
                    return (parseInt(octave) + 1).toString();
                });
                console.log(`🎸 Transposition guitare: ${noteOriginale} → ${uneNote}`);
            } else if (Manche.nomInstrument === 'choixIns_V') {
                // Violon : transposer de 3 octaves vers le haut
                uneNote = uneNote.replace(/(\d+)$/, (match, octave) => {
                    return (parseInt(octave) + 3).toString();
                });
                console.log(`🎻 Transposition violon: ${noteOriginale} → ${uneNote}`);
            } else if (Manche.nomInstrument === 'choixIns_Bj') {
                // Banjo : transposer de 2 octaves vers le haut
                uneNote = uneNote.replace(/(\d+)$/, (match, octave) => {
                    return (parseInt(octave) + 2).toString();
                });
                console.log(`🪕 Transposition banjo: ${noteOriginale} → ${uneNote}`);
            } else if (Manche.nomInstrument === 'choixIns_B4' || Manche.nomInstrument === 'choixIns_B5' || Manche.nomInstrument === 'choixIns_B6') {
                // Basses : garder les octaves originales pour les basses (G1, B1, D2)
                // Les exercices sont définis pour les basses
                console.log(`🎸 Transposition basse: ${noteOriginale} → ${uneNote} (pas de changement)`);
            }
            //LogManager.debug("travail avec : " + uneNote);
            var f0;
            var trouve_b = false;
            //
            //          LogManager.debug("note : " + idxNote);
            //
            //--------------------------------------------------
            //
            // on récupère la fondamentale et on la stock
            // et on créé le tableau indexFret_arr[]
            //
            if (memoFret === -1) {
                for (var c = 0; c < Manche.nbCordes; c++) {
                    //
                    for (var f = 0; f < Manche.nbFrettes; f++) { //Manche.nbFrettes - 0; f++) {
                        //
                        // LogManager.debug("note Octave" + Manche.frette_corde_notes_arr[f][c].noteOctave);
                        if (
                            Manche.frette_corde_notes_arr &&
                            Manche.frette_corde_notes_arr[f] &&
                            Manche.frette_corde_notes_arr[f][c] &&
                            typeof Manche.frette_corde_notes_arr[f][c].noteOctave !== 'undefined'
                        ) {
                            if (uneNote === Manche.frette_corde_notes_arr[f][c].noteOctave && !(!c && !f)) {
                                console.log(`✅ Note trouvée: ${uneNote} à fret ${f}, corde ${c}`);
                                if (!JoueExo.exoAccENCours_arr[numExo]) JoueExo.exoAccENCours_arr[numExo] = [];
                                JoueExo.exoAccENCours_arr[numExo][idxNote] = {};
                                //
                                JoueExo.exoAccENCours_arr[numExo][idxNote].corde = c;
                                JoueExo.exoAccENCours_arr[numExo][idxNote].fret = f;

                                //
                                JoueExo.exoAccENCours_arr[numExo][idxNote].note = Manche.frette_corde_notes_arr[f][c].note;

                                // REMPLISSAGE MANQUANT POUR LA 1ÈRE NOTE
                                // 1) Tableau audio (avec octave)
                                if (!JoueExo.audioNotes_arr) JoueExo.audioNotes_arr = [];
                                if (!JoueExo.audioNotes_arr[numExo]) JoueExo.audioNotes_arr[numExo] = [];
                                JoueExo.audioNotes_arr[numExo][idxNote] = exerciseNotes[idxNote];

                                // 2) Tableau comparaison (sans octave)
                                if (!JoueExo.compareNotes_arr) JoueExo.compareNotes_arr = [];
                                if (!JoueExo.compareNotes_arr[numExo]) JoueExo.compareNotes_arr[numExo] = [];
                                JoueExo.compareNotes_arr[numExo][idxNote] = Manche.frette_corde_notes_arr[f][c].note;

                                // 3) Tableau principal (compatibilité)
                                Manche.accTrsp[idxNote] = Manche.frette_corde_notes_arr[f][c].note;
                                JoueExo.notes_arr[numExo][idxNote] = Manche.frette_corde_notes_arr[f][c].note;
                                trouve_b = true;
                                memoFret = f;
                                LogManager.debug("\nTrouvé Fdtal FC : " + f + " " + c);
                                break;
                            }
                        } else {
                            if (!Manche.frette_corde_notes_arr || !Manche.frette_corde_notes_arr[f] || !Manche.frette_corde_notes_arr[f][c]) {
                                console.error('[GENERATION_ARRAY] Manche.frette_corde_notes_arr non prêt pour f=' + f + ', c=' + c);
                            }
                        }
                    }
                    if (trouve_b) {
                        break;
                    }
                }

                if (!trouve_b) {
                    console.warn(`⚠️ Note NON trouvée: ${uneNote} (exercice ${numExo}, note ${idxNote})`);
                    LogManager.debug("pas trouvé... FDTAL");
                    for (var c = 0; c < Manche.nbCordes; c++) {
                        //
                        for (var f = 1; f < Manche.nbFrettes - 0; f++) {
                            // SÉCURISATION : on vérifie que la case existe avant d'accéder à noteOctave
                            if (!Manche.frette_corde_notes_arr || !Manche.frette_corde_notes_arr[f] || !Manche.frette_corde_notes_arr[f][c] || typeof Manche.frette_corde_notes_arr[f][c].noteOctave === 'undefined') {
                                continue;
                            }
                            LogManager.debug(uneNote + "===" + Manche.frette_corde_notes_arr[f][c].noteOctave);
                            if (uneNote === Manche.frette_corde_notes_arr[f][c].noteOctave) {
                                // Initialiser le tableau seulement s'il n'existe pas
                                if (!JoueExo.exoAccENCours_arr[numExo]) {
                                    JoueExo.exoAccENCours_arr[numExo] = [];
                                }
                                JoueExo.exoAccENCours_arr[numExo][idxNote] = {};
                                //
                                JoueExo.exoAccENCours_arr[numExo][idxNote].corde = c;
                                JoueExo.exoAccENCours_arr[numExo][idxNote].fret = f;

                                //
                                JoueExo.exoAccENCours_arr[numExo][idxNote].note = Manche.frette_corde_notes_arr[f][c].note;
                                
                                // CORRECTION : Créer deux tableaux séparés
                                // 1. Tableau pour l'audio (avec octaves) - ex: ["G1", "B1", "D2", "B1"]
                                if (!JoueExo.audioNotes_arr) JoueExo.audioNotes_arr = [];
                                if (!JoueExo.audioNotes_arr[numExo]) JoueExo.audioNotes_arr[numExo] = [];
                                
                                // CORRECTION : Utiliser directement les notes avec octaves (pas de modification)
                                JoueExo.audioNotes_arr[numExo][idxNote] = exerciseNotes[idxNote]; // Note avec octave originale
                                
                                // 2. Tableau pour la comparaison (sans octaves) - ex: ["G", "B", "D", "B"]
                                if (!JoueExo.compareNotes_arr) JoueExo.compareNotes_arr = [];
                                if (!JoueExo.compareNotes_arr[numExo]) JoueExo.compareNotes_arr[numExo] = [];
                                JoueExo.compareNotes_arr[numExo][idxNote] = Manche.frette_corde_notes_arr[f][c].note; // Note sans octave
                                
                                // Tableau principal (compatibilité)
                                Manche.accTrsp[idxNote] = Manche.frette_corde_notes_arr[f][c].note;
                                JoueExo.notes_arr[numExo][idxNote] = Manche.frette_corde_notes_arr[f][c].note;
                                trouve_b = true;
                                memoFret = f;
                                LogManager.debug("\nFdtal FC : " + f + " " + c);
                                break;
                            }

                        }
                        if (trouve_b) {
                            break;
                        }

                    }
                }

                // Construction tableau d'indice de toutes les frettes
                // en démarrant au centre (fdtal) puis G, D, +1, +2 ...
                //
                // décalage dans la recherche
                var delta = 0;
                //
                f0 = memoFret;
                LogManager.debug("memoFret " + memoFret);
                //
                // FX
                function finiFret(i) {
                    // LogManager.debug(i);
                    delta++;
                    if (i % 2 === 0) {
                        indexFret_arr[i] = f0 + delta;
                    } else {
                        if (f0 - delta > -1) {
                            indexFret_arr[i] = f0 - delta;
                        } else {
                            indexFret_arr[i] = f0 + delta;
                        }
                    }
                }
                //
                var sousDelta = 0;
                for (var i = 0; i < Manche.nbFrettes; i++) {
                    switch (i) {
                        case 0:
                        case 1:
                        case 2:
                        case 3:
                            indexFret_arr[i] = f0 + i;
                            break;
                        case 4:
                        case 5:
                        case 6:
                            delta++;
                            if (f0 - delta > -1) {
                                indexFret_arr[i] = f0 - delta;
                                sousDelta++;
                            } else {
                                indexFret_arr[i] = f0 + (i - delta) + sousDelta;
                                sousDelta++;
                            }
                            break;
                    }
                    if (i > 6) {
                        finiFret(i);
                    }
                }

                for (var ii = 0; ii < indexFret_arr.length; ii++) {
                    if (indexFret_arr[ii] >= Manche.nbFrettes) {
                        indexFret_arr[ii] = indexFret_arr[ii] - 12;
                    }
                }

                LogManager.debug("indexFret_arr %o", indexFret_arr);
                //LogManager.debug("indexFret_arr " + afficheArrARRConsole(indexFret_arr));



            } else {
                //
                // on cherches les autres notes
                //
                for (var ii = 0; ii < indexFret_arr.length; ii++) {
                    var f = (indexFret_arr[ii]); // % 12);
                    // ecart Frete
                    var ecart = 0;
                    //
                    for (var c = 0; c < Manche.nbCordes; c++) {
                        //
                        // if (numExo === 7) {
                        //     LogManager.debug("NumExo : " + numExo + " Note : " + JoueExo.notes_arr[numExo][idxNote - 1] + " corde " + c);
                        // }
                        try {
                            ecart = Math.abs(JoueExo.exoAccENCours_arr[numExo][idxNote - 1].fret - f);
                            // if (numExo === 7) {
                            //     LogManager.debug("Fret : " + JoueExo.exoAccENCours_arr[numExo][idxNote - 1].fret + " ref Fret " + f);
                            // LogManager.debug("ecart : " + ecart);
                            // }
                        } catch (e) {

                            // console.error("Surement une note en dehors de la portée \n"
                            //     + "Exo : " + numExo + "\nNote : " + idxNote + "\n"
                            //     + e + "\nJoueExo.exoAccENCours_arr : %o", JoueExo.exoAccENCours_arr);
                        }

                        // Affectation d'une note (c et f et ...)
                        try {

                            if (uneNote === Manche.frette_corde_notes_arr[f][c].noteOctave && ecart < 4) {
                                JoueExo.exoAccENCours_arr[numExo][idxNote] = {};
                                JoueExo.exoAccENCours_arr[numExo][idxNote].corde = c;
                                JoueExo.exoAccENCours_arr[numExo][idxNote].fret = f;
                                JoueExo.exoAccENCours_arr[numExo][idxNote].note = Manche.frette_corde_notes_arr[f][c].note;
                                
                                // CORRECTION : Créer deux tableaux séparés (autres notes)
                                // 1. Tableau pour l'audio (avec octaves)
                                if (!JoueExo.audioNotes_arr) JoueExo.audioNotes_arr = [];
                                if (!JoueExo.audioNotes_arr[numExo]) JoueExo.audioNotes_arr[numExo] = [];
                                
                                // CORRECTION : Utiliser directement les notes avec octaves (pas de modification)
                                JoueExo.audioNotes_arr[numExo][idxNote] = exerciseNotes[idxNote]; // Note avec octave originale
                                
                                // 2. Tableau pour la comparaison (sans octaves)
                                if (!JoueExo.compareNotes_arr) JoueExo.compareNotes_arr = [];
                                if (!JoueExo.compareNotes_arr[numExo]) JoueExo.compareNotes_arr[numExo] = [];
                                JoueExo.compareNotes_arr[numExo][idxNote] = Manche.frette_corde_notes_arr[f][c].note; // Note sans octave
                                
                                // Tableau principal (compatibilité)
                                Manche.accTrsp[idxNote] = Manche.frette_corde_notes_arr[f][c].note;
                                JoueExo.notes_arr[numExo][idxNote] = Manche.frette_corde_notes_arr[f][c].note;
                                trouve_b = true;
                                //.log("Acc FC : " + f + " " + c);

                                break;
                            }
                        } catch (e) {

                            console.error("La note : " + uneNote + " de l'exo " + numExo + " pas trouvé\n");
                            // + e
                            // + "\nindexFret_arr[" + ii + "]) : " + visuArr(indexFret_arr)
                            // + "\ncorde :" + c + "\n fret : " + f
                            // + " / maxFret : " + Manche.nbFrettes
                            // + "\nArr Fret Corde" + visuArr(Manche.frette_corde_notes_arr)
                            // + "\nArr exoAccENCours" + visuArr(JoueExo.exoAccENCours_arr));

                            // LogManager.debug("frette_corde_notes_arr :  %o", Manche.frette_corde_notes_arr);
                        }
                    }
                    if (trouve_b) {
                        break;
                    }
                }
            }
        }
    } // loop exo acc

    // LogManager.debug(" les EXOS %o", JoueExo.exoAccENCours_arr);
    LogManager.debug("\n generationArray_fx                Les EXOS (JoueExo.exoAccENCours_arr) = ");
    visuArr(JoueExo.exoAccENCours_arr);
    
    // DEBUG : Vérifier les tableaux séparés créés
    console.log('🎵 DEBUG FINAL - Tableaux créés:');
    console.log('   📊 exoAccENCours_arr:', JoueExo.exoAccENCours_arr);
    console.log('   🎵 audioNotes_arr (avec octaves):', JoueExo.audioNotes_arr);
    console.log('   🔍 compareNotes_arr (sans octaves):', JoueExo.compareNotes_arr);
    console.log('   📝 notes_arr (principal):', JoueExo.notes_arr);

    //
    // les frettes utilisées dans l'ordre des exos (JoueExo.exoS)
    for (let numExo = 0; numExo < JoueExo.exoS.length; numExo++) {
        for (var cf = 0; cf < JoueExo.exoAccENCours_arr[numExo].length; cf++) {
            var f = 0;

            try {
                // console.warn("\nJoueExo.exoAccENCours_arr "
                // + visuArr(JoueExo.exoAccENCours_arr));

                f = JoueExo.exoAccENCours_arr[numExo][cf].fret;

            } catch (error) {
                console.error(error + "\nnumExo" + numExo + " cf : " + cf + " f : " + f);
                //          console.error("\nJoueExo.exoAccENCours_arr "
                //            + visuArr(JoueExo.exoAccENCours_arr));
                f = 0;
            }
            if (f) {
                //--------------------------
                // position des doigts
                //
                var deja_b = false;
                for (fff = 0; fff < JoueExo.fretUsed_arr[numExo].length; fff++) {
                    if (JoueExo.fretUsed_arr[numExo][fff] === f) {
                        deja_b = true;
                    }
                }
                if (!deja_b) {
                    JoueExo.fretUsed_arr[numExo].push(f);
                }
            }
        }
    }
    LogManager.debug("JoueExo.fretUsed_arr : %o", JoueExo.fretUsed_arr);

    for (let numExo = 0; numExo < JoueExo.exoS.length; numExo++) {
        const phraseLength = JoueExo.exoS[numExo]?.notes_arr?.length;
        JoueExo.assignFingerings(JoueExo.exoAccENCours_arr[numExo], phraseLength);
        // Exercices guitare : doigté de la forme d'accord, quand il est donné
        const tabPos = JoueExo.exoS[numExo] && JoueExo.exoS[numExo].tabPos;
        if (tabPos && Manche.nomInstrument === 'choixIns_G' && tabPos.some(p => p.doigt !== undefined)) {
            (JoueExo.exoAccENCours_arr[numExo] || []).forEach((n, i) => {
                const p = tabPos[i % tabPos.length];
                if (n && p) n.doigt = p.fret > 0 ? (p.doigt || n.doigt) : null;
            });
        }
    }
}

/**
 * Remplit l'exercice numExo à partir de sa tablature (exercices guitare).
 * Les répétitions suivent buildExerciseArray : la phrase est rejouée,
 * et le premier son est ajouté à la fin pour les accords décomposés.
 */
JoueExo.remplirDepuisTab = function (numExo, longueur) {
    const exo = JoueExo.exoS[numExo];
    const tab = exo && exo.tabPos;
    if (!tab || !tab.length || !Manche.frette_corde_notes_arr) return false;
    const cases = [];
    for (let i = 0; i < longueur; i++) {
        const p = tab[i % tab.length];
        const c = JoueExo.indexCordeGuitare(p.corde);
        const cell = Manche.frette_corde_notes_arr[p.fret] && Manche.frette_corde_notes_arr[p.fret][c];
        if (!cell) return false;
        cases.push({ corde: c, fret: p.fret, note: cell.note, noteOctave: cell.noteOctave });
    }
    if (!JoueExo.audioNotes_arr) JoueExo.audioNotes_arr = [];
    if (!JoueExo.compareNotes_arr) JoueExo.compareNotes_arr = [];
    JoueExo.exoAccENCours_arr[numExo] = [];
    JoueExo.audioNotes_arr[numExo] = [];
    JoueExo.compareNotes_arr[numExo] = [];
    JoueExo.notes_arr[numExo] = [];
    cases.forEach(function (k, i) {
        JoueExo.exoAccENCours_arr[numExo][i] = { corde: k.corde, fret: k.fret, note: k.note };
        JoueExo.audioNotes_arr[numExo][i] = k.noteOctave;
        JoueExo.compareNotes_arr[numExo][i] = k.note;
        JoueExo.notes_arr[numExo][i] = k.note;
    });
    return true;
};

/**
 * 
 * Partoche 2 Exo... case 0
 */
JoueExo.generationCaseArray = function (val = 0) {
    LogManager.debug("val : " + val);

    for (var cf = 0; cf < JoueExo.exoAccENCours_arr[val].length; cf++) {

        var f = JoueExo.exoAccENCours_arr[val][cf].fret;
        //--------------------------
        // position des doigts
        //
        var deja_b = false;
        for (fff = 0; fff < JoueExo.fretUsed_arr[val].length; fff++) {
            if (JoueExo.fretUsed_arr[val][fff] === f) {
                deja_b = true;
            }
        }
        if (!deja_b) {
            JoueExo.fretUsed_arr[val].push(f);
        }
    }
}

/****************************************************
 * 
 * @param btn : le bouton cliqué dans l'IHM ?
 * @param numExo : nc.
 * 
 */
JoueExo.recupBaseExo = function (btn, _numExo) {
    LogManager.debug("JoueExo.recupBaseExo");
    JoueExo.numExo = _numExo;
    //
    JoueExo.raz();

    // mise à jour des boutons
    document.querySelectorAll('#exoArpege_div .ligneSsExo .miniCadre').forEach(function (elem) {
        elem.className = 'miniCadre cliclic';
    })
    btn.className = 'miniCadre cliclic actif';

    //--------------------
    // Affichage
    // maj Array;

    Manche.accAffiche_arr = JoueExo.notes_arr[JoueExo.numExo].slice();
    Manche.accTrsp = JoueExo.notes_arr[JoueExo.numExo].slice();

    // Forcer l'accord affiché sur le manche à correspondre à l'exercice courant
    try {
        const exo = JoueExo.exoS[JoueExo.numExo];
        const firstNote = (exo && exo.notes_arr && exo.notes_arr[0]) ? exo.notes_arr[0] : '';
        const fundamental = ('' + firstNote).replace(/\d+$/, '');
        const modeName = (exo && exo.nom) ? exo.nom : 'Maj';
        const modeIndexMap = { 'Maj': 0, 'min': 1, '7': 2, 'm7': 3, '7M': 4, 'M7': 4, 'm7/5b': 5 };
        const idx = modeIndexMap[modeName] !== undefined ? modeIndexMap[modeName] : 0;
        Partoche.numModeSelect = idx;
        if (fundamental && typeof Manche.afficheAccord === 'function' && Array.isArray(Partoche.typeAcc_arr)) {
            // UTILISER LES VRAIES NOTES DE L'EXERCICE, PAS Partoche.typeAcc_arr !
            const exoNotes = exo.notes_arr.map(n => n.replace(/\d+/, ''));
            Manche.afficheAccord({
                note: fundamental,
                arr: exoNotes, // ← Vraies notes de l'exercice au lieu de Partoche.typeAcc_arr
                mode: exo.nom
            });
        }
    } catch (_e) { }
    //
    Ihm_Manche.cacheToutes_ACC_Notes();
    //
    JoueExo.majCerclesManche();
    //
    JoueExo.placeLesDoigts();

    //Ihm_Manche.affDetailAccExo();

    //
    // positionne la noteAJouer (rond vert) sur Fdtal
    var f = JoueExo.exoAccENCours_arr[JoueExo.numExo][0].fret;
    var c = JoueExo.exoAccENCours_arr[JoueExo.numExo][0].corde;
    JoueExo.postionneCercleVert(c, f);

    //
    //JoueExo.joueExoEtapeUne();
}


JoueExo.recupBaseExoSmart = function (_numExo) {
    LogManager.debug("\n---------- JoueExo.recupBaseExo SMART $$$$$$$$$$$$$$$$$$$$$$$$$$$$$");
    JoueExo.numExo = _numExo;
    //
    JoueExo.raz();

    // S'assurer que les données de l'exercice sont générées
    if (!JoueExo.exoAccENCours_arr[JoueExo.numExo] || JoueExo.exoAccENCours_arr[JoueExo.numExo].length === 0) {
        console.warn('⚠️ Données de l\'exercice manquantes, génération...');
        
        // Vérifier que Manche.frette_corde_notes_arr est prêt
        if (!Manche.frette_corde_notes_arr || !Manche.frette_corde_notes_arr[0] || !Manche.frette_corde_notes_arr[0][0]) {
            console.warn('⚠️ Manche.frette_corde_notes_arr non prêt, attente...');
            // Attendre que les notes soient générées
            setTimeout(() => {
                if (typeof JoueExo.generationArray === 'function') {
                    JoueExo.generationArray();
                }
            }, 500);
        } else {
            if (typeof JoueExo.generationArray === 'function') {
                JoueExo.generationArray();
            }
        }
    }

    Manche.accAffiche_arr = JoueExo.notes_arr[JoueExo.numExo].slice();
    Manche.accTrsp = JoueExo.notes_arr[JoueExo.numExo].slice();

    // Forcer l'accord affiché sur le manche à correspondre à l'exercice courant
    try {
        const exo = JoueExo.exoS[JoueExo.numExo];
        const firstNote = (exo && exo.notes_arr && exo.notes_arr[0]) ? exo.notes_arr[0] : '';
        const fundamental = ('' + firstNote).replace(/\d+$/, '');
        const modeName = (exo && exo.nom) ? exo.nom : 'Maj';
        const modeIndexMap = { 'Maj': 0, 'min': 1, '7': 2, 'm7': 3, '7M': 4, 'M7': 4, 'm7/5b': 5 };
        const idx = modeIndexMap[modeName] !== undefined ? modeIndexMap[modeName] : 0;
        Partoche.numModeSelect = idx;
        if (fundamental && typeof Manche.afficheAccord === 'function' && Array.isArray(Partoche.typeAcc_arr)) {
            // UTILISER LES VRAIES NOTES DE L'EXERCICE, PAS Partoche.typeAcc_arr !
            const exoNotes = exo.notes_arr.map(n => n.replace(/\d+/, ''));
            Manche.afficheAccord({
                note: fundamental,
                arr: exoNotes, // ← Vraies notes de l'exercice au lieu de Partoche.typeAcc_arr
                mode: exo.nom
            });
        }
    } catch (_e) { }
    //
    Ihm_Manche.cacheToutes_ACC_Notes();
    //
    JoueExo.majCerclesManche();
    JoueExo.placeLesDoigts();

    Ihm_Manche.affDetailAccExo();

    // !!! il y a une case qui est vide
    //   0% { border-color:  #fff; }

    // LogManager.debug(" Trop appelé  :: ");
    // visuArr(JoueExo.exoAccENCours_arr);
    var f = JoueExo.exoAccENCours_arr[JoueExo.numExo][0].fret;
    var c = JoueExo.exoAccENCours_arr[JoueExo.numExo][0].corde;
    JoueExo.postionneCercleVert(c, f);

    //
    //JoueExo.joueExoEtapeUne();
}


/**
 * Postionne l'indicateur de la note à jouer.
 */
JoueExo.postionneCercleVert = function (c, f) {
    // LogManager.debug("Cercle Vert : " + Manche.sens);

    if (Manche.sens === "left") {
        Ihm_exo.noteExoAJouerStyle.right = "auto";
        Ihm_exo.noteExoAJouerStyle.left = (Manche.frette_arr[f].posX - 32) + "px";
        Ihm_exo.noteExoAJouerStyle.top = (Manche.corde_arr[c].posY - 17) + "px";
    } else {
        Ihm_exo.noteExoAJouerStyle.left = "auto";
        Ihm_exo.noteExoAJouerStyle.right = (Manche.frette_arr[f].posX - 32) + "px";
        Ihm_exo.noteExoAJouerStyle.top = (Manche.corde_arr[c].posY - 17) + "px";
    }
}


/**
 * affiche toutes les notes de l'accord et en fait ressortir UN
 * en profite pour stocker les positions des notes.
 */
JoueExo.majCerclesManche = function () {
    console.log('🎨 === MAJ CERCLES MANCHE DÉMARRÉ ===');
    console.log('   📊 numExo:', JoueExo.numExo);
    console.log('   📊 exoAccENCours_arr disponible:', !!JoueExo.exoAccENCours_arr);
    console.log('   📊 exoAccENCours_arr[JoueExo.numExo]:', JoueExo.exoAccENCours_arr[JoueExo.numExo]);
    
    //
    // Réinitialiser le tableau des positions pour les flèches
    Ihm_Manche.posNotePourFl_arr = [];
    LogManager.debug('🔧 Réinitialisation de posNotePourFl_arr');
    
    // CORRECTION : Remplir posNotePourFl_arr avec les positions des notes de l'exercice
    if (JoueExo.exoAccENCours_arr[JoueExo.numExo] && JoueExo.exoAccENCours_arr[JoueExo.numExo].length > 0) {
        console.log('🎯 Remplissage de posNotePourFl_arr pour les flèches...');
        
        for (let i = 0; i < JoueExo.exoAccENCours_arr[JoueExo.numExo].length; i++) {
            const noteData = JoueExo.exoAccENCours_arr[JoueExo.numExo][i];
            if (noteData && typeof noteData.fret !== 'undefined' && typeof noteData.corde !== 'undefined') {
                const f = noteData.fret;
                const c = noteData.corde;
                
                // Trouver l'élément DOM correspondant
                const noteElement = document.querySelector(`#noteAcc_${f}_${c} .cercleNote`);
                if (noteElement) {
                    const rect = noteElement.getBoundingClientRect();
                    const centerX = rect.left + rect.width / 2;
                    const centerY = rect.top + rect.height / 2;
                    
                    Ihm_Manche.posNotePourFl_arr.push({ x: centerX, y: centerY });
                    console.log(`🎯 Flèche ${i}: fret=${f}, corde=${c}, pos=(${centerX}, ${centerY})`);
                } else {
                    console.warn(`⚠️ Élément noteAcc_${f}_${c} non trouvé pour la flèche ${i}`);
                }
            }
        }
        
            console.log(`🎯 posNotePourFl_arr rempli avec ${Ihm_Manche.posNotePourFl_arr.length} positions`);
    
    // CORRECTION : Dessiner la flèche entre la première et la deuxième note dès le début
    console.log('🎯 === DIAGNOSTIC FLÈCHE DE DÉMARRAGE ===');
    console.log('   📊 posNotePourFl_arr.length:', Ihm_Manche.posNotePourFl_arr.length);
    console.log('   📊 posNotePourFl_arr:', Ihm_Manche.posNotePourFl_arr);
    console.log('   📊 flc_ctx disponible:', !!Ihm_Manche.flc_ctx);
    console.log('   📊 flc.width:', Ihm_Manche.flc?.width);
    console.log('   📊 flc.height:', Ihm_Manche.flc?.height);
    
    if (Ihm_Manche.posNotePourFl_arr.length >= 2) {
        console.log('🎯 Dessin de la flèche de démarrage...');
        
        // Dessiner la flèche dans le canvas
        if (Ihm_Manche.flc_ctx) {
            Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);
            Ihm_Manche.flc_ctx.strokeStyle = "hsla(0, 20%, 100%, .99)";
            Ihm_Manche.flc_ctx.lineWidth = 2;
            Ihm_Manche.flc_ctx.beginPath();
            
            const pos0 = Ihm_Manche.posNotePourFl_arr[0];
            const pos1 = Ihm_Manche.posNotePourFl_arr[1];
            
            console.log('   📍 Position 0:', pos0);
            console.log('   📍 Position 1:', pos1);
            
            if (pos0 && pos1) {
                Ihm_Manche.canvas_arrow(Ihm_Manche.flc_ctx, pos0.x, pos0.y, pos1.x, pos1.y);
                Ihm_Manche.flc_ctx.stroke();
                console.log('✅ Flèche de démarrage dessinée entre les positions:', pos0, '→', pos1);
            } else {
                console.warn('⚠️ Positions invalides pour la flèche');
            }
        } else {
            console.warn('⚠️ flc_ctx non disponible');
        }
    } else {
        console.warn('⚠️ posNotePourFl_arr trop court pour dessiner la flèche');
    }
    console.log('🎯 === FIN DIAGNOSTIC FLÈCHE ===');
} else {
    console.warn('⚠️ exoAccENCours_arr vide, impossible de remplir posNotePourFl_arr');
}
// on éteind tout
Ihm_Manche.cacheToutesNotes();
    // puis on allume un peu certaines
    Ihm_Manche.opacityToutesNotesAcc(0.2, Manche.accTrsp);
    // Uniformisation
    Manche.cercleAccStyleDefaut_all();

    // Vérifier que l'exercice en cours existe et contient des données
    if (!JoueExo.exoAccENCours_arr[JoueExo.numExo] || JoueExo.exoAccENCours_arr[JoueExo.numExo].length === 0) {
        console.warn('⚠️ Exercice en cours vide, régénération des données...');
        // Forcer la régénération des données
        if (typeof JoueExo.generationArray === 'function') {
            JoueExo.generationArray();
        }
        // Si toujours vide après régénération, sortir
        if (!JoueExo.exoAccENCours_arr[JoueExo.numExo] || JoueExo.exoAccENCours_arr[JoueExo.numExo].length === 0) {
            console.error('❌ Impossible de générer les données de l\'exercice');
            return;
        }
    }

    // allume Accord
    for (var cf = 0; cf < JoueExo.exoAccENCours_arr[JoueExo.numExo].length; cf++) {
        try {
            var f = JoueExo.exoAccENCours_arr[JoueExo.numExo][cf].fret;
            var c = JoueExo.exoAccENCours_arr[JoueExo.numExo][cf].corde;
            Manche.cercleAccStyleAllume(f, c);
        } catch (error) {
            console.warn("Boulette  MajCercleManche : \n"
                + "Exo : " + JoueExo.numExo + "\ncf : " + cf + "\n"
                + error + "\nJoueExo.exoAccENCours_arr : %o", JoueExo.exoAccENCours_arr);

        }
    }


    // Fleche sens démarrage
    Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);

    const pos0 = document.querySelector("#manche_sec").getBoundingClientRect();
    const py = 0; // Pas de correction verticale
    const px = 0; // Pas de correction horizontale

    Ihm_Manche.flc_ctx.strokeStyle = "hsla(0, 20%, 100%, .99)";
    Ihm_Manche.flc_ctx.beginPath();
    
    // Vérifier que le tableau contient au moins 2 éléments avant de dessiner la flèche
    if (Ihm_Manche.posNotePourFl_arr.length >= 2) {
        const el0 = Ihm_Manche.posNotePourFl_arr[0];
        const el = Ihm_Manche.posNotePourFl_arr[1];
        var a = pos0.y - py;
        Ihm_Manche.canvas_arrow(Ihm_Manche.flc_ctx, el0.x - px, el0.y - a, el.x - px, el.y - a);
        Ihm_Manche.flc_ctx.stroke();
    }


    // puis on allume un peu certaines
    // Ihm_Manche.opacityToutesNotesAcc(0.2, Manche.accTrsp);

    // Canvas

    // Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);
    // Ihm_Manche.flc_ctx.lineWidth = 2;
    // Ihm_Manche.flc_ctx.strokeStyle = "#FFF"; // f et c

    // Ihm_Manche.flc_ctx.beginPath();
    // let i = 1;
    // // for (let i = 1; i < Ihm_Manche.posNotePourFl_arr.length; i++) {
    // const pos0 = document.querySelector("#manche_sec").getBoundingClientRect();
    // const el0 = Ihm_Manche.posNotePourFl_arr[i - 1];
    // const el = Ihm_Manche.posNotePourFl_arr[i];
    // Ihm_Manche.canvas_arrow(Ihm_Manche.flc_ctx, el0.x, el0.y - pos0.y + 10, el.x, el.y - pos0.y + 10);
    // // }
    // Ihm_Manche.flc_ctx.stroke();
}


/**
 * 
 */
JoueExo.placeLesDoigts = function () {
    try {
        //LogManager.debug("JoueExo.fretUsed_arr : %o", JoueExo.fretUsed_arr);

        for (var fr = 0; fr < JoueExo.fretUsed_arr[JoueExo.numExo].length; fr++) {
            var d = document.querySelector("#laMain_div .d" + fr);
            d.style.width = Manche.largeurDoigt + "px";

            if (Manche.sens === "left") {
                d.style.right = (Manche.width - Manche.frette_arr[JoueExo.fretUsed_arr[JoueExo.numExo][fr]].posX) + "px";
            } else {
                d.style.right = (Manche.frette_arr[JoueExo.fretUsed_arr[JoueExo.numExo][fr]].posX - Manche.largeurDoigt) + "px";
            }
        }
        //

        var min = 110;
        var max = 0;
        // on mémorise min et max fret
        for (var fr = 0; fr < JoueExo.fretUsed_arr[JoueExo.numExo].length; fr++) {
            if (JoueExo.fretUsed_arr[JoueExo.numExo][fr] > max) {
                max = JoueExo.fretUsed_arr[JoueExo.numExo][fr];
            }
            if (JoueExo.fretUsed_arr[JoueExo.numExo][fr] < min) {
                min = JoueExo.fretUsed_arr[JoueExo.numExo][fr];
            }
        }

        //------------------------------------------------
        //
        // on prend toutes les fret entre min et max et 
        // on note celle qui n'est pas utilisée
        //
        for (var cc = min; cc <= max; cc++) {
            var trouve = false;
            for (var fr = 0; fr < JoueExo.fretUsed_arr[JoueExo.numExo].length; fr++) {
                if (JoueExo.fretUsed_arr[JoueExo.numExo][fr] == cc) {
                    trouve = true;
                }
            }
            //
            // on positionne le doigt qui ne joue pas...
            if (!trouve) {
                var doigt = 3;
                var d = document.querySelector("#laMain_div .d" + doigt);

                d.style.width = Manche.largeurDoigt + "px";

                if (Manche.sens === "left") {
                    d.style.right = (Manche.width - Manche.frette_arr[cc].posX) + "px";
                } else {
                    d.style.right = Manche.frette_arr[cc].posX - Manche.largeurDoigt + "px";
                }
            }
        }
    } catch (e) {

    }
}


/** ***************************************************************************************************
 *
 *  Le vue metre
 */
JoueExo.vueMetreNumEncours = 1;
//
JoueExo.vueMetre = function (onOff_b) {

    function raz() {
        document.querySelectorAll("#cadreSpeedPlay_div .form_joueExo .vuMetrePos span").forEach(function (elem) {
            elem.style.backgroundColor = "#0A0";
        });
        try {
            document.querySelector("#cadreSpeedPlay_div .form_joueExo .vuMetrePos span:nth-child(1)").style.backgroundColor = "#A00";
        } catch (error) { }

    }
    //
    if (onOff_b) {
        raz();
        var v = document.querySelector("#cadreSpeedPlay_div .form_joueExo .vuMetrePos span:nth-child(" + JoueExo.vueMetreNumEncours + ")");
        if (JoueExo.vueMetreNumEncours === 1) {
            v.style.backgroundColor = "#F00";
        } else {
            v.style.backgroundColor = "#0F0";

        }
        if (JoueExo.vueMetreNumEncours < 4) {
            JoueExo.vueMetreNumEncours++;
            // JoueExo.timerPlay_id = window.setTimeout(function () {
            //     JoueExo.vueMetre(true);
            // }, Ihm_exo.delayBPM);
        } else {
            //    JoueExo.vueMetre(true);
            JoueExo.vueMetreNumEncours = 1;
        }
    } else {
        // off
        JoueExo.vueMetreNumEncours = 1;
        raz();
    }
}


JoueExo.razValideInvalide = function () {
    //
    // ✔
    document.querySelectorAll(".valide").forEach(function (elem) {
        elem.classList.remove("valide");
    });
    document.querySelectorAll(".invalide").forEach(function (elem) {
        elem.classList.remove("invalide");
    });
}

/**
 * Fait jouer l'exercie en cours une note à chaque appel
 * 
 * Mise en position du cercle vert
 * Note Midi jouée
 * 
 * Ihm_exo.noteEncours est géré à l'extérieur
 * 
 */
JoueExo.joueExoEtapeParEtape = function (test) {
    LogManager.debug('🎸 [JoueExo.joueExoEtapeParEtape] appelée, noteEncours:', Ihm_exo.noteEncours);
    var _test = test || false;
    
    // CORRECTION : Ne pas démarrer la détection automatiquement ici
    // Elle sera démarrée seulement quand l'utilisateur joue réellement une note
    
    //
    var f, c, ff, cc = -1;

    //function joueEtapeParEtape() {
    // css
    // function affInvalide(pos) {
    //     // invalide
    //     ff = JoueExo.exoAccENCours_arr[JoueExo.numExo][Ihm_exo.noteEncours + pos].fret;
    //     cc = JoueExo.exoAccENCours_arr[JoueExo.numExo][Ihm_exo.noteEncours + pos].corde;
    //     document.querySelector("#noteAcc_" + ff + "_" + cc + " .cercleNote").classList.add("invalide");
    // }
    // function affValide(pos) {
    //     // valide
    //     ff = JoueExo.exoAccENCours_arr[JoueExo.numExo][Ihm_exo.noteEncours + pos].fret;
    //     cc = JoueExo.exoAccENCours_arr[JoueExo.numExo][Ihm_exo.noteEncours + pos].corde;
    //     document.querySelector("#noteAcc_" + ff + "_" + cc + " .cercleNote").classList.add("valide");
    // }
    //
    // Vérifie si la note attendue a été jouée.
    // Update score
    // "return error" : userError_b, noteError_b 
    function checkNoteOk(pos) {
        // Si le module de détection d'exercice est actif, éviter le double comptage
        if (window.exerciseNoteDetection && exerciseNoteDetection.isActive) {
            return;
        }
        
        // CORRECTION : Vérifier que les tableaux existent
        if (!Manche.noteJouee_arr || !JoueExo.exoAccENCours_arr || !JoueExo.exoAccENCours_arr[JoueExo.numExo]) {
            console.warn('⚠️ checkNoteOk: Tableaux manquants, validation ignorée');
            return;
        }
        
        // CORRECTION : Vérifier que l'index est valide
        const noteIndex = Ihm_exo.noteEncours + pos;
        if (noteIndex < 0 || noteIndex >= JoueExo.exoAccENCours_arr[JoueExo.numExo].length) {
            console.warn(`⚠️ checkNoteOk: Index invalide ${noteIndex}, validation ignorée`);
            return;
        }
        
        const expectedNote = JoueExo.exoAccENCours_arr[JoueExo.numExo][noteIndex];
        if (!expectedNote || !expectedNote.note) {
            console.warn(`⚠️ checkNoteOk: Note attendue invalide à l'index ${noteIndex}, validation ignorée`);
            return;
        }
        
        var userError_b = true;
        // if bonne note jouée
        for (var nj = 0; nj < Manche.noteJouee_arr.length; nj++) {
            if (Manche.noteJouee_arr[nj] && Manche.noteJouee_arr[nj].note === expectedNote.note) {
                userError_b = false;
                break;
            }
        }
        if (userError_b) {
            JoueExo.notesMalJouees++;
            //affInvalide(pos);
        } else {
            JoueExo.notesBienJouees++;
            //affValide(pos);
        }
        Ihm_score.updateScore();
    }
    //
    // Dessin de la flèche entre les notes à jouer.
    // Positionnne cercle vert (note à jouer)
    // joue la note (midi ou mp3)
    function playy() {
        Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);
        let i = Ihm_exo.noteEncours + 1;

        const pos0 = document.querySelector("#manche_sec").getBoundingClientRect();
        const py = 0; // Pas de correction verticale
        const px = 0; // Pas de correction horizontale

        Ihm_Manche.flc_ctx.strokeStyle = "hsla(0, 20%, 100%, .7)";
        Ihm_Manche.flc_ctx.beginPath();
        
        // Vérifier que les tableaux existent et ont des éléments
        if (Ihm_Manche.posNotePourFl_arr && Ihm_Manche.posNotePourFl_arr.length > 0) {
            if (i < JoueExo.exoAccENCours_arr[JoueExo.numExo].length) {
                // prem's vers précédente
                const el0 = Ihm_Manche.posNotePourFl_arr[i - 1];
                const el = Ihm_Manche.posNotePourFl_arr[i];
                
                // Vérifier que les éléments existent et ont des coordonnées
                if (el0 && el && typeof el0.x !== 'undefined' && typeof el0.y !== 'undefined' && 
                    typeof el.x !== 'undefined' && typeof el.y !== 'undefined') {
                    // Convertir les coordonnées absolues en coordonnées relatives au manche
                    const mancheRect = document.querySelector("#manche_sec").getBoundingClientRect();
                    const x0 = el0.x - mancheRect.x;
                    const y0 = el0.y - mancheRect.y;
                    const x1 = el.x - mancheRect.x;
                    const y1 = el.y - mancheRect.y;
                    
                    // console.log('🎯 Flèche:', x0, y0, '→', x1, y1);
                    Ihm_Manche.canvas_arrow(Ihm_Manche.flc_ctx, x0, y0, x1, y1);
                }
            } else {
                // dern's vers prem's
                const el = Ihm_Manche.posNotePourFl_arr[0];
                const el0 = Ihm_Manche.posNotePourFl_arr[Ihm_exo.noteEncours];
                
                // Vérifier que les éléments existent et ont des coordonnées
                if (el0 && el && typeof el0.x !== 'undefined' && typeof el0.y !== 'undefined' && 
                    typeof el.x !== 'undefined' && typeof el.y !== 'undefined') {
                    // Convertir les coordonnées absolues en coordonnées relatives au manche
                    const mancheRect = document.querySelector("#manche_sec").getBoundingClientRect();
                    const x0 = el0.x - mancheRect.x;
                    const y0 = el0.y - mancheRect.y;
                    const x1 = el.x - mancheRect.x;
                    const y1 = el.y - mancheRect.y;
                    
                    // console.log('🎯 Flèche (fin):', x0, y0, '→', x1, y1);
                    Ihm_Manche.canvas_arrow(Ihm_Manche.flc_ctx, x0, y0, x1, y1);
                }
            }
        }
        
        Ihm_Manche.flc_ctx.stroke();
        //
        JoueExo.postionneCercleVert(c, f);
        //
        // Joue la note MIDI ou MP3...
        // if (Manche.nbSonCharge) {
        //     // joue son bass MP3
        //     AMP.joueUneNoteMp3(Manche.frette_corde_notes_arr[f][c].noteMidi);
        // } else {
        // joue Piano MIDI
        // LogManager.debug(Ihm_exo.noteEncours + " : duree %o",
        //     JoueExo.exoAccENCours_arr[JoueExo.numExo][Ihm_exo.noteEncours].duree);

        // Vérifier que les coordonnées sont valides avant de jouer la note
        if (typeof f !== 'undefined' && typeof c !== 'undefined' && 
            Manche.frette_corde_notes_arr && Manche.frette_corde_notes_arr[f] && 
            Manche.frette_corde_notes_arr[f][c]) {
            
            // CORRECTION : Adapter la durée de la note selon le pattern rythmique ET le tempo
            let noteDuration = 60; // Durée par défaut
            
            // Récupérer le pattern rythmique actuel
            if (typeof RythmSolf !== 'undefined' && RythmSolf.rythmeBass_arr && RythmSolf.arrIndex >= 0) {
                const pattern = RythmSolf.rythmeBass_arr[RythmSolf.arrIndex];
                const beatInPattern = Ihm_exo.bassPartoche_idx % pattern.length;
                const rhythmValue = pattern[beatInPattern];
                
                // CORRECTION : Calculer la durée proportionnelle au tempo pour éviter la résonance
                const tempoBpm = JoueExo.speedBpm || 60; // Tempo de l'exercice
                const beatDurationMs = (60 / tempoBpm) * 1000; // Durée d'un temps en ms
                
                // Adapter la durée selon la valeur rythmique et le tempo
                if (rhythmValue === 60) {
                    // Noire = 1 temps = durée du tempo
                    noteDuration = Math.round(beatDurationMs * 0.8); // 80% du temps pour éviter la résonance
                } else if (rhythmValue === 30) {
                    // Croche = 0.5 temps
                    noteDuration = Math.round(beatDurationMs * 0.4); // 40% du temps
                } else if (rhythmValue === 90) {
                    // Noire pointée = 1.5 temps
                    noteDuration = Math.round(beatDurationMs * 1.2); // 120% du temps
                }
                
                // Limiter la durée pour éviter les chevauchements excessifs
                noteDuration = Math.min(noteDuration, beatDurationMs * 0.9);
                
                console.log(`🎵 Note jouée avec durée adaptée: ${rhythmValue} → ${noteDuration}ms (tempo: ${tempoBpm}bpm, beat: ${Math.round(beatDurationMs)}ms)`);
            }
            
            // CORRECTION : Utiliser audioNotes_arr (avec octaves) au lieu de frette_corde_notes_arr (sans octaves)
            const noteAudio = JoueExo.audioNotes_arr[JoueExo.numExo][Ihm_exo.noteEncours];
            if (noteAudio) {
                console.log(`🎵 CORRECTION AUDIO: Note avec octave: ${noteAudio}`);
                
                // Convertir la note avec octave en note MIDI
                let noteMidi;
                if (typeof noteAudio === 'string' && noteAudio.match(/^[A-G]#?\d+$/)) {
                    // Note avec octave (ex: "G1", "B2", "D3")
                    const note = noteAudio.replace(/\d+$/, ''); // Extraire la note sans octave
                    const octave = parseInt(noteAudio.match(/\d+$/)[0]);
                    
                    // Convertir en note MIDI (G1 = 31, B1 = 35, D2 = 38, etc.)
                    const noteIndex = Manche.nomNotesDiese_arr.indexOf(note);
                    if (noteIndex !== -1) {
                        // Base MIDI (C-1 = 0) : C4 = 60
                        noteMidi = noteIndex + ((octave + 1) * 12);
                        // Correction de tessiture : les notes d'exo sonnaient une octave trop bas sur le soundfont basse
                        noteMidi += 12;
                        console.log(`🎵 Conversion: ${noteAudio} → noteIndex: ${noteIndex}, octave: ${octave}, MIDI: ${noteMidi} (corrigé +1 octave)`);
                    } else {
                        console.warn(`⚠️ Note non trouvée dans nomNotesDiese_arr: ${note}`);
                        noteMidi = Manche.frette_corde_notes_arr[f][c].noteMidi; // Fallback
                    }
                } else {
                    console.warn(`⚠️ Format de note invalide: ${noteAudio}, utilisation du fallback`);
                    noteMidi = Manche.frette_corde_notes_arr[f][c].noteMidi; // Fallback
                }
                
                AMP.joueUneNoteDuree(noteMidi, noteDuration);
            } else {
                console.warn(`⚠️ Note audio non trouvée, utilisation du fallback`);
                AMP.joueUneNoteDuree(Manche.frette_corde_notes_arr[f][c].noteMidi, noteDuration);
            }
        }
        // }
    }

    //-----------------------------------
    // coordonnée de la note à jouer.
    // CORRECTION : Protection contre l'erreur d'index
    if (Ihm_exo.noteEncours >= JoueExo.exoAccENCours_arr[JoueExo.numExo].length) {
        LogManager.warn('⚠️ noteEncours hors limites: ' + Ihm_exo.noteEncours + ' >= ' + JoueExo.exoAccENCours_arr[JoueExo.numExo].length);
        return;
    }
    
    // CORRECTION : Vérifier que noteEncours est valide avant d'accéder au tableau
    if (Ihm_exo.noteEncours < 0 || Ihm_exo.noteEncours >= JoueExo.exoAccENCours_arr[JoueExo.numExo].length) {
        console.log('⚠️ [JOUEEXO] noteEncours invalide:', Ihm_exo.noteEncours, '- arrêt de la fonction');
        return;
    }
    
    f = JoueExo.exoAccENCours_arr[JoueExo.numExo][Ihm_exo.noteEncours].fret;
    c = JoueExo.exoAccENCours_arr[JoueExo.numExo][Ihm_exo.noteEncours].corde;
    
    // CORRECTION : Mettre à jour la position de la flèche pour la note courante
    if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.cerclesPos_arrow === 'function') {
        Ihm_Manche.cerclesPos_arrow();
    }
    
    // LOG : Afficher quelle note est jouée (LOGS SUPPRIMÉS POUR PERFORMANCE)
    // clog.exercise('🎵 Note jouée: fret=' + f + ' corde=' + c + ' (noteEncours=' + Ihm_exo.noteEncours + ' countRepeat=' + JoueExo.countRepeat + ')', 'note');

    //LogManager.debug("JoueExo.exoAccENCours_arr[JoueExo.numExo] %o", JoueExo.exoAccENCours_arr[JoueExo.numExo]);
    // LogManager.debug(Ihm_exo.noteEncours + " / " + JoueExo.exoAccENCours_arr[JoueExo.numExo].length + "  F : " + f + "  c : " + c);

    if (!_test) {
        // CORRECTION : Compter la note précédente à chaque progression
        // Cela garantit que toutes les notes sont comptées, y compris la première et la dernière
        if (Ihm_exo.noteEncours >= 0) {
            //LogManager.debug("Ihm_exo.noteEncours : " + Ihm_exo.noteEncours);
            // DÉSACTIVÉ : Le nouveau système de détection gère déjà la validation
            // if (AudioIN.audioActif_b) {
            //     // Compter la note précédente (noteEncours - 1)
            //     if (Ihm_exo.noteEncours > 0) {
            //         checkNoteOk(-1);
            //     } else if (JoueExo.countRepeat > 0) {
            //         // Pour la première note d'une répétition, compter la dernière note de la répétition précédente
            //         checkNoteOk(JoueExo.exoAccENCours_arr[JoueExo.numExo].length - 1);
            //     }
            // }
            // CORRECTION : Ne pas vider noteJouee_arr automatiquement car cela peut causer la perte de notes détectées
            // Manche.noteJouee_arr = []; // SUPPRIMÉ : peut causer la perte de notes détectées en temps réel
        }
    }

    // CORRECTION POINT 1 : Synchronisation de l'affichage des notes
    // L'affichage doit être synchronisé avec le moment où la note est réellement jouée
    try {
        let expectedNote = null;
        
        // CORRECTION : Utiliser la note qui vient d'être jouée (noteEncours - 1) pour l'affichage
        // Car au moment où on joue B, on veut vérifier si G a été bien joué par l'utilisateur
        let noteIndexForDisplay = Ihm_exo.noteEncours - 1;
        if (noteIndexForDisplay < 0) {
            noteIndexForDisplay = JoueExo.exoAccENCours_arr[JoueExo.numExo].length - 1;
        }
        
        if (JoueExo && JoueExo.exoAccENCours_arr && JoueExo.exoAccENCours_arr[JoueExo.numExo] && 
            JoueExo.exoAccENCours_arr[JoueExo.numExo][noteIndexForDisplay]) {
            expectedNote = JoueExo.exoAccENCours_arr[JoueExo.numExo][noteIndexForDisplay].note;
        }
        
        if (expectedNote) {
            if (window.exerciseNoteDetection && typeof window.exerciseNoteDetection.updateFrequencyDisplay === 'function') {
                const detected = (window.Manche && typeof Manche.freq_jouee === 'number') ? Manche.freq_jouee : 0;
                window.exerciseNoteDetection.updateFrequencyDisplay(detected, expectedNote);
            } else {
                const h1 = document.getElementById('affGrosseNotejouee_h1');
                if (h1) {
                    // Afficher la note qui vient d'être jouée pour la vérification
                    h1.innerHTML = `<span class="detected">--Hz<br>--</span>&nbsp;&nbsp;<span class="expected" style="font-weight: bold;">${expectedNote}</span>`;
                }
            }
        }
    } catch (_e) { }

    playy();

    // FIN ? (LOGS SUPPRIMÉS POUR PERFORMANCE)
    // clog.exercise('🔍 Vérification fin exercice - play_b:' + JoueExo.play_b + ' noteEncours:' + Ihm_exo.noteEncours + ' exoLength:' + (JoueExo.exoAccENCours_arr[JoueExo.numExo]?.length || 'undefined') + ' countRepeat:' + JoueExo.countRepeat + ' nbRepeat:' + JoueExo.nbRepeat, 'check');
    
    // DIAGNOSTIC : Vérifier la condition de fin de séquence (LOGS SUPPRIMÉS POUR PERFORMANCE)
    // clog.exercise('🔍 Condition fin séquence: ' + Ihm_exo.noteEncours + ' >= ' + (JoueExo.exoAccENCours_arr[JoueExo.numExo].length - 1), 'check');
    
    // CORRECTION : Dérouler le tableau de 8 notes sans répétitions
    console.log('🎵 [JOUEEXO] Progression - noteEncours:', Ihm_exo.noteEncours, '/', JoueExo.totalCoupExo);
    
            // CORRECTION : Condition d'arrêt basée sur totalCoupExo
        if (Ihm_exo.noteEncours >= JoueExo.totalCoupExo) {
        // CORRECTION : Laisser la dernière note être jouée et évaluée
        console.log('🎵 [JOUEEXO] Dernière note jouée (index ' + Ihm_exo.noteEncours + ')');
        
        // Continuer vers la note suivante pour déclencher l'arrêt
        Ihm_exo.noteEncours++;
        
        // CORRECTION : Arrêter immédiatement l'exercice
        console.log('✅ Exercice terminé après ' + JoueExo.totalCoupExo + ' notes');
        
        // CORRECTION : Arrêter le timer métronome
        if (Partoche.timerMetroId) {
            clearInterval(Partoche.timerMetroId);
            Partoche.timerMetroId = null;
            console.log('🛑 Timer métronome arrêté');
        }
        
        // CORRECTION : Marquer l'exercice comme terminé
        JoueExo.play_b = false;
        
        // CORRECTION : Appeler stop() pour finaliser
        JoueExo.stop();
        return;
    } else {
        // Continuer normalement vers la note suivante
        Ihm_exo.noteEncours++;
        console.log('🎵 Progression vers la note suivante:', Ihm_exo.noteEncours, '/', JoueExo.totalCoupExo);
    }
}


/**
 * Stop le timer
 * MAJ du bouton IHM
 * RAZ Cercle Vert
 * RAZ vueMEtre
 * RAZ Error
 */
JoueExo.stop = function () {
    LogManager.debug('🛑 JoueExo.stop() appelé');
    
    // CORRECTION : Arrêter immédiatement le flag de lecture
    JoueExo.play_b = false;
    
    // CORRECTION : Arrêter TOUS les timers pour éviter le tic-tac continu
    console.log('🛑 Arrêt de tous les timers...');
    
    // 1. Timer métronome principal
    if (Partoche.timerMetroId) {
        clearInterval(Partoche.timerMetroId);
        Partoche.timerMetroId = null;
        console.log('✅ Timer métronome principal arrêté');
    }
    
    // 2. Timer unifié de l'exercice
    if (typeof Ihm_exo !== 'undefined' && Ihm_exo.unifiedTimerId) {
        clearInterval(Ihm_exo.unifiedTimerId);
        Ihm_exo.unifiedTimerId = null;
        console.log('✅ Timer unifié arrêté');
    }
    
    // 3. Timer métronome régulier
    if (typeof Ihm_exo !== 'undefined' && Ihm_exo.regularMetronomeId) {
        clearInterval(Ihm_exo.regularMetronomeId);
        Ihm_exo.regularMetronomeId = null;
        console.log('✅ Timer métronome régulier arrêté');
    }
    
    // 4. Timer de clignotage
    if (typeof Ihm_exo !== 'undefined' && Ihm_exo.clignotageTimer) {
        clearInterval(Ihm_exo.clignotageTimer);
        Ihm_exo.clignotageTimer = null;
        console.log('✅ Timer clignotage arrêté');
    }
    
    // 5. Timer cercle flèche
    if (typeof Ihm_Manche !== 'undefined' && Ihm_Manche.timerCercleFl) {
        clearInterval(Ihm_Manche.timerCercleFl);
        Ihm_Manche.timerCercleFl = null;
        console.log('✅ Timer cercle flèche arrêté');
    }
    
    // 6. Timer attente écoute
    if (typeof Ihm_Manche !== 'undefined' && Ihm_Manche.timerEcoute5s) {
        clearTimeout(Ihm_Manche.timerEcoute5s);
        Ihm_Manche.timerEcoute5s = null;
        console.log('✅ Timer attente écoute arrêté');
    }
    
    console.log('✅ Tous les timers arrêtés');
    
    // CORRECTION : Arrêter tous les timers de manière plus robuste
    if (Partoche.timerMetroId) {
        clearInterval(Partoche.timerMetroId);
        Partoche.timerMetroId = null;
        console.log('🛑 Timer métronome arrêté dans stop()');
    }
    
    // CORRECTION : Arrêter le métronome
    if (Partoche.lecturePartoche_b) {
        Partoche.lecturePartoche_b = false;
        console.log('🛑 Lecture partoche arrêtée');
    }
    
    // CORRECTION : Arrêter tous les timers de métronome (double vérification)
    if (typeof window.TimerManager !== 'undefined' && typeof window.TimerManager.stopAllTimers === 'function') {
        window.TimerManager.stopAllTimers();
        console.log('🛑 Tous les timers arrêtés via TimerManager');
    }
    
    // CORRECTION : Vérifier si l'exercice a vraiment commencé avant d'afficher la modal
    const exerciseHasStarted = (typeof window.exerciseNoteDetection !== 'undefined' && 
                               window.exerciseNoteDetection.hasStarted) ||
                              (typeof Ihm_exo !== 'undefined' && Ihm_exo.noteEncours > 0) ||
                              (typeof JoueExo !== 'undefined' && JoueExo.countRepeat > 0);
    
    // CORRECTION : Vérifier si l'exercice est vraiment terminé (tableau selon totalCoupExo déroulé)
    const exerciseIsFinished = typeof Ihm_exo !== 'undefined' && 
                              Ihm_exo.noteEncours >= JoueExo.totalCoupExo;
    
    // CORRECTION : Si la détection est active, déléguer l'affichage final à exerciseNoteDetection
    if (typeof window.exerciseNoteDetection !== 'undefined' && window.exerciseNoteDetection.isActive) {
        try {
            console.log('🔄 Délégation de la fin d\'exercice à exerciseNoteDetection');
            window.exerciseNoteDetection.finishExercise();
            return;
        } catch(_e) {
            console.warn('⚠️ Impossible d\'appeler finishExercise(), fallback modal');
        }
    }

    // CORRECTION : Ne pas afficher la modal ici car elle est déjà gérée par Ihm_exo.finishExercise()
    // La modal est affichée par le système de détection de notes qui a les vrais scores
    console.log('✅ JoueExo.stop() terminé - modal gérée par le système de détection');
}

/**
 * Gère la séparation des notes avec et sans octaves
 * Crée deux tableaux : un pour l'audio (avec octaves) et un pour la comparaison (sans octaves)
 */
JoueExo.manageNoteArrays = function (numExo) {
    LogManager.debug(`🔧 Gestion des tableaux de notes pour l'exercice ${numExo}`);
    
    if (!JoueExo.exoS[numExo] || !JoueExo.exoS[numExo].notes_arr) {
        LogManager.error(`❌ Données d'exercice manquantes pour l'exercice ${numExo}`);
        return false;
    }
    
    const sourceNotes = JoueExo.exoS[numExo].notes_arr;
    
    // Tableau pour l'audio (avec octaves) - ex: ["G1", "B1", "D2", "B1"]
    JoueExo.audioNotes_arr = JoueExo.audioNotes_arr || [];
    JoueExo.audioNotes_arr[numExo] = [...sourceNotes];
    
    // Tableau pour la comparaison (sans octaves) - ex: ["G", "B", "D", "B"]
    JoueExo.compareNotes_arr = JoueExo.compareNotes_arr || [];
    JoueExo.compareNotes_arr[numExo] = sourceNotes.map(note => note.replace(/\d+$/, ''));
    
    LogManager.debug(`🎵 Notes audio (avec octaves): [${JoueExo.audioNotes_arr[numExo].join(', ')}]`);
    LogManager.debug(`🔍 Notes comparaison (sans octaves): [${JoueExo.compareNotes_arr[numExo].join(', ')}]`);
    
    return true;
};

/**
 * Récupère les notes pour l'audio (avec octaves)
 */
JoueExo.getAudioNotes = function (numExo) {
    if (JoueExo.audioNotes_arr && JoueExo.audioNotes_arr[numExo]) {
        return JoueExo.audioNotes_arr[numExo];
    }
    // Fallback vers les notes sources si le tableau audio n'est pas disponible
    return JoueExo.exoS[numExo] ? JoueExo.exoS[numExo].notes_arr : [];
};

/**
 * Récupère les notes pour la comparaison (sans octaves)
 */
JoueExo.getCompareNotes = function (numExo) {
    if (JoueExo.compareNotes_arr && JoueExo.compareNotes_arr[numExo]) {
        return JoueExo.compareNotes_arr[numExo];
    }
    // Fallback : créer le tableau de comparaison à la volée
    if (JoueExo.exoS[numExo] && JoueExo.exoS[numExo].notes_arr) {
        return JoueExo.exoS[numExo].notes_arr.map(note => note.replace(/\d+$/, ''));
    }
    return [];
};


