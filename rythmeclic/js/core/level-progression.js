// Trois niveaux, une seule tolérance chacun : Débutant 150 ms, Pro 110 ms, Expert 75 ms.
export const DIFFICULTY_PRESETS = {
    debutant: {
        id: 'debutant',
        label: 'Débutant',
        icon: 'img/ui-icons/levels/bebe.svg',
        defaultToleranceMs: 150,
        maxErrorsAllowed: 2,
        droppedWorstCount: 1,
        outPenaltyMultiplier: 1.0,
        // Un temps fort manqué (pas tapé) est noté, sans erreur ni pénalité
        missedIsError: false,
        description: '150 ms • 2 erreurs max'
    },
    pro: {
        id: 'pro',
        label: 'Pro',
        icon: 'img/ui-icons/levels/ados.svg',
        defaultToleranceMs: 110,
        maxErrorsAllowed: 1,
        droppedWorstCount: 0,
        outPenaltyMultiplier: 1.5,
        missedIsError: true,
        description: '110 ms • 1 erreur max'
    },
    expert: {
        id: 'expert',
        label: 'Expert',
        icon: 'img/ui-icons/levels/hero.svg',
        defaultToleranceMs: 75,
        maxErrorsAllowed: 0,
        droppedWorstCount: 0,
        outPenaltyMultiplier: 2.0,
        missedIsError: true,
        description: '75 ms • 0 erreur tolérée'
    }
};

