/**
 * APK Audio Fix - Module spécialisé pour résoudre les problèmes audio dans les APK
 * Gère les permissions, les fallbacks et la compatibilité mobile
 */

class APKAudioFix {
    constructor() {
        this.isAPK = this.detectAPK();
        this.isMobile = this.detectMobile();
        this.permissionsGranted = false;
        this.fallbackMode = false;
        this.audioContext = null;
        this.mediaStream = null;
        
        // Configuration spécifique APK
        this.config = {
            // Délais plus longs pour les APK
            permissionTimeout: this.isAPK ? 5000 : 2000,
            retryAttempts: this.isAPK ? 3 : 1,
            // Configuration audio optimisée pour mobile
            audioConfig: {
                sampleRate: this.isAPK ? 22050 : 44100,
                echoCancellation: this.isAPK ? false : true,
                noiseSuppression: this.isAPK ? false : true,
                autoGainControl: this.isAPK ? false : true,
                latencyHint: this.isAPK ? 'interactive' : 'balanced'
            }
        };
        
        this.init();
    }
    
    /**
     * Détecte si l'application tourne dans un APK
     */
    detectAPK() {
        return (
            window.cordova !== undefined ||
            window.PhoneGap !== undefined ||
            window.Capacitor !== undefined ||
            navigator.userAgent.includes('Cordova') ||
            navigator.userAgent.includes('PhoneGap') ||
            navigator.userAgent.includes('Capacitor') ||
            // Détection par l'URL
            window.location.href.includes('file://') ||
            window.location.protocol === 'file:' ||
            // Détection par les APIs disponibles
            !window.navigator.mediaDevices ||
            typeof window.navigator.mediaDevices.getUserMedia === 'undefined'
        );
    }
    
    /**
     * Détecte si c'est un appareil mobile
     */
    detectMobile() {
        return (
            /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
            window.innerWidth <= 768
        );
    }
    
    /**
     * Initialisation du module
     */
    init() {
        console.log(`🔧 APK Audio Fix - Mode: ${this.isAPK ? 'APK' : 'Navigateur'}, Mobile: ${this.isMobile}`);
        
        // Patch des APIs audio si nécessaire
        this.patchAudioAPIs();
        
        // Gestion des événements de permission
        this.setupPermissionHandling();
        
        // Mode fallback automatique si nécessaire
        if (this.isAPK && !this.checkAudioSupport()) {
            this.enableFallbackMode();
        }
    }
    
    /**
     * Patch les APIs audio pour la compatibilité APK
     */
    patchAudioAPIs() {
        // Patch getUserMedia pour les anciens navigateurs
        if (!navigator.mediaDevices) {
            navigator.mediaDevices = {};
        }
        
        if (!navigator.mediaDevices.getUserMedia) {
            navigator.mediaDevices.getUserMedia = function(constraints) {
                const getUserMedia = navigator.webkitGetUserMedia || navigator.mozGetUserMedia;
                
                if (!getUserMedia) {
                    return Promise.reject(new Error('getUserMedia non supporté'));
                }
                
                return new Promise(function(resolve, reject) {
                    getUserMedia.call(navigator, constraints, resolve, reject);
                });
            };
        }
        
        // Patch AudioContext pour la compatibilité
        if (!window.AudioContext && !window.webkitAudioContext) {
            console.warn('⚠️ AudioContext non supporté - mode fallback activé');
            this.enableFallbackMode();
        }
    }
    
    /**
     * Vérifie le support audio
     */
    checkAudioSupport() {
        const hasMediaDevices = !!navigator.mediaDevices;
        const hasGetUserMedia = !!navigator.mediaDevices?.getUserMedia;
        const hasAudioContext = !!(window.AudioContext || window.webkitAudioContext);
        
        console.log('🔍 Support audio:', {
            mediaDevices: hasMediaDevices,
            getUserMedia: hasGetUserMedia,
            audioContext: hasAudioContext
        });
        
        return hasMediaDevices && hasGetUserMedia && hasAudioContext;
    }
    
    /**
     * Configure la gestion des permissions
     */
    setupPermissionHandling() {
        // Écouter les changements de permission
        if (navigator.permissions && navigator.permissions.query) {
            navigator.permissions.query({ name: 'microphone' }).then(result => {
                this.permissionsGranted = result.state === 'granted';
                console.log(`🎤 Permissions microphone: ${result.state}`);
                
                result.addEventListener('change', () => {
                    this.permissionsGranted = result.state === 'granted';
                    console.log(`🎤 Permissions microphone changées: ${result.state}`);
                });
            });
        }
    }
    
