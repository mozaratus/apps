
// ============================================================
// NOUVELLE LOGIQUE : Timer unifié avec tableau complet
// Basée sur startExo.txt - Un seul timer, un seul tableau
// ============================================================

var Ihm_exo = {};

// Variables de base
Ihm_exo.nuitJour = "nuit";
Ihm_exo.delayBPM = 0;
Ihm_exo.noteEncours = -1;
Ihm_exo.bassPartoche_idx = 0;
Ihm_exo.pianoPartoche_idx = 0;
Ihm_exo.pointeurPartoche_delta = 30;
Ihm_exo.noteExoAJouerStyle = {};
Ihm_exo.clignotageTimer = 0;
Ihm_exo.joueExoFromBassiste_b = false;

// Variables pour la nouvelle logique
Ihm_exo.refTimer = 0;
Ihm_exo.currentTimelineIndex = 0;
Ihm_exo.exerciseStarted = false;
Ihm_exo.unifiedTimerId = null;
Ihm_exo.regularMetronomeId = null;
Ihm_exo.completeTimeline = [];
Ihm_exo.listenPreviewActive = false;
Ihm_exo.listenPreviewTimerId = null;
Ihm_exo.listenTransitionTimeoutId = null;
Ihm_exo.exerciseStartTimeoutId = null;
Ihm_exo.phaseLabelTimeoutId = null;
Ihm_exo.isStartingExercise = false;
Ihm_exo.skipListenPreviewOnce = false;
Ihm_exo.listenPreviewStorageKey = 'learningStrings_listenIntro_v1';

Ihm_exo.getExpectedNotesForDetection = function () {
    const generatedNotes = JoueExo.exoAccENCours_arr?.[JoueExo.numExo];
    if (Array.isArray(generatedNotes) && generatedNotes.length > 0
        && generatedNotes.every(note => typeof note?.note === 'string')) {
        return generatedNotes.map(note => note.note.replace(/\d+$/, ''));
    }

    const exercise = JoueExo.exoS?.[JoueExo.numExo];
    const sourceNotes = exercise?.notes_arr?.map(note => note.replace(/\d+$/, ''));
    if (!sourceNotes?.length) {
        console.error('❌ Impossible de préparer la détection : notes de l’exercice indisponibles');
        return [];
    }

    console.warn('⚠️ Séquence générée indisponible, préparation des notes attendues depuis la source');
    let nbRepeat;
    if (JoueExo.niveau === 0) {
        nbRepeat = 2;
    } else if (JoueExo.niveau === 1 || JoueExo.niveau === 2) {
        nbRepeat = 4;
    } else {
        nbRepeat = 6;
    }

    const expected = [];
    for (let repeat = 0; repeat < nbRepeat; repeat++) {
        expected.push(...sourceNotes);
    }
    if (exercise.typeExo === 1) {
        expected.push(sourceNotes[0]);
    }
    return expected;
};

// CORRECTION : Ajouter les fonctions manquantes
Ihm_exo.creeHtml = function () {
    Ihm_exo.noteExoAJouerStyle = document.querySelector("#noteExoAJouer").style;
};

Ihm_exo.creeCanvas = function () {
    console.log('🎨 creeCanvas appelé');
    
    // Vérifier que les données nécessaires sont disponibles
    if (!JoueExo.exoAccENCours_arr || !JoueExo.fretUsed_arr) {
        console.warn('⚠️ Données manquantes pour creeCanvas:', {
            exoAccENCours_arr: !!JoueExo.exoAccENCours_arr,
            fretUsed_arr: !!JoueExo.fretUsed_arr
        });
        return;
    }
    // Précondition: s'assurer que les données des exos sont générées avant de dessiner
    try {
        const dataReady = Array.isArray(JoueExo.exoAccENCours_arr) && JoueExo.exoAccENCours_arr.some(arr => Array.isArray(arr) && arr.length > 0);
        const fretReady = Array.isArray(JoueExo.fretUsed_arr) && JoueExo.fretUsed_arr.some(arr => Array.isArray(arr) && arr.length > 0);
        const mancheReady = (Manche && Manche.frette_corde_notes_arr && Manche.frette_corde_notes_arr[0] && Manche.frette_corde_notes_arr[0][0]);
        if ((!dataReady || !fretReady) && mancheReady && typeof JoueExo.generationArray === 'function') {
            console.log('🔧 Données exo non prêtes pour miniCadres — appel de generationArray()');
            JoueExo.generationArray();
        }
    } catch(_e) {}
    
    var marge_cnvX = 17, marge_cnvY = 6;
    // les exos
    for (let numExo = 0; numExo < JoueExo.exoAccENCours_arr.length; numExo++) {
        // les notes de l'exo
        const exercisePositions = JoueExo.exoAccENCours_arr[numExo];
        const exerciseFrets = Array.isArray(exercisePositions)
            ? exercisePositions.map(position => position?.fret).filter(Number.isFinite)
            : [];
        if (exerciseFrets.length === 0) {
            console.warn(`⚠️ Positions de frettes vides pour exo ${numExo} — miniCadre ignoré`);
            continue;
        }
        const min = Math.min(...exerciseFrets);
        const max = Math.max(...exerciseFrets);

        console.log(`🎨 MiniCadre ${numExo}: min=${min}, max=${max}`);

        try {
            var placeNumber = 10;
            var UnP5 = 1.2;
            // init infos Canvas
            var _canv = document.querySelector("canvas[class='visuAcc_" + numExo + "']");
            if (!_canv) {
                console.warn(`⚠️ Canvas visuAcc_${numExo} non trouvé`);
                continue;
            }
            
            var ctx = _canv.getContext("2d");
            ctx.clearRect(0, 0, _canv.width, _canv.height);

            ctx.lineWidth = 1;
            ctx.strokeStyle = "#ccc"; // f et c
            ctx.fillStyle = "#F00";

            var x, y, c, f = 0;
            var oldX = 0;
            var oldY = 0;
            const denom = (max - min) || 1;
            var pasX = (_canv.width - 3 * marge_cnvX) / denom;
            var pasY = ((_canv.height - placeNumber) - 2 * marge_cnvY) / (Manche.nbCordes - 1);

            ctx.beginPath();
            ctx.fillStyle = "#000";
            if (Manche.sens !== "left") {
                ctx.arc(-13, (_canv.height - placeNumber) / 2, (_canv.height - placeNumber) / 2, 0, Math.PI * 2);
            } else {
                ctx.arc(_canv.width + 13, (_canv.height - placeNumber) / 2, (_canv.height - placeNumber) / 2, 0, Math.PI * 2);
            }
            ctx.fill();
            //
            ctx.fillStyle = "#FFF";
            ctx.font = '8px serif';

            // dessin frettes
            for (let ff = -1; ff <= max - min + 1; ff++) {
                x = ff * pasX + 1.5 * marge_cnvX;
                // les frettes
                ctx.lineWidth = 1;
                ctx.strokeStyle = "#AA0"; // f et c
                ctx.beginPath();
                ctx.moveTo(x, marge_cnvY - 2);
                ctx.lineTo(x, (_canv.height - placeNumber)); // - marge_cnvY);
                ctx.stroke();

                // numério des cases 3, 5, 7
                if (min + ff === 3 || min + ff === 5 || min + ff === 7) {
                    if (Manche.sens !== "left") {
                        x = _canv.width - (ff * pasX + UnP5 * marge_cnvX);
                    } else {
                        x = ff * pasX + UnP5 * marge_cnvX - 5;
                    }
                    ctx.fillText(min + ff, x, _canv.height - 2);
                }
            }
            ctx.fillStyle = "#F00";
            // dessin cordes  
            for (cc = 0; cc < Manche.nbCordes; cc++) {
                // les cordes
                y = cc * pasY + marge_cnvY;
                if (Manche.grosseCordeEnHaut_b) {
                    ctx.lineWidth = (Manche.nbCordes - cc);
                } else {
                    ctx.lineWidth = (1 * cc) + 1;
                }
                ctx.strokeStyle = "#330"; // f et c
                if (ctx.lineWidth > 4) {
                    ctx.lineWidth = 4;
                }
                if (ctx.lineWidth === 1) {
                    ctx.lineWidth = 2;
                }
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(_canv.width, y);
                ctx.stroke();
            }

            //raz
            x = 0;
            y = 0;
            ctx.lineWidth = 1;
            ctx.strokeStyle = "#FFF";

            // dessin de l'accord
            //
            // les traits entre les notes
            for (let t = 0; t < JoueExo.exoAccENCours_arr[numExo].length; t++) {
                c = JoueExo.exoAccENCours_arr[numExo][t].corde;
                f = JoueExo.exoAccENCours_arr[numExo][t].fret - min;

                if (Manche.sens !== "left") {
                    x = _canv.width - (f * pasX + UnP5 * marge_cnvX);
                } else {
                    x = f * pasX + UnP5 * marge_cnvX;
                }
                y = c * pasY + marge_cnvY;

                if (oldX) {
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(oldX, oldY);
                    ctx.stroke();
                }
                oldX = x;
                oldY = y;
            }

            // les points... doigts...
            for (let t = 0; t < JoueExo.exoAccENCours_arr[numExo].length; t++) {
                c = JoueExo.exoAccENCours_arr[numExo][t].corde;
                f = JoueExo.exoAccENCours_arr[numExo][t].fret - min;

                if (Manche.sens !== "left") {
                    x = _canv.width - (f * pasX + UnP5 * marge_cnvX);
                } else {
                    x = f * pasX + UnP5 * marge_cnvX;
                }
                y = c * pasY + marge_cnvY;

                if (oldX) {
                ctx.beginPath();
                if (t === 1) {
                    ctx.fillStyle = "#FFF";
                        ctx.arc(oldX, oldY, (marge_cnvY + 4) / 2, 0, Math.PI * 2);
                } else {
                        ctx.arc(oldX, oldY, (marge_cnvY + 2) / 2, 0, Math.PI * 2);
                }
                ctx.fill();

                ctx.fillStyle = "#F00";
                }
                oldX = x;
                oldY = y;
            }
            //
            oldX = 0;
            oldY = 0;

            console.log(`✅ MiniCadre ${numExo} dessiné avec succès`);

        } catch (e) {
            console.error(`❌ Erreur lors du dessin du MiniCadre ${numExo}:`, e);
        }
    }
    // Dessin de la flèche de départ sur le manche principal (avant Play)
    try {
        if (typeof JoueExo?.majCerclesManche === 'function') {
            JoueExo.majCerclesManche();
        }
        if (Ihm_Manche?.posNotePourFl_arr?.length >= 2 && Ihm_Manche?.flc_ctx && Ihm_Manche?.flc) {
            const a = Ihm_Manche.posNotePourFl_arr[0];
            const b = Ihm_Manche.posNotePourFl_arr[1];
            const r = document.querySelector('#manche_sec')?.getBoundingClientRect();
            if (a && b && r) {
                Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);
                Ihm_Manche.flc_ctx.beginPath();
                Ihm_Manche.canvas_arrow(Ihm_Manche.flc_ctx, a.x - r.x, a.y - r.y, b.x - r.x, b.y - r.y);
                Ihm_Manche.flc_ctx.stroke();
                console.log('✅ Flèche init (avant Play) tracée 0→1');
            }
        }
    } catch (_e) { }
};

