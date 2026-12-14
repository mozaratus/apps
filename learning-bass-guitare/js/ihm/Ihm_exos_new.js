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
Ihm_exo.completeTimeline = [];

/**
 * Crée le tableau complet avec décompte + exercice
 * @returns {Array} Tableau des temps [0, 60, 120, 180, 240, 270, 330, 360, ...]
 */
Ihm_exo.createCompleteTimeline = function() {
    console.log('🎯 Création du tableau complet (décompte + exercice)');
    
    const timeline = [];
    let currentTime = 0;
    
    // 1. Décompte : 4, 3, 2, 1 (4 temps de croche)
    console.log('📋 Ajout du décompte:');
    for (let i = 0; i < 4; i++) {
        timeline.push(currentTime);
        console.log(`   - Position ${i}: ${currentTime}ms (décompte ${4-i})`);
        currentTime += 60; // 2 croches = 1 temps
    }
    
    // 2. Exercice : Pattern rythmique selon la difficulté
    console.log('📋 Ajout de l\'exercice:');
    const pattern = RythmSolf.rythmeBass_arr[RythmSolf.arrIndex];
    console.log(`   - Pattern utilisé: [${pattern.join(', ')}]`);
    
    for (let i = 0; i < JoueExo.totalNotesAccExo; i++) {
        const beatInPattern = i % pattern.length;
        const rhythmValue = pattern[beatInPattern];
        
        timeline.push(currentTime);
        console.log(`   - Note ${i+1}: ${currentTime}ms (${rhythmValue === 60 ? 'noire' : 'croche'})`);
        
        currentTime += rhythmValue;
    }
    
    console.log('📋 Tableau complet:', timeline);
    return timeline;
};

/**
 * Démarre l'exercice avec la nouvelle logique unifiée
 */
Ihm_exo.startExerciseUnified = function() {
    console.log('🚀 Démarrage exercice avec logique unifiée');
    
    // Créer le tableau complet
    const completeTimeline = Ihm_exo.createCompleteTimeline();
    Ihm_exo.completeTimeline = completeTimeline;
    
    // Initialiser les variables
    Ihm_exo.refTimer = 0;
    Ihm_exo.currentTimelineIndex = 0;
    Ihm_exo.exerciseStarted = false;
    
    // Masquer l'ancien modal de décompte
    const modal = document.querySelector(".modalDecompte4");
    if (modal) {
        modal.style.display = "none";
    }
    
    // Démarrer le timer unifié
    const crocheMs = Ihm_exo.delayBPMCroche; // Vitesse croche
    console.log(`⏰ Timer unifié démarré - vitesse croche: ${crocheMs}ms`);
    
    Ihm_exo.unifiedTimerId = setInterval(() => {
        Ihm_exo.refTimer += 30; // Incrémenter de 30 (une croche)
        
        // Vérifier si on doit déclencher une action
        const nextTime = completeTimeline[Ihm_exo.currentTimelineIndex];
        
        if (Ihm_exo.refTimer >= nextTime) {
            console.log(`🎯 Timer ${Ihm_exo.refTimer}ms - Action à l'index ${Ihm_exo.currentTimelineIndex}`);
            
            // Déterminer le type d'action
            if (Ihm_exo.currentTimelineIndex < 4) {
                // DÉCOMPTE
                Ihm_exo.handleCountdown(Ihm_exo.currentTimelineIndex);
            } else {
                // EXERCICE
                Ihm_exo.handleExerciseNote(Ihm_exo.currentTimelineIndex - 4);
            }
            
            Ihm_exo.currentTimelineIndex++;
            
            // Vérifier si c'est la fin
            if (Ihm_exo.currentTimelineIndex >= completeTimeline.length) {
                console.log('🏁 Fin de l\'exercice atteinte');
                Ihm_exo.finishExercise();
                return;
            }
        }
        
    }, crocheMs);
};

/**
 * Gère le décompte (4, 3, 2, 1)
 */
Ihm_exo.handleCountdown = function(countdownIndex) {
    const countdownValue = 4 - countdownIndex;
    console.log(`🔢 Décompte: ${countdownValue}`);
    
    // Afficher le modal de décompte
    const modal = document.querySelector(".modalDecompte4");
    if (modal) {
        modal.style.display = "block";
        
        // Masquer tous les chiffres
        document.querySelectorAll(".modalDecompte4 span[class^='sp']").forEach(elem => {
            elem.style.display = "none";
        });
        
        // Afficher le bon chiffre
        const spElement = document.querySelector(`.modalDecompte4 .sp${countdownIndex + 1}`);
        if (spElement) {
            spElement.style.display = "block";
            console.log(`✅ Chiffre ${countdownValue} affiché`);
        }
    }
    
    // Jouer le son métronome
    if (typeof AMP !== 'undefined' && AMP.metronome_fx) {
        AMP.metronome_fx();
    }
    
    // Si c'est le dernier décompte, préparer l'exercice
    if (countdownIndex === 3) {
        console.log('🎯 Décompte terminé, exercice prêt');
        Ihm_exo.exerciseStarted = true;
        
        // Masquer le modal de décompte
        if (modal) {
            modal.style.display = "none";
        }
        
        // Afficher la première note à jouer
        Ihm_exo.showNextNote(0);
    }
};

/**
 * Gère une note de l'exercice
 */
