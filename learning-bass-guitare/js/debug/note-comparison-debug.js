/**
 * Script de diagnostic pour la comparaison de notes
 * Identifie pourquoi la comparaison ne se fait pas
 */

class NoteComparisonDebug {
    constructor() {
        this.isActive = false;
        this.logInterval = null;
        this.lastNoteDetected = null;
        this.lastExpectedNote = null;
        this.comparisonCount = 0;
    }

    start() {
        console.log('🔍 Démarrage diagnostic comparaison de notes');
        this.isActive = true;
        
        // Démarrer le monitoring
        this.logInterval = setInterval(() => {
            this.checkNoteComparison();
        }, 1000); // Vérifier toutes les secondes
    }

    stop() {
        console.log('⏹️ Arrêt diagnostic comparaison de notes');
        this.isActive = false;
        
        if (this.logInterval) {
            clearInterval(this.logInterval);
            this.logInterval = null;
        }
    }

    checkNoteComparison() {
        if (!this.isActive) return;

        try {
            // 1. Vérifier l'état de la détection de notes
            const detection = window.exerciseNoteDetection;
            if (!detection) {
                console.log('❌ [COMPARISON-DEBUG] exerciseNoteDetection non disponible');
                return;
            }

            // 2. Vérifier si la détection est active
            console.log(`🔍 [COMPARISON-DEBUG] État détection:`, {
                isActive: detection.isActive,
                hasStarted: detection.hasStarted,
                currentExercise: !!detection.currentExercise,
                notesExpected: detection.notesExpected ? detection.notesExpected.length : 0
            });

            // 3. Vérifier l'état d'AudioIN
            if (typeof AudioIN !== 'undefined') {
                console.log(`🔍 [COMPARISON-DEBUG] AudioIN:`, {
                    audioActif_b: AudioIN.audioActif_b,
                    freq_actu: AudioIN.freq_actu ? {
                        freq: AudioIN.freq_actu.freq,
                        amplitude: AudioIN.freq_actu.amplitude
                    } : null
                });
            } else {
                console.log('❌ [COMPARISON-DEBUG] AudioIN non disponible');
            }

            // 4. Vérifier l'index actuel
            const currentIndex = detection.getActiveNoteIndex ? detection.getActiveNoteIndex() : 'N/A';
            console.log(`🔍 [COMPARISON-DEBUG] Index actuel: ${currentIndex}`);

            // 5. Vérifier la note attendue
            let expectedNote = null;
            if (detection.notesExpected && detection.notesExpected[currentIndex]) {
                expectedNote = detection.notesExpected[currentIndex];
            }
            console.log(`🔍 [COMPARISON-DEBUG] Note attendue: ${expectedNote}`);

            // 6. Vérifier la note détectée
            let detectedNote = null;
            if (typeof AudioIN !== 'undefined' && AudioIN.audioActif_b && AudioIN.freq_actu) {
                const frequency = Number(AudioIN.freq_actu.freq) || 0;
                const amplitude = Number(AudioIN.freq_actu.amplitude) || -Infinity;
                
                if (amplitude > -110 && frequency >= 50 && frequency <= 2200) {
                    detectedNote = detection.frequencyToNote ? detection.frequencyToNote(frequency) : 'N/A';
                }
            }
            console.log(`🔍 [COMPARISON-DEBUG] Note détectée: ${detectedNote}`);

            // 7. Tester la comparaison si on a les deux notes
            if (expectedNote && detectedNote) {
                const isCorrect = detection.compareNotes ? detection.compareNotes(detectedNote, expectedNote) : 'N/A';
                console.log(`🔍 [COMPARISON-DEBUG] Comparaison: ${detectedNote} vs ${expectedNote} → ${isCorrect}`);
                
                // Incrémenter le compteur
                this.comparisonCount++;
                
                // Sauvegarder pour comparaison
                this.lastNoteDetected = detectedNote;
                this.lastExpectedNote = expectedNote;
            } else {
                console.log(`🔍 [COMPARISON-DEBUG] Comparaison impossible: attendue=${expectedNote}, détectée=${detectedNote}`);
            }

            // 8. Vérifier l'état de JoueExo
            if (typeof JoueExo !== 'undefined') {
                console.log(`🔍 [COMPARISON-DEBUG] JoueExo:`, {
                    play_b: JoueExo.play_b,
                    notesBienJouees: JoueExo.notesBienJouees,
                    notesMalJouees: JoueExo.notesMalJouees,
                    totalNotesAJouer: JoueExo.totalNotesAJouer
                });
            }

            // 9. Vérifier l'état d'Ihm_exo
            if (typeof Ihm_exo !== 'undefined') {
                console.log(`🔍 [COMPARISON-DEBUG] Ihm_exo:`, {
                    noteEncours: Ihm_exo.noteEncours,
                    bassPartoche_idx: Ihm_exo.bassPartoche_idx,
                    exerciseStartTime: Ihm_exo.exerciseStartTime
                });
            }

            console.log('---');

        } catch (error) {
            console.error('❌ [COMPARISON-DEBUG] Erreur diagnostic:', error);
        }
    }

    // Fonction pour forcer une comparaison de test
    testComparison(note1, note2) {
        const detection = window.exerciseNoteDetection;
        if (!detection || !detection.compareNotes) {
            console.log('❌ [COMPARISON-DEBUG] Impossible de tester la comparaison');
            return;
        }

        console.log(`🧪 [COMPARISON-DEBUG] Test comparaison: "${note1}" vs "${note2}"`);
        const result = detection.compareNotes(note1, note2);
        console.log(`🧪 [COMPARISON-DEBUG] Résultat: ${result ? '✅ OK' : '❌ KO'}`);
        return result;
    }

    // Fonction pour activer les logs de comparaison
    enableComparisonLogs() {
        const detection = window.exerciseNoteDetection;
        if (detection) {
            detection.logComparison = true;
            detection.logTiming = true;
            detection.debug = true;
            console.log('✅ [COMPARISON-DEBUG] Logs de comparaison activés');
        }
    }

    // Fonction pour désactiver les logs de comparaison
    disableComparisonLogs() {
        const detection = window.exerciseNoteDetection;
        if (detection) {
            detection.logComparison = false;
            detection.logTiming = false;
            detection.debug = false;
            console.log('✅ [COMPARISON-DEBUG] Logs de comparaison désactivés');
        }
    }
}

// Instance globale
const noteComparisonDebug = new NoteComparisonDebug();

// Fonctions globales
window.noteComparisonDebug = noteComparisonDebug;

// Commandes de diagnostic
window.startNoteComparisonDebug = () => noteComparisonDebug.start();
window.stopNoteComparisonDebug = () => noteComparisonDebug.stop();
window.testNoteComparison = (note1, note2) => noteComparisonDebug.testComparison(note1, note2);
window.enableComparisonLogs = () => noteComparisonDebug.enableComparisonLogs();
window.disableComparisonLogs = () => noteComparisonDebug.disableComparisonLogs();

console.log('🔍 Script de diagnostic comparaison de notes chargé');
console.log('📝 Commandes disponibles:');
console.log('  - startNoteComparisonDebug() : Démarrer le diagnostic');
console.log('  - stopNoteComparisonDebug() : Arrêter le diagnostic');
console.log('  - testNoteComparison("G1", "G1") : Tester une comparaison');
console.log('  - enableComparisonLogs() : Activer les logs détaillés');
console.log('  - disableComparisonLogs() : Désactiver les logs détaillés');