Ihm_exo.updateMiniCadres = function () {
    console.log('🖼️ updateMiniCadres appelé');

    // Logs de diagnostic
    console.log('🔍 Diagnostic updateMiniCadres:');
    console.log('  - Manche.nbCordes:', typeof Manche !== 'undefined' ? Manche.nbCordes : 'Manche non défini');
    console.log('  - Manche.nomInstrument:', typeof Manche !== 'undefined' ? Manche.nomInstrument : 'Manche non défini');
    console.log('  - JoueExo.exoS length:', typeof JoueExo !== 'undefined' && JoueExo.exoS ? JoueExo.exoS.length : 'JoueExo.exoS non défini');
    
    // Vérifier que les canvas existent avant de dessiner
    const canvasExists = document.querySelector('canvas[class*="visuAcc_"]');
    if (!canvasExists) {
        console.log('🖼️ Canvas non trouvés, ils seront créés plus tard');
        return;
    }

    // CORRECTION : Régénérer les données avant de redessiner
    if (typeof JoueExo !== 'undefined' && typeof JoueExo.generationArray === 'function') {
        console.log('🔄 Régénération des données d\'exercices...');
        JoueExo.generationArray();

        // Logs après génération
        console.log('🔍 Après generationArray:');
        console.log('  - JoueExo.exoAccENCours_arr length:', typeof JoueExo !== 'undefined' && JoueExo.exoAccENCours_arr ? JoueExo.exoAccENCours_arr.length : 'non défini');
        console.log('  - Premier exercice:', typeof JoueExo !== 'undefined' && JoueExo.exoAccENCours_arr && JoueExo.exoAccENCours_arr[1] ? JoueExo.exoAccENCours_arr[1].length + ' positions' : 'non défini');
    } else {
        console.warn('⚠️ JoueExo.generationArray non disponible - les miniCadres seront mis à jour plus tard');
        // Ne pas appeler creeCanvas si les données ne sont pas prêtes
        return;
    }
    
    // Appeler creeCanvas pour mettre à jour tous les miniCadres
    if (typeof Ihm_exo.creeCanvas === 'function') {
        Ihm_exo.creeCanvas();
        console.log('✅ miniCadres redessinés avec le nouveau nombre de cordes');
    } else {
        console.warn('⚠️ Ihm_exo.creeCanvas non disponible');
    }
};

Ihm_exo.posAccTxt = function () {
    // C2
    var a = JoueExo.exoS[JoueExo.numExo].notes_arr[0];
    // C
    var noteRef = a.substr(0, a.length - 1);
    AccordJoue_h1.innerHTML = noteRef + " " + JoueExo.exoS[JoueExo.numExo].nom;
};

/** Libellé de phase traduit ('listen' = Écoute et regarde, 'yourTurn' = À toi de jouer) */
Ihm_exo.phaseText = function (phase) {
    const lm = window.LanguageManager;
    const txt = lm && typeof lm.get === 'function' ? lm.get('phase.' + phase, 'exercises') : null;
    return typeof txt === 'string' ? txt : '';
};

Ihm_exo.setExercisePhaseLabel = function (text) {
    const label = document.getElementById('exercisePhaseLabel');
    if (!label) return;

    const nextText = typeof text === 'string' ? text : '';
    const currentText = label.textContent;
    const isVisible = getComputedStyle(label).display !== 'none';
    const transitionDelay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 320;

    if (Ihm_exo.phaseLabelTimeoutId) {
        clearTimeout(Ihm_exo.phaseLabelTimeoutId);
        Ihm_exo.phaseLabelTimeoutId = null;
    }

    label.classList.remove('phase-label-enter', 'phase-label-exit');

    if (!nextText) {
        if (!isVisible || !currentText) {
            label.textContent = '';
            label.style.display = 'none';
            return;
        }

        label.classList.add('phase-label-exit');
        Ihm_exo.phaseLabelTimeoutId = window.setTimeout(() => {
            label.style.display = 'none';
            label.textContent = '';
            label.classList.remove('phase-label-exit');
            Ihm_exo.phaseLabelTimeoutId = null;
        }, transitionDelay);
        return;
    }

    if (isVisible && currentText && currentText !== nextText) {
        label.classList.add('phase-label-exit');
        Ihm_exo.phaseLabelTimeoutId = window.setTimeout(() => {
            label.textContent = nextText;
            label.classList.remove('phase-label-exit');
            label.classList.add('phase-label-enter');
            Ihm_exo.phaseLabelTimeoutId = null;
        }, transitionDelay);
        return;
    }

    label.textContent = nextText;
    label.style.display = 'flex';
    label.classList.add('phase-label-enter');
};

Ihm_exo.getFirstFingeredNoteIndex = function (numExo = JoueExo?.numExo) {
    const notes = JoueExo?.exoAccENCours_arr?.[numExo];
    if (!Array.isArray(notes)) return null;
    for (let i = 0; i < notes.length; i++) {
        const finger = notes[i]?.doigt;
        if (Number.isFinite(finger) && finger >= 1 && finger <= 4) return i;
    }
    return null;
};

