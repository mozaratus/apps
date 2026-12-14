/**
 * 🔧 Debug de l'analyseur AudioIN
 * Script pour diagnostiquer et forcer la création de l'analyseur
 */

class AnalyserDebugger {
    constructor() {
        this.debugInfo = {};
    }
    
    /**
     * Diagnostiquer l'état d'AudioIN
     */
    diagnoseAudioIN() {
        console.log('🔧 === DIAGNOSTIC AUDIOIN ===');
        
        if (typeof AudioIN === 'undefined') {
            console.error('❌ AudioIN non défini');
            return false;
        }
        
        this.debugInfo = {
            audioINExists: true,
            audioContext: !!AudioIN.audioContext,
            audioActif: AudioIN.audioActif_b,
            analyserNode: !!AudioIN.analyserNode,
            microphoneStream: !!AudioIN.microphone_stream,
            gainNode: !!AudioIN.gain_node,
            ok: AudioIN.ok_b
        };
        
        console.table(this.debugInfo);
        
        // Vérifier chaque composant
        if (!this.debugInfo.audioContext) {
            console.warn('⚠️ AudioContext manquant');
        }
        
        if (!this.debugInfo.analyserNode) {
            console.warn('⚠️ AnalyserNode manquant');
        }
        
        if (!this.debugInfo.microphoneStream) {
            console.warn('⚠️ Microphone stream manquant');
        }
        
        return this.debugInfo.audioContext && this.debugInfo.analyserNode;
    }
    
    /**
     * Forcer la création de l'analyseur
     */
    async forceCreateAnalyser() {
        console.log('🔧 === FORCAGE CRÉATION ANALYSER ===');
        
        if (!this.diagnoseAudioIN()) {
            console.error('❌ AudioIN non prêt pour la création de l\'analyseur');
            return false;
        }
        
        try {
            // Vérifier si AudioContext existe
            if (!AudioIN.audioContext) {
                console.log('🔧 Création d\'AudioContext...');
                AudioIN.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
            
            // Créer l'analyseur s'il n'existe pas
            if (!AudioIN.analyserNode) {
                console.log('🔧 Création d\'AnalyserNode...');
                AudioIN.analyserNode = AudioIN.audioContext.createAnalyser();
                AudioIN.analyserNode.smoothingTimeConstant = 0;
                AudioIN.analyserNode.fftSize = 2048; // Valeur par défaut
                AudioIN.bufferLength = AudioIN.analyserNode.frequencyBinCount;
                
                console.log('✅ AnalyserNode créé avec succès');
            }
            
            // Vérifier si le microphone stream existe
            if (!AudioIN.microphone_stream) {
                console.log('🔧 Demande d\'accès microphone...');
                
                const stream = await navigator.mediaDevices.getUserMedia({ 
                    audio: { 
                        echoCancellation: true, 
                        noiseSuppression: true, 
                        autoGainControl: true 
                    } 
                });
                
                console.log('🔧 Création de MediaStreamSource...');
                AudioIN.microphone_stream = AudioIN.audioContext.createMediaStreamSource(stream);
                
                console.log('✅ MediaStreamSource créé avec succès');
            }
            
            // Connecter l'analyseur au stream
            if (AudioIN.microphone_stream && AudioIN.analyserNode) {
                console.log('🔧 Connexion microphone → analyseur...');
                AudioIN.microphone_stream.connect(AudioIN.analyserNode);
                console.log('✅ Connexion établie');
            }
            
            // Créer le gain node s'il n'existe pas
            if (!AudioIN.gain_node) {
                console.log('🔧 Création de GainNode...');
                AudioIN.gain_node = AudioIN.audioContext.createGain();
                AudioIN.gain_node.gain.value = 0.3; // Volume par défaut
                console.log('✅ GainNode créé avec succès');
            }
            
            // NE PAS connecter le gain à la destination pour éviter le bouclage microphone → haut-parleurs
            // if (AudioIN.gain_node) {
            //     AudioIN.gain_node.connect(AudioIN.audioContext.destination);
            // }
            
            // Marquer AudioIN comme actif
            AudioIN.audioActif_b = true;
            AudioIN.ok_b = true;
            
            console.log('✅ AudioIN complètement configuré');
            
            // Redémarrer le AudioLevelProvider
            if (typeof forceAudioLevelMonitoring === 'function') {
                console.log('🔧 Redémarrage du AudioLevelProvider...');
                forceAudioLevelMonitoring();
            }
            
            return true;
            
        } catch (error) {
            console.error('❌ Erreur lors de la création de l\'analyseur:', error);
            return false;
        }
    }
    
    /**
     * Tester l'analyseur
     */
    testAnalyser() {
        console.log('🔧 === TEST ANALYSER ===');
        
        if (!AudioIN.analyserNode) {
            console.error('❌ AnalyserNode non disponible');
            return false;
        }
        
        try {
            // Tester la récupération de données
            const bufferLength = AudioIN.analyserNode.frequencyBinCount;
            const timeDataArray = new Uint8Array(bufferLength);
            
            AudioIN.analyserNode.getByteTimeDomainData(timeDataArray);
            
            // Calculer le niveau RMS
            let sum = 0;
            for (let i = 0; i < bufferLength; i++) {
                const sample = (timeDataArray[i] - 128) / 128;
                sum += sample * sample;
            }
            const rms = Math.sqrt(sum / bufferLength);
            
            console.log('📊 Niveau audio détecté:', rms.toFixed(4));
            console.log('📊 Buffer length:', bufferLength);
            console.log('📊 FFT size:', AudioIN.analyserNode.fftSize);
            
            return rms > 0.001; // Seuil minimal
            
        } catch (error) {
            console.error('❌ Erreur test analyseur:', error);
            return false;
        }
    }
    
    /**
     * Diagnostic complet
     */
    async fullDiagnostic() {
        console.log('🔧 === DIAGNOSTIC COMPLET ===');
        
        const step1 = this.diagnoseAudioIN();
        console.log('Étape 1 - Diagnostic AudioIN:', step1 ? '✅' : '❌');
        
        if (!step1) {
            const step2 = await this.forceCreateAnalyser();
            console.log('Étape 2 - Création forcée:', step2 ? '✅' : '❌');
            
            if (step2) {
                const step3 = this.testAnalyser();
                console.log('Étape 3 - Test analyseur:', step3 ? '✅' : '❌');
                
                return step3;
            }
        }
        
        return step1;
    }
}

// Instance globale
const analyserDebugger = new AnalyserDebugger();

// Fonctions globales
window.diagnoseAudioIN = () => analyserDebugger.diagnoseAudioIN();
window.forceCreateAnalyser = () => analyserDebugger.forceCreateAnalyser();
window.testAnalyser = () => analyserDebugger.testAnalyser();
window.fullDiagnostic = () => analyserDebugger.fullDiagnostic();

console.log('🔧 AnalyserDebugger chargé');
console.log('Utilisez fullDiagnostic() pour un diagnostic complet');
console.log('Utilisez forceCreateAnalyser() pour forcer la création de l\'analyseur'); 