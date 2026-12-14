/**
 * Debug Modal Score - Traçage de l'origine des scores "3 OK et 1 KO / 8"
 * 
 * Ce script va tracer toutes les modifications des scores JoueExo
 * pour comprendre pourquoi la modal affiche "3 OK et 1 KO / 8"
 */

class ModalScoreDebug {
    constructor() {
        this.isActive = false;
        this.scoreHistory = [];
        this.modalShown = false;
        this.lastScores = { notesBienJouees: 0, notesMalJouees: 0, totalNotesAJouer: 0 };
    }

    start() {
        if (this.isActive) return;
        
        console.log('🔍 === DÉBUT DU DEBUG MODAL SCORE ===');
        this.isActive = true;
        
        // Intercepter les modifications de JoueExo.notesBienJouees
        this.interceptScoreChanges();
        
        // Surveiller l'affichage de la modal
        this.monitorModalDisplay();
        
        // Surveiller les appels à Ihm_score.updateScore()
        this.monitorScoreUpdates();
        
        console.log('✅ Debug modal score activé');
    }

    stop() {
        if (!this.isActive) return;
        
        console.log('🛑 === FIN DU DEBUG MODAL SCORE ===');
        this.isActive = false;
        
        // Afficher l'historique des scores
        this.showScoreHistory();
    }

    interceptScoreChanges() {
        if (typeof JoueExo === 'undefined') {
            console.log('⚠️ JoueExo non disponible');
            return;
        }

        // Sauvegarder les valeurs originales
        const originalNotesBienJouees = JoueExo.notesBienJouees;
        const originalNotesMalJouees = JoueExo.notesMalJouees;
        const originalTotalNotesAJouer = JoueExo.totalNotesAJouer;

        // Intercepter notesBienJouees
        Object.defineProperty(JoueExo, 'notesBienJouees', {
            get: function() {
                return this._notesBienJouees || 0;
            },
            set: function(value) {
                const oldValue = this._notesBienJouees || 0;
                this._notesBienJouees = value;
                
                if (window.modalScoreDebug && window.modalScoreDebug.isActive) {
                    window.modalScoreDebug.logScoreChange('notesBienJouees', oldValue, value);
                }
            }
        });

        // Intercepter notesMalJouees
        Object.defineProperty(JoueExo, 'notesMalJouees', {
            get: function() {
                return this._notesMalJouees || 0;
            },
            set: function(value) {
                const oldValue = this._notesMalJouees || 0;
                this._notesMalJouees = value;
                
                if (window.modalScoreDebug && window.modalScoreDebug.isActive) {
                    window.modalScoreDebug.logScoreChange('notesMalJouees', oldValue, value);
                }
            }
        });

        // Intercepter totalNotesAJouer
        Object.defineProperty(JoueExo, 'totalNotesAJouer', {
            get: function() {
                return this._totalNotesAJouer || 0;
            },
            set: function(value) {
                const oldValue = this._totalNotesAJouer || 0;
                this._totalNotesAJouer = value;
                
                if (window.modalScoreDebug && window.modalScoreDebug.isActive) {
                    window.modalScoreDebug.logScoreChange('totalNotesAJouer', oldValue, value);
                }
            }
        });

        // Initialiser avec les valeurs actuelles
        JoueExo.notesBienJouees = originalNotesBienJouees;
        JoueExo.notesMalJouees = originalNotesMalJouees;
        JoueExo.totalNotesAJouer = originalTotalNotesAJouer;
    }

    logScoreChange(property, oldValue, newValue) {
        const timestamp = Date.now();
        const stackTrace = new Error().stack;
        
        this.scoreHistory.push({
            timestamp,
            property,
            oldValue,
            newValue,
            stackTrace: stackTrace.split('\n').slice(2, 6).join('\n') // Prendre les 4 premières lignes de la stack
        });

        console.log(`📊 [SCORE CHANGE] ${property}: ${oldValue} → ${newValue}`);
        console.log(`   Stack: ${stackTrace.split('\n')[2]?.trim() || 'N/A'}`);
    }