Ihm_exo.updateHandIndicator = function (noteIndex) {
    const indicator = document.getElementById('nav-hand-indicator');
    if (!indicator) return;

    document.documentElement.dataset.handedness =
        localStorage.getItem('choixGD') === 'Gauche' ? 'Gauche' : 'Droite';

    let resolvedIndex = noteIndex;
    let note = Number.isInteger(resolvedIndex)
        ? JoueExo.exoAccENCours_arr?.[JoueExo.numExo]?.[resolvedIndex]
        : null;
    let finger = note?.doigt;

    // Avant lancement / index 0 : si la première note est à vide, montrer le premier doigt réellement utilisé.
    if (!(Number.isFinite(finger) && finger >= 1 && finger <= 4) && (noteIndex === 0 || noteIndex === null || noteIndex === undefined)) {
        const fallbackIndex = Ihm_exo.getFirstFingeredNoteIndex();
        if (Number.isInteger(fallbackIndex)) {
            resolvedIndex = fallbackIndex;
            note = JoueExo.exoAccENCours_arr?.[JoueExo.numExo]?.[resolvedIndex] || null;
            finger = note?.doigt;
        }
    }

    indicator.querySelectorAll('[data-finger]').forEach(element => {
        element.classList.toggle('is-active', Number(element.dataset.finger) === finger);
    });

    const fingerNamesByLang = {
        fr: ['', 'index', 'majeur', 'annulaire', 'auriculaire'],
        en: ['', 'index', 'middle', 'ring', 'pinky'],
        es: ['', 'índice', 'medio', 'anular', 'meñique'],
        de: ['', 'Zeigefinger', 'Mittelfinger', 'Ringfinger', 'kleiner Finger'],
        it: ['', 'indice', 'medio', 'anulare', 'mignolo'],
        zh: ['', '食指', '中指', '无名指', '小指'],
        hi: ['', 'तर्जनी', 'मध्यमा', 'अनामिका', 'कनिष्ठा'],
        ar: ['', 'السبابة', 'الوسطى', 'البنصر', 'الخنصر']
    };
    const noFingerByLang = {
        fr: 'Doigté non indiqué', en: 'Fingering not indicated', es: 'Digitación no indicada', de: 'Fingersatz nicht angegeben',
        it: 'Diteggiatura non indicata', zh: '未标注指法', hi: 'उंगली निर्देश नहीं', ar: 'تسمية الأصابع غير محددة'
    };
    const lang = (window.LanguageManager && window.LanguageManager.currentLanguage) || document.documentElement.lang || 'fr';
    const fingerNames = fingerNamesByLang[lang] || fingerNamesByLang.fr;
    const noFinger = noFingerByLang[lang] || noFingerByLang.fr;
    indicator.setAttribute(
        'aria-label',
        finger >= 1 && finger <= 4
            ? (lang === 'fr' ? `Doigt ${finger}, ${fingerNames[finger]}` :
               lang === 'en' ? `Finger ${finger}, ${fingerNames[finger]}` :
               lang === 'es' ? `Dedo ${finger}, ${fingerNames[finger]}` :
               lang === 'de' ? `Finger ${finger}, ${fingerNames[finger]}` :
               lang === 'it' ? `Dito ${finger}, ${fingerNames[finger]}` :
               lang === 'zh' ? `手指${finger}，${fingerNames[finger]}` :
               lang === 'hi' ? `उंगली ${finger}, ${fingerNames[finger]}` :
               lang === 'ar' ? `الإصبع ${finger}، ${fingerNames[finger]}` :
               `Finger ${finger}, ${fingerNames[finger]}`)
            : noFinger
    );
};

Ihm_exo.getListenPreviewProgress = function () {
    try {
        const saved = localStorage.getItem(Ihm_exo.listenPreviewStorageKey);
        const progress = saved ? JSON.parse(saved) : {};
        return progress && typeof progress === 'object' && !Array.isArray(progress) ? progress : {};
    } catch (error) {
        console.error('❌ Impossible de lire les écoutes déjà effectuées:', error);
        return {};
    }
};

Ihm_exo.hasSeenListenPreview = function (numExo, niveau) {
    const key = `${numExo}_${niveau}`;
    return Ihm_exo.getListenPreviewProgress()[key] === true;
};

Ihm_exo.markListenPreviewSeen = function (numExo, niveau) {
    const progress = Ihm_exo.getListenPreviewProgress();
    progress[`${numExo}_${niveau}`] = true;

    try {
        localStorage.setItem(Ihm_exo.listenPreviewStorageKey, JSON.stringify(progress));
        return true;
    } catch (error) {
        console.error('❌ Impossible de sauvegarder cette écoute:', error);
        return false;
    }
};

Ihm_exo.shouldShowListenPreview = function () {
    if (typeof onTest_b !== 'undefined' && onTest_b) return false;
    if (Menu.pageCourante !== 'exoArpege_sec' || JoueExo.niveau >= 3) return false;
    return !Ihm_exo.hasSeenListenPreview(JoueExo.numExo, JoueExo.niveau);
};

/**
 * Crée le tableau complet avec décompte + exercice
 * @returns {Array} Tableau des temps en unités de croche [0, 2, 4, 6, 8, 9, 11, 13, ...]
 */
Ihm_exo.createCompleteTimeline = function () {
    console.log('🎯 Création du tableau complet (décompte + exercice) en unités de croche');

    const timeline = [];
    let currentTime = 0;

    // 1. Décompte : 4, 3, 2, 1 (4 temps = 8 croches)
    console.log('📋 Ajout du décompte:');
    for (let i = 0; i < 4; i++) {
        timeline.push(currentTime);
        console.log(`   - Position ${i}: ${currentTime} (décompte ${4 - i})`);
        currentTime += 2; // 2 croches = 1 temps
    }

    // 2. Exercice : Pattern rythmique selon la difficulté
    console.log('📋 Ajout de l\'exercice:');
    const pattern = RythmSolf.rythmeBass_arr[RythmSolf.arrIndex];
    console.log(`   - Pattern utilisé: [${pattern.join(', ')}]`);

    // CORRECTION : Utiliser la variable unique totalCoupExo pour le nombre de notes à jouer
    const notesToPlay = JoueExo.totalCoupExo;
    console.log('🎯 Création timeline avec', notesToPlay, 'notes (totalCoupExo:', JoueExo.totalCoupExo, ')');

    for (let i = 0; i < notesToPlay; i++) {
        const beatInPattern = i % pattern.length;
        const rhythmValue = pattern[beatInPattern];

        timeline.push(currentTime);
        console.log(`   - Note ${i + 1}: ${currentTime} (${rhythmValue === 60 ? 'noire' : rhythmValue === 30 ? 'croche' : rhythmValue === 90 ? 'noire pointée' : 'autre'})`);

        // CORRECTION : Convertir correctement les valeurs rythmiques en unités de croche
        let rhythmUnits;
        if (rhythmValue === 30) {
            rhythmUnits = 1; // Croche = 1 unité
        } else if (rhythmValue === 60) {
            rhythmUnits = 2; // Noire = 2 unités
        } else if (rhythmValue === 90) {
            rhythmUnits = 3; // Noire pointée = 3 unités
        } else if (rhythmValue === 120) {
            rhythmUnits = 4; // Blanche = 4 unités
        } else {
            rhythmUnits = 2; // Par défaut = 2 unités
        }
        currentTime += rhythmUnits;
    }

    console.log('📋 Tableau complet:', timeline);
    return timeline;
};

/**
 * Démarre l'exercice avec la nouvelle logique unifiée
 */
