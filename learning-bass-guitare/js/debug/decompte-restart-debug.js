/**
 * Diagnostic du problème de décompte lors du relancement
 * 
 * Problème identifié : Le décompte démarre, s'arrête, démarre, s'arrête lors de la relance
 * 
 * Ce fichier ajoute des logs détaillés pour comprendre le flux exact
 */

class DecompteRestartDebug {
    constructor() {
        this.isActive = false;
        this.logCount = 0;
        this.lastDecomptePos = -1;
        this.lastDecompteTime = 0;
        this.restartCount = 0;
    }

    start() {
        if (this.isActive) {
            console.log('🔍 [DECOMPTE-DEBUG] Déjà actif');
            return;
        }
        
        this.isActive = true;
        this.logCount = 0;
        this.restartCount = 0;
        console.log('🔍 [DECOMPTE-DEBUG] Diagnostic démarré');
        
        // Intercepter les fonctions clés
        this.interceptDecompte();
        this.interceptJoueExo();
        this.interceptIhmGlobale();
        this.interceptExerciseNoteDetection();
    }

    stop() {
        if (!this.isActive) return;
        
        this.isActive = false;
        console.log('🔍 [DECOMPTE-DEBUG] Diagnostic arrêté');
        console.log(`🔍 [DECOMPTE-DEBUG] Résumé: ${this.logCount} logs, ${this.restartCount} relancements détectés`);
    }

    log(message, type = 'info') {
        if (!this.isActive) return;
        
        this.logCount++;
        const timestamp = new Date().toLocaleTimeString();
        const prefix = `🔍 [DECOMPTE-DEBUG-${type.toUpperCase()}]`;
        console.log(`${prefix} ${timestamp} - ${message}`);
    }

    interceptDecompte() {
        if (typeof Decompte === 'undefined') {
            this.log('⚠️ Decompte non disponible', 'warn');
            return;
        }

        // Intercepter Decompte.go()
        const originalGo = Decompte.go;
        Decompte.go = (...args) => {
            const oldPos = Decompte.pos;
            const now = Date.now();
            
            this.log(`🎯 Decompte.go() appelé - pos avant: ${oldPos}, temps: ${now}`, 'decompte');
            
            // Détecter les changements de position
            if (oldPos !== this.lastDecomptePos) {
                this.log(`🔄 Changement de position: ${this.lastDecomptePos} → ${oldPos}`, 'change');
                this.lastDecomptePos = oldPos;
                this.lastDecompteTime = now;
            }
            
            // Détecter les relancements rapides
            if (now - this.lastDecompteTime < 1000 && oldPos === 0) {
                this.restartCount++;
                this.log(`🚨 RELANCEMENT RAPIDE DÉTECTÉ #${this.restartCount} - délai: ${now - this.lastDecompteTime}ms`, 'error');
            }
            
            return originalGo.apply(Decompte, args);
        };

        // Intercepter Decompte.stop()
        const originalStop = Decompte.stop;
        Decompte.stop = (...args) => {
            const pos = Decompte.pos;
            this.log(`🛑 Decompte.stop() appelé - pos: ${pos}`, 'decompte');
            return originalStop.apply(Decompte, args);
        };

        // Intercepter Decompte.start()
        const originalStart = Decompte.start;
        Decompte.start = (...args) => {
            const pos = Decompte.pos;
            this.log(`▶️ Decompte.start() appelé - pos: ${pos}`, 'decompte');
            return originalStart.apply(Decompte, args);
        };
    }

    interceptJoueExo() {
        if (typeof JoueExo === 'undefined') {
            this.log('⚠️ JoueExo non disponible', 'warn');
            return;
        }

        // Intercepter JoueExo.stop()
        const originalStop = JoueExo.stop;
        JoueExo.stop = (...args) => {
            this.log(`🛑 JoueExo.stop() appelé - play_b: ${JoueExo.play_b}`, 'joueexo');
            return originalStop.apply(JoueExo, args);
        };

        // Intercepter les changements de play_b
        let originalPlayB = JoueExo.play_b;
        Object.defineProperty(JoueExo, 'play_b', {
            get: function() {
                return originalPlayB;
            },
            set: function(value) {
                if (originalPlayB !== value) {
                    this.log(`🔄 JoueExo.play_b changé: ${originalPlayB} → ${value}`, 'joueexo');
                }
                originalPlayB = value;
            }.bind(this)
        });
    }

