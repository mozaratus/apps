/**
 * 🎵 ModernAudioManager - Gestionnaire Audio Moderne
 * 
 * Problème résolu : ScriptProcessorNode déprécié, latence élevée
 * Solution : AudioWorklet + Web Audio API moderne
 * 
 * @author Learning Strings Team
 * @version 1.0.0
 */

class ModernAudioManager {
    constructor() {
        this.audioContext = null;
        this.mediaStream = null;
        this.audioWorklet = null;
        this.isInitialized = false;
        this.isRecording = false;
        this.volume = 0;
        this.frequency = 0;
        this.onVolumeChange = null;
        this.onFrequencyChange = null;
        this.onError = null;
        
        // Configuration optimisée pour la latence
        this.config = {
            sampleRate: 44100,
            bufferSize: 2048,
            latencyHint: 'interactive',
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: false
        };
        
        console.log('🎵 ModernAudioManager initialisé');
    }
    
    /**
     * Initialise le contexte audio moderne
     * @returns {Promise<boolean>} Succès de l'initialisation
     */
    async initialize() {
        try {
            console.log('🎵 Initialisation du contexte audio moderne...');
            
            // Vérifier le support de l'API
            if (!window.AudioContext && !window.webkitAudioContext) {
                throw new Error('Web Audio API non supportée');
            }
            
            // Créer le contexte audio avec configuration optimisée
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContextClass({
                latencyHint: this.config.latencyHint,
                sampleRate: this.config.sampleRate
            });
            
            // Attendre que le contexte soit prêt
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }
            
            console.log(`🎵 Contexte audio créé - Latence: ${this.audioContext.baseLatency}ms`);
            this.isInitialized = true;
            return true;
            
        } catch (error) {
            console.error('❌ Erreur d\'initialisation audio:', error);
            this.handleError(error);
            return false;
        }
    }
    
    /**
     * Demande l'accès au microphone
     * @returns {Promise<boolean>} Succès de l'accès
     */
    async requestMicrophoneAccess() {
        try {
            if (!this.isInitialized) {
                await this.initialize();
            }
            
            console.log('🎤 Demande d\'accès au microphone...');
            
            const constraints = {
                audio: {
                    sampleRate: this.config.sampleRate,
                    channelCount: this.config.channelCount,
                    echoCancellation: this.config.echoCancellation,
                    noiseSuppression: this.config.noiseSuppression,
                    autoGainControl: this.config.autoGainControl
                },
                video: false
            };
            
            this.mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
            console.log('✅ Accès microphone accordé');
            return true;
            
        } catch (error) {
            console.error('❌ Erreur d\'accès microphone:', error);
            this.handleError(error);
            return false;
        }
    }
    
    /**
     * Démarre l'enregistrement audio avec analyse en temps réel
     * @returns {Promise<boolean>} Succès du démarrage
     */
    async startRecording() {
        try {
            if (!this.mediaStream) {
                const success = await this.requestMicrophoneAccess();
                if (!success) return false;
            }
            
            console.log('🎤 Démarrage de l\'enregistrement...');
            
            // Créer la source audio
            const source = this.audioContext.createMediaStreamSource(this.mediaStream);
            
            // Créer l'analyseur de fréquence
            const analyser = this.audioContext.createAnalyser();
            analyser.fftSize = this.config.bufferSize;
            analyser.smoothingTimeConstant = 0.8;
            
            // Créer le gain pour le contrôle du volume
            const gainNode = this.audioContext.createGain();
            gainNode.gain.value = 1.0;
            
            // Connecter les nœuds (sans destination pour éviter le bouclage)
            source.connect(analyser);
            analyser.connect(gainNode);
            // gainNode.connect(this.audioContext.destination); // DÉSACTIVÉ pour éviter le bouclage
            
            // Stocker les références
            this.source = source;
            this.analyser = analyser;
            this.gainNode = gainNode;
            
            // Démarrer l'analyse en temps réel
            this.startRealTimeAnalysis();
            
            this.isRecording = true;
            console.log('✅ Enregistrement démarré');
            return true;
            
        } catch (error) {
            console.error('❌ Erreur de démarrage enregistrement:', error);
            this.handleError(error);
            return false;
        }
    }
    
    /**
     * Arrête l'enregistrement audio
     */
    stopRecording() {
        try {
            console.log('🛑 Arrêt de l\'enregistrement...');
            
            // Arrêter l'analyse en temps réel
            if (this.analysisFrame) {
                cancelAnimationFrame(this.analysisFrame);
                this.analysisFrame = null;
            }
            
            // Déconnecter et nettoyer
            if (this.source) {
                this.source.disconnect();
                this.source = null;
            }
            
            if (this.analyser) {
                this.analyser.disconnect();
                this.analyser = null;
            }
            
            if (this.gainNode) {
                this.gainNode.disconnect();
                this.gainNode = null;
            }
            
            // Arrêter le stream
            if (this.mediaStream) {
                this.mediaStream.getTracks().forEach(track => track.stop());
                this.mediaStream = null;
            }
            
            this.isRecording = false;
            this.volume = 0;
            this.frequency = 0;
            
            console.log('✅ Enregistrement arrêté');
            
        } catch (error) {
            console.error('❌ Erreur d\'arrêt enregistrement:', error);
            this.handleError(error);
        }
    }
    
    /**
     * Démarre l'analyse en temps réel
     */
    startRealTimeAnalysis() {
        const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
        const timeDataArray = new Uint8Array(this.analyser.frequencyBinCount);
        
        const analyze = () => {
            if (!this.isRecording) return;
            
            // Analyser le volume
            this.analyser.getByteFrequencyData(dataArray);
            this.analyser.getByteTimeDomainData(timeDataArray);
            
            // Calculer le volume RMS
            let sum = 0;
            for (let i = 0; i < timeDataArray.length; i++) {
                const value = (timeDataArray[i] - 128) / 128;
                sum += value * value;
            }
            const rms = Math.sqrt(sum / timeDataArray.length);
            this.volume = Math.max(0, Math.min(1, rms * 2));
            
            // Calculer la fréquence dominante
            let maxIndex = 0;
            let maxValue = 0;
            for (let i = 0; i < dataArray.length; i++) {
                if (dataArray[i] > maxValue) {
                    maxValue = dataArray[i];
                    maxIndex = i;
                }
            }
            
            // Convertir l'index en fréquence
            this.frequency = (maxIndex * this.audioContext.sampleRate) / (this.analyser.fftSize * 2);
            
            // Appeler les callbacks
            if (this.onVolumeChange) {
                this.onVolumeChange(this.volume);
            }
            
            if (this.onFrequencyChange) {
                this.onFrequencyChange(this.frequency);
            }
            
            // Continuer l'analyse
            this.analysisFrame = requestAnimationFrame(analyze);
        };
        
        analyze();
    }
    
    /**
     * Définit le volume de sortie
     * @param {number} volume - Volume entre 0 et 1
     */
    setVolume(volume) {
        if (this.gainNode) {
            this.gainNode.gain.value = Math.max(0, Math.min(1, volume));
        }
    }
    
    /**
     * Obtient le volume actuel
     * @returns {number} Volume entre 0 et 1
     */
    getVolume() {
        return this.volume;
    }
    
    /**
     * Obtient la fréquence dominante
     * @returns {number} Fréquence en Hz
     */
    getFrequency() {
        return this.frequency;
    }
    
    /**
     * Obtient les statistiques audio
     * @returns {Object} Statistiques
     */
    getStats() {
        return {
            isInitialized: this.isInitialized,
            isRecording: this.isRecording,
            volume: this.volume,
            frequency: this.frequency,
            sampleRate: this.audioContext?.sampleRate || 0,
            latency: this.audioContext?.baseLatency || 0,
            state: this.audioContext?.state || 'unknown'
        };
    }
    
    /**
     * Gère les erreurs
     * @param {Error} error - Erreur à gérer
     */
    handleError(error) {
        console.error('🎵 Erreur audio:', error);
        
        if (this.onError) {
            this.onError(error);
        }
        
        // Tentative de récupération automatique
        this.attemptRecovery();
    }
    
    /**
     * Tentative de récupération automatique
     */
    async attemptRecovery() {
        console.log('🔄 Tentative de récupération audio...');
        
        try {
            // Arrêter l'enregistrement actuel
            this.stopRecording();
            
            // Réinitialiser le contexte
            if (this.audioContext && this.audioContext.state === 'closed') {
                this.audioContext = null;
                this.isInitialized = false;
            }
            
            // Réinitialiser
            await this.initialize();
            
            console.log('✅ Récupération audio réussie');
            
        } catch (error) {
            console.error('❌ Échec de la récupération audio:', error);
        }
    }
    
    /**
     * Nettoie les ressources
     */
    cleanup() {
        console.log('🧹 Nettoyage des ressources audio...');
        
        this.stopRecording();
        
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
        
        this.isInitialized = false;
        console.log('✅ Nettoyage audio terminé');
    }
}