Ihm_exo.startExerciseUnified = function () {
    if (Ihm_exo.listenPreviewActive || Ihm_exo.unifiedTimerId) {
        console.warn('⚠️ Exercice ignoré : un cycle de lecture est déjà actif');
        return false;
    }

    if (Ihm_exo.regularMetronomeId) {
        clearInterval(Ihm_exo.regularMetronomeId);
        Ihm_exo.regularMetronomeId = null;
    }

    console.log('🚀 Démarrage exercice avec logique unifiée');
    // Afficher le message dès le lancement (reste visible même au 2e essai sans "écoute et regarde")
    Ihm_exo.setExercisePhaseLabel(Ihm_exo.phaseText('yourTurn'));

    // Calculer la vitesse d'une croche en millisecondes pour le setInterval
    const bpm = JoueExo.speedBpm || 60;
    const crocheMs = Math.round(60000 / (bpm * 2)); // Calcul correct de la vitesse croche
    console.log(`⏰ Timer unifié démarré - BPM: ${bpm}, vitesse croche: ${crocheMs}ms`);

    // CORRECTION : Initialiser noteEncours à 0 pour que la première note soit jouée
    Ihm_exo.noteEncours = 0;
    console.log('🔧 noteEncours initialisé à:', Ihm_exo.noteEncours);

    // Créer le tableau complet en unités de croche
    const completeTimeline = Ihm_exo.createCompleteTimeline();
    Ihm_exo.completeTimeline = completeTimeline;

    // Initialiser les variables
    Ihm_exo.refTimer = 0;
    Ihm_exo.currentTimelineIndex = 0;
    Ihm_exo.exerciseStarted = false;
    Ihm_exo.firstNoteTriggered = false;

    // Masquer l'ancien modal de décompte
    const modal = document.querySelector(".modalDecompte4");
    if (modal) {
        modal.style.display = "none";
    }

    // (supprimé: tracé ici doublonnait avec creeCanvas et pouvait être trop tôt selon DOM)

    // S'assurer que l'instrument est prêt avant le décompte (sinon les 1ères notes peuvent être muettes)
    if (typeof AMP !== 'undefined') {
        if (typeof AMP.initSound === 'function' && (!AMP.actx || !AMP.instruMonof)) {
            try { AMP.initSound(); } catch (_e) {}
        }
        if (typeof AMP.sonParInstr === 'function') {
            try { AMP.sonParInstr(); } catch (_e) {}
        }
        // S'assurer que le volume sortie suit le réglage (corrige cas où volumeOut était mal initialisé)
        try {
            const v = localStorage.getItem('volume-volume-bass') ?? localStorage.getItem('volumeBass');
            if (v !== null && v !== undefined && typeof AudioIN !== 'undefined') {
                const num = Math.max(0, Math.min(1, parseInt(v, 10) / 100));
                if (!isNaN(num)) AudioIN.volumeOut = num;
            }
        } catch (_e) {}
    }
    // Reprendre l'AudioContext si suspendu (geste utilisateur requis sur mobile)
    try {
        if (typeof AMP !== 'undefined' && AMP.actx && AMP.actx.state === 'suspended' && typeof AMP.actx.resume === 'function') {
            AMP.actx.resume().catch(() => {});
        }
    } catch (_e) {}

    // NOUVELLE APPROCHE : Activer le système de détection de notes avec écoute continue
    if (typeof exerciseNoteDetection !== 'undefined') {
        console.log('🔍 Activation du système de détection de notes avec NOUVELLE APPROCHE');
        
        const notesForDetection = Ihm_exo.getExpectedNotesForDetection();
        
        const exerciseData = {
            notes: notesForDetection,
            bpm: typeof JoueExo !== 'undefined' ? JoueExo.speedBpm : 60
        };
        
        console.log('📋 Données d\'exercice pour nouvelle approche:', exerciseData);
        
        // Démarrer le système avec la nouvelle approche
        exerciseNoteDetection.start(exerciseData);
        
        console.log('✅ Système de détection démarré avec écoute continue');
    } else {
        console.log('⚠️ exerciseNoteDetection non disponible');
    }

    Ihm_exo.unifiedTimerId = setInterval(() => {
        // Vérifier si on doit déclencher une action (égalité exacte selon startExo.txt)
        const nextTime = completeTimeline[Ihm_exo.currentTimelineIndex];

        if (Ihm_exo.refTimer === nextTime * 30) { // Convertir les unités de croche en millisecondes
            console.log(`🎯 Timer ${Ihm_exo.refTimer}ms - Action à l'index ${Ihm_exo.currentTimelineIndex} (temps: ${nextTime})`);

            // Déterminer le type d'action
            if (Ihm_exo.currentTimelineIndex < 4) {
                // DÉCOMPTE
                Ihm_exo.handleCountdown(Ihm_exo.currentTimelineIndex);
            } else {
                // EXERCICE
                const idx = Ihm_exo.currentTimelineIndex - 4;
                if (idx === 0 && Ihm_exo.firstNoteTriggered) {
                    console.log('⏭️ Première note déjà déclenchée, on saute le timer');
                } else {
                    Ihm_exo.handleExerciseNote(idx);
                }
            }

            Ihm_exo.currentTimelineIndex++;

            // CORRECTION : Utiliser la variable unique totalCoupExo pour déterminer la fin
            // Au lieu de se baser sur la taille du tableau timeline
            const totalCoupExo = JoueExo.totalCoupExo;
            const currentNoteIndex = Ihm_exo.currentTimelineIndex - 4; // -4 pour exclure le décompte
            
            if (currentNoteIndex >= totalCoupExo) {
                console.log('🏁 Fin de l\'exercice atteinte (note', currentNoteIndex, 'sur', totalCoupExo, ')');

                // CORRECTION : Arrêter immédiatement le timer et le système de détection
                if (Ihm_exo.unifiedTimerId) {
                    clearInterval(Ihm_exo.unifiedTimerId);
                    Ihm_exo.unifiedTimerId = null;
                    console.log('⏰ Timer arrêté immédiatement');
                }

                // CORRECTION : Arrêter le métronome régulier
                if (Ihm_exo.regularMetronomeId) {
                    clearInterval(Ihm_exo.regularMetronomeId);
                    Ihm_exo.regularMetronomeId = null;
                    console.log('⏰ Métronome régulier arrêté');
                }

                // NOUVELLE CORRECTION : Comparer explicitement la dernière note AVANT d'arrêter la détection
                if (typeof exerciseNoteDetection !== 'undefined' && exerciseNoteDetection.isActive) {
                    try {
                        const lastNoteIndex = JoueExo.totalCoupExo - 1;
                        if (exerciseNoteDetection.resultsByIndex[lastNoteIndex] === undefined) {
                            console.log(`🔍 Comparaison finale avant arrêt (index ${lastNoteIndex})`);
                            // comparePreviousNote() compare currentNoteIndex - 1
                            exerciseNoteDetection.currentNoteIndex = lastNoteIndex + 1;
                            exerciseNoteDetection.comparePreviousNote();
                        }
                    } catch (_e) { }
                }

                // CORRECTION : Arrêter immédiatement le système de détection
                if (typeof exerciseNoteDetection !== 'undefined') {
                    exerciseNoteDetection.stop();
                    console.log('🔍 Système de détection arrêté immédiatement');
                }

                // Terminer l'exercice
                Ihm_exo.finishExercise();
                return;
            }

            // DEBUG : Afficher la prochaine action
            const nextActionTime = completeTimeline[Ihm_exo.currentTimelineIndex];
            console.log(`🎯 Prochaine action à ${nextActionTime} (dans ${(nextActionTime * 30) - Ihm_exo.refTimer}ms)`);
        }

        Ihm_exo.refTimer += 30; // Incrémenter de 30 (une croche) selon startExo.txt

        // DEBUG : Afficher la progression du timer
        if (Ihm_exo.refTimer % 60 === 0) { // Tous les 60ms (2 croches)
            console.log(`⏰ Timer: ${Ihm_exo.refTimer}ms, index: ${Ihm_exo.currentTimelineIndex}`);
        }

    }, crocheMs);

    // CORRECTION : Le métronome régulier sera démarré après le décompte
    // pour éviter qu'il joue pendant le décompte
    console.log('⏰ Métronome régulier sera démarré après le décompte');

    // (supprimé: on ne force plus la 1ère note, elle doit passer par le tick index=4)
};

/**
 * Gère le décompte (4, 3, 2, 1)
 */
