/**
 * Script de diagnostic pour le problème de relancement d'exercice
 * Vérifie que l'exercice se relance correctement après la modal
 */

class ExerciseRestartDebug {
    constructor() {
        this.isActive = false;
        this.originalPlayClick = null;
        this.originalModalPlayClick = null;
        this.restartAttempts = 0;
    }

    start() {
        if (this.isActive) return;
        
        console.log('🔍 Démarrage diagnostic relancement exercice');
        this.isActive = true;
        
        // Intercepter le clic sur le bouton play principal
        if (typeof Ihm_glob !== 'undefined' && Ihm_glob.playClick) {
            this.originalPlayClick = Ihm_glob.playClick.bind(Ihm_glob);
            Ihm_glob.playClick = this.interceptPlayClick.bind(this);
        }
        
        // Surveiller les changements d'état
        this.monitorStateChanges();
        
        // Vérifier l'état initial
        this.checkInitialState();
    }

    stop() {
        if (!this.isActive) return;
        
        console.log('🛑 Arrêt diagnostic relancement exercice');
        this.isActive = false;
        
        // Restaurer les fonctions originales
        if (this.originalPlayClick && typeof Ihm_glob !== 'undefined') {
            Ihm_glob.playClick = this.originalPlayClick;
        }
    }

    interceptPlayClick() {
        this.restartAttempts++;
        console.log(`🔄 Tentative de relancement #${this.restartAttempts}`);
        
        // Vérifier l'état avant le relancement
        this.logCurrentState('AVANT relancement');
        
        // Appeler la fonction originale
        this.originalPlayClick();
        
        // Vérifier l'état après le relancement
        setTimeout(() => {
            this.logCurrentState('APRÈS relancement');
        }, 500);
    }

    logCurrentState(context) {
        console.log(`📊 État ${context}:`);
        
        // État JoueExo
        if (typeof JoueExo !== 'undefined') {
            console.log(`   - JoueExo.play_b: ${JoueExo.play_b}`);
            console.log(`   - JoueExo.notesBienJouees: ${JoueExo.notesBienJouees}`);
            console.log(`   - JoueExo.notesMalJouees: ${JoueExo.notesMalJouees}`);
            console.log(`   - JoueExo.totalNotesAJouer: ${JoueExo.totalNotesAJouer}`);
            console.log(`   - JoueExo.countRepeat: ${JoueExo.countRepeat}`);
        }
        
        // État Ihm_exo
        if (typeof Ihm_exo !== 'undefined') {
            console.log(`   - Ihm_exo.noteEncours: ${Ihm_exo.noteEncours}`);
            console.log(`   - Ihm_exo.bassPartoche_idx: ${Ihm_exo.bassPartoche_idx}`);
            console.log(`   - Ihm_exo.pointeurPartoche_idx: ${Ihm_exo.pointeurPartoche_idx}`);
        }
        
        // État Decompte
        if (typeof Decompte !== 'undefined') {
            console.log(`   - Decompte.pos: ${Decompte.pos}`);
        }
        
        // État exerciseNoteDetection
        if (typeof window.exerciseNoteDetection !== 'undefined') {
            console.log(`   - exerciseNoteDetection.isActive: ${window.exerciseNoteDetection.isActive}`);
            console.log(`   - exerciseNoteDetection.currentNoteIndex: ${window.exerciseNoteDetection.currentNoteIndex}`);
            console.log(`   - exerciseNoteDetection.score:`, window.exerciseNoteDetection.score);
        }
        
        // État timers
        if (typeof Partoche !== 'undefined') {
            console.log(`   - Partoche.timerMetroId: ${Partoche.timerMetroId ? 'actif' : 'inactif'}`);
        }
    }

    monitorStateChanges() {
        // Surveiller les changements de JoueExo.play_b
        if (typeof JoueExo !== 'undefined') {
            const originalPlayB = Object.getOwnPropertyDescriptor(JoueExo, 'play_b');
            if (originalPlayB && originalPlayB.configurable) {
                let currentValue = JoueExo.play_b;
                Object.defineProperty(JoueExo, 'play_b', {
                    get: function() { return currentValue; },
                    set: function(value) {
                        if (currentValue !== value) {
                            console.log(`🔄 JoueExo.play_b changé: ${currentValue} → ${value}`);
                            currentValue = value;
                        }
                    },
                    configurable: true
                });
            }
        }
        
        // Surveiller les changements de Decompte.pos
        if (typeof Decompte !== 'undefined') {
            const originalPos = Object.getOwnPropertyDescriptor(Decompte, 'pos');
            if (originalPos && originalPos.configurable) {
                let currentValue = Decompte.pos;
                Object.defineProperty(Decompte, 'pos', {
                    get: function() { return currentValue; },
                    set: function(value) {
                        if (currentValue !== value) {
                            console.log(`🔄 Decompte.pos changé: ${currentValue} → ${value}`);
                            currentValue = value;
                        }
                    },
                    configurable: true
                });
            }
        }
    }

    checkInitialState() {
        console.log('🔍 Vérification état initial:');
        this.logCurrentState('INITIAL');
    }

    // Fonction utilitaire pour forcer un relancement propre
    forceCleanRestart() {
        console.log('🧹 Forçage d\'un relancement propre...');
        
        // Arrêter tout
        if (typeof JoueExo !== 'undefined' && typeof JoueExo.stop === 'function') {
            JoueExo.stop();
        }
        
        // Réinitialiser la détection
        if (typeof window.exerciseNoteDetection !== 'undefined' && typeof window.exerciseNoteDetection.resetExerciseState === 'function') {
            window.exerciseNoteDetection.resetExerciseState();
        }
        
        // Réinitialiser le décompte
        if (typeof Decompte !== 'undefined') {
            Decompte.pos = 0;
        }
        
        // Attendre puis relancer
        setTimeout(() => {
            if (typeof Ihm_glob !== 'undefined' && typeof Ihm_glob.playClick === 'function') {
                Ihm_glob.playClick();
            }
        }, 200);
    }
}

// Créer l'instance globale
window.exerciseRestartDebug = new ExerciseRestartDebug();

// Fonction pour démarrer le diagnostic
function startExerciseRestartDebug() {
    if (window.exerciseRestartDebug) {
        window.exerciseRestartDebug.start();
    }
}

// Fonction pour arrêter le diagnostic
function stopExerciseRestartDebug() {
    if (window.exerciseRestartDebug) {
        window.exerciseRestartDebug.stop();
    }
}

// Fonction pour forcer un relancement propre
function forceCleanExerciseRestart() {
    if (window.exerciseRestartDebug) {
        window.exerciseRestartDebug.forceCleanRestart();
    }
}

console.log('✅ ExerciseRestartDebug chargé - Utilisez startExerciseRestartDebug() pour démarrer le diagnostic');