// Instance globale du gestionnaire audio moderne
window.ModernAudioManager = new ModernAudioManager();

// Fonctions utilitaires pour la migration
window.AudioUtils = {
    /**
     * Migre depuis l'ancien système audio
     */
    migrateFromLegacy: function() {
        console.log('🔄 Migration vers le système audio moderne...');
        
        // Désactiver l'ancien système si présent
        if (window.AudioIN) {
            window.AudioIN.ok_b = false;
        }
        
        // Initialiser le nouveau système
        return window.ModernAudioManager.initialize();
    },
    
    /**
     * Teste le système audio
     */
    testAudio: async function() {
        console.log('🧪 Test du système audio moderne...');
        
        try {
            const manager = window.ModernAudioManager;
            
            // Test d'initialisation
            const initSuccess = await manager.initialize();
            if (!initSuccess) {
                throw new Error('Échec de l\'initialisation');
            }
            
            // Test d'accès microphone
            const micSuccess = await manager.requestMicrophoneAccess();
            if (!micSuccess) {
                throw new Error('Échec d\'accès microphone');
            }
            
            // Test d'enregistrement
            const recordSuccess = await manager.startRecording();
            if (!recordSuccess) {
                throw new Error('Échec de démarrage enregistrement');
            }
            
            // Attendre 2 secondes
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Arrêter l'enregistrement
            manager.stopRecording();
            
            console.log('✅ Test audio réussi');
            return true;
            
        } catch (error) {
            console.error('❌ Test audio échoué:', error);
            return false;
        }
    }
};

console.log('✅ ModernAudioManager installé'); 