Ihm_exo.handleCountdown = function (countdownIndex) {
    const countdownValue = 4 - countdownIndex;
    console.log(`🔢 Décompte: ${countdownValue}`);

    // Afficher le modal de décompte avec l'animation réutilisable
    const modal = document.querySelector('.modalDecompte4');
    if (modal) {
        modal.style.display = 'block';
        const valueToShow = (countdownIndex + 1); // sp1=1 ... sp4=4
        if (window.CountdownOverlay) {
            if (!Ihm_exo._countdownOverlay) {
                Ihm_exo._countdownOverlay = new window.CountdownOverlay({ container: '.modalDecompte4' });
            }
            Ihm_exo._countdownOverlay.show(valueToShow);
        } else {
            // Fallback legacy
            document.querySelectorAll('.modalDecompte4 span[class^=\'sp\']').forEach(elem => { elem.style.display = 'none'; });
            const spElement = document.querySelector(`.modalDecompte4 .sp${countdownIndex + 1}`);
            if (spElement) spElement.style.display = 'block';
        }
        console.log(`✅ Chiffre ${countdownValue} affiché (visuel ${valueToShow})`);
    }

    // Jouer le son métronome
    if (typeof AMP !== 'undefined' && AMP.metronome_fx) {
        AMP.metronome_fx();
    }

    // Si c'est le dernier décompte, préparer l'exercice
    if (countdownIndex === 3) {
        console.log('🎯 Décompte terminé, exercice prêt');
        Ihm_exo.exerciseStarted = true;
        // Afficher le message pendant la phase de jeu (y compris au 2e essai sans "écoute et regarde")
        Ihm_exo.setExercisePhaseLabel(Ihm_exo.phaseText('yourTurn'));
        
        // CORRECTION : Démarrer le métronome régulier après le décompte
        if (Ihm_exo.regularMetronomeId) {
            clearInterval(Ihm_exo.regularMetronomeId);
            Ihm_exo.regularMetronomeId = null;
        }
        const beatMs = Math.round(1000 * 60 / JoueExo.speedBpm); // Temps d'un temps en ms
        Ihm_exo.regularMetronomeId = setInterval(() => {
            if (typeof AMP !== 'undefined' && AMP.metronome_fx) {
                AMP.metronome_fx();
                console.log('⏰ Métronome régulier - tic sur le temps');
            }
        }, beatMs);
        console.log('⏰ Métronome régulier démarré avec intervalle:', beatMs, 'ms');

        // Ne PAS masquer le modal ici : le "4" doit rester visible jusqu'au 1er temps de l'exercice.
        // Le modal sera masqué au déclenchement de la première note.

        // CORRECTION : Démarrer le système de détection de notes
        if (typeof exerciseNoteDetection !== 'undefined' && exerciseNoteDetection.isActive) {
            console.log('🎯 Démarrage du système de détection de notes');
            exerciseNoteDetection.hasStarted = true;
            exerciseNoteDetection.exerciseStartTime = Date.now();

                    // CORRECTION : S'assurer que le microphone est actif
        if (typeof AudioIN !== 'undefined' && AudioIN.audioActif_b) {
            console.log('🎤 Microphone déjà actif pour la détection');
            
            // CORRECTION : Forcer l'activation de la détection audio
            if (typeof exerciseNoteDetection !== 'undefined') {
                // CORRECTION : Utiliser les méthodes disponibles
                exerciseNoteDetection.isActive = true;
                exerciseNoteDetection.hasStarted = true;
                console.log('🎵 Détection audio activée via les propriétés');
            }
        } else {
            console.log('⚠️ Microphone non actif - tentative d\'activation...');
            
            // CORRECTION : Forcer l'activation du microphone
            if (typeof AudioIN !== 'undefined') {
                try {
                    if (typeof AudioIN.start === 'function') {
                        console.log('🔄 Activation du microphone via AudioIN.start()...');
                        AudioIN.start();
                    }
                    
                    if (typeof AudioIN.activateMicrophone === 'function') {
                        console.log('🔄 Activation du microphone via activateMicrophone()...');
                        AudioIN.activateMicrophone();
                    }
                    
                    // Attendre un peu puis vérifier
                    setTimeout(() => {
                        if (AudioIN.audioActif_b) {
                            console.log('✅ Microphone activé avec succès');
                        } else {
                            console.log('❌ Échec de l\'activation du microphone');
                        }
                    }, 1000);
                } catch (error) {
                    console.log('⚠️ Erreur lors de l\'activation du microphone:', error.message);
                }
            }
        }

            // CORRECTION : Empêcher le traitement automatique de toutes les notes
            console.log('🔒 Traitement automatique désactivé - chaque note sera traitée individuellement');
        }

        // Afficher la première note à jouer
        Ihm_exo.showNextNote(0);
    }
};

/**
 * Gère une note de l'exercice
 */
Ihm_exo.handleExerciseNote = function (noteIndex) {
    console.log(`🎵 Note ${noteIndex + 1} de l'exercice`);

    // D'abord positionner les index synchrones
    Ihm_exo.bassPartoche_idx = noteIndex;
    Ihm_exo.noteEncours = noteIndex;

    // Masquer le décompte au démarrage réel de l'exo (laisse le "4" visible jusqu'au temps 1)
    if (noteIndex === 0) {
        const modal = document.querySelector('.modalDecompte4');
        if (modal) modal.style.display = 'none';
    }

    Ihm_exo.updateHandIndicator(noteIndex);

    // Puis jouer la note (évite le décalage des 2 premières notes vides)
    // IMPORTANT: déclencher le son dans le même geste utilisateur (clic Play) pour iOS/mobile.
    if (typeof AMP !== 'undefined') {
        try {
            if (!AMP.actx && typeof AMP.initSound === 'function') AMP.initSound();
            if (AMP.actx && AMP.actx.state === 'suspended' && typeof AMP.actx.resume === 'function') {
                // Pas d'await (on garde le contexte du geste utilisateur)
                AMP.actx.resume().catch(() => {});
            }
            if (typeof AMP.sonParInstr === 'function' && !AMP.instruMonof) {
                AMP.sonParInstr();
            }
        } catch (_e) {}
    }
    if (typeof JoueExo !== 'undefined' && typeof JoueExo.joueExoEtapeParEtape === 'function') {
        console.log(`🎵 Jouer note ${noteIndex + 1} (noteEncours fixé à: ${Ihm_exo.noteEncours})`);
        JoueExo.joueExoEtapeParEtape();
    }

    // Animer le solfège
    if (typeof RythmSolf !== 'undefined' && RythmSolf.positionnePointeur) {
        RythmSolf.positionnePointeur(noteIndex);
    }

    // CORRECTION : Animer le manche (flèche) sur la note actuelle
    if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.cerclesPos_arrow === 'function') {
        console.log(`🎯 Animation manche pour note ${noteIndex + 1}`);
        // CORRECTION : Passer la note actuelle au lieu de la note suivante
        Ihm_Manche.cerclesPos_arrow(noteIndex);
    }

    // Afficher la note suivante à jouer
    Ihm_exo.showNextNote(noteIndex);

    // CORRECTION : Activer la comparaison de notes pour cette note
    if (typeof exerciseNoteDetection !== 'undefined' && exerciseNoteDetection.isActive) {
        console.log(`🔍 Activation comparaison pour note ${noteIndex + 1}`);

        // CORRECTION : Vérifier que cette note n'a pas déjà été traitée
        if (exerciseNoteDetection.resultsByIndex && exerciseNoteDetection.resultsByIndex[noteIndex] !== undefined) {
            console.log(`⚠️ Note ${noteIndex + 1} déjà traitée (résultat: ${exerciseNoteDetection.resultsByIndex[noteIndex]}), ignorée`);
            return;
        }

        // CORRECTION : Mettre à jour l'index de note actuelle
        exerciseNoteDetection.currentNoteIndex = noteIndex;

        // CORRECTION : Vérifier l'état du microphone
        if (typeof AudioIN !== 'undefined') {
            console.log(`🎤 État AudioIN pour note ${noteIndex + 1}:`, {
                audioActif_b: AudioIN.audioActif_b,
                freq_actu: AudioIN.freq_actu ? {
                    freq: AudioIN.freq_actu.freq,
                    amplitude: AudioIN.freq_actu.amplitude
                } : null
            });
            
            // CORRECTION : Vérifier si le microphone détecte quelque chose
            if (AudioIN.freq_actu && AudioIN.freq_actu.freq > 0) {
                console.log(`🎵 Fréquence détectée: ${AudioIN.freq_actu.freq}Hz, amplitude: ${AudioIN.freq_actu.amplitude}`);
            } else {
                console.log(`⚠️ Aucune fréquence détectée - microphone silencieux`);
            }
        } else {
            console.log(`❌ AudioIN non disponible`);
        }

        // NOUVELLE APPROCHE : Comparaison rétrospective de la note précédente
        if (typeof exerciseNoteDetection !== 'undefined' && exerciseNoteDetection.isActive) {
            // Mettre à jour l'index de note actuelle
            exerciseNoteDetection.currentNoteIndex = noteIndex;
            
            // Si ce n'est pas la première note, comparer la note précédente
            if (noteIndex > 0) {
                console.log(`🔍 Comparaison rétrospective pour note ${noteIndex}`);
                exerciseNoteDetection.comparePreviousNote();
            }
            
            // Définir la fenêtre de temps pour la note actuelle selon sa durée réelle dans la timeline
            const currentTime = Date.now();
            const crocheMs = Math.round(60000 / (JoueExo.speedBpm || 60) / 2);
            let crochesNote = 2; // 2 croches par défaut
            const tl = Ihm_exo.completeTimeline;
            const tlIdx = noteIndex + 4;
            if (Array.isArray(tl) && tlIdx >= 0 && tlIdx + 1 < tl.length) {
                const diff = tl[tlIdx + 1] - tl[tlIdx];
                if (diff > 0) crochesNote = diff;
            } else if (Array.isArray(tl) && tlIdx >= 1 && tlIdx < tl.length) {
                const diffPrev = tl[tlIdx] - tl[tlIdx - 1];
                if (diffPrev > 0) crochesNote = diffPrev;
            }
            const noteDuration = crocheMs * crochesNote;
            
            exerciseNoteDetection.setCurrentNoteTimeWindow(currentTime, currentTime + noteDuration);
            console.log(`⏰ Fenêtre de temps définie pour note ${noteIndex + 1}: ${currentTime} - ${currentTime + noteDuration}`);
        }
    } else {
        console.log(`⚠️ exerciseNoteDetection non disponible ou inactif pour note ${noteIndex + 1}`);
    }
};