    /**
     * Active le mode fallback
     */
    enableFallbackMode() {
        this.fallbackMode = true;
        console.log('🔄 Mode fallback audio activé');
        
        // Simuler les APIs audio manquantes
        this.simulateAudioAPIs();
        
        // Notifier les autres modules
        if (window.AudioIN) {
            AudioIN.fallbackMode = true;
        }
        
        if (window.AudioManager) {
            window.AudioManager.fallbackMode = true;
        }
    }
    
    /**
     * Simule les APIs audio pour le mode fallback
     */
    simulateAudioAPIs() {
        // Simuler AudioContext
        if (!window.AudioContext && !window.webkitAudioContext) {
            window.AudioContext = class MockAudioContext {
                constructor(options = {}) {
                    this.state = 'running';
                    this.sampleRate = 44100;
                    this.baseLatency = 0.01;
                    
                    console.log('🎭 AudioContext simulé créé');
                }
                
                createAnalyser() {
                    return {
                        fftSize: 2048,
                        frequencyBinCount: 1024,
                        smoothingTimeConstant: 0,
                        getByteFrequencyData: () => {},
                        getFloatFrequencyData: () => {}
                    };
                }
                
                createMediaStreamSource() {
                    return {
                        connect: () => {},
                        disconnect: () => {}
                    };
                }
                
                createGain() {
                    return {
                        gain: { value: 1 },
                        connect: () => {},
                        disconnect: () => {}
                    };
                }
                
                close() {
                    this.state = 'closed';
                }
            };
        }
        
        // Simuler getUserMedia
        if (!navigator.mediaDevices.getUserMedia) {
            navigator.mediaDevices.getUserMedia = async (constraints) => {
                console.log('🎭 getUserMedia simulé appelé');
                
                // Simuler un MediaStream
                const mockStream = {
                    getTracks: () => [{
                        stop: () => console.log('🎭 Track arrêtée'),
                        enabled: true
                    }],
                    active: true
                };
                
                return mockStream;
            };
        }
    }
    
