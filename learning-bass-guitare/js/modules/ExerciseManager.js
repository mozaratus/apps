/**
 * Gestionnaire d'exercices
 * Gère le chargement, l'exécution et le suivi des exercices
 */
class ExerciseManager {
    constructor() {
        this.exercises = [];
        this.currentExercise = null;
        this.currentNoteIndex = 0;
        this.isPlaying = false;
        this.eventEmitter = new EventEmitter();
        
        // Configuration des exercices
        this.config = {
            types: [
                { id: 0, label: "Technique", unicode: "&#9817;" },
                { id: 1, label: "Harmonique", unicode: "&#9813;" },
                { id: 2, label: "Tech", unicode: "&#9815;" },
                { id: 3, label: "Top", unicode: "&#9812;" }
            ],
            difficulties: [
                { id: 0, label: "Débutant" },
                { id: 1, label: "Intermédiaire" },
                { id: 2, label: "Avancé" }
            ]
        };
    }

    /**
     * Charge les exercices depuis les données existantes
     */
    async loadExercises() {
        try {
            console.log('📚 Chargement des exercices...');
            
            // Convertir les exercices existants au nouveau format
            this.exercises = this.convertLegacyExercises();
            
            console.log(`✅ ${this.exercises.length} exercices chargés`);
            
        } catch (error) {
            console.error('❌ Erreur lors du chargement des exercices:', error);
            throw error;
        }
    }

    /**
     * Convertit les exercices de l'ancien format vers le nouveau
     */
    convertLegacyExercises() {
        // Utiliser les données existantes de JoueExo.exoS
        const legacyExercises = window.JoueExo ? window.JoueExo.exoS : [];
        
        return legacyExercises.map((exo, index) => ({
            id: index,
            name: exo.nom || `Exercice ${index}`,
            notes: exo.notes_arr || [],
            rhythm: exo.rythme || 0,
            type: exo.typeExo || 0,
            partoche: exo.partoche || [],
            difficulty: 0,
            description: this.generateDescription(exo),
            metadata: {
                created: new Date().toISOString(),
                modified: new Date().toISOString(),
                version: '2.0'
            }
        }));
    }

    /**
     * Génère une description pour un exercice
     */
    generateDescription(exercise) {
        const type = this.config.types.find(t => t.id === exercise.typeExo);
        const typeLabel = type ? type.label : 'Exercice';
        
        return `${typeLabel} - ${exercise.notes_arr ? exercise.notes_arr.length : 0} notes`;
    }

    /**
     * Démarre un exercice
     */
    startExercise(exercise) {
        if (this.isPlaying) {
            this.stopExercise();
        }

        this.currentExercise = exercise;
        this.currentNoteIndex = 0;
        this.isPlaying = true;

        this.eventEmitter.emit('exercise:started', exercise);
        
        console.log(`🎵 Démarrage de l'exercice: ${exercise.name}`);
    }

    /**
     * Arrête l'exercice en cours
     */
    stopExercise() {
        if (!this.isPlaying) {
            return;
        }

        this.isPlaying = false;
        this.currentExercise = null;
        this.currentNoteIndex = 0;

        this.eventEmitter.emit('exercise:stopped');
        
        console.log('⏹️ Exercice arrêté');
    }

    /**
     * Obtient la note attendue actuellement
     */
    getCurrentExpectedNote() {
        if (!this.currentExercise || !this.isPlaying) {
            return null;
        }

        const notes = this.currentExercise.notes;
        if (this.currentNoteIndex >= notes.length) {
            return null;
        }

        return {
            note: notes[this.currentNoteIndex],
            index: this.currentNoteIndex,
            total: notes.length
        };
    }

    /**
     * Passe à la note suivante
     */
    nextNote() {
        if (!this.currentExercise || !this.isPlaying) {
            return false;
        }

        this.currentNoteIndex++;
        
        if (this.currentNoteIndex >= this.currentExercise.notes.length) {
            this.completeExercise();
            return false;
        }

        this.eventEmitter.emit('note:next', this.getCurrentExpectedNote());
        return true;
    }

    /**
     * Vérifie si l'exercice est terminé
     */
    isExerciseComplete() {
        if (!this.currentExercise) {
            return true;
        }

        return this.currentNoteIndex >= this.currentExercise.notes.length;
    }

