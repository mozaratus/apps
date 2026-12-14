/**
 * Script pour forcer l'activation de la détection de notes
 * Corrige les problèmes de comparaison
 */

class ForceNoteDetection {
    constructor() {
        this.isActive = false;
        this.forceInterval = null;
    }

    start() {
        console.log('🔧 Démarrage force détection de notes');
        this.isActive = true;
        
        // Démarrer le monitoring forcé
        this.forceInterval = setInterval(() => {
            this.forceDetection();
        }, 100); // Vérifier toutes les 100ms
    }

    stop() {
        console.log('⏹️ Arrêt force détection de notes');
        this.isActive = false;
        
        if (this.forceInterval) {
            clearInterval(this.forceInterval);
            this.forceInterval = null;
        }
    }

    forceDetection() {
        if (!this.isActive) return;

        try {
            const detection = window.exerciseNoteDetection;
            if (!detection) {
                console.log('❌ [FORCE] exerciseNoteDetection non disponible');
                return;
            }

            // 1. Forcer l'activation si nécessaire
            if (!detection.isActive) {
                console.log('🔧 [FORCE] Forçage activation de la détection');
                detection.isActive = true;
            }

            // 2. Vérifier l'état d'AudioIN
            if (typeof AudioIN !== 'undefined' && AudioIN.audioActif_b && AudioIN.freq_actu) {
                const fobj = AudioIN.freq_actu;
                const frequency = Number(fobj.freq) || 0;
                const amplitude = Number(fobj.amplitude) || -Infinity;
                
                if (amplitude > -110 && frequency >= 50 && frequency <= 2200) {
                    const noteName = detection.frequencyToNote ? detection.frequencyToNote(frequency) : 'N/A';
                    
                    console.log(`🎵 [FORCE] Note détectée: ${noteName} (${Math.round(frequency)}Hz, amp: ${amplitude})`);
                    
                    // 3. Forcer le traitement de la note
                    if (detection.processNoteImmediately) {
                        detection.processNoteImmediately(noteName, frequency);
                    }
                    
                    // 4. Forcer la mise à jour de l'affichage
                    if (detection.updateNoteDisplay) {
                        detection.updateNoteDisplay(noteName, frequency);
                    }
                }
            }

            // 5. Vérifier et corriger l'index actuel
            if (detection.getActiveNoteIndex) {
                const currentIndex = detection.getActiveNoteIndex();
                console.log(`🔍 [FORCE] Index actuel: ${currentIndex}`);
                
                // Si l'index est invalide, essayer de le corriger
                if (currentIndex < 0 || (detection.notesExpected && currentIndex >= detection.notesExpected.length)) {
                    console.log('🔧 [FORCE] Index invalide, tentative de correction');
                    if (typeof Ihm_exo !== 'undefined' && Ihm_exo.noteEncours !== undefined) {
                        detection.currentNoteIndex = Math.max(0, Ihm_exo.noteEncours - 1);
                        console.log(`🔧 [FORCE] Index corrigé: ${detection.currentNoteIndex}`);
                    }
                }
            }

        } catch (error) {
            console.error('❌ [FORCE] Erreur force détection:', error);
        }
    }

    // Fonction pour forcer une comparaison spécifique
    forceComparison(note1, note2) {
        const detection = window.exerciseNoteDetection;
        if (!detection || !detection.compareNotes) {
            console.log('❌ [FORCE] Impossible de forcer la comparaison');
            return false;
        }

        console.log(`🔧 [FORCE] Comparaison forcée: "${note1}" vs "${note2}"`);
        const result = detection.compareNotes(note1, note2);
        console.log(`🔧 [FORCE] Résultat: ${result ? '✅ OK' : '❌ KO'}`);
        return result;
    }

    // Fonction pour forcer l'activation de tous les logs
    forceEnableLogs() {
        const detection = window.exerciseNoteDetection;
        if (detection) {
            detection.logComparison = true;
            detection.logTiming = true;
            detection.debug = true;
            detection.logNoteComparison = true;
            console.log('✅ [FORCE] Tous les logs activés');
        }
    }

    // Fonction pour forcer la réinitialisation de la détection
    forceReset() {
        const detection = window.exerciseNoteDetection;
        if (detection) {
            console.log('🔧 [FORCE] Réinitialisation forcée de la détection');
            
            // Réinitialiser les variables
            detection.isActive = false;
            detection.hasStarted = false;
            detection.currentNoteIndex = 0;
            detection.score = { correct: 0, incorrect: 0, total: 0 };
            detection.resultsByIndex = {};
            
            // Réinitialiser les variables globales
            if (typeof JoueExo !== 'undefined') {
                JoueExo.notesBienJouees = 0;
                JoueExo.notesMalJouees = 0;
                JoueExo.totalNotesAJouer = 0;
            }
            
            if (typeof Ihm_exo !== 'undefined') {
                Ihm_exo.noteEncours = 0;
                Ihm_exo.bassPartoche_idx = 0;
            }
            
            console.log('✅ [FORCE] Détection réinitialisée');
        }
    }

    // Fonction pour forcer le démarrage d'un exercice de test
    forceStartTestExercise() {
        const detection = window.exerciseNoteDetection;
        if (!detection) {
            console.log('❌ [FORCE] exerciseNoteDetection non disponible');
            return;
        }

        const testExerciseData = {
            numExo: 0,
            numDiff: 0,
            notes: ['G1', 'B1', 'D2', 'F2'],
            totalNotes: 4,
            speedBpm: 120
        };

        try {
            console.log('🔧 [FORCE] Démarrage exercice de test');
            detection.start(testExerciseData);
            console.log('✅ [FORCE] Exercice de test démarré');
        } catch (error) {
            console.error('❌ [FORCE] Erreur démarrage exercice de test:', error);
        }
    }
}

// Instance globale
const forceNoteDetection = new ForceNoteDetection();

// Fonctions globales
window.forceNoteDetection = forceNoteDetection;

// Commandes de force
window.startForceDetection = () => forceNoteDetection.start();
window.stopForceDetection = () => forceNoteDetection.stop();
window.forceComparison = (note1, note2) => forceNoteDetection.forceComparison(note1, note2);
window.forceEnableLogs = () => forceNoteDetection.forceEnableLogs();
window.forceReset = () => forceNoteDetection.forceReset();
window.forceStartTestExercise = () => forceNoteDetection.forceStartTestExercise();

console.log('🔧 Script force détection de notes chargé');
console.log('📝 Commandes disponibles:');
console.log('  - startForceDetection() : Démarrer la force détection');
console.log('  - stopForceDetection() : Arrêter la force détection');
console.log('  - forceComparison("G1", "G1") : Forcer une comparaison');
console.log('  - forceEnableLogs() : Forcer l\'activation des logs');
console.log('  - forceReset() : Forcer la réinitialisation');
console.log('  - forceStartTestExercise() : Forcer le démarrage d\'un exercice de test');
