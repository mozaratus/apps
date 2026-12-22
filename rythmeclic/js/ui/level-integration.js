// --- Intégration de la progression des niveaux ---
import { levelProgression } from '../core/level-progression.js?v=20261221c';
import { LevelUI } from './level-ui.js?v=20261222a';
import { getThemeClasses } from './theme-utils.js?v=20261214r';

export const LevelIntegration = {
    initialized: false,
    completionHandledForRound: false,

    /**
     * Initialise le système de progression des niveaux
     */
    init() {
        if (this.initialized) {
            return;
        }
        this.initialized = true;
        window.levelSystemInitialized = true;
        console.log('🎮 Initialisation du système de progression des niveaux');
        
        // Activer le mode "Niveaux" pour épurer l'interface via CSS
        document.body.classList.add('mode-niveaux');
        
        levelProgression.loadProgression();
        levelProgression.loadExerciseResults();
        LevelUI.init();
        this.setupGameEndHandler();
    },

    currentTheme: null,

    /**
     * Configure le gestionnaire de fin de jeu
     */
    setupGameEndHandler() {
        // Intercepter la fin du jeu pour évaluer le niveau
        window.addEventListener('game-completed', (event) => {
            const averageError = event.detail?.averageError || 0;
            const delays = event.detail?.delays || (window.lesDelais ? [...window.lesDelais] : []);
            const errorStats = event.detail?.errorStats || null;
            // Voix de chaque écart (mode 2 voix) : la fenêtre de résultat les distingue
            LevelUI.voix = event.detail?.voices || null;
            this.handleGameEnd(averageError, delays, errorStats);
        });
    },

    /**
     * Gère la fin du jeu et la progression
     */
    handleGameEnd(averageError, delays, errorStats = null) {
        console.log(`🏁 Fin du jeu - Erreur moyenne: ${averageError}ms`);
        // Évaluer si le niveau est réussi
        const passed = levelProgression.isLevelPassed(averageError, errorStats);
        const info = levelProgression.getLevelInfo();
        levelProgression.recordExerciseResult(info.rhythm, info.speed, levelProgression.difficulty, passed, averageError);
        if (passed) {
            this.levelPassed(averageError, delays, errorStats);
        } else {
            this.levelFailed(averageError, delays, errorStats);
        }
    },

    /**
     * Gère la réussite d'un niveau
     */
    levelPassed(averageError, delays, errorStats = null) {
        console.log(`✅ Niveau réussi!`);
        const levelInfo = levelProgression.getLevelInfo();
        const tickInterval = typeof window.delaiParTemps === 'number'
            ? window.delaiParTemps
            : (levelInfo && levelInfo.speed ? 60000 / levelInfo.speed : 0);
        const theme = this.currentTheme || getThemeClasses(levelInfo?.rhythm, levelInfo?.speed);

        LevelUI.showSuccessModal(averageError, delays, tickInterval, theme, () => {
            levelProgression.progressToNextLevel();
            this.startCurrentLevel();
        }, () => {
            // Croix : fermer sans lancer l'exercice suivant, puis afficher la grille
            levelProgression.progressToNextLevel();
            this.showExercisePicker();
        }, () => {
            // « Rejouer » : on rejoue le même exercice pour améliorer son temps (la réussite reste enregistrée)
            this.startCurrentLevel();
        }, errorStats);
        // Sauvegarder le score du niveau
        if (window.scoreManager) {
            const levelInfo = levelProgression.getLevelInfo();
            window.scoreManager.addScore({
                rhythm: levelInfo.rhythm,
                speed: levelInfo.speed,
                shots: levelInfo.shots,
                average: averageError,
                date: new Date().toISOString()
            });
        }
    },

    /**
     * Gère l'échec d'un niveau
     */
    levelFailed(averageError, delays, errorStats = null) {
        console.log(`❌ Niveau échoué!`);
        const levelInfo = levelProgression.getLevelInfo();
        const tickInterval = typeof window.delaiParTemps === 'number'
            ? window.delaiParTemps
            : (levelInfo && levelInfo.speed ? 60000 / levelInfo.speed : 0);
        const theme = this.currentTheme || getThemeClasses(levelInfo?.rhythm, levelInfo?.speed);

        LevelUI.showFailureModal(averageError, delays, tickInterval, theme, () => {
            this.startCurrentLevel();
        }, errorStats, () => this.showExercisePicker());
    },

    /**
     * Affiche la grille de tous les exercices (rejouer / choisir un niveau)
     */
    showExercisePicker() {
        // La grille lance toujours l'exercice à 1 voix : les 2 voix se proposent dans la fenêtre de résultat
        levelProgression.setMode('simple');
        LevelUI.showExercisePicker({
            onPlay: (level, difficulty) => this.startExercise(level, difficulty),
            onContinue: () => this.startCurrentLevel()
        });
    },

    /**
     * Lance un exercice précis (1..20) à un niveau de difficulté donné
     */
    startExercise(level, difficulty) {
        if (!levelProgression.goToExercise(level)) return;
        if (difficulty && difficulty !== levelProgression.difficulty) {
            levelProgression.setDifficulty(difficulty, true);
        }
        this.startCurrentLevel();
    },

    /**
     * Obtient les informations du niveau actuel
     */
    getLevelInfo() {
        return levelProgression.getLevelInfo();
    },

    /**
     * Démarre le jeu du niveau actuel
     */
    startCurrentLevel() {
        // 2 voix seulement si cet exercice est déjà gagné à 1 voix (ex. « Niveau suivant » après une partie à 2 voix).
        // À faire avant de lire les paramètres : le nombre de coups dépend du mode (10 ou 16)
        if (levelProgression.isDuo() && !levelProgression.canPlayDuo()) levelProgression.setMode('simple');
        const levelInfo = levelProgression.getLevelInfo();
        const displayInfo = levelProgression.getLevelDisplayInfo();
        console.log(`🎮 Démarrage du niveau ${levelProgression.currentLevel}`);
        this.currentTheme = getThemeClasses(levelInfo?.rhythm, levelInfo?.speed);
        
        // Appliquer les paramètres du niveau
        this.applyLevelSettings(levelInfo);
        
        // Réveiller l'audio et décoder les sons pendant que le joueur lit la fenêtre
        window.MoteurRythme?.preparer();
        
        // Afficher l'écran du niveau
        LevelUI.showLevelAnnouncement(displayInfo, this.currentTheme, () => {
            this.startGame();
        }, () => this.showExercisePicker());
        if (window.updateUserLevelInfo) window.updateUserLevelInfo();
    },

    /**
     * Applique les paramètres du niveau actuel
     */
    applyLevelSettings(levelInfo) {
        console.log(`⚙️ Application des paramètres: ${levelInfo.rhythm}, ${levelInfo.speed} BPM, ${levelInfo.shots} coups`);
        
        // Mode 1 ou 2 voix, avant le rythme : il décide des cercles affichés
        if (window.RythmesManager && window.RythmesManager.setDuo) {
            window.RythmesManager.setDuo(levelProgression.isDuo());
        }

        // Appliquer le rythme
        if (window.RythmesManager && window.RythmesManager.selectRythme) {
            window.RythmesManager.selectRythme(levelInfo.rhythm);
        }
        
        // Appliquer la vitesse
        if (window.setSpeedLevel) {
            window.setSpeedLevel(levelInfo.speed);
        }
        
        // Appliquer le nombre de coups
        if (window.setNbCoups) {
            window.setNbCoups(levelInfo.shots);
        }
        
        // Mettre à jour l'affichage de la progression
        LevelUI.updateProgressDisplay();
    },

    /**
     * Lance le jeu
     */
    startGame() {
        this.completionHandledForRound = false;
        console.log('🚀 Lancement du jeu');
        // Déclencher un événement pour que le jeu démarre
        window.dispatchEvent(new CustomEvent('request-game-start'));
        
        // Utiliser les fonctions globales existantes pour démarrer le jeu
        if (typeof window.startNewGame === 'function') {
            // C'est la fonction définie dans navigation.js
            // On évite la boucle infinie car startNewGame appelle startCurrentLevel seulement si on ne vient pas d'ici
            // Pour l'instant, on simule le clic sur le bouton "Commencer"
            const startBtn = document.getElementById('startGamePlayBtn');
            if (startBtn) startBtn.click();
        } else if (typeof window.startGame === 'function') {
             window.startGame();
        }
        
        // Surveiller la fin du jeu (quand tous les coups sont joués)
        this.monitorGameEnd();
    },

    /**
     * Surveille la progression du jeu pour détecter la fin
     */
    monitorGameEnd() {
        // Nettoyer l'intervalle précédent s'il existe
        if (this.gameMonitorInterval) {
            clearInterval(this.gameMonitorInterval);
            this.gameMonitorInterval = null;
        }

        const targetShots = levelProgression.getShots();
        console.log(`👀 Surveillance du jeu : attente de ${targetShots} clics utilisateur`);
        let gameActiveSeen = false;

        this.gameMonitorInterval = setInterval(() => {
            if (window.start_b) {
                gameActiveSeen = true;
            }
            
            // Vérifier si le nombre de coups est atteint ou si le jeu a été arrêté après avoir démarré
            const currentClicks = typeof window.nbClick !== 'undefined' ? window.nbClick : 0;
            const isGameOver = gameActiveSeen && !window.start_b;
            
            if ((gameActiveSeen && currentClicks >= targetShots) || isGameOver) {
                console.log(`🛑 Fin de partie détectée (${currentClicks}/${targetShots} clics, isGameOver: ${isGameOver})`);
                clearInterval(this.gameMonitorInterval);
                this.gameMonitorInterval = null;
                
                setTimeout(() => {
                    this.triggerGameCompletion();
                }, 50);
            }
        }, 100);
    },

    /**
     * Partie abandonnée (bouton « Stop ») : plus de surveillance, aucun résultat enregistré
     */
    abandonGame() {
        clearInterval(this.gameMonitorInterval);
        this.gameMonitorInterval = null;
        this.completionHandledForRound = true;
    },

    /**
     * Déclenche la fin du jeu et calcule le score
     */
    triggerGameCompletion() {
        if (this.gameMonitorInterval) {
            clearInterval(this.gameMonitorInterval);
            this.gameMonitorInterval = null;
        }

        // Si le jeu ou les sons tournent encore, couper immédiatement
        if (window.start_b && typeof window.endGame === 'function') {
            window.endGame();
            return; // endGame() rappellera triggerGameCompletion
        }

        if (this.completionHandledForRound) {
            console.log('ℹ️ Fin de partie déjà traitée pour ce round, appel ignoré');
            return;
        }
        this.completionHandledForRound = true;

        let averageError = 0;
        const maxError = levelProgression.getDynamicMaxError();
        const preset = levelProgression.getDifficultyPreset();

        // Récupérer les délais depuis la variable globale.
        // Règle : le 1er temps fort (index 0) compte s'il est bon, jamais comme une erreur (ni OUT ni faux).
        const rawDelays = window.lesDelais ? [...window.lesDelais] : [];
        const evaluatedDelays = levelProgression.countedDelays(rawDelays);

        const outCount = evaluatedDelays.filter(d => d === 'OUT').length;
        const numericDelays = evaluatedDelays.filter(delay => typeof delay === 'number' && Number.isFinite(delay));
        const fauxCount = numericDelays.filter(d => Math.abs(d) > maxError || Math.abs(d) >= 500).length;
        // Débutant : un temps fort manqué est noté, mais ce n'est ni une erreur ni une pénalité
        const manqueEstErreur = preset.missedIsError !== false;
        const outErreurs = manqueEstErreur ? outCount : 0;
        const totalErrors = outErreurs + fauxCount;

        const errorStats = {
            outCount,
            missedIsError: manqueEstErreur,
            fauxCount,
            totalErrors,
            maxErrorsAllowed: preset.maxErrorsAllowed,
            maxErrorMs: maxError,
            difficulty: preset.id
        };

        if (numericDelays.length === 0) {
            // Aucun clic valide enregistré : le niveau échoue.
            averageError = maxError + 1;
        } else {
            // 1. Convertir en valeurs absolues et ajouter la pénalité pour chaque OUT
            const absoluteDelays = numericDelays.map(d => Math.abs(d));
            const outPenalty = Math.round(maxError * preset.outPenaltyMultiplier);
            for (let i = 0; i < outErreurs; i++) {
                absoluteDelays.push(outPenalty);
            }

            // 2. Trier par erreur décroissante (du pire au meilleur)
            absoluteDelays.sort((a, b) => b - a);

            // 3. Retirer les pires scores selon le niveau (ex: 1 en Débutant, 0 en Pro/Expert)
            const dropCount = preset.droppedWorstCount || 0;
            const keptDelays = absoluteDelays.length > dropCount ? absoluteDelays.slice(dropCount) : absoluteDelays;

            // 4. Calculer la moyenne sur les coups restants
            if (keptDelays.length > 0) {
                const sum = keptDelays.reduce((acc, val) => acc + val, 0);
                averageError = sum / keptDelays.length;
            }

            console.log(`📊 Calcul (${preset.label}, 1er temps ${evaluatedDelays.length === rawDelays.length ? 'compté' : 'ignoré'}, ${outCount} OUT, ${fauxCount} faux) : ${absoluteDelays.length} essais -> ${keptDelays.length} retenus, moyenne=${averageError.toFixed(2)}ms`);
        }

        console.log(`🏁 Moyenne finale retenue : ${averageError.toFixed(2)}ms | Erreurs: ${totalErrors}/${preset.maxErrorsAllowed}`);

        // Déclencher l'événement que setupGameEndHandler écoute
        window.dispatchEvent(new CustomEvent('game-completed', {
            detail: {
                averageError: averageError,
                delays: rawDelays,
                voices: Array.isArray(window.lesVoix) ? [...window.lesVoix] : null,
                errorStats: errorStats
            }
        }));
    },

    /**
     * Réinitialise la progression
     */
    resetProgression() {
        levelProgression.resetProgression();
        LevelUI.updateProgressDisplay();
    },

    /**
     * Obtient les statistiques actuelles
     */
    getStats() {
        return levelProgression.getProgressionStats();
    }
};

// Exposer globalement pour faciliter l'intégration
window.LevelIntegration = LevelIntegration;