    /**
     * Termine l'exercice
     */
    completeExercise() {
        this.isPlaying = false;
        
        const score = {
            totalNotes: this.currentExercise.notes.length,
            completedNotes: this.currentNoteIndex,
            percentage: Math.round((this.currentNoteIndex / this.currentExercise.notes.length) * 100)
        };

        this.eventEmitter.emit('exercise:completed', score);
        
        console.log('🎉 Exercice terminé:', score);
    }

    /**
     * Obtient tous les exercices
     */
    getAllExercises() {
        return [...this.exercises];
    }

    /**
     * Obtient les exercices par type
     */
    getExercisesByType(typeId) {
        return this.exercises.filter(exo => exo.type === typeId);
    }

    /**
     * Obtient les exercices par difficulté
     */
    getExercisesByDifficulty(difficulty) {
        return this.exercises.filter(exo => exo.difficulty === difficulty);
    }

    /**
     * Recherche des exercices
     */
    searchExercises(query) {
        const searchTerm = query.toLowerCase();
        return this.exercises.filter(exo => 
            exo.name.toLowerCase().includes(searchTerm) ||
            exo.description.toLowerCase().includes(searchTerm)
        );
    }

    /**
     * Ajoute un nouvel exercice
     */
    addExercise(exercise) {
        const newExercise = {
            ...exercise,
            id: this.exercises.length,
            metadata: {
                created: new Date().toISOString(),
                modified: new Date().toISOString(),
                version: '2.0'
            }
        };

        this.exercises.push(newExercise);
        this.eventEmitter.emit('exercise:added', newExercise);
        
        return newExercise;
    }

    /**
     * Met à jour un exercice
     */
    updateExercise(id, updates) {
        const index = this.exercises.findIndex(exo => exo.id === id);
        if (index === -1) {
            throw new Error(`Exercice avec l'ID ${id} non trouvé`);
        }

        this.exercises[index] = {
            ...this.exercises[index],
            ...updates,
            metadata: {
                ...this.exercises[index].metadata,
                modified: new Date().toISOString()
            }
        };

        this.eventEmitter.emit('exercise:updated', this.exercises[index]);
        
        return this.exercises[index];
    }

    /**
     * Supprime un exercice
     */
    removeExercise(id) {
        const index = this.exercises.findIndex(exo => exo.id === id);
        if (index === -1) {
            throw new Error(`Exercice avec l'ID ${id} non trouvé`);
        }

        const removedExercise = this.exercises.splice(index, 1)[0];
        this.eventEmitter.emit('exercise:removed', removedExercise);
        
        return removedExercise;
    }

    /**
     * Obtient les statistiques des exercices
     */
    getStatistics() {
        const stats = {
            total: this.exercises.length,
            byType: {},
            byDifficulty: {},
            averageNotes: 0
        };

        // Statistiques par type
        this.config.types.forEach(type => {
            stats.byType[type.label] = this.getExercisesByType(type.id).length;
        });

        // Statistiques par difficulté
        this.config.difficulties.forEach(diff => {
            stats.byDifficulty[diff.label] = this.getExercisesByDifficulty(diff.id).length;
        });

        // Nombre moyen de notes
        const totalNotes = this.exercises.reduce((sum, exo) => sum + exo.notes.length, 0);
        stats.averageNotes = Math.round(totalNotes / this.exercises.length);

        return stats;
    }

    /**
     * Exporte les exercices au format JSON
     */
    exportExercises() {
        return JSON.stringify({
            version: '2.0',
            exported: new Date().toISOString(),
            exercises: this.exercises
        }, null, 2);
    }

    /**
     * Importe des exercices depuis un JSON
     */
    importExercises(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            if (data.version && data.exercises) {
                this.exercises = data.exercises.map((exo, index) => ({
                    ...exo,
                    id: this.exercises.length + index
                }));
                
                this.eventEmitter.emit('exercises:imported', this.exercises);
                console.log(`✅ ${this.exercises.length} exercices importés`);
            }
        } catch (error) {
            console.error('❌ Erreur lors de l\'import des exercices:', error);
            throw error;
        }
    }

    /**
     * Nettoie les ressources
     */
    destroy() {
        this.stopExercise();
        this.eventEmitter.removeAllListeners();
    }
}

// Export pour utilisation dans d'autres modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ExerciseManager;
} else {
    window.ExerciseManager = ExerciseManager;
} 