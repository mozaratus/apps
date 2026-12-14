/**
 * 🎤 Création de l'analyseur AudioIN
 * Script pour corriger le problème où analyserNode n'est pas créé
 */

class AnalyserCreation {
    constructor() {
        this.isInitialized = false;
        this.attemptCount = 0;
        this.maxAttempts = 10; // Limite de tentatives
        this.init();
    }
    
    init() {
        // Attendre que AudioIN soit disponible
        if (typeof AudioIN !== 'undefined') {
            this.setupAnalyser();
        } else {
            // Attendre et réessayer avec limite
            this.attemptCount++;
            if (this.attemptCount < this.maxAttempts) {
                setTimeout(() => this.init(), 100);
            } else {
                console.log('⚠️ AnalyserCreation: AudioIN non disponible après', this.maxAttempts, 'tentatives');
            }
        }
    }
    
    /**
     * Forcer la création de l'analyseur
     */
    setupAnalyser() {
        console.log('🔧 AnalyserCreation: Vérification de l\'analyseur...');
        
        if (this.isInitialized) {
            console.log('✅ Analyseur déjà initialisé');
            return;
        }
        
        // Vérifier l'état actuel
        console.log('AudioIN.ok_b:', AudioIN.ok_b);
        console.log('AudioIN.audioActif_b:', AudioIN.audioActif_b);
        console.log('AudioIN.analyserNode:', !!AudioIN.analyserNode);
        console.log('AudioIN.audioContext:', !!AudioIN.audioContext);
        
        // Si l'analyseur n'existe pas, le créer
        if (!AudioIN.analyserNode && AudioIN.audioContext) {
            console.log('🔧 Création de l\'analyseur...');
            this.createAnalyser();
        } else if (AudioIN.analyserNode) {
            console.log('✅ Analyseur déjà présent');
            this.isInitialized = true;
        } else {
            this.attemptCount++;
            if (this.attemptCount < this.maxAttempts) {
                console.log('⚠️ AudioContext non disponible, tentative', this.attemptCount, '/', this.maxAttempts);
                setTimeout(() => this.setupAnalyser(), 500);
            } else {
                console.log('❌ AnalyserCreation: AudioContext non disponible après', this.maxAttempts, 'tentatives - Arrêt');
            }
        }
    }
    
    /**
     * Créer l'analyseur manuellement
     */
    createAnalyser() {
        try {
            // Créer l'analyseur
            AudioIN.analyserNode = AudioIN.audioContext.createAnalyser();
            AudioIN.analyserNode.smoothingTimeConstant = 0;
            AudioIN.analyserNode.fftSize = AudioIN.BUFF_SIZE_Hz || 16384;
            AudioIN.bufferLength = AudioIN.analyserNode.frequencyBinCount;
            
            console.log('✅ Analyseur créé avec succès');
            console.log('  - FFT Size:', AudioIN.analyserNode.fftSize);
            console.log('  - Buffer Length:', AudioIN.bufferLength);
            console.log('  - Smoothing:', AudioIN.analyserNode.smoothingTimeConstant);
            
            // Si le microphone stream existe, le connecter
            if (AudioIN.microphone_stream) {
                AudioIN.microphone_stream.connect(AudioIN.analyserNode);
                console.log('✅ Microphone stream connecté à l\'analyseur');
            } else {
                console.log('⚠️ Microphone stream non disponible');
            }
            
            this.isInitialized = true;
            
            // Tester l'analyseur
            this.testAnalyser();
            
        } catch (error) {
            console.error('❌ Erreur création analyseur:', error);
        }
    }
    
    /**
     * Tester l'analyseur créé
     */
    testAnalyser() {
        if (!AudioIN.analyserNode) {
            console.log('❌ Analyseur non disponible pour le test');
            return;
        }
        
        console.log('🧪 Test de l\'analyseur...');
        
        try {
            // Créer un buffer de test
            const bufferLength = AudioIN.analyserNode.frequencyBinCount;
            const timeDataArray = new Uint8Array(bufferLength);
            const frequencyDataArray = new Uint8Array(bufferLength);
            
            // Obtenir les données
            AudioIN.analyserNode.getByteTimeDomainData(timeDataArray);
            AudioIN.analyserNode.getByteFrequencyData(frequencyDataArray);
            
            console.log('✅ Analyseur fonctionnel');
            console.log('  - Time data length:', timeDataArray.length);
            console.log('  - Frequency data length:', frequencyDataArray.length);
            
            // Calculer un niveau de test
            let sum = 0;
            for (let i = 0; i < bufferLength; i++) {
                const sample = (timeDataArray[i] - 128) / 128;
                sum += sample * sample;
            }
            const rms = Math.sqrt(sum / bufferLength);
            console.log('  - Niveau RMS de test:', rms.toFixed(4));
            
        } catch (error) {
            console.error('❌ Erreur test analyseur:', error);
        }
    }
    
    /**
     * Réinitialisation complète
     */
    reinitialization() {
        console.log('🔄 AnalyserCreation: Réinitialisation...');
        
        this.isInitialized = false;
        
        // Nettoyer l'ancien analyseur
        if (AudioIN.analyserNode) {
            try {
                AudioIN.analyserNode.disconnect();
                AudioIN.analyserNode = null;
                console.log('✅ Ancien analyseur nettoyé');
            } catch (error) {
                console.warn('⚠️ Erreur nettoyage analyseur:', error);
            }
        }
        
        // Recréer l'analyseur
        setTimeout(() => {
            this.setupAnalyser();
        }, 100);
    }
    
    /**
     * Obtenir le niveau audio en temps réel
     */
    getAudioLevel() {
        if (!AudioIN.analyserNode) {
            return 0;
        }
        
        try {
            const bufferLength = AudioIN.analyserNode.frequencyBinCount;
            const timeDataArray = new Uint8Array(bufferLength);
            
            AudioIN.analyserNode.getByteTimeDomainData(timeDataArray);
            
            let sum = 0;
            for (let i = 0; i < bufferLength; i++) {
                const sample = (timeDataArray[i] - 128) / 128;
                sum += sample * sample;
            }
            
            const rms = Math.sqrt(sum / bufferLength);
            const level = Math.min(rms, 1.0);
            return Math.pow(level, 0.5);
            
        } catch (error) {
            console.warn('⚠️ Erreur calcul niveau:', error);
            return 0;
        }
    }
}

// Instance globale
const analyserCreation = new AnalyserCreation();

// Fonctions globales
window.analyserCreation = function() {
    return analyserCreation.reinitialization();
};

window.getAudioLevel = function() {
    return analyserCreation.getAudioLevel();
};

window.testAnalyserCreation = function() {
    return analyserCreation.setupAnalyser();
};

window.stopAnalyserCreation = function() {
    analyserCreation.attemptCount = analyserCreation.maxAttempts;
    console.log('🛑 AnalyserCreation arrêté manuellement');
};

// Auto-initialisation retardée
setTimeout(() => {
    if (typeof AudioIN !== 'undefined' && AudioIN.audioContext) {
        console.log('🎤 AnalyserCreation: Auto-initialisation...');
        analyserCreation.setupAnalyser();
    } else {
        console.log('⚠️ AnalyserCreation: Auto-initialisation annulée - AudioIN non prêt');
    }
}, 2000);

console.log('🎤 AnalyserCreation chargé');
console.log('Utilisez analyserCreation() pour réinitialiser');
console.log('Utilisez getAudioLevel() pour obtenir le niveau audio');
console.log('Utilisez testAnalyserCreation() pour tester l\'analyseur'); 