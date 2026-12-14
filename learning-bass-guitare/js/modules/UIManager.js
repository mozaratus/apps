/**
 * Gestionnaire d'interface utilisateur
 * Gère l'affichage et les interactions avec l'utilisateur
 */
class UIManager {
    constructor() {
        this.elements = new Map();
        this.currentView = null;
        this.eventEmitter = new EventEmitter();
        
        // Cache pour les éléments DOM fréquemment utilisés
        this.domCache = new Map();
        
        // Configuration des vues
        this.views = {
            main: 'main',
            exercise: 'exercise',
            settings: 'settings',
            score: 'score'
        };
    }

    /**
     * Initialise l'interface utilisateur
     */
    async init() {
        try {
            console.log('🎨 Initialisation de l\'UIManager...');
            
            // Attendre que le DOM soit prêt
            if (document.readyState === 'loading') {
                await new Promise(resolve => {
                    document.addEventListener('DOMContentLoaded', resolve);
                });
            }
            
            // Initialiser les éléments DOM
            this.initializeDOMElements();
            
            // Configurer les événements
            this.setupEventListeners();
            
            // Initialiser les composants
            this.initializeComponents();
            
            console.log('✅ UIManager initialisé avec succès');
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation de l\'UIManager:', error);
            throw error;
        }
    }

    /**
     * Initialise les éléments DOM fréquemment utilisés
     */
    initializeDOMElements() {
        const selectors = {
            main: '#main',
            manche: '#manche_sec',
            exerciseList: '.exercise-list',
            scoreDisplay: '.score-display',
            settingsPanel: '.settings-panel',
            playButton: '.btnJoueExo',
            stopButton: '.btnStop',
            closeButton: '.btnFerme'
        };

        for (const [key, selector] of Object.entries(selectors)) {
            const element = document.querySelector(selector);
            if (element) {
                this.domCache.set(key, element);
            } else {
                console.warn(`⚠️ Élément non trouvé: ${selector}`);
            }
        }
    }

    /**
     * Configure les écouteurs d'événements
     */
    setupEventListeners() {
        // Gestionnaire pour les boutons de jeu
        document.addEventListener('click', (event) => {
            if (event.target.closest('.btnJoueExo')) {
                this.handlePlayButton(event);
            }
            
            if (event.target.closest('.btnStop')) {
                this.handleStopButton(event);
            }
            
            if (event.target.closest('.btnFerme')) {
                this.handleCloseButton(event);
            }
        });

        // Gestionnaire pour les clics sur le manche
        const manche = this.domCache.get('manche');
        if (manche) {
            manche.addEventListener('click', (event) => {
                this.handleMancheClick(event);
            });
        }

        // Gestionnaire pour le redimensionnement
        window.addEventListener('resize', this.debounce(() => {
            this.handleResize();
        }, 250));
    }

    /**
     * Initialise les composants UI
     */
    initializeComponents() {
        // Initialiser le manche
        this.initializeManche();
        
        // Initialiser la liste des exercices
        this.initializeExerciseList();
        
        // Initialiser l'affichage du score
        this.initializeScoreDisplay();
        
        // Initialiser le panneau de paramètres
        this.initializeSettingsPanel();
    }

    /**
     * Initialise l'affichage du manche
     */
    initializeManche() {
        const manche = this.domCache.get('manche');
        if (!manche) {
            return;
        }

        // Initialiser les dimensions
        const main = this.domCache.get('main');
        if (main) {
            const rect = main.getBoundingClientRect();
            manche.style.width = (rect.width - 65) + 'px';
            manche.style.height = '400px';
        }

        // Initialiser le canvas pour les flèches
        const canvas = manche.querySelector('.flecheCan canvas');
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#FFF';
        }
    }

    /**
     * Initialise la liste des exercices
     */
    initializeExerciseList() {
        const exerciseList = this.domCache.get('exerciseList');
        if (!exerciseList) {
            return;
        }

        // Créer la liste des exercices
        this.renderExerciseList();
    }

    /**
     * Affiche la liste des exercices
     */
    renderExerciseList() {
        const exerciseList = this.domCache.get('exerciseList');
        if (!exerciseList) {
            return;
        }

        // Utiliser les exercices existants pour l'instant
        const exercises = window.JoueExo ? window.JoueExo.exoS : [];
        
        exerciseList.innerHTML = exercises.map((exo, index) => `
            <div class="exercise-item" data-exercise-id="${index}">
                <div class="exercise-name">${exo.nom || `Exercice ${index}`}</div>
                <div class="exercise-info">
                    <span class="exercise-type">Type: ${exo.typeExo || 0}</span>
                    <span class="exercise-notes">Notes: ${exo.notes_arr ? exo.notes_arr.length : 0}</span>
                </div>
                <button class="btnJoueExo" data-exercise-id="${index}">Jouer</button>
            </div>
        `).join('');
    }

    /**
     * Initialise l'affichage du score
     */
    initializeScoreDisplay() {
        const scoreDisplay = this.domCache.get('scoreDisplay');
        if (!scoreDisplay) {
            return;
        }

        this.updateScoreDisplay({
            notesBienJouees: 0,
            notesMalJouees: 0,
            totalCoupExo: 0 // CORRECTION : Utiliser totalCoupExo au lieu de totalNotesAJouer
        });
    }

    /**
     * Met à jour l'affichage du score
     */
    updateScoreDisplay(score) {
        const scoreDisplay = this.domCache.get('scoreDisplay');
        if (!scoreDisplay) {
            return;
        }

        const percentage = score.totalCoupExo > 0 
            ? Math.round((score.notesBienJouees / score.totalCoupExo) * 100)
            : 0;

        scoreDisplay.innerHTML = `
            <div class="score-item">
                <span class="score-label">Notes correctes:</span>
                <span class="score-value">${score.notesBienJouees}</span>
            </div>
            <div class="score-item">
                <span class="score-label">Notes incorrectes:</span>
                <span class="score-value">${score.notesMalJouees}</span>
            </div>
            <div class="score-item">
                <span class="score-label">Total:</span>
                <span class="score-value">${score.totalCoupExo}</span>
            </div>
            <div class="score-item">
                <span class="score-label">Score:</span>
                <span class="score-value">${percentage}%</span>
            </div>
        `;
    }

    /**
     * Initialise le panneau de paramètres
     */
    initializeSettingsPanel() {
        const settingsPanel = this.domCache.get('settingsPanel');
        if (!settingsPanel) {
            return;
        }

        settingsPanel.innerHTML = `
            <div class="settings-section">
                <h3>Paramètres audio</h3>
                <div class="setting-item">
                    <label for="sampleRate">Taux d'échantillonnage:</label>
                    <select id="sampleRate">
                        <option value="44100">44.1 kHz</option>
                        <option value="48000">48 kHz</option>
                    </select>
                </div>
                <div class="setting-item">
                    <label for="bufferSize">Taille du buffer:</label>
                    <select id="bufferSize">
                        <option value="1024">1024</option>
                        <option value="2048" selected>2048</option>
                        <option value="4096">4096</option>
                    </select>
                </div>
            </div>
            <div class="settings-section">
                <h3>Paramètres de jeu</h3>
                <div class="setting-item">
                    <label for="speed">Vitesse (BPM):</label>
                    <input type="range" id="speed" min="60" max="200" value="120">
                    <span id="speedValue">120</span>
                </div>
                <div class="setting-item">
                    <label for="difficulty">Difficulté:</label>
                    <select id="difficulty">
                        <option value="0">Débutant</option>
                        <option value="1">Intermédiaire</option>
                        <option value="2">Avancé</option>
                    </select>
                </div>
            </div>
        `;

        // Configurer les événements des paramètres
        this.setupSettingsEvents();
    }

    /**
     * Configure les événements des paramètres
     */
    setupSettingsEvents() {
        const speedSlider = document.getElementById('speed');
        const speedValue = document.getElementById('speedValue');
        
        if (speedSlider && speedValue) {
            speedSlider.addEventListener('input', (event) => {
                const value = event.target.value;
                speedValue.textContent = value;
                this.eventEmitter.emit('settings:speedChanged', parseInt(value));
            });
        }
    }

    /**
     * Affiche un exercice
     */
    showExercise(exercise) {
        this.currentView = this.views.exercise;
        
        // Mettre à jour l'interface pour l'exercice
        this.updateExerciseDisplay(exercise);
        
        // Afficher les contrôles de jeu
        this.showPlayControls();
        
        console.log('🎵 Affichage de l\'exercice:', exercise.name);
    }

    /**
     * Masque l'exercice
     */
    hideExercise() {
        this.currentView = this.views.main;
        
        // Masquer les contrôles de jeu
        this.hidePlayControls();
        
        // Réinitialiser l'affichage
        this.resetDisplay();
    }

    /**
     * Met à jour l'affichage de l'exercice
     */
    updateExerciseDisplay(exercise) {
        // Mettre à jour le titre
        const title = document.querySelector('.exercise-title');
        if (title) {
            title.textContent = exercise.name;
        }

        // Mettre à jour les informations de l'exercice
        const info = document.querySelector('.exercise-info');
        if (info) {
            info.innerHTML = `
                <div>Type: ${this.getExerciseTypeLabel(exercise.type)}</div>
                <div>Notes: ${exercise.notes.length}</div>
                <div>Rythme: ${exercise.rhythm}</div>
            `;
        }
    }

    /**
     * Obtient le label du type d'exercice
     */
    getExerciseTypeLabel(typeId) {
        const types = [
            'Technique',
            'Harmonique', 
            'Tech',
            'Top'
        ];
        return types[typeId] || 'Inconnu';
    }

    /**
     * Affiche les contrôles de jeu
     */
    showPlayControls() {
        const controls = document.querySelector('.play-controls');
        if (controls) {
            controls.style.display = 'flex';
        }
    }

    /**
     * Masque les contrôles de jeu
     */
    hidePlayControls() {
        const controls = document.querySelector('.play-controls');
        if (controls) {
            controls.style.display = 'none';
        }
    }

    /**
     * Réinitialise l'affichage
     */
    resetDisplay() {
        // Réinitialiser le manche
        this.resetManche();
        
        // Réinitialiser le score
        this.updateScoreDisplay({
            notesBienJouees: 0,
            notesMalJouees: 0,
            totalCoupExo: 0 // CORRECTION : Utiliser totalCoupExo au lieu de totalNotesAJouer
        });
    }

    /**
     * Réinitialise l'affichage du manche
     */
    resetManche() {
        const manche = this.domCache.get('manche');
        if (!manche) {
            return;
        }

        // Effacer les flèches
        const canvas = manche.querySelector('.flecheCan canvas');
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }

        // Réinitialiser les cercles
        const circles = manche.querySelectorAll('.cercleNote');
        circles.forEach(circle => {
            circle.classList.remove('active', 'correct', 'incorrect');
        });
    }

    /**
     * Gère les clics sur les boutons de jeu
     */
    handlePlayButton(event) {
        const exerciseId = event.target.dataset.exerciseId;
        if (exerciseId !== undefined) {
            this.eventEmitter.emit('exercise:playRequested', parseInt(exerciseId));
        }
    }

    /**
     * Gère les clics sur les boutons d'arrêt
     */
    handleStopButton(event) {
        this.eventEmitter.emit('exercise:stopRequested');
    }

    /**
     * Gère les clics sur les boutons de fermeture
     */
    handleCloseButton(event) {
        this.eventEmitter.emit('view:closeRequested');
    }

    /**
     * Gère les clics sur le manche
     */
    handleMancheClick(event) {
        const note = event.target.closest('.cercleNote');
        if (note) {
            const fret = note.dataset.fret;
            const corde = note.dataset.corde;
            this.eventEmitter.emit('manche:noteClicked', { fret, corde });
        }
    }

    /**
     * Gère le redimensionnement de la fenêtre
     */
    handleResize() {
        this.initializeManche();
    }

    /**
     * Met à jour l'interface avec de nouvelles données
     */
    update(data) {
        if (data.score) {
            this.updateScoreDisplay(data.score);
        }
        
        if (data.exercise) {
            this.updateExerciseDisplay(data.exercise);
        }
        
        if (data.manche) {
            this.updateMancheDisplay(data.manche);
        }
    }

    /**
     * Met à jour l'affichage du manche
     */
    updateMancheDisplay(data) {
        // Mettre à jour les positions des flèches
        if (data.arrows) {
            this.drawArrows(data.arrows);
        }
        
        // Mettre à jour les cercles de notes
        if (data.notes) {
            this.updateNoteCircles(data.notes);
        }
    }

    /**
     * Dessine les flèches sur le manche
     */
    drawArrows(arrows) {
        const canvas = this.domCache.get('manche')?.querySelector('.flecheCan canvas');
        if (!canvas) {
            return;
        }

        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        arrows.forEach(arrow => {
            ctx.beginPath();
            ctx.moveTo(arrow.start.x, arrow.start.y);
            ctx.lineTo(arrow.end.x, arrow.end.y);
            ctx.stroke();
        });
    }

    /**
     * Met à jour les cercles de notes
     */
    updateNoteCircles(notes) {
        const manche = this.domCache.get('manche');
        if (!manche) {
            return;
        }

        notes.forEach(note => {
            const circle = manche.querySelector(`[data-fret="${note.fret}"][data-corde="${note.corde}"]`);
            if (circle) {
                circle.classList.remove('active', 'correct', 'incorrect');
                circle.classList.add(note.status);
            }
        });
    }

    /**
     * Affiche un message à l'utilisateur
     */
    showMessage(message, type = 'info') {
        const messageContainer = document.createElement('div');
        messageContainer.className = `message message-${type}`;
        messageContainer.textContent = message;
        
        document.body.appendChild(messageContainer);
        
        setTimeout(() => {
            messageContainer.remove();
        }, 3000);
    }

    /**
     * Affiche une erreur
     */
    showError(message) {
        this.showMessage(message, 'error');
    }

    /**
     * Affiche un succès
     */
    showSuccess(message) {
        this.showMessage(message, 'success');
    }

    /**
     * Fonction utilitaire pour debounce
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Nettoie les ressources
     */
    destroy() {
        // Supprimer tous les écouteurs d'événements
        this.eventEmitter.removeAllListeners();
        
        // Nettoyer le cache DOM
        this.domCache.clear();
    }
}

// Export pour utilisation dans d'autres modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIManager;
} else {
    window.UIManager = UIManager;
} 