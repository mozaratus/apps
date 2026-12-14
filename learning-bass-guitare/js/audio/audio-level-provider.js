/**
 * 🎤 Fournisseur de niveau audio global
 * Fournit le niveau audio en temps réel pour le vu-mètre
 */

class AudioLevelProvider {
    constructor() {
        this.isActive = false;
        this.animationId = null;
        this.currentLevel = 0;
        this.listeners = [];
        this.lastUpdate = 0;
        this.updateInterval = 16; // ~60fps
    }
    
    /**
     * Démarrer la surveillance du niveau audio
     */
    start() {
        if (this.isActive) return;
        
        console.log('🎤 AudioLevelProvider: Démarrage de la surveillance...');
        
        this.isActive = true;
        this.monitorAudioLevel();
    }
    
    /**
     * Forcer le démarrage même si AudioIN n'est pas prêt
     */
    forceStart() {
        if (this.isActive) return;
        
        console.log('🎤 AudioLevelProvider: Démarrage forcé de la surveillance...');
        
        this.isActive = true;
        this.monitorAudioLevel();
    }
    
    /**
     * Arrêter la surveillance
     */
    stop() {
        if (!this.isActive) return;
        
        console.log('🎤 AudioLevelProvider: Arrêt de la surveillance...');
        
        this.isActive = false;
        this.currentLevel = 0;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    /**
     * Surveiller le niveau audio
     */
    monitorAudioLevel() {
        if (!this.isActive) return;
        
        const now = performance.now();
        
        // Limiter la fréquence de mise à jour
        if (now - this.lastUpdate >= this.updateInterval) {
            this.updateAudioLevel();
            this.lastUpdate = now;
        }
        
        this.animationId = requestAnimationFrame(() => this.monitorAudioLevel());
    }
    
    /**
     * Mettre à jour le niveau audio
     */
    updateAudioLevel() {
        try {
            let level = 0;
            
            // Vérifier si AudioIN est disponible et actif
            if (typeof AudioIN !== 'undefined' && AudioIN.audioActif_b && AudioIN.analyserNode) {
                // Obtenir les données temporelles
                const bufferLength = AudioIN.analyserNode.frequencyBinCount;
                const timeDataArray = new Uint8Array(bufferLength);
                
                AudioIN.analyserNode.getByteTimeDomainData(timeDataArray);
                
                // Calculer le niveau RMS
                let sum = 0;
                let count = 0;
                
                for (let i = 0; i < bufferLength; i++) {
                    const sample = (timeDataArray[i] - 128) / 128;
                    sum += sample * sample;
                    count++;
                }
                
                if (count > 0) {
                    const rms = Math.sqrt(sum / count);
                    level = Math.min(rms, 1.0);
                    
                    // Appliquer une courbe de réponse pour un meilleur rendu visuel
                    level = Math.pow(level, 0.5);
                    
                    // Seuil minimal pour éviter le bruit
                    if (level < 0.005) {
                        level = 0;
                    }
                }
            }
            
            // Mettre à jour le niveau
            this.currentLevel = level;
            
            // Notifier les listeners
            this.notifyListeners(level);
            
        } catch (error) {
            console.warn('⚠️ Erreur mise à jour niveau audio:', error);
            this.currentLevel = 0;
        }
    }
    
    /**
     * Obtenir le niveau audio actuel
     */
    getCurrentLevel() {
        return this.currentLevel;
    }
    
    /**
     * Ajouter un listener pour les changements de niveau
     */
    addListener(callback) {
        if (typeof callback === 'function') {
            this.listeners.push(callback);
        }
    }
    
    /**
     * Supprimer un listener
     */
    removeListener(callback) {
        const index = this.listeners.indexOf(callback);
        if (index > -1) {
            this.listeners.splice(index, 1);
        }
    }
    
    /**
     * Notifier tous les listeners
     */
    notifyListeners(level) {
        this.listeners.forEach(callback => {
            try {
                callback(level);
            } catch (error) {
                console.warn('⚠️ Erreur dans listener audio:', error);
            }
        });
    }
    
    /**
     * Obtenir le statut du provider
     */
    getStatus() {
        return {
            isActive: this.isActive,
            currentLevel: this.currentLevel,
            listenersCount: this.listeners.length,
            audioINAvailable: typeof AudioIN !== 'undefined',
            audioINActive: typeof AudioIN !== 'undefined' ? AudioIN.audioActif_b : false,
            analyserAvailable: typeof AudioIN !== 'undefined' ? !!AudioIN.analyserNode : false
        };
    }
}

// Instance globale
const audioLevelProvider = new AudioLevelProvider();

// Fonctions globales
window.getAudioLevel = () => audioLevelProvider.getCurrentLevel();
window.startAudioLevelMonitoring = () => audioLevelProvider.start();
window.forceAudioLevelMonitoring = () => audioLevelProvider.forceStart();
window.stopAudioLevelMonitoring = () => audioLevelProvider.stop();
window.addAudioLevelListener = (callback) => audioLevelProvider.addListener(callback);
window.removeAudioLevelListener = (callback) => audioLevelProvider.removeListener(callback);
window.getAudioLevelStatus = () => audioLevelProvider.getStatus();

// Démarrer automatiquement quand AudioIN est activé
if (typeof AudioIN !== 'undefined') {
    // Observer les changements d'état d'AudioIN
    const originalOn = AudioIN.on;
    AudioIN.on = function() {
        const result = originalOn.call(this);
        
        // Démarrer la surveillance seulement si AudioIN est vraiment actif
        setTimeout(() => {
            if (AudioIN.audioActif_b && AudioIN.analyserNode) {
                console.log('🎤 AudioLevelProvider: AudioIN activé, démarrage de la surveillance...');
                audioLevelProvider.start();
            } else {
                console.log('🎤 AudioLevelProvider: AudioIN non prêt, surveillance différée');
            }
        }, 1000);
        
        return result;
    };
    
    const originalOff = AudioIN.off;
    AudioIN.off = function() {
        const result = originalOff.call(this);
        audioLevelProvider.stop();
        return result;
    };
}

console.log('🎤 AudioLevelProvider chargé');
console.log('Utilisez getAudioLevel() pour obtenir le niveau actuel');
console.log('Utilisez startAudioLevelMonitoring() pour démarrer la surveillance');
console.log('Utilisez addAudioLevelListener(callback) pour écouter les changements'); 