    monitorModalDisplay() {
        // Surveiller l'affichage de la modal
        const originalResultShow = Ihm_glob?.result_Show;
        if (originalResultShow) {
            Ihm_glob.result_Show = function(finalScores = null) {
                if (window.modalScoreDebug && window.modalScoreDebug.isActive) {
                    console.log('🎯 [MODAL SHOW] Modal affichée avec scores:', finalScores);
                    window.modalScoreDebug.modalShown = true;
                    window.modalScoreDebug.lastScores = finalScores || {
                        notesBienJouees: JoueExo?.notesBienJouees || 0,
                        notesMalJouees: JoueExo?.notesMalJouees || 0,
                        totalNotesAJouer: JoueExo?.totalNotesAJouer || 0
                    };
                }
                return originalResultShow.call(this, finalScores);
            };
        }

        // Surveiller Ihm_score.updateScore
        const originalUpdateScore = Ihm_score?.updateScore;
        if (originalUpdateScore) {
            Ihm_score.updateScore = function() {
                if (window.modalScoreDebug && window.modalScoreDebug.isActive) {
                    console.log('🔄 [UPDATE SCORE] Ihm_score.updateScore() appelé');
                    console.log(`   Scores actuels: ${JoueExo?.notesBienJouees || 0} OK, ${JoueExo?.notesMalJouees || 0} KO, ${JoueExo?.totalNotesAJouer || 0} total`);
                }
                return originalUpdateScore.call(this);
            };
        }
    }

    monitorScoreUpdates() {
        // Surveiller les modifications directes des scores
        setInterval(() => {
            if (!this.isActive) return;
            
            const currentScores = {
                notesBienJouees: JoueExo?.notesBienJouees || 0,
                notesMalJouees: JoueExo?.notesMalJouees || 0,
                totalNotesAJouer: JoueExo?.totalNotesAJouer || 0
            };

            // Vérifier si les scores ont changé
            if (currentScores.notesBienJouees !== this.lastScores.notesBienJouees ||
                currentScores.notesMalJouees !== this.lastScores.notesMalJouees ||
                currentScores.totalNotesAJouer !== this.lastScores.totalNotesAJouer) {
                
                console.log(`🔄 [SCORE UPDATE] Changement détecté:`, {
                    avant: this.lastScores,
                    apres: currentScores
                });
                
                this.lastScores = { ...currentScores };
            }
        }, 100);
    }

    showScoreHistory() {
        console.log('📋 === HISTORIQUE DES MODIFICATIONS DE SCORE ===');
        
        if (this.scoreHistory.length === 0) {
            console.log('Aucune modification de score détectée');
            return;
        }

        this.scoreHistory.forEach((entry, index) => {
            console.log(`${index + 1}. ${entry.property}: ${entry.oldValue} → ${entry.newValue}`);
            console.log(`   Stack: ${entry.stackTrace}`);
            console.log('');
        });

        // Analyser les valeurs finales
        const finalScores = this.lastScores;
        console.log('🎯 === ANALYSE FINALE ===');
        console.log(`Scores finaux: ${finalScores.notesBienJouees} OK, ${finalScores.notesMalJouees} KO, ${finalScores.totalNotesAJouer} total`);
        
        if (finalScores.notesBienJouees === 3 && finalScores.notesMalJouees === 1) {
            console.log('🔍 PROBLÈME IDENTIFIÉ: Scores correspondent à "3 OK et 1 KO"');
            console.log('   Recherchez dans l\'historique ci-dessus pour voir d\'où viennent ces valeurs');
        }
    }

    // Méthode pour forcer l'affichage de l'historique
    showHistory() {
        this.showScoreHistory();
    }
}

// Instance globale
window.modalScoreDebug = new ModalScoreDebug();

// Commandes de debug disponibles dans la console
window.debugModalScore = {
    start: () => window.modalScoreDebug.start(),
    stop: () => window.modalScoreDebug.stop(),
    history: () => window.modalScoreDebug.showHistory()
};

console.log('🔧 Debug Modal Score chargé. Utilisez:');
console.log('   debugModalScore.start() - Démarrer le debug');
console.log('   debugModalScore.stop() - Arrêter le debug');
console.log('   debugModalScore.history() - Voir l\'historique');