export const levelProgression = {
    // Configuration
    MAX_ERROR_MS: 250, // Tolérance maximale admise
    MIN_ERROR_MS: 25,  // Tolérance minimale admise
    TOLERANCE_RATIO: 0.30,
    SHOTS_PER_LEVEL: 10, // Nombre de coups par niveau
    SHOTS_PER_LEVEL_DUO: 16, // Mode « 2 voix » : plus de coups, la deuxième voix s'ajoute au motif
    MODES: ['simple', 'duo'],
    mode: 'simple', // 'simple' : 1 voix (grand cercle) ; 'duo' : 2 voix (grand et petit cercle)
    
    // État actuel (valeurs par défaut)
    currentLevel: 1,
    currentSpeedIndex: 0,
    currentRhythmIndex: 0,
    difficulty: 'debutant',
    toleranceMs: 150,
    
    // Données de progression
    // IDs des rythmes (les 4 premiers sont les rythmes d'origine : ne pas changer leur ordre)
    rhythms: ['rock', 'bossa-nova', 'rumba', 'samba',
        'valse', 'shuffle', 'tresillo', 'charleston', 'tango', 'cha-cha',
        'clave-son', 'clave-rumba', 'funk', 'afro-68', 'cinq-temps', 'balkan'],
    LEGACY_RHYTHM_COUNT: 4,
    legacyLevel: null,
    // Ordre des exercices (Denis, 20/12/2026) : 60 BPM est plus difficile que 120, il vient donc après 180
    speeds: [120, 180, 60, 240, 300],
    OLD_SPEEDS: [60, 120, 180, 240, 300], // ordre des sauvegardes d'avant, sans « speed »
    legacySpeeds: null,
    
    /**
     * Charge la progression et les réglages de difficulté depuis le localStorage
     */
    loadProgression() {
        try {
            const saved = localStorage.getItem('rythmeClicLevelProgression');
            if (saved) {
                const data = JSON.parse(saved);
                this.currentLevel = parseInt(data.currentLevel) || 1;
                // On retrouve la vitesse elle-même : son rang dépend de l'ordre des exercices
                const ancienRang = Math.max(0, Math.min(this.OLD_SPEEDS.length - 1, parseInt(data.currentSpeedIndex) || 0));
                const vitesse = data.speed ? Number(data.speed) : this.OLD_SPEEDS[ancienRang];
                if (!data.speed) this.legacySpeeds = this.OLD_SPEEDS;
                this.currentSpeedIndex = Math.max(0, this.speeds.indexOf(vitesse));
                this.currentRhythmIndex = Math.min(this.rhythms.length - 1, parseInt(data.currentRhythmIndex) || 0);
                // Ancienne sauvegarde (4 rythmes) : garder son numéro de niveau pour la reprise des résultats
                if (!data.rhythmCount) this.legacyLevel = this.currentLevel;
                else if (!data.speed) this.oldOrderLevel = this.currentLevel;
                // Le numéro de niveau découle toujours du rythme et de la vitesse
                this.currentLevel = this.currentSpeedIndex * this.rhythms.length + this.currentRhythmIndex + 1;
                if (this.MODES.includes(data.mode)) this.mode = data.mode;
                if (data.difficulty && DIFFICULTY_PRESETS[data.difficulty]) {
                    this.difficulty = data.difficulty;
                }
                // La tolérance est toujours celle du niveau (l'ancien curseur de réglage a été retiré le 21/12/2026)
                this.toleranceMs = DIFFICULTY_PRESETS[this.difficulty].defaultToleranceMs;
                console.log(`📂 Progression chargée : Niveau ${this.currentLevel} (${this.difficulty}, ${this.toleranceMs}ms)`);
            }
        } catch (e) {
            console.error("Erreur chargement progression", e);
        }
    },

    /**
     * Sauvegarde la progression et les réglages de difficulté
     */
    saveProgression() {
        const data = {
            currentLevel: this.currentLevel,
            currentSpeedIndex: this.currentSpeedIndex,
            speed: this.speeds[this.currentSpeedIndex],
            currentRhythmIndex: this.currentRhythmIndex,
            difficulty: this.difficulty,
            toleranceMs: this.toleranceMs,
            mode: this.mode,
            rhythmCount: this.rhythms.length
        };
        localStorage.setItem('rythmeClicLevelProgression', JSON.stringify(data));
    },

    /** Mode 1 voix / 2 voix */
    setMode(mode) {
        if (!this.MODES.includes(mode)) return;
        this.mode = mode;
        this.saveProgression();
    },

    isDuo() {
        return this.mode === 'duo';
    },

    /** 2 voix : proposé seulement quand l'exercice en cours est gagné à 1 voix, au niveau de difficulté en cours */
    canPlayDuo() {
        const info = this.getLevelInfo();
        if (!info) return false;
        const etat = this.getExerciseState(info.rhythm, info.speed, 'simple')[this.difficulty];
        return !!(etat && etat.passed);
    },

    getShots() {
        return this.isDuo() ? this.SHOTS_PER_LEVEL_DUO : this.SHOTS_PER_LEVEL;
    },

    /**
     * Retourne le preset de difficulté actif
     */
    getDifficultyPreset() {
        return DIFFICULTY_PRESETS[this.difficulty] || DIFFICULTY_PRESETS.debutant;
    },

    /**
     * Définit le niveau de difficulté (et applique sa tolérance par défaut)
     */
    setDifficulty(difficultyId, resetTolerance = true) {
        if (!DIFFICULTY_PRESETS[difficultyId]) return;
        this.difficulty = difficultyId;
        if (resetTolerance) {
            this.toleranceMs = DIFFICULTY_PRESETS[difficultyId].defaultToleranceMs;
        }
        this.saveProgression();
    },

    /**
     * Obtient les infos pour l'affichage (Niveau, Nom du rythme, Vitesse)
     */
    getLevelDisplayInfo() {
        const rhythmId = this.rhythms[this.currentRhythmIndex];
        // Formater le nom du rythme (ex: 'bossa-nova' -> 'Bossa Nova')
        const translated = (typeof window !== 'undefined' && typeof window.tr === 'function') ? window.tr(`ui.exercises.rhythms.${rhythmId}`) : '';
        const rhythmName = translated || rhythmId.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        
        return {
            displayLevel: (typeof window !== 'undefined' && typeof window.tr === 'function') ? window.tr('ui.common.level', { n: this.currentLevel }) : String(this.currentLevel),
            displayRhythm: rhythmName,
            displaySpeed: `${this.speeds[this.currentSpeedIndex]} BPM`
        };
    },

    /**
     * Obtient les paramètres techniques pour le jeu
     */
    getLevelInfo() {
        const dynamicMax = this.getDynamicMaxError();
        return {
            level: this.currentLevel,
            rhythm: this.rhythms[this.currentRhythmIndex],
            speed: this.speeds[this.currentSpeedIndex],
            shots: this.getShots(),
            mode: this.mode,
            maxErrorMs: dynamicMax
        };
    },

    /**
     * Écart valide : un nombre dans la tolérance du niveau
     */
    isGoodDelay(delay) {
        return typeof delay === 'number' && Math.abs(delay) <= this.getDynamicMaxError() && Math.abs(delay) < 500;
    },

    /**
     * Écarts qui comptent : le 1er temps (démarrage) n'est retenu que s'il est bon
     */
    countedDelays(delays) {
        const tous = delays || [];
        return this.isGoodDelay(tous[0]) ? [...tous] : tous.slice(1);
    },

    /**
     * Vérifie si le niveau est réussi (moyenne <= seuil ET erreurs <= maxErrorsAllowed)
     */
    isLevelPassed(averageError, errorStats = null) {
        const threshold = this.getDynamicMaxError();
        const preset = this.getDifficultyPreset();
        const totalErrors = errorStats && typeof errorStats.totalErrors === 'number' ? errorStats.totalErrors : 0;
        const withinErrors = totalErrors <= preset.maxErrorsAllowed;
        console.log(`🔎 Tolérance (${preset.label}): ${threshold.toFixed(0)}ms | Erreur moyenne: ${averageError.toFixed(2)}ms | Erreurs: ${totalErrors}/${preset.maxErrorsAllowed}`);
        return withinErrors && averageError <= threshold;
    },

    /**
     * Passe au niveau suivant
     */
    progressToNextLevel() {
        this.currentLevel++;
        
        // Logique de rotation : Rythme suivant -> Si fin des rythmes, Vitesse suivante
        this.currentRhythmIndex++;
        
        if (this.currentRhythmIndex >= this.rhythms.length) {
            this.currentRhythmIndex = 0; // Retour au premier rythme
            this.currentSpeedIndex++; // Mais plus vite !
            
            if (this.currentSpeedIndex >= this.speeds.length) {
                this.currentSpeedIndex = this.speeds.length - 1; // Vitesse max atteinte
            }
        }
        
        this.saveProgression();
    },

    /**
     * Réinitialise tout (pour les tests)
     */
    resetProgression() {
        this.currentLevel = 1;
        this.currentSpeedIndex = 0;
        this.currentRhythmIndex = 0;
        this.saveProgression();
    },
    
    /**
     * Retourne des stats globales
     */
    getProgressionStats() {
        const totalLevels = this.rhythms.length * this.speeds.length;
        return {
            currentLevel: this.currentLevel,
            totalLevels: totalLevels,
            progressPercent: Math.min(100, (this.currentLevel / totalLevels) * 100)
        };
    },

    getCurrentTickInterval() {
        if (typeof window !== 'undefined' && typeof window.delaiParTemps === 'number' && window.delaiParTemps > 0) {
            return window.delaiParTemps;
        }

        const currentSpeed = this.speeds[this.currentSpeedIndex];
        const beatDuration = currentSpeed ? 60000 / currentSpeed : 1000;

        if (typeof window !== 'undefined' && window.horloge) {
            const nbPastilles = window.horloge.nbPastille || 0;
            const cadence = Array.isArray(window.horloge.cadence) ? window.horloge.cadence : [];
            const nbStrong = cadence.length || 1;
            const subdivisions = nbPastilles && nbStrong ? nbPastilles / nbStrong : 2;
            if (subdivisions && subdivisions > 0) {
                return beatDuration / subdivisions;
            }
        }

        return beatDuration / 2;
    },

    getDynamicMaxError() {
        const baseTolerance = typeof this.toleranceMs === 'number' && Number.isFinite(this.toleranceMs)
            ? this.toleranceMs
            : this.getDifficultyPreset().defaultToleranceMs;
        return Math.max(this.MIN_ERROR_MS, Math.min(this.MAX_ERROR_MS, baseTolerance));
    },

    // ------------------------------------------------------------------
    // Résultats par exercice et par niveau (grille « Tous les exercices »)
    // Stockage : { "rumba_120": { debutant: { passed: true, best: 42.3 }, pro: {...}, expert: {...} } }
    // ------------------------------------------------------------------
    RESULTS_STORAGE_KEY: 'rythmeClicExerciseResults',
    exerciseResults: null,

    // Mode 2 voix : résultats à part (« rock_60_duo »), les anciens résultats restent ceux du mode 1 voix
    exerciseKey(rhythm, speed, mode = 'simple') {
        return mode === 'duo' ? `${rhythm}_${speed}_duo` : `${rhythm}_${speed}`;
    },

    /**
     * Liste ordonnée des exercices (même ordre que la progression : tous les rythmes, puis vitesse suivante)
     */
    getAllExercises() {
        const list = [];
        this.speeds.forEach((speed, speedIndex) => {
            this.rhythms.forEach((rhythm, rhythmIndex) => {
                list.push({ level: speedIndex * this.rhythms.length + rhythmIndex + 1, rhythm, speed, rhythmIndex, speedIndex });
            });
        });
        return list;
    },

    loadExerciseResults() {
        if (this.exerciseResults) return this.exerciseResults;
        let results = null;
        try {
            const saved = localStorage.getItem(this.RESULTS_STORAGE_KEY);
            if (saved) results = JSON.parse(saved);
        } catch (e) {
            console.error('Erreur chargement résultats exercices', e);
        }
        if (!results || typeof results !== 'object') {
            // Première utilisation : les exercices déjà franchis dans la progression comptent comme réussis en Débutant
            results = {};
            // Ancienne progression à 4 rythmes : niveau n = (vitesse × 4) + rythme + 1
            const reached = Math.max(1, parseInt(this.legacyLevel || this.oldOrderLevel || this.currentLevel, 10) || 1);
            const legacyCount = this.legacyLevel ? this.LEGACY_RHYTHM_COUNT : this.rhythms.length;
            this.getAllExercises().forEach(ex => {
                if (ex.rhythmIndex >= legacyCount) return;
                const rangVitesse = (this.legacySpeeds || this.speeds).indexOf(ex.speed);
                const levelNumber = rangVitesse * legacyCount + ex.rhythmIndex + 1;
                if (levelNumber < reached) {
                    results[this.exerciseKey(ex.rhythm, ex.speed)] = { debutant: { passed: true, best: null } };
                }
            });
            this.exerciseResults = results;
            this.saveExerciseResults();
        }
        this.exerciseResults = results;
        return results;
    },

    saveExerciseResults() {
        try {
            localStorage.setItem(this.RESULTS_STORAGE_KEY, JSON.stringify(this.exerciseResults || {}));
        } catch (e) {
            console.error('Erreur sauvegarde résultats exercices', e);
        }
    },

    /**
     * Enregistre le résultat d'une partie pour un exercice et un niveau de difficulté
     */
    recordExerciseResult(rhythm, speed, difficulty, passed, averageError, mode = this.mode) {
        if (!rhythm || !speed || !DIFFICULTY_PRESETS[difficulty]) return;
        const results = this.loadExerciseResults();
        const key = this.exerciseKey(rhythm, speed, mode);
        const entry = results[key] || (results[key] = {});
        const level = entry[difficulty] || (entry[difficulty] = { passed: false, best: null });
        if (passed) {
            level.passed = true;
            const avg = Number(averageError);
            if (Number.isFinite(avg) && (typeof level.best !== 'number' || avg < level.best)) {
                level.best = Math.round(avg * 10) / 10;
            }
        }
        this.saveExerciseResults();
    },

    /**
     * État des trois niveaux d'un exercice : Débutant toujours ouvert,
     * Pro ouvert si Débutant (ou plus) réussi, Expert ouvert si Pro (ou Expert) réussi.
     * Le mode 2 voix a ses propres résultats, avec la même règle.
     */
    getExerciseState(rhythm, speed, mode = this.mode) {
        const entry = this.loadExerciseResults()[this.exerciseKey(rhythm, speed, mode)] || {};
        const passed = id => !!(entry[id] && entry[id].passed);
        const best = id => (entry[id] && typeof entry[id].best === 'number' ? entry[id].best : null);
        return {
            debutant: { unlocked: true, passed: passed('debutant'), best: best('debutant') },
            pro: { unlocked: passed('debutant') || passed('pro') || passed('expert'), passed: passed('pro'), best: best('pro') },
            expert: { unlocked: passed('pro') || passed('expert'), passed: passed('expert'), best: best('expert') }
        };
    },

    /**
     * Meilleur score réalisé, tous exercices et niveaux confondus (le plus petit écart moyen).
     * À égalité, le plus rapide puis le plus exigeant l'emporte. null si aucun score.
     */
    getBestResult(mode = this.mode) {
        let meilleur = null;
        this.getAllExercises().forEach(ex => {
            Object.entries(this.getExerciseState(ex.rhythm, ex.speed, mode)).forEach(([difficulty, { best }]) => {
                if (best !== null && (!meilleur || best < meilleur.best || (best === meilleur.best && ex.speed >= meilleur.speed))) {
                    meilleur = { level: ex.level, rhythm: ex.rhythm, speed: ex.speed, difficulty, best };
                }
            });
        });
        return meilleur;
    },

    /**
     * Place la progression sur un exercice donné (numéro 1..20)
     */
    goToExercise(level) {
        const ex = this.getAllExercises().find(e => e.level === level);
        if (!ex) return false;
        this.currentLevel = ex.level;
        this.currentRhythmIndex = ex.rhythmIndex;
        this.currentSpeedIndex = ex.speedIndex;
        this.saveProgression();
        return true;
    }
};