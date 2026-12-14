/**
 * Classe principale de l'application d'apprentissage de basse
 * Encapsule la logique métier et gère l'état global
 */
class BassGame {
    constructor() {
        this.state = {
            isPlaying: false,
            currentExercise: null,
            score: {
                notesBienJouees: 0,
                notesMalJouees: 0,
                totalCoupExo: 0 // CORRECTION : Utiliser totalCoupExo au lieu de totalNotesAJouer
            },
            settings: {
                speed: 120,
                modeReactUserError: "countError",
                difficulty: 0
            }
        };
        
        this.audioManager = null;
        this.exerciseManager = null;
        this.uiManager = null;
        this.eventEmitter = new EventEmitter();
        
        this.init();
    }

    /**
     * Initialise le jeu
     */
    async init() {
        try {
            console.log('🎸 Initialisation de BassGame...');
            
            // Initialiser les managers
            this.audioManager = new AudioManager();
            this.exerciseManager = new ExerciseManager();
            this.uiManager = new UIManager();
            
            // Configurer les événements
            this.setupEventListeners();
            
            // Charger les données initiales
            await this.loadInitialData();
            
            console.log('✅ BassGame initialisé avec succès');
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation de BassGame:', error);
            throw error;
        }
    }

    /**
     * Configure les écouteurs d'événements
     */
    setupEventListeners() {
        // Écouter les événements audio
        this.eventEmitter.on('note:detected', (note) => {
            this.handleNoteDetection(note);
        });

        // Écouter les événements d'exercice
        this.eventEmitter.on('exercise:start', (exercise) => {
            this.startExercise(exercise);
        });

        this.eventEmitter.on('exercise:stop', () => {
            this.stopExercise();
        });

        // Écouter les événements UI
        this.eventEmitter.on('ui:update', (data) => {
            this.updateUI(data);
        });
    }

    /**
     * Charge les données initiales
     */
    async loadInitialData() {
        // Charger les exercices
        await this.exerciseManager.loadExercises();
        
        // Initialiser l'audio
        await this.audioManager.init();
        
        // Initialiser l'interface
        await this.uiManager.init();
    }

    /**
     * Démarre un exercice
     */
    startExercise(exercise) {
        if (this.state.isPlaying) {
            this.stopExercise();
        }

        this.state.currentExercise = exercise;
        this.state.isPlaying = true;
        this.state.score = {
            notesBienJouees: 0,
            notesMalJouees: 0,
            totalCoupExo: 0 // CORRECTION : Utiliser totalCoupExo au lieu de totalNotesAJouer
        };

        // Démarrer l'audio
        this.audioManager.startListening();
        
        // Démarrer l'exercice
        this.exerciseManager.startExercise(exercise);
        
        // Mettre à jour l'UI
        this.uiManager.showExercise(exercise);
        
        console.log('🎵 Exercice démarré:', exercise.nom);
    }

    /**
     * Arrête l'exercice en cours
     */
    stopExercise() {
        this.state.isPlaying = false;
        this.state.currentExercise = null;
        
        // Arrêter l'audio
        this.audioManager.stopListening();
        
        // Arrêter l'exercice
        this.exerciseManager.stopExercise();
        
        // Mettre à jour l'UI
        this.uiManager.hideExercise();
        
        console.log('⏹️ Exercice arrêté');
    }

    /**
     * Gère la détection d'une note
     */
    handleNoteDetection(note) {
        if (!this.state.isPlaying || !this.state.currentExercise) {
            return;
        }

        const expectedNote = this.exerciseManager.getCurrentExpectedNote();
        
        if (this.isNoteCorrect(note, expectedNote)) {
            this.state.score.notesBienJouees++;
            this.eventEmitter.emit('note:correct', note);
        } else {
            this.state.score.notesMalJouees++;
            this.eventEmitter.emit('note:incorrect', { played: note, expected: expectedNote });
        }

        // Vérifier si l'exercice est terminé
        if (this.exerciseManager.isExerciseComplete()) {
            this.completeExercise();
        }
    }

    /**
     * Vérifie si une note est correcte
     */
    isNoteCorrect(playedNote, expectedNote) {
        // Logique de comparaison des notes
        return playedNote.note === expectedNote.note && 
               Math.abs(playedNote.frequency - expectedNote.frequency) < 10;
    }

    /**
     * Termine l'exercice en cours
     */
    completeExercise() {
        this.state.isPlaying = false;
        
        const score = this.calculateScore();
        this.eventEmitter.emit('exercise:complete', score);
        
        console.log('🎉 Exercice terminé avec un score de:', score);
    }

    /**
     * Calcule le score final
     */
    calculateScore() {
        const { notesBienJouees, totalCoupExo } = this.state.score;
        return Math.round((notesBienJouees / totalCoupExo) * 100);
    }

    /**
     * Met à jour l'interface utilisateur
     */
    updateUI(data) {
        this.uiManager.update(data);
    }

    /**
     * Obtient l'état actuel du jeu
     */
    getState() {
        return { ...this.state };
    }

    /**
     * Met à jour les paramètres
     */
    updateSettings(settings) {
        this.state.settings = { ...this.state.settings, ...settings };
        this.eventEmitter.emit('settings:updated', this.state.settings);
    }

    /**
     * Nettoie les ressources
     */
    destroy() {
        this.stopExercise();
        this.audioManager.destroy();
        this.uiManager.destroy();
        this.eventEmitter.removeAllListeners();
    }
}

// Export pour utilisation dans d'autres modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BassGame;
} else {
    window.BassGame = BassGame;
} 