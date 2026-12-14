/**
 * Correctifs pour l'initialisation du microphone
 * Résout les problèmes courants d'accès au microphone dans les navigateurs
 */

class MicrophoneInitializationFix {
    constructor() {
        this.isInitialized = false;
        this.audioContext = null;
        this.mediaStream = null;
        this.analyser = null;
        this.source = null;
        this.onSuccess = null;
        this.onError = null;
    }
    
    /**
     * Initialiser le microphone avec gestion d'erreurs robuste
     */
    async initializeMicrophone(onSuccess, onError) {
        this.onSuccess = onSuccess;
        this.onError = onError;
        
        console.log('🎤 Démarrage initialisation microphone...');
        
        try {
            // Étape 1: Vérifier l'environnement
            if (!this.checkEnvironment()) {
                throw new Error('Environnement incompatible');
            }
            
            // Étape 2: Créer AudioContext
            await this.createAudioContext();
            
            // Étape 3: Obtenir les permissions microphone
            await this.requestMicrophoneAccess();
            
            // Étape 4: Configurer l'analyseur
            this.setupAnalyser();
            
            // Étape 5: Démarrer le monitoring
            this.startMonitoring();
            
            this.isInitialized = true;
            console.log('✅ Microphone initialisé avec succès');
            
            if (this.onSuccess) {
                this.onSuccess();
            }
            
        } catch (error) {
            console.error('❌ Erreur initialisation microphone:', error);
            this.handleError(error);
        }
    }
    
    /**
     * Vérifier l'environnement
     */
    checkEnvironment() {
        // Vérifier HTTPS (requis en production)
        if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
            console.warn('⚠️ HTTPS requis pour l\'accès au microphone en production');
        }
        
        // Vérifier les APIs nécessaires
        const hasGetUserMedia = navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
        const hasAudioContext = window.AudioContext || window.webkitAudioContext;
        
        if (!hasGetUserMedia) {
            throw new Error('getUserMedia non disponible');
        }
        
        if (!hasAudioContext) {
            throw new Error('AudioContext non disponible');
        }
        