Ihm_exo.startListenPreview = function () {
    const notes = JoueExo.exoAccENCours_arr?.[JoueExo.numExo];
    if (!Array.isArray(notes) || notes.length === 0 || !JoueExo.totalCoupExo) {
        console.error('❌ Impossible de lancer l’écoute : les notes de l’exercice ne sont pas prêtes');
        return false;
    }

    if (Ihm_exo.listenPreviewActive || Ihm_exo.isStartingExercise || Ihm_exo.unifiedTimerId || JoueExo.play_b) {
        console.warn('⚠️ Écoute ignorée : un exercice est déjà en cours');
        return false;
    }

    if (Ihm_exo.listenPreviewTimerId) {
        clearInterval(Ihm_exo.listenPreviewTimerId);
        Ihm_exo.listenPreviewTimerId = null;
    }

    if (Ihm_exo.regularMetronomeId) {
        clearInterval(Ihm_exo.regularMetronomeId);
        Ihm_exo.regularMetronomeId = null;
    }

    if (typeof Partoche !== 'undefined' && Partoche.timerMetroId) {
        clearInterval(Partoche.timerMetroId);
        Partoche.timerMetroId = null;
    }

    if (typeof exerciseNoteDetection !== 'undefined' && typeof exerciseNoteDetection.stop === 'function') {
        exerciseNoteDetection.stop();
    }

    Ihm_exo.listenPreviewActive = true;
    Ihm_exo.noteEncours = -1;
    Ihm_exo.bassPartoche_idx = 0;
    Ihm_exo.setExercisePhaseLabel(Ihm_exo.phaseText('listen'));
    Ihm_exo.updateHandIndicator(null);

    const imgBtnPlay = document.querySelector('.nav-play-control img');
    if (imgBtnPlay) {
        imgBtnPlay.src = 'img/icone/stop.svg';
        Ihm_glob.imgBtnPlay = imgBtnPlay;
    }

    const modal = document.querySelector('.modalDecompte4');
    if (modal) modal.style.display = 'none';

    if (typeof AMP !== 'undefined' && typeof AMP.sonParInstr === 'function') {
        AMP.sonParInstr();
    }
    // Reprendre l'AudioContext si suspendu (geste utilisateur requis sur mobile)
    try {
        if (typeof AMP !== 'undefined' && AMP.actx && AMP.actx.state === 'suspended' && typeof AMP.actx.resume === 'function') {
            AMP.actx.resume().catch(() => {});
        }
    } catch (_e) {}

    const timeline = Ihm_exo.createCompleteTimeline().slice(4);
    const firstNoteTime = timeline[0] || 0;
    const noteTimeline = timeline.map(time => time - firstNoteTime);
    const crocheMs = Math.round(60000 / ((JoueExo.speedBpm || 60) * 2));
    let refTimer = 0;
    let noteIndex = 0;

    Ihm_exo.listenPreviewTimerId = setInterval(() => {
        if (refTimer % 60 === 0 && typeof AMP !== 'undefined' && AMP.metronome_fx) {
            AMP.metronome_fx();
        }

        if (refTimer === noteTimeline[noteIndex] * 30) {
            Ihm_exo.handleExerciseNote(noteIndex);
            noteIndex++;

            if (noteIndex >= noteTimeline.length) {
                clearInterval(Ihm_exo.listenPreviewTimerId);
                Ihm_exo.listenPreviewTimerId = null;
                Ihm_exo.finishListenPreview();
                return;
            }
        }

        refTimer += 30;
    }, crocheMs);

    return true;
};

Ihm_exo.finishListenPreview = function () {
    Ihm_exo.listenPreviewActive = false;
    Ihm_exo.markListenPreviewSeen(JoueExo.numExo, JoueExo.niveau);
    Ihm_exo.skipListenPreviewOnce = true;
    Ihm_exo.setExercisePhaseLabel(Ihm_exo.phaseText('yourTurn'));
    Ihm_exo.updateHandIndicator(null);

    const imgBtnPlay = document.querySelector('.nav-play-control img');
    if (imgBtnPlay) {
        imgBtnPlay.src = 'img/icone/play.svg';
        Ihm_glob.imgBtnPlay = imgBtnPlay;
    }

    Ihm_exo.listenTransitionTimeoutId = setTimeout(() => {
        Ihm_exo.listenTransitionTimeoutId = null;
        if (typeof Ihm_glob !== 'undefined' && typeof Ihm_glob.playClick === 'function') {
            Ihm_glob.playClick();
        }
    }, 800);
};

Ihm_exo.cancelListenPreview = function () {
    if (Ihm_exo.listenPreviewTimerId) {
        clearInterval(Ihm_exo.listenPreviewTimerId);
        Ihm_exo.listenPreviewTimerId = null;
    }
    if (Ihm_exo.listenTransitionTimeoutId) {
        clearTimeout(Ihm_exo.listenTransitionTimeoutId);
        Ihm_exo.listenTransitionTimeoutId = null;
    }

    Ihm_exo.listenPreviewActive = false;
    Ihm_exo.skipListenPreviewOnce = false;
    if (Ihm_exo.phaseLabelTimeoutId) {
        clearTimeout(Ihm_exo.phaseLabelTimeoutId);
        Ihm_exo.phaseLabelTimeoutId = null;
    }
    const phaseLabel = document.getElementById('exercisePhaseLabel');
    if (phaseLabel) {
        phaseLabel.classList.remove('phase-label-enter', 'phase-label-exit');
        phaseLabel.style.display = 'none';
        phaseLabel.textContent = '';
    }
    Ihm_exo.updateHandIndicator(null);
};

/**
 * Affiche la note suivante à jouer
 */
Ihm_exo.showNextNote = function (noteIndex) {
    const h1Element = document.getElementById('affGrosseNotejouee_h1');
    if (h1Element && noteIndex < JoueExo.exoAccENCours_arr[JoueExo.numExo].length) {
        const note = JoueExo.exoAccENCours_arr[JoueExo.numExo][noteIndex];
        // CORRECTION : Afficher juste la note à jouer, sans texte
        h1Element.textContent = note.note;
        h1Element.style.color = '#ffff00'; // Jaune pour la note à jouer
        console.log(`📝 Affichage note à jouer: ${note.note}`);
    }
};

/**
 * Termine l'exercice
 */