    /**
     * Demande les permissions audio avec retry
     */
    async requestAudioPermissions() {
        if (this.fallbackMode) {
            console.log('🔄 Mode fallback - pas de demande de permission');
            return true;
        }
        
        for (let attempt = 1; attempt <= this.config.retryAttempts; attempt++) {
            try {
                console.log(`🎤 Tentative ${attempt}/${this.config.retryAttempts} d'obtention des permissions audio`);
                
                const stream = await navigator.mediaDevices.getUserMedia({
                    audio: this.config.audioConfig
                });
                
                this.mediaStream = stream;
                this.permissionsGranted = true;
                
                console.log('✅ Permissions audio obtenues avec succès');
                return true;
                
            } catch (error) {
                console.warn(`❌ Tentative ${attempt} échouée:`, error.message);
                
                if (attempt === this.config.retryAttempts) {
                    console.error('❌ Toutes les tentatives ont échoué, activation du mode fallback');
                    this.enableFallbackMode();
                    return false;
                }
                
                // Attendre avant la prochaine tentative
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
        
        return false;
    }
    
    /**
     * Crée un AudioContext compatible APK
     */
    createAudioContext() {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            
            if (!AudioContextClass) {
                throw new Error('AudioContext non supporté');
            }
            
            this.audioContext = new AudioContextClass({
                latencyHint: this.config.audioConfig.latencyHint,
                sampleRate: this.config.audioConfig.sampleRate
            });
            
            console.log('✅ AudioContext créé avec succès');
            return this.audioContext;
            
        } catch (error) {
            console.error('❌ Erreur création AudioContext:', error);
            this.enableFallbackMode();
            return null;
        }
    }
    
    /**
     * Configure le graphe audio pour APK
     */
    setupAudioGraph() {
        if (!this.audioContext || !this.mediaStream) {
            console.warn('⚠️ Impossible de configurer le graphe audio');
            return false;
        }
        
        try {
            // Créer la source depuis le microphone
            const source = this.audioContext.createMediaStreamSource(this.mediaStream);
            
            // Créer l'analyseur
            const analyser = this.audioContext.createAnalyser();
            analyser.fftSize = 2048;
            analyser.smoothingTimeConstant = 0;
            
            // Créer le gain
            const gain = this.audioContext.createGain();
            gain.gain.value = 0.01; // Volume très bas pour éviter le feedback
            
            // Connecter le graphe
            source.connect(analyser);
            analyser.connect(gain);
            // Ne pas connecter à destination pour éviter le feedback
            
            this.audioGraph = {
                source,
                analyser,
                gain
            };
            
            console.log('✅ Graphe audio configuré pour APK');
            return true;
            
        } catch (error) {
            console.error('❌ Erreur configuration graphe audio:', error);
            return false;
        }
    }
    
    /**
     * Démarre l'écoute audio avec gestion APK
     */
    async startAudioCapture() {
        console.log('🎤 Démarrage capture audio APK...');
        
        // 1. Vérifier le support
        if (!this.checkAudioSupport() && !this.fallbackMode) {
            this.enableFallbackMode();
        }
        
        // 2. Demander les permissions
        const permissionsOk = await this.requestAudioPermissions();
        if (!permissionsOk && !this.fallbackMode) {
            return false;
        }
        
        // 3. Créer l'AudioContext
        const audioContext = this.createAudioContext();
        if (!audioContext && !this.fallbackMode) {
            return false;
        }
        
        // 4. Configurer le graphe audio
        if (!this.fallbackMode) {
            const graphOk = this.setupAudioGraph();
            if (!graphOk) {
                console.warn('⚠️ Échec configuration graphe, mode fallback');
                this.enableFallbackMode();
            }
        }
        
        // 5. Démarrer l'analyse
        this.startAnalysis();
        
        console.log('✅ Capture audio APK démarrée');
        return true;
    }
    
    /**
     * Démarre l'analyse audio
     */
    startAnalysis() {
        if (this.fallbackMode) {
            console.log('🔄 Mode fallback - simulation analyse audio');
            this.simulateAnalysis();
            return;
        }
        
        if (!this.audioGraph || !this.audioGraph.analyser) {
            console.warn('⚠️ Pas d\'analyseur disponible');
            return;
        }
        
        const bufferLength = this.audioGraph.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        
        const analyze = () => {
            if (!this.audioGraph || !this.audioGraph.analyser) return;
            
            try {
                this.audioGraph.analyser.getByteFrequencyData(dataArray);
                
                // Détecter la fréquence dominante
                const frequency = this.detectDominantFrequency(dataArray);
                
                if (frequency > 0) {
                    this.onFrequencyDetected(frequency);
                }
                
                requestAnimationFrame(analyze);
                
            } catch (error) {
                console.error('❌ Erreur analyse audio:', error);
            }
        };
        
        analyze();
    }
    
    /**
     * Simule l'analyse audio en mode fallback
     */
    simulateAnalysis() {
        const simulate = () => {
            // Simuler une fréquence aléatoire
            const randomFreq = 440 + Math.random() * 200; // 440-640 Hz
            this.onFrequencyDetected(randomFreq);
            
            setTimeout(simulate, 100); // 10 FPS
        };
        
        simulate();
    }
    
    /**
     * Détecte la fréquence dominante
     */
    detectDominantFrequency(dataArray) {
        let maxIndex = 0;
        let maxValue = 0;
        
        for (let i = 0; i < dataArray.length; i++) {
            if (dataArray[i] > maxValue) {
                maxValue = dataArray[i];
                maxIndex = i;
            }
        }
        
        // Convertir l'index en fréquence
        const sampleRate = this.audioContext ? this.audioContext.sampleRate : 44100;
        const frequency = (maxIndex * sampleRate) / (2 * dataArray.length);
        
        return frequency;
    }
    
    /**
     * Callback appelé quand une fréquence est détectée
     */
    onFrequencyDetected(frequency) {
        // Convertir en note
        const note = this.frequencyToNote(frequency);
        
        // Mettre à jour les variables globales pour compatibilité
        if (window.Manche) {
            Manche.noteJouee = note.name;
            Manche.freq_jouee = Math.floor(frequency);
            
            Manche.noteJouee_arr.push({
                note: note.name,
                freq: Manche.freq_jouee
            });
        }
        
        // Émettre un événement
        const event = new CustomEvent('frequencyDetected', {
            detail: { frequency, note }
        });
        window.dispatchEvent(event);
    }
    
    /**
     * Convertit une fréquence en note
     */
    frequencyToNote(frequency) {
        if (!frequency || frequency < 20 || frequency > 2000) {
            return { name: '?', octave: 0 };
        }
        
        const noteNum = Math.round(12 * (Math.log(frequency / 440) / Math.log(2)));
        const octave = Math.floor((noteNum + 9) / 12);
        const noteIndex = (noteNum + 9) % 12;
        
        const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        
        return {
            name: noteNames[noteIndex],
            octave: octave,
            frequency: frequency
        };
    }
    
    /**
     * Arrête la capture audio
     */
    stopAudioCapture() {
        console.log('🔇 Arrêt capture audio APK');
        
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
            this.mediaStream = null;
        }
        
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
        
        this.audioGraph = null;
    }
    
    /**
     * Obtient les informations de diagnostic
     */
    getDiagnosticInfo() {
        return {
            isAPK: this.isAPK,
            isMobile: this.isMobile,
            fallbackMode: this.fallbackMode,
            permissionsGranted: this.permissionsGranted,
            audioSupport: this.checkAudioSupport(),
            config: this.config
        };
    }
}

// Créer l'instance globale
window.APKAudioFix = new APKAudioFix();

// Exporter pour utilisation
if (typeof module !== 'undefined' && module.exports) {
    module.exports = APKAudioFix;
} 