Ihm_exo.handleExerciseNote = function(noteIndex) {
    console.log(`🎵 Note ${noteIndex + 1} de l'exercice`);
    
    // Jouer le son métronome
    if (typeof AMP !== 'undefined' && AMP.metronome_fx) {
        AMP.metronome_fx();
    }
    
    // Animer le solfège
    if (typeof RythmSolf !== 'undefined' && RythmSolf.positionnePointeur) {
        RythmSolf.positionnePointeur(noteIndex);
    }
    
    // Afficher la note suivante à jouer
    Ihm_exo.showNextNote(noteIndex);
    
    // Mettre à jour les variables de progression
    Ihm_exo.bassPartoche_idx = noteIndex;
    Ihm_exo.noteEncours = noteIndex;
};

/**
 * Affiche la note suivante à jouer
 */
Ihm_exo.showNextNote = function(noteIndex) {
    const h1Element = document.getElementById('affGrosseNotejouee_h1');
    if (h1Element && noteIndex < JoueExo.exoAccENCours_arr[JoueExo.numExo].length) {
        const note = JoueExo.exoAccENCours_arr[JoueExo.numExo][noteIndex];
        h1Element.textContent = `Jouez : ${note.note}`;
        h1Element.style.color = '#ffff00';
        console.log(`📝 Affichage note à jouer: ${note.note}`);
    }
};

/**
 * Termine l'exercice
 */
Ihm_exo.finishExercise = function() {
    console.log('🏁 Fin de l\'exercice');
    
    // Arrêter le timer
    if (Ihm_exo.unifiedTimerId) {
        clearInterval(Ihm_exo.unifiedTimerId);
        Ihm_exo.unifiedTimerId = null;
    }
    
    // Afficher la modal de fin
    if (typeof Ihm_glob !== 'undefined' && Ihm_glob.result_Show) {
        Ihm_glob.result_Show();
    }
};

/**
 * Fonction principale pour démarrer un exercice
 */
Ihm_exo.joueExoClick = function () {
    console.log('🎯 joueExoClick appelé');
    
    // Arrêter l'exercice en cours si nécessaire
    if (JoueExo.play_b && Ihm_exo.noteEncours > 0) {
        console.log('🛑 Arrêt de l\'exercice en cours');
        JoueExo.stop();
        
        // Arrêter le timer unifié s'il est actif
        if (Ihm_exo.unifiedTimerId) {
            clearInterval(Ihm_exo.unifiedTimerId);
            Ihm_exo.unifiedTimerId = null;
        }
    } else {
        console.log('🎯 Démarrage d\'un nouvel exercice avec logique unifiée');
        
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
                Ihm_glob.imgBtnPlay.src = "img/stop.png";
            }
        }
        
        // Vérifier l'audio
        if (!AudioIN.audioActif_b) {
            console.log('⚠️ Audio non actif, activation...');
            AudioIN.audioActif_b = true;
        } else {
            console.log('✅ Audio déjà actif');
        }
        
        // Construire le tableau d'exercice
        // generationArray ne doit pas être appelé ici
        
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
        
        console.log('📋 Tableau de ' + JoueExo.totalNotesAccExo + ' notes construit (source × ' + JoueExo.nbRepeat + ')');
        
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
                    Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);
                    Ihm_Manche.flc_ctx.beginPath();
                    Ihm_Manche.flc_ctx.moveTo(el0.x, el0.y);
                    Ihm_Manche.flc_ctx.lineTo(el1.x, el1.y);
                    Ihm_Manche.flc_ctx.stroke();
                    console.log('✅ Flèche positionnée sur la première note');
                }
            }
        } catch (e) {
            console.log('⚠️ Erreur positionnement flèche:', e);
        }
        
        // délai pour être sur que tout est pret
        const alignDelay = (function(){
            const base = Ihm_exo.delayBPMCroche; // ms
            const now = Date.now();
            const offset = now % base;
            return (offset === 0) ? 0 : (base - offset);
        })();
        
        window.setTimeout(() => {
            // NOUVELLE LOGIQUE : Utiliser le timer unifié
            console.log('🎯 Démarrage avec logique unifiée');
            
            // Marquer l'exercice comme démarré
            JoueExo.play_b = true;
            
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
    // Arrêter le métronome
    if (Partoche.timerMetroId) {
        clearInterval(Partoche.timerMetroId);
        Partoche.timerMetroId = null;
    }
    
    // Arrêter le timer unifié
    if (Ihm_exo.unifiedTimerId) {
        clearInterval(Ihm_exo.unifiedTimerId);
        Ihm_exo.unifiedTimerId = null;
    }
    
    // Arrêter le clignotage
    if (Ihm_exo.clignotageTimer) {
        window.clearInterval(Ihm_exo.clignotageTimer);
        Ihm_exo.clignotageTimer = null;
    }
    
    // Masquer la note à jouer
    if (Ihm_exo.noteExoAJouerStyle) {
        Ihm_exo.noteExoAJouerStyle.display = "none";
    }
    
    // Réinitialiser les indices
    Ihm_exo.bassPartoche_idx = 0;
    Ihm_exo.noteEncours = -1;
    Ihm_exo.pointeurPartoche_idx = 0;
    
    // Arrêter l'exercice dans JoueExo
    if (JoueExo && typeof JoueExo.stop === 'function') {
        JoueExo.stop();
    }
};