Ihm_exo.finishExercise = function () {
    console.log('🏁 Fin de l\'exercice');
    Ihm_exo.setExercisePhaseLabel('');
    Ihm_exo.updateHandIndicator(null);

    // NOUVELLE APPROCHE : Comparer la dernière note avant de terminer
    if (typeof exerciseNoteDetection !== 'undefined' && exerciseNoteDetection.isActive) {
        console.log('🔍 Comparaison de la dernière note avant fin d\'exercice');
        // S'assurer que la dernière note est comparée
        const lastNoteIndex = JoueExo.totalCoupExo - 1;
        if (exerciseNoteDetection.resultsByIndex[lastNoteIndex] === undefined) {
            console.log(`🔍 Comparaison de la note finale (index ${lastNoteIndex})`);
            // comparePreviousNote() compare l'index currentNoteIndex - 1.
            // Pour compter la dernière note, on place donc currentNoteIndex sur lastNoteIndex + 1.
            exerciseNoteDetection.currentNoteIndex = lastNoteIndex + 1;
            exerciseNoteDetection.comparePreviousNote();
        }
    }

    // Arrêter le timer
    if (Ihm_exo.unifiedTimerId) {
        clearInterval(Ihm_exo.unifiedTimerId);
        Ihm_exo.unifiedTimerId = null;
    }
    if (Ihm_exo.regularMetronomeId) {
        clearInterval(Ihm_exo.regularMetronomeId);
        Ihm_exo.regularMetronomeId = null;
    }

    // NOUVELLE APPROCHE : Arrêter le système de détection avec écoute continue
    if (typeof exerciseNoteDetection !== 'undefined') {
        exerciseNoteDetection.stop();
        console.log('🔍 Système de détection avec écoute continue arrêté');
    }

    // S'assurer que l'exercice est marqué comme terminé
    if (typeof JoueExo !== 'undefined') {
        JoueExo.play_b = false;
    }
    Ihm_exo.isStartingExercise = false;
    Ihm_exo.exerciseStarted = false;

    // Afficher la modal de fin
    if (typeof Ihm_glob !== 'undefined' && Ihm_glob.result_Show) {
        console.log('🎯 Affichage de la modal de fin d\'exercice');
        Ihm_glob.result_Show();
    }
};

/**
 * Fonction principale pour démarrer un exercice
 */
Ihm_exo.joueExoClick = function () {
    console.log('🎯 joueExoClick appelé');

    if (Ihm_exo.listenPreviewActive || Ihm_exo.isStartingExercise || Ihm_exo.exerciseStarted || Ihm_exo.unifiedTimerId || JoueExo.play_b) {
        console.log('🛑 Arrêt de l\'exercice en cours ou en préparation');
        Ihm_exo.stopExo();
        return;
    } else {
        console.log('🎯 Démarrage d\'un nouvel exercice avec logique unifiée');
        Ihm_exo.isStartingExercise = true;

        // Initialiser les variables
        JoueExo.play_b = false;
        Ihm_exo.bassPartoche_idx = 0;
        Ihm_exo.noteEncours = -1;

        // Arrêter tous les timers existants
        if (Partoche.timerMetroId) {
            clearInterval(Partoche.timerMetroId);
            Partoche.timerMetroId = null;
        }

        if (Ihm_exo.unifiedTimerId) {
            clearInterval(Ihm_exo.unifiedTimerId);
            Ihm_exo.unifiedTimerId = null;
        }

        if (Ihm_exo.regularMetronomeId) {
            clearInterval(Ihm_exo.regularMetronomeId);
            Ihm_exo.regularMetronomeId = null;
        }

        // Masquer le modal de décompte
        const modal = document.querySelector(".modalDecompte4");
        if (modal) {
            modal.style.display = "none";
        }

        // S'assurer que la flèche est visible au démarrage de l'exercice
        if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.cerclesPos_arrow === 'function') {
            setTimeout(() => {
                Ihm_Manche.cerclesPos_arrow();
            }, 100);
        }

        // Changer l'image du bouton play
        if (typeof Ihm_glob !== 'undefined') {
            if (Ihm_glob.imgBtnPlay) {
                Ihm_glob.imgBtnPlay.src = "img/icone/stop.svg";
            }
        }

        // Vérifier l'audio
        if (!AudioIN.audioActif_b) {
            console.log('⚠️ Audio non actif, activation...');
            AudioIN.audioActif_b = true;
            
            // CORRECTION : Forcer l'activation du microphone
            try {
                if (typeof AudioIN.start === 'function') {
                    console.log('🔄 Activation du microphone via AudioIN.start()...');
                    AudioIN.start();
                }
                
                if (typeof AudioIN.activateMicrophone === 'function') {
                    console.log('🔄 Activation du microphone via activateMicrophone()...');
                    AudioIN.activateMicrophone();
                }
            } catch (error) {
                console.log('⚠️ Erreur lors de l\'activation du microphone au démarrage:', error.message);
            }
        } else {
            console.log('✅ Audio déjà actif');
        }

        // RESET DÉTECTION: réarmer avant tout démarrage
        try {
            if (typeof window.exerciseNoteDetection !== 'undefined') {
                const expected = Ihm_exo.getExpectedNotesForDetection();
                if (typeof window.exerciseNoteDetection.resetForNewExercise === 'function') {
                    window.exerciseNoteDetection.resetForNewExercise(JoueExo.numExo, JoueExo.niveau, expected);
                } else {
                    // Fallback minimal si méthode absente
                    window.exerciseNoteDetection.allDetectedNotes = [];
                    window.exerciseNoteDetection.resultsByIndex = {};
                    window.exerciseNoteDetection.score = { correct: 0, incorrect: 0, total: 0 };
                    window.exerciseNoteDetection.currentNoteIndex = 0;
                    window.exerciseNoteDetection.exerciseStartTime = Date.now();
                    window.exerciseNoteDetection.notesExpected = expected;
                    window.exerciseNoteDetection.isActive = true;
                    window.exerciseNoteDetection.hasStarted = false;
                    console.log('🔄 reset detection (fallback)');
                }
            }
        } catch(_e) { console.warn('⚠️ reset detection error (ignored)'); }

        // Construire le tableau d'exercice
        // generationArray ne doit pas être appelé ici

        // CORRECTION : S'assurer que le BPM est correctement défini
        if (!JoueExo.speedBpm) {
            JoueExo.speedBpm = 60; // BPM par défaut
            console.log(`🎵 BPM défini par défaut: ${JoueExo.speedBpm}`);
        }

        // Construire le pattern rythmique
        const pattern = RythmSolf.rythmeBass_arr[RythmSolf.arrIndex];
        let nbNotesTraitees = 0;

        while (nbNotesTraitees < JoueExo.totalNotesAccExo) {
            for (let index = 0; index < pattern.length; index++) {
                if (nbNotesTraitees === JoueExo.totalNotesAccExo) {
                    break;
                }
                nbNotesTraitees++;
            }
        }

        // CORRECTION : Tableau de 8 notes construit, plus de répétitions pendant l'exécution
        JoueExo.countRepeat = 0;

        console.log('📋 Tableau de ' + JoueExo.totalCoupExo + ' notes construit');

        // LOG : Afficher l'ordre des notes dans l'exercice
        console.log('📋 Ordre des notes dans l\'exercice:');
        for (let i = 0; i < JoueExo.exoAccENCours_arr[JoueExo.numExo].length; i++) {
            const note = JoueExo.exoAccENCours_arr[JoueExo.numExo][i];
            console.log(`   ${i + 1}. ${note.note} (corde ${note.corde}, fret ${note.fret})`);
        }

        // Jouer le son de l'instrument
        if (typeof AMP !== 'undefined' && typeof AMP.sonParInstr === 'function') {
            AMP.sonParInstr();
        }

        // Positionner la flèche sur la première note
        try {
            if (typeof Ihm_Manche !== 'undefined' && Ihm_Manche.posNotePourFl_arr && Ihm_Manche.posNotePourFl_arr.length >= 2) {
                const el0 = Ihm_Manche.posNotePourFl_arr[0];
                const el1 = Ihm_Manche.posNotePourFl_arr[1];

                if (el0 && el1 && Ihm_Manche.flc_ctx && Ihm_Manche.flc) {
                    // Redessiner la flèche immédiatement (coordonnées relatives au manche)
                    const rEl = document.querySelector('#manche_sec');
                    const r = rEl && typeof rEl.getBoundingClientRect === 'function' ? rEl.getBoundingClientRect() : null;
                    if (r) {
                        Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);
                        Ihm_Manche.flc_ctx.beginPath();
                        Ihm_Manche.canvas_arrow(
                            Ihm_Manche.flc_ctx,
                            el0.x - r.x,
                            el0.y - r.y,
                            el1.x - r.x,
                            el1.y - r.y
                        );
                        Ihm_Manche.flc_ctx.stroke();
                    }
                    console.log('✅ Flèche positionnée sur la première note');
                }
            }
        } catch (e) {
            console.log('⚠️ Erreur positionnement flèche:', e);
        }

        // Éviter le "trou" visuel entre Play et le premier tick: redessiner juste avant le start
        try {
            if (typeof JoueExo !== 'undefined' && typeof JoueExo.majCerclesManche === 'function') {
                JoueExo.majCerclesManche();
            }
            if (Ihm_Manche && Ihm_Manche.posNotePourFl_arr && Ihm_Manche.posNotePourFl_arr.length >= 2 && Ihm_Manche.flc_ctx && Ihm_Manche.flc) {
                const a = Ihm_Manche.posNotePourFl_arr[0];
                const b = Ihm_Manche.posNotePourFl_arr[1];
                const rEl2 = document.querySelector('#manche_sec');
                const r2 = rEl2 && typeof rEl2.getBoundingClientRect === 'function' ? rEl2.getBoundingClientRect() : null;
                if (a && b && r2) {
                    Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);
                    Ihm_Manche.flc_ctx.beginPath();
                    Ihm_Manche.canvas_arrow(Ihm_Manche.flc_ctx, a.x - r2.x, a.y - r2.y, b.x - r2.x, b.y - r2.y);
                    Ihm_Manche.flc_ctx.stroke();
                    console.log('✅ Flèche maintenue pendant l\'attente de démarrage');
                }
            }
        } catch (_e) {}

        // délai pour être sur que tout est pret
        const alignDelay = (function () {
            const base = Ihm_exo.delayBPMCroche; // ms
            const now = Date.now();
            const offset = now % base;
            return (offset === 0) ? 0 : (base - offset);
        })();

        Ihm_exo.exerciseStartTimeoutId = window.setTimeout(() => {
            Ihm_exo.exerciseStartTimeoutId = null;
            if (!Ihm_exo.isStartingExercise) return;

            // NOUVELLE LOGIQUE : Utiliser le timer unifié
            console.log('🎯 Démarrage avec logique unifiée');

            // Marquer l'exercice comme démarré
            JoueExo.play_b = true;

            // Redessiner immédiatement la flèche pour éviter un effacement visuel
            try {
                if (typeof JoueExo !== 'undefined' && typeof JoueExo.majCerclesManche === 'function') {
                    JoueExo.majCerclesManche();
                }
                if (Ihm_Manche && Ihm_Manche.posNotePourFl_arr && Ihm_Manche.posNotePourFl_arr.length >= 2 && Ihm_Manche.flc_ctx && Ihm_Manche.flc) {
                    const a = Ihm_Manche.posNotePourFl_arr[0];
                    const b = Ihm_Manche.posNotePourFl_arr[1];
                    const rEl3 = document.querySelector('#manche_sec');
                    const r3 = rEl3 && typeof rEl3.getBoundingClientRect === 'function' ? rEl3.getBoundingClientRect() : null;
                    if (a && b && r3) {
                        Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);
                        Ihm_Manche.flc_ctx.beginPath();
                        Ihm_Manche.canvas_arrow(Ihm_Manche.flc_ctx, a.x - r3.x, a.y - r3.y, b.x - r3.x, b.y - r3.y);
                        Ihm_Manche.flc_ctx.stroke();
                        console.log('✅ Flèche redessinée au démarrage');
                    }
                }
            } catch (_e) {}

            // Afficher l'animation du manche
            Ihm_exo.noteExoAJouerStyle.display = "block";

            // Démarrer l'exercice avec la nouvelle logique
            Ihm_exo.startExerciseUnified();
        }, 750);
    }
};

