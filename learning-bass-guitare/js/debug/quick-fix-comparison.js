/**
 * Correction rapide pour le problème de comparaison de notes
 * À exécuter dans la console pour diagnostiquer et corriger
 */

(function() {
    console.log('🔧 Démarrage correction rapide comparaison de notes');
    
    // 1. Vérifier si exerciseNoteDetection existe
    if (!window.exerciseNoteDetection) {
        console.error('❌ exerciseNoteDetection non disponible');
        console.log('💡 Solution: Charger le fichier exercise-note-detection.js');
        return;
    }
    
    console.log('✅ exerciseNoteDetection trouvé');
    
    // 2. Activer tous les logs pour le debug
    window.exerciseNoteDetection.logComparison = true;
    window.exerciseNoteDetection.logTiming = true;
    window.exerciseNoteDetection.debug = true;
    window.exerciseNoteDetection.logNoteComparison = true;
    console.log('✅ Logs activés');
    
    // 3. Vérifier l'état actuel
    console.log('🔍 État actuel:', {
        isActive: window.exerciseNoteDetection.isActive,
        hasStarted: window.exerciseNoteDetection.hasStarted,
        notesExpected: window.exerciseNoteDetection.notesExpected ? window.exerciseNoteDetection.notesExpected.length : 0,
        currentNoteIndex: window.exerciseNoteDetection.currentNoteIndex,
        score: window.exerciseNoteDetection.score
    });
    
    // 4. Tester la fonction de comparaison
    console.log('🧪 Test de la fonction compareNotes...');
    const testResult = window.exerciseNoteDetection.compareNotes('G1', 'G1');
    console.log(`Test G1 vs G1: ${testResult ? '✅ OK' : '❌ KO'}`);
    
    // 5. Vérifier l'état d'AudioIN
    if (typeof AudioIN !== 'undefined') {
        console.log('🔍 AudioIN:', {
            audioActif_b: AudioIN.audioActif_b,
            freq_actu: AudioIN.freq_actu ? {
                freq: AudioIN.freq_actu.freq,
                amplitude: AudioIN.freq_actu.amplitude
            } : null
        });
    } else {
        console.log('⚠️ AudioIN non disponible');
    }
    
    // 6. Vérifier l'état de JoueExo
    if (typeof JoueExo !== 'undefined') {
        console.log('🔍 JoueExo:', {
            play_b: JoueExo.play_b,
            notesBienJouees: JoueExo.notesBienJouees,
            notesMalJouees: JoueExo.notesMalJouees,
            totalNotesAJouer: JoueExo.totalNotesAJouer,
            speedBpm: JoueExo.speedBpm
        });
    } else {
        console.log('⚠️ JoueExo non disponible');
    }
    
    // 7. Vérifier l'état d'Ihm_exo
    if (typeof Ihm_exo !== 'undefined') {
        console.log('🔍 Ihm_exo:', {
            noteEncours: Ihm_exo.noteEncours,
            bassPartoche_idx: Ihm_exo.bassPartoche_idx,
            exerciseStartTime: Ihm_exo.exerciseStartTime
        });
    } else {
        console.log('⚠️ Ihm_exo non disponible');
    }
    
    // 8. Fonction pour forcer l'activation
    window.forceActivation = function() {
        console.log('🔧 Forçage de l\'activation...');
        
        // Forcer l'activation
        window.exerciseNoteDetection.isActive = true;
        window.exerciseNoteDetection.hasStarted = true;
        
        // Réinitialiser les scores
        window.exerciseNoteDetection.score = {
            correct: 0,
            incorrect: 0,
            total: 4
        };
        
        // Réinitialiser les variables globales
        if (typeof JoueExo !== 'undefined') {
            JoueExo.notesBienJouees = 0;
            JoueExo.notesMalJouees = 0;
            JoueExo.totalNotesAJouer = 4;
        }
        
        if (typeof Ihm_exo !== 'undefined') {
            Ihm_exo.noteEncours = 0;
            Ihm_exo.bassPartoche_idx = 0;
        }
        
        console.log('✅ Activation forcée terminée');
        console.log('🔍 Nouvel état:', {
            isActive: window.exerciseNoteDetection.isActive,
            hasStarted: window.exerciseNoteDetection.hasStarted,
            score: window.exerciseNoteDetection.score
        });
    };
    
    // 9. Fonction pour démarrer un exercice de test
    window.startTestExercise = function() {
        console.log('🎯 Démarrage exercice de test...');
        
        const exerciseData = {
            numExo: 0,
            numDiff: 0,
            notes: ['G1', 'B1', 'D2', 'F2'],
            totalNotes: 4,
            speedBpm: 120
        };
        
        try {
            window.exerciseNoteDetection.start(exerciseData);
            console.log('✅ Exercice de test démarré');
        } catch (error) {
            console.error('❌ Erreur démarrage exercice:', error);
        }
    };
    
    // 10. Fonction pour tester une note spécifique
    window.testNote = function(noteName, frequency) {
        console.log(`🧪 Test de la note: ${noteName} (${frequency}Hz)`);
        
        if (window.exerciseNoteDetection.processNoteImmediately) {
            window.exerciseNoteDetection.processNoteImmediately(noteName, frequency);
        } else {
            console.log('❌ processNoteImmediately non disponible');
        }
    };
    
    // 11. Fonction pour surveiller les notes détectées
    window.monitorNotes = function() {
        console.log('👁️ Démarrage surveillance des notes...');
        
        const originalCheckNotePlayed = window.exerciseNoteDetection.checkNotePlayed;
        window.exerciseNoteDetection.checkNotePlayed = function() {
            const result = originalCheckNotePlayed.call(this);
            
            // Intercepter les notes détectées
            if (typeof AudioIN !== 'undefined' && AudioIN.audioActif_b && AudioIN.freq_actu) {
                const fobj = AudioIN.freq_actu;
                const frequency = Number(fobj.freq) || 0;
                const amplitude = Number(fobj.amplitude) || -Infinity;
                
                if (amplitude > -110 && frequency >= 50 && frequency <= 2200) {
                    const noteName = window.exerciseNoteDetection.frequencyToNote(frequency);
                    console.log(`🎵 Note détectée: ${noteName} (${Math.round(frequency)}Hz, amp: ${amplitude})`);
                }
            }
            
            return result;
        };
        
        console.log('✅ Surveillance activée');
    };
    
    // 12. Fonction pour arrêter la surveillance
    window.stopMonitoring = function() {
        console.log('⏹️ Arrêt de la surveillance...');
        
        // Restaurer la fonction originale
        if (window.exerciseNoteDetection.originalCheckNotePlayed) {
            window.exerciseNoteDetection.checkNotePlayed = window.exerciseNoteDetection.originalCheckNotePlayed;
        }
        
        console.log('✅ Surveillance arrêtée');
    };
    
    console.log('✅ Correction rapide terminée');
    console.log('📝 Commandes disponibles:');
    console.log('  - forceActivation() : Forcer l\'activation de la détection');
    console.log('  - startTestExercise() : Démarrer un exercice de test');
    console.log('  - testNote("G1", 196) : Tester une note spécifique');
    console.log('  - monitorNotes() : Surveiller les notes détectées');
    console.log('  - stopMonitoring() : Arrêter la surveillance');
    
})();