        console.log('✅ Environnement compatible');
        return true;
    }
    
    /**
     * Créer AudioContext avec gestion de l'état suspendu
     */
    async createAudioContext() {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        this.audioContext = new AudioContextClass();
        
        // Gérer l'état suspendu (nécessite une interaction utilisateur)
        if (this.audioContext.state === 'suspended') {
            console.log('⚠️ AudioContext suspendu - attente interaction utilisateur...');
            
            // Attendre que l'utilisateur interagisse avec la page
            await this.waitForUserInteraction();
            
            // Réessayer de reprendre l'AudioContext
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }
        }
        
        console.log('✅ AudioContext créé (état:', this.audioContext.state, ')');
    }
    
    /**
     * Attendre une interaction utilisateur
     */
    waitForUserInteraction() {
        return new Promise((resolve) => {
            const events = ['click', 'touchstart', 'keydown'];
            let resolved = false;
            
            const handleInteraction = () => {
                if (!resolved) {
                    resolved = true;
                    events.forEach(event => {
                        document.removeEventListener(event, handleInteraction);
                    });
                    resolve();
                }
            };
            
            events.forEach(event => {
                document.addEventListener(event, handleInteraction, { once: true });
            });
            
            // Timeout de sécurité (5 secondes)
            setTimeout(() => {
                if (!resolved) {
                    resolved = true;
                    events.forEach(event => {
                        document.removeEventListener(event, handleInteraction);
                    });
                    console.warn('⚠️ Timeout attente interaction utilisateur');
                    resolve();
                }
            }, 5000);
        });
    }
    
    /**
     * Demander l'accès au microphone
     */
    async requestMicrophoneAccess() {
        try {
            console.log('🎤 Demande d\'accès au microphone...');
            
            this.mediaStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true,
                    sampleRate: 44100
                }
            });
            
            console.log('✅ Accès microphone accordé');
            
        } catch (error) {
            console.error('❌ Erreur accès microphone:', error);
            
            // Messages d'erreur spécifiques
            switch (error.name) {
                case 'NotAllowedError':
                    throw new Error('Permission microphone refusée. Veuillez autoriser l\'accès au microphone dans les paramètres du navigateur.');
                    
                case 'NotFoundError':
                    throw new Error('Aucun microphone trouvé. Veuillez vérifier qu\'un microphone est connecté.');
                    
                case 'NotSupportedError':
                    throw new Error('Format audio non supporté par votre navigateur.');
                    
                case 'NotReadableError':
                    throw new Error('Le microphone est utilisé par une autre application. Veuillez fermer les autres applications qui utilisent le microphone.');
                    
                default:
                    throw new Error(`Erreur d'accès au microphone: ${error.message}`);
            }
        }
    }
    
    /**
     * Configurer l'analyseur audio
     */
    setupAnalyser() {
        try {
            // Créer la source audio
            this.source = this.audioContext.createMediaStreamSource(this.mediaStream);
            
            // Créer l'analyseur
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 2048;
            this.analyser.smoothingTimeConstant = 0.8;
            
            // Créer un gain pour le contrôle du volume
            const gainNode = this.audioContext.createGain();
            gainNode.gain.value = 1.0;
            
            // Connecter les nœuds (sans destination pour éviter le bouclage)
            this.source.connect(this.analyser);
            this.analyser.connect(gainNode);
            // gainNode.connect(this.audioContext.destination); // DÉSACTIVÉ pour éviter le bouclage
            
            console.log('✅ Analyseur audio configuré');
            
        } catch (error) {
            console.error('❌ Erreur configuration analyseur:', error);
            throw error;
        }
    }
    
    /**
     * Démarrer le monitoring audio
     */
    startMonitoring() {
        if (!this.analyser) {
            throw new Error('Analyseur non configuré');
        }
        
        console.log('🎵 Démarrage monitoring audio...');
        
        // Créer les tableaux de données
        const bufferLength = this.analyser.frequencyBinCount;
        const frequencyData = new Float32Array(bufferLength);
        const timeData = new Uint8Array(bufferLength);
        
        // Fonction de monitoring
        const monitor = () => {
            if (!this.isInitialized) return;
            
            try {
                // Obtenir les données de fréquence
                this.analyser.getFloatFrequencyData(frequencyData);
                this.analyser.getByteTimeDomainData(timeData);
                
                // Émettre les données (pour compatibilité avec AudioIN)
                if (window.EventManager) {
                    window.EventManager.emit('microphone:data', {
                        frequencyData: frequencyData,
                        timeData: timeData,
                        analyser: this.analyser
                    });
                }
                
                // Continuer le monitoring
                requestAnimationFrame(monitor);
                
            } catch (error) {
                console.warn('⚠️ Erreur monitoring audio:', error);
                // Continuer malgré l'erreur
                requestAnimationFrame(monitor);
            }
        };
        
        // Démarrer le monitoring
        monitor();
    }
    
    /**
     * Gérer les erreurs
     */
    handleError(error) {
        console.error('❌ Erreur microphone:', error);
        
        // Nettoyer les ressources
        this.cleanup();
        
        // Appeler le callback d'erreur
        if (this.onError) {
            this.onError(error);
        }
        
        // Afficher un message utilisateur
        this.showErrorMessage(error);
    }
    
    /**
     * Afficher un message d'erreur utilisateur
     */
    showErrorMessage(error) {
        let message = (window.t && window.t('errors.microphoneAccess')) || '';
        
        if (error.message.includes('Permission')) {
            message = (window.t && window.t('errors.allowMicrophone')) || '';
        } else if (error.message.includes('microphone trouvé')) {
            message = (window.t && window.t('errors.noMicrophoneDetected')) || '';
        } else if (error.message.includes('utilisé par une autre application')) {
            message = (window.t && window.t('errors.microphoneInUse')) || '';
        }
        
        // Créer une notification
        this.createNotification(message, 'error');
    }
    
    /**
     * Créer une notification
     */
    createNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            max-width: 300px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        `;
        
        if (type === 'error') {
            notification.style.backgroundColor = '#dc3545';
        } else {
            notification.style.backgroundColor = '#007bff';
        }
        
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Supprimer après 5 secondes
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 5000);
    }
    
    /**
     * Nettoyer les ressources
     */
    cleanup() {
        this.isInitialized = false;
        
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
            this.mediaStream = null;
        }
        
        if (this.audioContext && this.audioContext.state !== 'closed') {
            this.audioContext.close();
            this.audioContext = null;
        }
        
        this.analyser = null;
        this.source = null;
        
        console.log('🧹 Ressources microphone nettoyées');
    }
    
    /**
     * Obtenir l'état du microphone
     */
    getStatus() {
        return {
            isInitialized: this.isInitialized,
            hasAudioContext: !!this.audioContext,
            hasMediaStream: !!this.mediaStream,
            hasAnalyser: !!this.analyser,
            audioContextState: this.audioContext ? this.audioContext.state : 'none'
        };
    }
}

// Instance globale
let microphoneFix = null;

// Fonction d'initialisation
function initializeMicrophoneFix() {
    if (!microphoneFix) {
        microphoneFix = new MicrophoneInitializationFix();
    }
    return microphoneFix;
}

// Fonction pour démarrer le microphone avec le fix
function startMicrophoneWithFix() {
    const fix = initializeMicrophoneFix();
    
    return fix.initializeMicrophone(
        () => {
            console.log('✅ Microphone démarré avec succès');
            // Intégrer avec AudioIN si nécessaire
            if (typeof AudioIN !== 'undefined' && typeof AudioIN.on === 'function') {
                AudioIN.on();
            }
        },
        (error) => {
            console.error('❌ Échec démarrage microphone:', error);
        }
    );
}

// Exporter pour utilisation globale
window.MicrophoneInitializationFix = MicrophoneInitializationFix;
window.initializeMicrophoneFix = initializeMicrophoneFix;
window.startMicrophoneWithFix = startMicrophoneWithFix;
