// --- Gestionnaire de progression ---
export const ProgressionManager = {
    progression: {},

    init() {
        console.log('🎯 ProgressionManager initialisé');
        this.loadProgression();
        
        // S'assurer que seulement le premier niveau est débloqué au démarrage
        this.ensureFirstLevelUnlocked();
        
        this.updateLevelDisplay();
        
        // Mise à jour différée pour s'assurer que les éléments sont chargés
        setTimeout(() => {
            this.updateLevelDisplay();
        }, 100);
    },

    loadProgression() {
        try {
            const saved = localStorage.getItem('rythmeClicProgression');
            this.progression = saved ? JSON.parse(saved) : {};
            console.log('📊 Progression chargée:', this.progression);
        } catch (error) {
            console.error('❌ Erreur lors du chargement de la progression:', error);
            this.progression = {};
        }
    },

    saveProgression() {
        try {
            localStorage.setItem('rythmeClicProgression', JSON.stringify(this.progression));
            console.log('💾 Progression sauvegardée');
        } catch (error) {
            console.error('❌ Erreur lors de la sauvegarde de la progression:', error);
        }
    },

    getCurrentRhythm() {
        // Obtenir le rythme actuel depuis l'interface
        const activeRhythm = document.querySelector('.rythme-item.active');
        return activeRhythm ? activeRhythm.dataset.rhythm || 'default' : 'default';
    },

    isLevelUnlocked(levelType, levelIndex) {
        const rhythm = this.getCurrentRhythm();
        const rhythmProgression = this.progression[rhythm] || {};
        const typeProgression = rhythmProgression[levelType] || [];
        
        // Le niveau 1 est toujours débloqué
        if (levelIndex === 1) return true;
        
        // Vérifier si le niveau précédent est débloqué ET complété
        const previousLevelUnlocked = typeProgression.includes(levelIndex - 1);
        
        console.log(`🔍 Vérification niveau ${levelType} ${levelIndex}: ${previousLevelUnlocked ? 'débloqué' : 'bloqué'}`);
        
        return previousLevelUnlocked;
    },

    unlockLevel(levelType, levelIndex) {
        const rhythm = this.getCurrentRhythm();
        
        if (!this.progression[rhythm]) {
            this.progression[rhythm] = {};
        }
        
        if (!this.progression[rhythm][levelType]) {
            this.progression[rhythm][levelType] = [];
        }
        
        if (!this.progression[rhythm][levelType].includes(levelIndex)) {
            this.progression[rhythm][levelType].push(levelIndex);
            console.log(`🔓 Niveau ${levelType} ${levelIndex} débloqué pour ${rhythm}`);
            this.saveProgression();
        }
    },

    updateLevelDisplay() {
        console.log('🔄 Mise à jour de l\'affichage des niveaux...');
        
        // Mettre à jour les niveaux de vitesse
        for (let i = 1; i <= 5; i++) {
            const speedRadio = document.querySelector(`input[name="speed_level"][value="${getSpeedValueForLevel(i)}"]`);
            const speedLabel = document.querySelector(`label[for="speed_${i}"]`);
            
            if (speedRadio && speedLabel) {
                const isUnlocked = this.isLevelUnlocked('speed', i);
                speedRadio.disabled = !isUnlocked;
                speedLabel.classList.toggle('inactive', !isUnlocked);
                speedLabel.classList.toggle('active', isUnlocked);
                
                console.log(`⚡ Niveau vitesse ${i}: ${isUnlocked ? 'débloqué' : 'bloqué'}`);
            }
        }
        
        // Mettre à jour les niveaux de coups
        for (let i = 1; i <= 5; i++) {
            const shotsRadio = document.querySelector(`input[name="shots_level"][value="${getShotsValueForLevel(i)}"]`);
            const shotsLabel = document.querySelector(`label[for="shots_${i}"]`);
            
            if (shotsRadio && shotsLabel) {
                const isUnlocked = this.isLevelUnlocked('shots', i);
                shotsRadio.disabled = !isUnlocked;
                shotsLabel.classList.toggle('inactive', !isUnlocked);
                shotsLabel.classList.toggle('active', isUnlocked);
                
                console.log(`🎯 Niveau coups ${i}: ${isUnlocked ? 'débloqué' : 'bloqué'}`);
            }
        }
        
        // Sélectionner automatiquement le niveau le plus élevé débloqué
        this.selectHighestUnlockedLevel('speed');
        this.selectHighestUnlockedLevel('shots');
        
        console.log('✅ Affichage des niveaux mis à jour');
    },

    selectHighestUnlockedLevel(levelType) {
        let highestUnlocked = 1;
        
        for (let i = 1; i <= 5; i++) {
            if (this.isLevelUnlocked(levelType, i)) {
                highestUnlocked = i;
            }
        }
        
        const value = levelType === 'speed' ? getSpeedValueForLevel(highestUnlocked) : getShotsValueForLevel(highestUnlocked);
        const radio = document.querySelector(`input[name="${levelType}_level"][value="${value}"]`);
        if (radio) {
            radio.checked = true;
            console.log(`🎯 Niveau ${levelType} ${highestUnlocked} sélectionné automatiquement (valeur: ${value})`);
        }
    },

    unlockNextLevel() {
        const rhythm = this.getCurrentRhythm();
        console.log(`🎯 Déblocage des niveaux suivants pour ${rhythm}...`);
        
        // Débloquer le niveau suivant de vitesse
        const currentSpeedLevel = this.getCurrentSpeedLevel();
        if (currentSpeedLevel < 5) {
            this.unlockLevel('speed', currentSpeedLevel + 1);
            console.log(`🔓 Niveau vitesse ${currentSpeedLevel + 1} débloqué`);
        }
        
        // Débloquer le niveau suivant de coups
        const currentShotsLevel = this.getCurrentShotsLevel();
        if (currentShotsLevel < 5) {
            this.unlockLevel('shots', currentShotsLevel + 1);
            console.log(`🔓 Niveau coups ${currentShotsLevel + 1} débloqué`);
        }
        
        // Mettre à jour l'affichage
        this.updateLevelDisplay();
        
        console.log('✅ Niveaux suivants débloqués');
    },

    getCurrentSpeedLevel() {
        const speedRadio = document.querySelector('input[name="speed_level"]:checked');
        if (!speedRadio) return 1;
        
        const value = parseInt(speedRadio.value);
        return getSpeedLevelFromValue(value);
    },

    getCurrentShotsLevel() {
        const shotsRadio = document.querySelector('input[name="shots_level"]:checked');
        if (!shotsRadio) return 1;
        
        const value = parseInt(shotsRadio.value);
        return getShotsLevelFromValue(value);
    },

    ensureFirstLevelUnlocked() {
        const rhythm = this.getCurrentRhythm();
        
        // Réinitialiser complètement la progression pour ce rythme
        this.progression[rhythm] = {
            speed: [1], // Seulement le niveau 1 débloqué
            shots: [1]  // Seulement le niveau 1 débloqué
        };
        
        this.saveProgression();
        console.log(`🔓 Progression réinitialisée pour ${rhythm} - seulement niveau 1 débloqué`);
    }
};

// --- Fonctions utilitaires pour la conversion des valeurs ---
function getSpeedValueForLevel(level) {
    const values = [60, 120, 180, 240, 30]; // Correspond aux valeurs dans le HTML
    return values[level - 1] || 60;
}

function getShotsValueForLevel(level) {
    const values = [10, 20, 50, 75, 100]; // Correspond aux valeurs dans le HTML
    return values[level - 1] || 10;
}

function getSpeedLevelFromValue(value) {
    const values = [60, 120, 180, 240, 30];
    return values.indexOf(value) + 1;
}

function getShotsLevelFromValue(value) {
    const values = [10, 20, 50, 75, 100];
    return values.indexOf(value) + 1;
}