/**
 * 🎤 Initialisation d'AudioIN
 * Script pour forcer l'initialisation et l'activation d'AudioIN
 */

class AudioINInitialization {
    constructor() {
        this.isInitialized = false;
        this.attemptCount = 0;
        this.maxAttempts = 5;
        this.init();
    }
    
    init() {
        // Attendre que AudioIN soit disponible
        if (typeof AudioIN !== 'undefined') {
            this.setupAudioIN();
        } else {
            this.attemptCount++;
            if (this.attemptCount < this.maxAttempts) {
                setTimeout(() => this.init(), 200);
            } else {
                console.log('⚠️ AudioINInitialization: AudioIN non disponible après', this.maxAttempts, 'tentatives');
            }
        }
    }
    
    /**
     * Configurer AudioIN
     */
    setupAudioIN() {
        logGroup('🔧 AudioINInitialization', 'Configuration d\'AudioIN', true);
        
        if (this.isInitialized) {
            logSuccess('✅', 'AudioIN déjà initialisé');
            logGroupEnd();
            return;
        }
        
        // Vérifier l'état actuel
        logTable('📊', 'État AudioIN', {
            'ok_b': AudioIN.ok_b,
            'audioActif_b': AudioIN.audioActif_b,
            'audioContext': !!AudioIN.audioContext,
            'analyserNode': !!AudioIN.analyserNode,
            'microphone_stream': !!AudioIN.microphone_stream
        });
        
        // Si AudioIN n'est pas activé, l'activer
        if (!AudioIN.audioActif_b) {
            logInfo('🎤', 'Activation d\'AudioIN...');
            this.activateAudioIN();
        } else {
            logSuccess('✅', 'AudioIN déjà actif');
            this.isInitialized = true;
            logGroupEnd();
        }
    }
    
    /**
     * Activer AudioIN
     */
    activateAudioIN() {
        try {
            // Appeler AudioIN.on() pour l'activer
            if (typeof AudioIN.on === 'function') {
                AudioIN.on();
                logSuccess('✅', 'AudioIN.on() appelé');
                
                // Attendre un peu et vérifier l'activation
                setTimeout(() => {
                    this.checkActivation();
                }, 1000);
                
            } else {
                logError('❌', 'AudioIN.on() non disponible');
            }
            
        } catch (error) {
            logError('❌', 'Erreur activation AudioIN', error);
        }
    }
    
    /**
     * Vérifier l'activation
     */
    checkActivation() {
        logInfo('🔍', 'Vérification de l\'activation AudioIN...');
        
        logTable('📊', 'État après activation', {
            'ok_b': AudioIN.ok_b,
            'audioActif_b': AudioIN.audioActif_b,
            'audioContext': !!AudioIN.audioContext,
            'analyserNode': !!AudioIN.analyserNode
        });
        
        if (AudioIN.audioActif_b) {
            logSuccess('✅', 'AudioIN activé avec succès');
            this.isInitialized = true;
            
            // Si l'analyseur n'existe pas, le créer
            if (!AudioIN.analyserNode && AudioIN.audioContext) {
                logInfo('🔧', 'Création de l\'analyseur...');
                this.createAnalyser();
            }
            
            logGroupEnd();
            
        } else {
            logWarn('⚠️', 'AudioIN pas encore activé, nouvelle tentative...');
            this.attemptCount++;
            if (this.attemptCount < this.maxAttempts) {
                setTimeout(() => this.activateAudioIN(), 500);
            } else {
                logError('❌', `AudioINInitialization: Échec après ${this.maxAttempts} tentatives`);
                logGroupEnd();
            }
        }
    }
    
    /**
     * Créer l'analyseur manuellement
     */
    createAnalyser() {
        try {
            AudioIN.analyserNode = AudioIN.audioContext.createAnalyser();
            AudioIN.analyserNode.smoothingTimeConstant = 0;
            AudioIN.analyserNode.fftSize = AudioIN.BUFF_SIZE_Hz || 16384;
            AudioIN.bufferLength = AudioIN.analyserNode.frequencyBinCount;
            
            console.log('✅ Analyseur créé');
            console.log('  - FFT Size:', AudioIN.analyserNode.fftSize);
            console.log('  - Buffer Length:', AudioIN.bufferLength);
            
            // Connecter le microphone stream si disponible
            if (AudioIN.microphone_stream) {
                AudioIN.microphone_stream.connect(AudioIN.analyserNode);
                console.log('✅ Microphone stream connecté');
            }
            
        } catch (error) {
            console.error('❌ Erreur création analyseur:', error);
        }
    }
    
    /**
     * Réinitialisation complète
     */
    reinitialization() {
        console.log('🔄 AudioINInitialization: Réinitialisation...');
        
        this.isInitialized = false;
        this.attemptCount = 0;
        
        // Désactiver AudioIN si actif
        if (AudioIN.audioActif_b && typeof AudioIN.off === 'function') {
            AudioIN.off();
            console.log('✅ AudioIN désactivé');
        }
        
        // Réactiver
        setTimeout(() => {
            this.setupAudioIN();
        }, 500);
    }
    
    /**
     * Obtenir le statut complet
     */
    getStatus() {
        if (typeof AudioIN === 'undefined') {
            return { available: false, message: 'AudioIN non défini' };
        }
        
        return {
            available: true,
            ok: AudioIN.ok_b,
            active: AudioIN.audioActif_b,
            context: !!AudioIN.audioContext,
            analyser: !!AudioIN.analyserNode,
            stream: !!AudioIN.microphone_stream
        };
    }
}

// Instance globale
const audioINInitialization = new AudioINInitialization();

// Fonctions globales
window.audioINInitialization = function() {
    return audioINInitialization.reinitialization();
};

window.getAudioINStatus = function() {
    return audioINInitialization.getStatus();
};

window.forceAudioINActivation = function() {
    return audioINInitialization.activateAudioIN();
};

// Auto-initialisation retardée
setTimeout(() => {
    if (typeof AudioIN !== 'undefined') {
        console.log('🎤 AudioINInitialization: Auto-initialisation...');
        audioINInitialization.setupAudioIN();
    } else {
        console.log('⚠️ AudioINInitialization: AudioIN non disponible pour l\'auto-initialisation');
    }
}, 1500);

console.log('🎤 AudioINInitialization chargé');
console.log('Utilisez audioINInitialization() pour réinitialiser');
console.log('Utilisez getAudioINStatus() pour voir le statut');
console.log('Utilisez forceAudioINActivation() pour forcer l\'activation'); 