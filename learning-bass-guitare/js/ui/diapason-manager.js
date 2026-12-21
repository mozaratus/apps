/**
 * Gestionnaire du diapason (tuner)
 * Gère les fonctionnalités du diapason de manière simplifiée
 */

class DiapasonManager {
    constructor() {
        this.isInitialized = false;
    }
    
    /**
     * Initialiser le gestionnaire
     */
    init() {
        if (this.isInitialized) return;
        
        console.log('🎵 Initialisation DiapasonManager...');
        this.isInitialized = true;
        
        // Exposer les fonctions globalement
        this.exposeGlobalFunctions();
        
        console.log('✅ DiapasonManager initialisé');
    }
    
    /**
     * Jouer le son du diapason (440Hz)
     */
    playDiapason() {
        console.log('🎵 Jouer diapason 440Hz...');
        
        try {
            // Créer un contexte audio temporaire
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            // Configurer l'oscillateur
            oscillator.frequency.setValueAtTime(window.LS_REF_A4 || 440, audioContext.currentTime);
            oscillator.type = 'sine';
            
            // Configurer le gain
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 2);
            
            // Connecter les nœuds
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // Démarrer et arrêter
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 2);
            
            console.log('✅ Diapason joué');
            
        } catch (error) {
            console.error('❌ Erreur lors du jeu du diapason:', error);
        }
    }
    
    /**
     * Forcer l'activation du microphone
     */
    forceActivateMicrophone() {
        console.log('🎤 DiapasonManager: Activation du microphone...');
        
        if (typeof AudioIN !== 'undefined') {
            if (typeof AudioIN.on === 'function') {
                AudioIN.on();
                console.log('✅ AudioIN.on() appelé via DiapasonManager');
            }
        }
    }
    
    /**
     * Exposer les fonctions globalement
     */
    exposeGlobalFunctions() {
        // Fonction pour jouer le diapason
        window.playDiapason = () => this.playDiapason();
        
        // Fonction pour forcer l'activation du microphone
        window.forceActivateMicrophone = () => this.forceActivateMicrophone();
    }
}

// Instance globale
window.DiapasonManager = new DiapasonManager();

// Initialiser automatiquement
document.addEventListener('DOMContentLoaded', () => {
    window.DiapasonManager.init();
});

console.log('🎵 DiapasonManager chargé');
