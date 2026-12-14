class ExerciseManager {
    constructor() {
        this.exercises = new Map();
        this.currentExercise = null;
        this.isPlaying = false;
        this.isPaused = false;
        this.currentNoteIndex = 0;
        this.repeatCount = 0;
        this.maxRepeats = 3;
        this.speedBpm = 120;
        this.debugMode = false;
        this.timers = new Set();
        
        // Configuration par défaut
        this.defaultConfig = {
            autoPlay: false,
            showNotes: true,
            showFingerings: true,
            metronome: true,
            countdown: true
        };
        
        console.log('🎵 ExerciseManager créé');
    }

    async initialize() {
        try {
            console.log('🎵 Initialisation de ExerciseManager...');
            
            // Charger les exercices depuis JoueExo si disponible
            if (window.JoueExo && window.JoueExo.exercices) {
                this.loadExercisesFromJoueExo();
            }
            
            // Configurer les événements
            this.setupEventListeners();
            
            // Émettre l'événement d'initialisation
            if (window.EventManager) {
                window.EventManager.emit('exerciseManager:initialized', {
                    exerciseCount: this.exercises.size
                });
            }
            
            console.log('✅ ExerciseManager initialisé');
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation de ExerciseManager:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'ExerciseManager.initialize' });
            }
        }
    }

    loadExercisesFromJoueExo() {
        if (!window.JoueExo || !window.JoueExo.exercices) {
            console.warn('⚠️ JoueExo non disponible pour charger les exercices');
            return;
        }

        try {
            window.JoueExo.exercices.forEach((exercise, index) => {
                this.exercises.set(index + 1, {
                    id: index + 1,
                    name: exercise.name || `Exercice ${index + 1}`,
                    data: exercise,
                    notes: exercise.notes || [],
                    difficulty: exercise.difficulty || 'beginner',
                    category: exercise.category || 'general'
                });
            });

            console.log(`✅ ${this.exercises.size} exercices chargés depuis JoueExo`);
        } catch (error) {
            console.error('❌ Erreur lors du chargement des exercices:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'ExerciseManager.loadExercisesFromJoueExo' });
            }
        }
    }

    setupEventListeners() {
        // Écouter les changements d'état
        if (window.StateManager) {
            window.StateManager.subscribe('exercise.current', (exercise) => {
                if (exercise) {
                    this.setCurrentExercise(exercise);
                }
            });

            window.StateManager.subscribe('exercise.speed', (speed) => {
                this.setSpeed(speed);
            });
        }

        // Écouter les événements de navigation
        if (window.EventManager) {
            window.EventManager.on('navigation:exerciseSelected', (data) => {
                this.loadExercise(data.exerciseId);
            });

            window.EventManager.on('audio:metronomeTick', () => {
                this.handleMetronomeTick();
            });
        }
    }

    loadExercise(exerciseId) {
        try {
            const exercise = this.exercises.get(exerciseId);
            if (!exercise) {
                console.warn(`⚠️ Exercice ${exerciseId} non trouvé`);
                return false;
            }

            this.currentExercise = exercise;
            this.currentNoteIndex = 0;
            this.repeatCount = 0;
            this.isPlaying = false;
            this.isPaused = false;

            // Mettre à jour l'état global
            if (window.StateManager) {
                window.StateManager.set('exercise.current', exercise);
                window.StateManager.set('exercise.isPlaying', false);
                window.StateManager.set('exercise.currentNote', 0);
            }

            // Émettre l'événement
            if (window.EventManager) {
                window.EventManager.emit('exercise:loaded', { exercise });
            }

            console.log(`✅ Exercice ${exerciseId} chargé: ${exercise.name}`);
            return true;
        } catch (error) {
            console.error(`❌ Erreur lors du chargement de l'exercice ${exerciseId}:`, error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { 
                    context: 'ExerciseManager.loadExercise',
                    exerciseId 
                });
            }
            return false;
        }
    }

    playExercise() {
        if (!this.currentExercise) {
            console.warn('⚠️ Aucun exercice chargé');
            return false;
        }

        if (this.isPlaying) {
            console.warn('⚠️ Exercice déjà en cours de lecture');
            return false;
        }

        try {
            this.isPlaying = true;
            this.isPaused = false;
            this.currentNoteIndex = 0;

            // Mettre à jour l'état global
            if (window.StateManager) {
                window.StateManager.set('exercise.isPlaying', true);
                window.StateManager.set('exercise.isPaused', false);
            }

            // Démarrer le métronome si activé
            if (this.defaultConfig.metronome) {
                this.startMetronome();
            }

            // Démarrer la lecture des notes
            this.playNextNote();

            // Émettre l'événement
            if (window.EventManager) {
                window.EventManager.emit('exercise:started', { exercise: this.currentExercise });
            }

            console.log(`🎵 Début de la lecture: ${this.currentExercise.name}`);
            return true;
        } catch (error) {
            console.error('❌ Erreur lors du démarrage de l\'exercice:', error);
            this.isPlaying = false;
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'ExerciseManager.playExercise' });
            }
            return false;
        }
    }

    pauseExercise() {
        if (!this.isPlaying) {
            return false;
        }

        try {
            this.isPaused = true;
            this.isPlaying = false;

            // Arrêter le métronome
            this.stopMetronome();

            // Arrêter tous les timers
            this.clearAllTimers();

            // Mettre à jour l'état global
            if (window.StateManager) {
                window.StateManager.set('exercise.isPlaying', false);
                window.StateManager.set('exercise.isPaused', true);
            }

            // Émettre l'événement
            if (window.EventManager) {
                window.EventManager.emit('exercise:paused', { exercise: this.currentExercise });
            }

            console.log('⏸️ Exercice mis en pause');
            return true;
        } catch (error) {
            console.error('❌ Erreur lors de la mise en pause:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'ExerciseManager.pauseExercise' });
            }
            return false;
        }
    }

    stopExercise() {
        try {
            this.isPlaying = false;
            this.isPaused = false;
            this.currentNoteIndex = 0;

            // Arrêter le métronome
            this.stopMetronome();

            // Arrêter tous les timers
            this.clearAllTimers();

            // Mettre à jour l'état global
            if (window.StateManager) {
                window.StateManager.set('exercise.isPlaying', false);
                window.StateManager.set('exercise.isPaused', false);
                window.StateManager.set('exercise.currentNote', 0);
            }

            // Émettre l'événement
            if (window.EventManager) {
                window.EventManager.emit('exercise:stopped', { exercise: this.currentExercise });
            }

            console.log('⏹️ Exercice arrêté');
            return true;
        } catch (error) {
            console.error('❌ Erreur lors de l\'arrêt:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'ExerciseManager.stopExercise' });
            }
            return false;
        }
    }

    playNextNote() {
        if (!this.isPlaying || !this.currentExercise) {
            return;
        }

        try {
            const notes = this.currentExercise.data.notes || [];
            
            if (this.currentNoteIndex >= notes.length) {
                // Fin de l'exercice
                this.handleExerciseComplete();
                return;
            }

            const note = notes[this.currentNoteIndex];
            
            // Jouer la note
            this.playNote(note);

            // Mettre à jour l'état global
            if (window.StateManager) {
                window.StateManager.set('exercise.currentNote', this.currentNoteIndex);
            }

            // Émettre l'événement
            if (window.EventManager) {
                window.EventManager.emit('exercise:notePlayed', { 
                    note, 
                    index: this.currentNoteIndex,
                    exercise: this.currentExercise 
                });
            }

            // Programmer la note suivante
            const delay = this.calculateNoteDelay();
            const timer = setTimeout(() => {
                this.currentNoteIndex++;
                this.playNextNote();
            }, delay);

            this.timers.add(timer);

        } catch (error) {
            console.error('❌ Erreur lors de la lecture de la note:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { 
                    context: 'ExerciseManager.playNextNote',
                    noteIndex: this.currentNoteIndex 
                });
            }
        }
    }

    playNote(note) {
        try {
            // Utiliser l'ancien système audio si disponible
            if (window.AMP && window.AMP.playNote) {
                window.AMP.playNote(note);
            }

            // Émettre l'événement de note jouée
            if (window.EventManager) {
                window.EventManager.emit('note:played', { note });
            }

        } catch (error) {
            console.error('❌ Erreur lors de la lecture de la note:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { 
                    context: 'ExerciseManager.playNote',
                    note 
                });
            }
        }
    }

    calculateNoteDelay() {
        // Calculer le délai basé sur le BPM
        const beatsPerSecond = this.speedBpm / 60;
        const secondsPerBeat = 1 / beatsPerSecond;
        return secondsPerBeat * 1000; // Convertir en millisecondes
    }

    startMetronome() {
        try {
            const interval = this.calculateNoteDelay();
            
            const metronomeTimer = setInterval(() => {
                if (window.EventManager) {
                    window.EventManager.emit('audio:metronomeTick');
                }
            }, interval);

            this.timers.add(metronomeTimer);

        } catch (error) {
            console.error('❌ Erreur lors du démarrage du métronome:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'ExerciseManager.startMetronome' });
            }
        }
    }

    stopMetronome() {
        // Les timers seront nettoyés par clearAllTimers
    }

    handleMetronomeTick() {
        // Logique du métronome (son, animation, etc.)
        if (window.EventManager) {
            window.EventManager.emit('metronome:tick');
        }
    }

    handleExerciseComplete() {
        try {
            this.repeatCount++;
            
            if (this.repeatCount < this.maxRepeats) {
                // Recommencer l'exercice
                this.currentNoteIndex = 0;
                this.playNextNote();
                
                if (window.EventManager) {
                    window.EventManager.emit('exercise:repeated', { 
                        repeatCount: this.repeatCount,
                        maxRepeats: this.maxRepeats 
                    });
                }
            } else {
                // Fin définitive
                this.stopExercise();
                
                if (window.EventManager) {
                    window.EventManager.emit('exercise:completed', { 
                        exercise: this.currentExercise,
                        totalRepeats: this.repeatCount 
                    });
                }
            }
        } catch (error) {
            console.error('❌ Erreur lors de la gestion de fin d\'exercice:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'ExerciseManager.handleExerciseComplete' });
            }
        }
    }

    setCurrentExercise(exercise) {
        this.currentExercise = exercise;
        console.log(`📝 Exercice actuel défini: ${exercise.name}`);
    }

    setSpeed(bpm) {
        this.speedBpm = Math.max(60, Math.min(200, bpm)); // Limiter entre 60 et 200 BPM
        
        if (window.StateManager) {
            window.StateManager.set('exercise.speed', this.speedBpm);
        }
        
        console.log(`⚡ Vitesse définie: ${this.speedBpm} BPM`);
    }

    clearAllTimers() {
        this.timers.forEach(timer => {
            clearTimeout(timer);
            clearInterval(timer);
        });
        this.timers.clear();
    }

    getCurrentExercise() {
        return this.currentExercise;
    }

    getExerciseList() {
        return Array.from(this.exercises.values());
    }

    getStats() {
        return {
            totalExercises: this.exercises.size,
            currentExercise: this.currentExercise ? this.currentExercise.id : null,
            isPlaying: this.isPlaying,
            isPaused: this.isPaused,
            currentNoteIndex: this.currentNoteIndex,
            repeatCount: this.repeatCount,
            speedBpm: this.speedBpm,
            activeTimers: this.timers.size
        };
    }

    setDebugMode(enabled) {
        this.debugMode = enabled;
        console.log(`🎵 Mode debug ExerciseManager: ${enabled ? 'activé' : 'désactivé'}`);
    }

    cleanup() {
        this.stopExercise();
        this.exercises.clear();
        this.currentExercise = null;
        console.log('🧹 ExerciseManager nettoyé');
    }
}

// Installation globale
window.ExerciseManager = new ExerciseManager();
window.initExerciseManager = () => ExerciseManager.initialize();
window.getExerciseStats = () => ExerciseManager.getStats();
window.setExerciseDebugMode = (enabled) => ExerciseManager.setDebugMode(enabled);

// Méthodes de compatibilité avec l'ancien code
window.JoueExo = {
    ...window.JoueExo, // Préserver les méthodes existantes
    playExercise: () => ExerciseManager.playExercise(),
    pauseExercise: () => ExerciseManager.pauseExercise(),
    stopExercise: () => ExerciseManager.stopExercise(),
    loadExercise: (id) => ExerciseManager.loadExercise(id),
    setSpeed: (bpm) => ExerciseManager.setSpeed(bpm)
};

console.log('✅ ExerciseManager installé globalement'); 