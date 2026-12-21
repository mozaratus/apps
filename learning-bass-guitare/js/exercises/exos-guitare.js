/**
 * exos-guitare.js : liste d'exercices propre à la guitare (grand débutant).
 *
 * - Quand l'instrument choisi est la guitare, Coach affiche cette liste ;
 *   pour les basses, la liste d'origine (JoueExo.exoS) est remise.
 * - Chaque liste garde sa propre progression (les cadenas ne se mélangent pas).
 * - Les exercices guitare donnent leurs positions exactes (tablature) :
 *   « 6:0 » = 6e corde (Mi grave) à vide, « 2:1 » = 2e corde (Si), case 1.
 *   « 5:2:2 » impose en plus le doigt (2 = majeur) pour respecter la forme d'accord.
 *   Ainsi on travaille les vraies formes d'accords ouverts, note par note
 *   (la détection d'une note seule est fiable), avant l'atelier d'accords.
 * - Quelques exercices sont communs aux deux listes (même nom, mêmes notes).
 */
(function () {
    'use strict';
    if (typeof JoueExo === 'undefined' || !Array.isArray(JoueExo.exoS)) return;

    var CLE_PROG = 'learningStrings_progress';
    var CLE_LISTE = 'coach_liste_active';

    // Copie de la liste basse d'origine
    var LISTE_BASSE = JoueExo.exoS.slice();
    function communs(nom) {
        return LISTE_BASSE.filter(function (e) { return e && e.nom === nom; })[0];
    }

    // numMode des accords de la partoche (niveau « pratique ») : 0 majeur, 1 mineur
    var LISTE_GUITARE = [
        // ---- Technique (typeExo 0)
        {
            nom: 'Cordes à vide', tab: '6:0 5:0 4:0 3:0 2:0 1:0 2:0 3:0', rythme: 0, typeExo: 0,
            partoche: [{ fdtal: 'E', numMode: 1 }, { fdtal: 'A', numMode: 1 }, { fdtal: 'D', numMode: 0 }, { fdtal: 'G', numMode: 0 }]
        },
        {
            nom: 'Premières notes', tab: '2:0 2:1 2:3 1:0 1:1 1:3 1:1 1:0', rythme: 0, typeExo: 0,
            partoche: [{ fdtal: 'C', numMode: 0 }, { fdtal: 'G', numMode: 0 }, { fdtal: 'A', numMode: 1 }, { fdtal: 'G', numMode: 0 }]
        },
        communs('Chromatique 1-2-3-4'),
        communs('Alternance des doigts'),
        // ---- Accords décomposés (arpèges), typeExo 1
        {
            nom: 'Em', tab: '6:0 5:2:2 4:2:3 3:0 2:0 1:0', rythme: 0, typeExo: 1,
            partoche: [{ fdtal: 'E', numMode: 1 }, { fdtal: 'A', numMode: 1 }, { fdtal: 'E', numMode: 1 }, { fdtal: 'B', numMode: 0 }]
        },
        {
            nom: 'Am', tab: '5:0 4:2:2 3:2:3 2:1:1 1:0 2:1:1', rythme: 0, typeExo: 1,
            partoche: [{ fdtal: 'A', numMode: 1 }, { fdtal: 'D', numMode: 1 }, { fdtal: 'E', numMode: 0 }, { fdtal: 'A', numMode: 1 }]
        },
        {
            nom: 'C', tab: '5:3:3 4:2:2 3:0 2:1:1 1:0 2:1:1', rythme: 0, typeExo: 1,
            partoche: [{ fdtal: 'C', numMode: 0 }, { fdtal: 'A', numMode: 1 }, { fdtal: 'F', numMode: 0 }, { fdtal: 'G', numMode: 0 }]
        },
        {
            nom: 'G', tab: '6:3:2 5:2:1 4:0 3:0 2:0 1:3:3', rythme: 0, typeExo: 1,
            partoche: [{ fdtal: 'G', numMode: 0 }, { fdtal: 'C', numMode: 0 }, { fdtal: 'D', numMode: 0 }, { fdtal: 'G', numMode: 0 }]
        },
        {
            nom: 'D', tab: '4:0 3:2:1 2:3:3 1:2:2 2:3:3 3:2:1', rythme: 0, typeExo: 1,
            partoche: [{ fdtal: 'D', numMode: 0 }, { fdtal: 'G', numMode: 0 }, { fdtal: 'A', numMode: 0 }, { fdtal: 'D', numMode: 0 }]
        },
        {
            nom: 'E', tab: '6:0 5:2:2 4:2:3 3:1:1 2:0 1:0', rythme: 0, typeExo: 1,
            partoche: [{ fdtal: 'E', numMode: 0 }, { fdtal: 'A', numMode: 0 }, { fdtal: 'B', numMode: 0 }, { fdtal: 'E', numMode: 0 }]
        },
        // ---- Gammes, typeExo 4
        {
            nom: 'C majeure', tab: '5:3 4:0 4:2 4:3 3:0 3:2 2:0 2:1', rythme: 0, typeExo: 4,
            partoche: [{ fdtal: 'C', numMode: 0 }, { fdtal: 'F', numMode: 0 }, { fdtal: 'G', numMode: 0 }, { fdtal: 'C', numMode: 0 }]
        },
        {
            nom: 'E pentatonique mineure', tab: '6:0 6:3 5:0 5:2 4:0 4:2 3:0 3:2', rythme: 0, typeExo: 4,
            partoche: [{ fdtal: 'E', numMode: 1 }, { fdtal: 'A', numMode: 1 }, { fdtal: 'D', numMode: 0 }, { fdtal: 'E', numMode: 1 }]
        }
    ].filter(Boolean);

    // Notes réelles des cordes à vide, de la 1re (Mi aigu) à la 6e (Mi grave)
    var VIDE = [64, 59, 55, 50, 45, 40];
    var NOMS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    function nomMidi(m) { return NOMS[m % 12] + (Math.floor(m / 12) - 1); }

    /** « 6:0 5:2 » -> [{ corde: 6, fret: 0, note: 'E2' }, …] */
    function lireTab(tab) {
        return String(tab).trim().split(/\s+/).map(function (p) {
            var x = p.split(':');
            var corde = parseInt(x[0], 10), fret = parseInt(x[1], 10);
            var doigt = x.length > 2 ? parseInt(x[2], 10) : undefined;   // doigté imposé (forme d'accord)
            return { corde: corde, fret: fret, doigt: doigt, note: nomMidi(VIDE[corde - 1] + fret) };
        });
    }
    LISTE_GUITARE.forEach(function (e) {
        if (e.tab) {
            e.tabPos = lireTab(e.tab);
            e.notes_arr = e.tabPos.map(function (p) { return p.note; });
        }
    });

    /** Index de corde du manche (c) pour une corde de guitare numérotée 1 à 6 */
    JoueExo.indexCordeGuitare = function (numCorde) {
        var cible = nomMidi(VIDE[numCorde - 1]);
        var tab = (typeof Manche !== 'undefined') && Manche.frette_corde_notes_arr;
        if (tab && tab[0]) {
            for (var c = 0; c < Manche.nbCordes; c++) {
                if (tab[0][c] && tab[0][c].noteOctave === cible) return c;
            }
        }
        return Manche.grosseCordeEnHaut_b ? Manche.nbCordes - numCorde : numCorde - 1;
    };

    function genreInstrument(code) {
        return /G$/.test(String(code || '')) ? 'guitare' : 'basse';
    }
    function instrumentEnregistre() {
        try { return localStorage.getItem('choixInstrument') || localStorage.getItem('selectedInstrument') || ''; }
        catch (e) { return ''; }
    }

    function remplacerListe(liste) {
        JoueExo.exoS.length = 0;
        liste.forEach(function (e) { JoueExo.exoS.push(e); });
        // Tableaux indexés par exercice (voir joueExo.js)
        JoueExo.exoAccENCours_arr = [];
        JoueExo.fretUsed_arr = [];
        JoueExo.notes_arr = [];
        JoueExo.exoSClone = [];
        JoueExo.audioNotes_arr = [];
        JoueExo.compareNotes_arr = [];
        for (var i = 0; i < JoueExo.exoS.length; i++) {
            JoueExo.exoAccENCours_arr[i] = [];
            JoueExo.fretUsed_arr[i] = [];
            JoueExo.notes_arr[i] = [];
            JoueExo.exoSClone[i] = { notes_arr: (JoueExo.exoS[i].notes_arr || []).slice() };
        }
        JoueExo.numExo = 0;
    }

    /** Range la progression de la liste quittée et ressort celle de la liste choisie. */
    function echangerProgression(de, vers) {
        try {
            var actuelle = localStorage.getItem(CLE_PROG);
            if (actuelle !== null) localStorage.setItem(CLE_PROG + '__' + de, actuelle);
            var gardee = localStorage.getItem(CLE_PROG + '__' + vers);
            if (gardee !== null) localStorage.setItem(CLE_PROG, gardee);
            else localStorage.removeItem(CLE_PROG);
            localStorage.setItem(CLE_LISTE, vers);
        } catch (e) { /* stockage indisponible */ }
    }

    function listeActive() {
        try { return localStorage.getItem(CLE_LISTE) || 'basse'; } catch (e) { return 'basse'; }
    }

    /**
     * Applique la liste qui correspond à l'instrument.
     * @param {string} code  'G', 'B4', 'choixIns_G'…
     * @param {boolean} reconstruire  regénérer la liste à l'écran
     */
    JoueExo.appliquerListeInstrument = function (code, reconstruire) {
        var voulu = genreInstrument(code);
        var avant = listeActive();
        var dejaBonne = JoueExo.exoS.length && (voulu === 'guitare') === (JoueExo.exoS[0] === LISTE_GUITARE[0]);
        if (dejaBonne && avant === voulu) return false;
        if (avant !== voulu) echangerProgression(avant, voulu);
        remplacerListe(voulu === 'guitare' ? LISTE_GUITARE : LISTE_BASSE);
        JoueExo.listeInstrument = voulu;
        if (reconstruire && typeof Ihm_listeExo !== 'undefined') {
            try {
                Ihm_listeExo.niveauEtPb_arr = [];
                Ihm_listeExo.loadProgressFromLocalStorage();
                Ihm_listeExo.creeBhAvcPBar();
                if (typeof JoueExo.generationArray === 'function') JoueExo.generationArray();
                Ihm_listeExo.genereHTML(true);
            } catch (e) {
                console.warn('⚠️ Liste d’exercices : reconstruction impossible', e);
            }
        }
        try { window.dispatchEvent(new CustomEvent('coachlistechange', { detail: { liste: voulu } })); } catch (e) { /* ignoré */ }
        return true;
    };

    // Noms traduits des nouveaux exercices (les autres sont dans textes.js)
    var NOMS_TRAD = {
        'Cordes à vide': {
            fr: 'Cordes à vide', en: 'Open strings', es: 'Cuerdas al aire', de: 'Leere Saiten', it: 'Corde a vuoto',
            ar: 'أوتار مفتوحة', hi: 'खुले तार', ja: '開放弦', ru: 'Открытые струны'
        },
        'Premières notes': {
            fr: 'Premières notes', en: 'First notes', es: 'Primeras notas', de: 'Erste Töne', it: 'Prime note',
            ar: 'النغمات الأولى', hi: 'पहले स्वर', ja: '最初の音', ru: 'Первые ноты'
        },
        'C majeure': {
            fr: 'C majeure', en: 'C major', es: 'C mayor', de: 'C-Dur', it: 'C maggiore',
            ar: 'دو الكبير', hi: 'सी मेजर', ja: 'ハ長調 (C)', ru: 'До мажор (C)'
        }
    };
    var COURTS = {
        'C majeure': {
            fr: 'maj.', en: 'maj.', es: 'mayor', de: 'Dur', it: 'magg.',
            ar: 'كبير', hi: 'मेजर', ja: '長調', ru: 'маж.'
        }
    };
    function langue() {
        var lm = window.LanguageManager;
        return (lm && lm.currentLanguage) || 'fr';
    }
    function trad(dico, nom) {
        var d = dico[typeof nom === 'string' ? nom.trim() : ''];
        if (!d) return null;
        return d[langue()] || d.en || d.fr;
    }
    var nomTraduitOrigine = JoueExo.nomTraduit;
    JoueExo.nomTraduit = function (nom) {
        return trad(NOMS_TRAD, nom) || nomTraduitOrigine.call(JoueExo, nom);
    };
    var nomCourtOrigine = JoueExo.nomCourt;
    JoueExo.nomCourt = function (nom) {
        return trad(COURTS, nom) || nomCourtOrigine.call(JoueExo, nom);
    };

    JoueExo.LISTE_GUITARE = LISTE_GUITARE;
    JoueExo.LISTE_BASSE = LISTE_BASSE;

    // Au chargement : la bonne liste avant que l'écran d'accueil ne soit construit
    JoueExo.appliquerListeInstrument(instrumentEnregistre(), false);
})();