// Fonctions utilitaires
Ihm_exo.clignoteStartCercleVert = function () {
    Ihm_exo.noteExoAJouerStyle.display = "block";
    var op = 0;
    Ihm_exo.clignotageTimer = window.setInterval(() => {
        Ihm_exo.noteExoAJouerStyle.opacity = op;
        op = op === 0 ? 1 : 0;
    }, 500);
};

Ihm_exo.clignoteStopCercleVert = function () {
    Ihm_exo.noteExoAJouerStyle.opacity = 1;
    window.clearInterval(Ihm_exo.clignotageTimer);
};

Ihm_exo.stopExo = function () {
    Ihm_exo.cancelListenPreview();

    if (Ihm_exo.exerciseStartTimeoutId) {
        clearTimeout(Ihm_exo.exerciseStartTimeoutId);
        Ihm_exo.exerciseStartTimeoutId = null;
    }

    if (Ihm_exo.unifiedTimerId) {
        clearInterval(Ihm_exo.unifiedTimerId);
        Ihm_exo.unifiedTimerId = null;
    }
    if (Ihm_exo.regularMetronomeId) {
        clearInterval(Ihm_exo.regularMetronomeId);
        Ihm_exo.regularMetronomeId = null;
    }
    if (Ihm_exo.clignotageTimer) {
        clearInterval(Ihm_exo.clignotageTimer);
        Ihm_exo.clignotageTimer = null;
    }
    if (typeof Partoche !== 'undefined' && Partoche.timerMetroId) {
        clearInterval(Partoche.timerMetroId);
        Partoche.timerMetroId = null;
    }
    if (typeof Ihm_listeExo !== 'undefined' && Ihm_listeExo.timerCercleStart) {
        clearInterval(Ihm_listeExo.timerCercleStart);
        Ihm_listeExo.timerCercleStart = null;
    }
    if (typeof Ihm_glob !== 'undefined') {
        if (Ihm_glob.tId) {
            clearInterval(Ihm_glob.tId);
            Ihm_glob.tId = null;
        }
        if (Ihm_glob.autoReplayTimeoutId) {
            clearTimeout(Ihm_glob.autoReplayTimeoutId);
            Ihm_glob.autoReplayTimeoutId = null;
        }
        if (Ihm_glob.ensureAccordTimeoutId) {
            clearTimeout(Ihm_glob.ensureAccordTimeoutId);
            Ihm_glob.ensureAccordTimeoutId = null;
        }
        Ihm_glob.isAutoReplaying = false;
        Ihm_glob.isProcessingClick = false;
    }

    Ihm_exo.isStartingExercise = false;
    Ihm_exo.exerciseStarted = false;
    Ihm_exo.skipListenPreviewOnce = false;
    Ihm_exo.refTimer = 0;
    Ihm_exo.currentTimelineIndex = 0;
    Ihm_exo.bassPartoche_idx = 0;
    Ihm_exo.noteEncours = -1;
    Ihm_exo.pointeurPartoche_idx = 0;

    const countdown = document.querySelector(".modalDecompte4");
    if (countdown) countdown.style.display = "none";

    if (
        typeof JouePratique !== 'undefined' &&
        (JouePratique.isPratiqueActive || JouePratique.timerId || JouePratique.timerDecompteId) &&
        typeof JouePratique.stop === 'function'
    ) {
        JouePratique.stop();
    }
    if (typeof exerciseNoteDetection !== 'undefined' && typeof exerciseNoteDetection.stop === 'function') {
        exerciseNoteDetection.stop();
    }
    if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.stopAttenteEcoute === 'function') {
        Ihm_Manche.stopAttenteEcoute();
    }

    if (Ihm_exo.noteExoAJouerStyle) {
        Ihm_exo.noteExoAJouerStyle.display = "none";
    }
    if (typeof JoueExo !== 'undefined' && typeof JoueExo.stop === 'function') {
        JoueExo.stop();
    }
    if (typeof Ihm_glob !== 'undefined' && typeof Ihm_glob.resetPlayButton === 'function') {
        Ihm_glob.resetPlayButton();
    } else if (typeof JoueExo !== 'undefined') {
        JoueExo.play_b = false;
    }
};