    interceptIhmGlobale() {
        if (typeof Ihm_glob === 'undefined') {
            this.log('⚠️ Ihm_glob non disponible', 'warn');
            return;
        }

        // Intercepter startAutoReplay
        const originalStartAutoReplay = Ihm_glob.startAutoReplay;
        Ihm_glob.startAutoReplay = (...args) => {
            this.log('🔄 startAutoReplay() appelé', 'ihm');
            return originalStartAutoReplay.apply(Ihm_glob, args);
        };

        // Intercepter startAutoReplayWithCountdown
        const originalStartAutoReplayWithCountdown = Ihm_glob.startAutoReplayWithCountdown;
        Ihm_glob.startAutoReplayWithCountdown = (...args) => {
            this.log('🔄 startAutoReplayWithCountdown() appelé', 'ihm');
            return originalStartAutoReplayWithCountdown.apply(Ihm_glob, args);
        };

        // Intercepter playClick
        const originalPlayClick = Ihm_glob.playClick;
        Ihm_glob.playClick = (...args) => {
            this.log('🎯 playClick() appelé', 'ihm');
            return originalPlayClick.apply(Ihm_glob, args);
        };
    }

    interceptExerciseNoteDetection() {
        if (typeof window.exerciseNoteDetection === 'undefined') {
            this.log('⚠️ exerciseNoteDetection non disponible', 'warn');
            return;
        }

        // Intercepter resetScores
        const originalResetScores = window.exerciseNoteDetection.resetScores;
        if (originalResetScores) {
            window.exerciseNoteDetection.resetScores = (...args) => {
                this.log('🔄 exerciseNoteDetection.resetScores() appelé', 'detection');
                return originalResetScores.apply(window.exerciseNoteDetection, args);
            };
        }

        // Intercepter les changements de hasStarted
        let originalHasStarted = window.exerciseNoteDetection.hasStarted;
        Object.defineProperty(window.exerciseNoteDetection, 'hasStarted', {
            get: function() {
                return originalHasStarted;
            },
            set: function(value) {
                if (originalHasStarted !== value) {
                    this.log(`🔄 exerciseNoteDetection.hasStarted changé: ${originalHasStarted} → ${value}`, 'detection');
                }
                originalHasStarted = value;
            }.bind(this)
        });
    }

    // Fonction pour forcer un relancement propre
    forceCleanRestart() {
        this.log('🧹 Forçage d\'un relancement propre...', 'action');
        
        // Arrêter tout
        if (typeof JoueExo !== 'undefined' && typeof JoueExo.stop === 'function') {
            JoueExo.stop();
        }
        
        // Réinitialiser le décompte
        if (typeof Decompte !== 'undefined') {
            Decompte.pos = 0;
        }
        
        // Réinitialiser la détection
        if (typeof window.exerciseNoteDetection !== 'undefined' && typeof window.exerciseNoteDetection.resetScores === 'function') {
            window.exerciseNoteDetection.resetScores();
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
window.decompteRestartDebug = new DecompteRestartDebug();

// Démarrer automatiquement si on est en mode debug
if (window.location.search.includes('debug=decompte')) {
    window.decompteRestartDebug.start();
    console.log('🔍 [DECOMPTE-DEBUG] Diagnostic démarré automatiquement (ajoutez ?debug=decompte à l\'URL)');
}

// Fonctions utilitaires globales
window.startDecompteDebug = () => window.decompteRestartDebug.start();
window.stopDecompteDebug = () => window.decompteRestartDebug.stop();
window.forceCleanRestart = () => window.decompteRestartDebug.forceCleanRestart();
