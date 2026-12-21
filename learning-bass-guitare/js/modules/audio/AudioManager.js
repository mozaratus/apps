class AudioManager {
    constructor() {
        this.audioContext = null;
        this.masterGain = null;
        this.metronomeGain = null;
        this.microphoneGain = null;
        this.instrumentGain = null;
        
        // État audio
        this.isInitialized = false;
        this.isPlaying = false;
        this.isMuted = false;
        this.volume = 0.7;
        this.metronomeVolume = 0.5;
        this.microphoneVolume = 0.8;
        this.instrumentVolume = 0.9;
        
        // Configuration
        this.config = {
            sampleRate: 44100,
            bufferSize: 2048,
            enableMetronome: true,
            enableMicrophone: true,
            enableInstrument: true,
            autoStart: false
        };
        
        // Analyseurs
        this.metronomeAnalyzer = null;
        this.microphoneAnalyzer = null;
        this.instrumentAnalyzer = null;
        
        // Sources audio
        this.metronomeSource = null;
        this.microphoneSource = null;
        this.microphoneStream = null;
        this.instrumentSource = null;
        
        // Timers et callbacks
        this.analysisTimers = new Set();
        this.frequencyData = new Float32Array(128);
        
        // Callbacks
        this.onMetronomeTick = null;
        this.onVolumeChange = null;
        this.onAudioError = null;
        
        this.debugMode = false;
        
        console.log('🎵 AudioManager créé');
    }

    /**
     * Convertit une fréquence (Hz) en note musicale normalisée.
     * Retourne un objet { name: "A4", noteNumber: 69, frequency: 440, detune: 0 }.
     */
    frequencyToNote(frequency) {
        try {
            const A4_FREQUENCY = window.LS_REF_A4 || 440; // La de référence (440 ou 432 Hz)
            const A4_MIDI_INDEX = 69;
            if (!frequency || !isFinite(frequency) || frequency <= 0) {
                return { name: '', noteNumber: -1, frequency: 0, detune: 0 };
            }

            // Calcul de l'index MIDI le plus proche
            const noteNumber = Math.round(12 * Math.log2(frequency / A4_FREQUENCY)) + A4_MIDI_INDEX;

            // Nom de note et octave
            const noteNames = [
                'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'
            ];
            const safeIndex = ((noteNumber % 12) + 12) % 12;
            const noteName = noteNames[safeIndex];
            const octave = Math.floor(noteNumber / 12) - 1;

            // Fréquence de référence de cette note et écart en cents
            const referenceFrequency = A4_FREQUENCY * Math.pow(2, (noteNumber - A4_MIDI_INDEX) / 12);
            const detuneCents = Math.round(1200 * Math.log2(frequency / referenceFrequency));

            return {
                name: noteName + octave,
                noteNumber,
                frequency: referenceFrequency,
                detune: detuneCents
            };
        } catch (error) {
            console.warn('⚠️ frequencyToNote a échoué:', error);
            return { name: '', noteNumber: -1, frequency: 0, detune: 0 };
        }
    }

    async initialize() {
        try {
            console.log('🎵 Initialisation de AudioManager...');
            
            // Créer le contexte audio
            await this.createAudioContext();
            
            // Configurer les gains
            this.setupGainNodes();
            
            // Configurer les analyseurs
            this.setupAnalyzers();
            
            // Configurer les événements
            this.setupEventListeners();
            
            // Marquer comme initialisé
            this.isInitialized = true;
            
            // Émettre l'événement d'initialisation
            if (window.EventManager) {
                window.EventManager.emit('audioManager:initialized', {
                    sampleRate: this.audioContext.sampleRate,
                    bufferSize: this.config.bufferSize
                });
            }
            
            console.log('✅ AudioManager initialisé');
            return true;
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation de AudioManager:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'AudioManager.initialize' });
            }
            return false;
        }
    }

    async createAudioContext() {
        try {
            // Créer le contexte audio avec gestion des navigateurs
            if (window.AudioContext || window.webkitAudioContext) {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                this.audioContext = new AudioContextClass({
                    sampleRate: this.config.sampleRate,
                    latencyHint: 'interactive'
                });
            } else {
                throw new Error('Web Audio API non supportée');
            }
            
            // Démarrer le contexte si nécessaire
            if (this.audioContext.state === 'suspended') {
                try {
                    await this.audioContext.resume();
                } catch (error) {
                    console.warn('⚠️ AudioContext suspendu - nécessite une interaction utilisateur');
                    // Le contexte sera résumé lors de la première interaction
                    // Ne pas lever d'erreur pour éviter le blocage
                    return;
                }
            }
            
            console.log(`✅ Contexte audio créé (sampleRate: ${this.audioContext.sampleRate})`);
            
        } catch (error) {
            console.error('❌ Erreur lors de la création du contexte audio:', error);
            throw error;
        }
    }

    setupGainNodes() {
        try {
            // Gain principal
            this.masterGain = this.audioContext.createGain();
            this.masterGain.gain.value = this.volume;
            this.masterGain.connect(this.audioContext.destination);
            
            // Gain métronome
            this.metronomeGain = this.audioContext.createGain();
            this.metronomeGain.gain.value = this.metronomeVolume;
            this.metronomeGain.connect(this.masterGain);
            
            // Gain microphone (monitoring coupé par défaut)
            this.microphoneGain = this.audioContext.createGain();
            this.microphoneGain.gain.value = this.microphoneVolume;
            // Ne pas connecter au master pour éviter d'entendre le micro dans les HP
            // this.microphoneGain.connect(this.masterGain);
            
            // Gain instrument
            this.instrumentGain = this.audioContext.createGain();
            this.instrumentGain.gain.value = this.instrumentVolume;
            this.instrumentGain.connect(this.masterGain);
            
            console.log('✅ Nœuds de gain configurés');
            
        } catch (error) {
            console.error('❌ Erreur lors de la configuration des gains:', error);
            throw error;
        }
    }

    setupAnalyzers() {
        try {
            // Analyseur métronome
            this.metronomeAnalyzer = this.audioContext.createAnalyser();
            this.metronomeAnalyzer.fftSize = 256;
            this.metronomeAnalyzer.smoothingTimeConstant = 0.8;
            this.metronomeGain.connect(this.metronomeAnalyzer);
            
            // Analyseur microphone
            this.microphoneAnalyzer = this.audioContext.createAnalyser();
            this.microphoneAnalyzer.fftSize = 256;
            this.microphoneAnalyzer.smoothingTimeConstant = 0.8;
            this.microphoneGain.connect(this.microphoneAnalyzer);
            
            // Analyseur instrument
            this.instrumentAnalyzer = this.audioContext.createAnalyser();
            this.instrumentAnalyzer.fftSize = 256;
            this.instrumentAnalyzer.smoothingTimeConstant = 0.8;
            this.instrumentGain.connect(this.instrumentAnalyzer);
            
            console.log('✅ Analyseurs configurés');
            
        } catch (error) {
            console.error('❌ Erreur lors de la configuration des analyseurs:', error);
            throw error;
        }
    }

    setupEventListeners() {
        try {
            // Écouter les changements d'état
            if (window.StateManager) {
                window.StateManager.subscribe('audio.volume', (volume) => {
                    this.setVolume(volume);
                });
                
                window.StateManager.subscribe('audio.metronomeVolume', (volume) => {
                    this.setMetronomeVolume(volume);
                });
                
                window.StateManager.subscribe('audio.microphoneVolume', (volume) => {
                    this.setMicrophoneVolume(volume);
                });
                
                window.StateManager.subscribe('audio.instrumentVolume', (volume) => {
                    this.setInstrumentVolume(volume);
                });
            }
            
            // Écouter les événements audio
            if (window.EventManager) {
                window.EventManager.on('audio:playNote', (data) => {
                    this.playNote(data.note, data.duration);
                });
                
                window.EventManager.on('audio:playMetronome', (data) => {
                    this.playMetronomeTick(data.frequency, data.duration);
                });
                
                window.EventManager.on('audio:startMicrophone', () => {
                    this.startMicrophone();
                });
                
                window.EventManager.on('audio:stopMicrophone', () => {
                    this.stopMicrophone();
                });
            }
            
        } catch (error) {
            console.error('❌ Erreur lors de la configuration des événements:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'AudioManager.setupEventListeners' });
            }
        }
    }

    playNote(note, duration = 0.5) {
        try {
            if (!this.isInitialized || !this.instrumentGain) {
                console.warn('⚠️ AudioManager non initialisé pour jouer une note');
                return false;
            }
            
            // Créer un oscillateur pour la note
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            // Configurer l'oscillateur
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(note.frequency || 440, this.audioContext.currentTime);
            
            // Configurer l'enveloppe
            const now = this.audioContext.currentTime;
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(this.instrumentVolume, now + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);
            
            // Connecter
            oscillator.connect(gainNode);
            gainNode.connect(this.instrumentGain);
            
            // Démarrer et arrêter
            oscillator.start(now);
            oscillator.stop(now + duration);
            
            // Émettre l'événement
            if (window.EventManager) {
                window.EventManager.emit('note:played', { note, duration });
            }
            
            return true;
            
        } catch (error) {
            console.error('❌ Erreur lors de la lecture de la note:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { 
                    context: 'AudioManager.playNote',
                    note 
                });
            }
            return false;
        }
    }

    playMetronomeTick(frequency = 800, duration = 0.1) {
        try {
            if (!this.isInitialized || !this.metronomeGain) {
                return false;
            }
            
            // Créer un oscillateur pour le tick
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            // Configurer l'oscillateur
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            
            // Configurer l'enveloppe
            const now = this.audioContext.currentTime;
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(this.metronomeVolume, now + 0.001);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);
            
            // Connecter
            oscillator.connect(gainNode);
            gainNode.connect(this.metronomeGain);
            
            // Démarrer et arrêter
            oscillator.start(now);
            oscillator.stop(now + duration);
            
            // Appeler le callback
            if (this.onMetronomeTick) {
                this.onMetronomeTick();
            }
            
            // Émettre l'événement
            if (window.EventManager) {
                window.EventManager.emit('metronome:tick');
            }
            
            return true;
            
        } catch (error) {
            console.error('❌ Erreur lors de la lecture du métronome:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'AudioManager.playMetronomeTick' });
            }
            return false;
        }
    }

    requestAudioStream(constraints) {
        const mediaDevices = navigator.mediaDevices;
        if (mediaDevices && typeof mediaDevices.getUserMedia === 'function') {
            return mediaDevices.getUserMedia(constraints);
        }

        const legacyGetUserMedia = navigator.getUserMedia
            || navigator.webkitGetUserMedia
            || navigator.mozGetUserMedia;
        if (typeof legacyGetUserMedia !== 'function') {
            return Promise.reject(new Error('Cet appareil ne prend pas en charge la capture du microphone.'));
        }

        return new Promise((resolve, reject) => {
            legacyGetUserMedia.call(navigator, constraints, resolve, reject);
        });
    }

    async startMicrophone({ blackHoleTestInput = false } = {}) {
        let stream = null;
        try {
            if (!this.isInitialized || !this.microphoneGain) {
                return false;
            }

            let audioConstraints = {
                echoCancellation: { ideal: false },
                noiseSuppression: { ideal: false },
                autoGainControl: { ideal: false }
            };

            if (blackHoleTestInput) {
                const permissionStream = await this.requestAudioStream({ audio: true });
                let blackHoleDevice;
                try {
                    const devices = await navigator.mediaDevices.enumerateDevices();
                    blackHoleDevice = devices.find(device =>
                        device.kind === 'audioinput' && device.label.toLowerCase().includes('blackhole')
                    );
                } finally {
                    permissionStream.getTracks().forEach(track => track.stop());
                }

                if (!blackHoleDevice) {
                    throw new Error('BlackHole audio input not found. Check that BlackHole is installed and enabled.');
                }

                audioConstraints = {
                    deviceId: { exact: blackHoleDevice.deviceId },
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                };
                console.info(`🎧 BlackHole test input selected: ${blackHoleDevice.label}`);
            }

            stream = await this.requestAudioStream({
                audio: audioConstraints,
                video: false
            });

            // Créer la source microphone
            this.microphoneSource = this.audioContext.createMediaStreamSource(stream);
            this.microphoneSource.connect(this.microphoneGain);
            this.microphoneStream = stream;

            // Démarrer l'analyse
            this.startMicrophoneAnalysis();

            console.log('✅ Microphone démarré');
            return true;

        } catch (error) {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
            console.error('❌ Erreur lors du démarrage du microphone:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'AudioManager.startMicrophone' });
            }
            return false;
        }
    }

    stopMicrophone() {
        try {
            if (this.microphoneSource) {
                this.microphoneSource.disconnect();
                this.microphoneSource = null;
            }

            if (this.microphoneStream) {
                this.microphoneStream.getTracks().forEach(track => track.stop());
                this.microphoneStream = null;
            }

            // Arrêter l'analyse
            this.stopMicrophoneAnalysis();

            console.log('✅ Microphone arrêté');
            return true;

        } catch (error) {
            console.error('❌ Erreur lors de l\'arrêt du microphone:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'AudioManager.stopMicrophone' });
            }
            return false;
        }
    }

    startMicrophoneAnalysis() {
        try {
            const analyze = () => {
                if (!this.microphoneAnalyzer) return;
                
                const dataArray = new Float32Array(this.microphoneAnalyzer.frequencyBinCount);
                this.microphoneAnalyzer.getFloatFrequencyData(dataArray);
                
                // Émettre les données d'analyse
                if (window.EventManager) {
                    window.EventManager.emit('microphone:analysis', { data: dataArray });
                }
                
                // Programmer la prochaine analyse
                const timer = setTimeout(analyze, 50); // 20 FPS
                this.analysisTimers.add(timer);
            };
            
            analyze();
            
        } catch (error) {
            console.error('❌ Erreur lors du démarrage de l\'analyse microphone:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'AudioManager.startMicrophoneAnalysis' });
            }
        }
    }

    stopMicrophoneAnalysis() {
        this.analysisTimers.forEach(timer => {
            clearTimeout(timer);
        });
        this.analysisTimers.clear();
    }

    setVolume(volume) {
        try {
            this.volume = Math.max(0, Math.min(1, volume));
            if (this.masterGain) {
                this.masterGain.gain.setValueAtTime(this.volume, this.audioContext.currentTime);
            }
            
            if (window.StateManager) {
                window.StateManager.set('audio.volume', this.volume);
            }
            
            if (this.onVolumeChange) {
                this.onVolumeChange('master', this.volume);
            }
            
        } catch (error) {
            console.error('❌ Erreur lors du changement de volume:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'AudioManager.setVolume' });
            }
        }
    }

    setMetronomeVolume(volume) {
        try {
            this.metronomeVolume = Math.max(0, Math.min(1, volume));
            if (this.metronomeGain) {
                this.metronomeGain.gain.setValueAtTime(this.metronomeVolume, this.audioContext.currentTime);
            }
            
            if (window.StateManager) {
                window.StateManager.set('audio.metronomeVolume', this.metronomeVolume);
            }
            
        } catch (error) {
            console.error('❌ Erreur lors du changement de volume métronome:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'AudioManager.setMetronomeVolume' });
            }
        }
    }

    setMicrophoneVolume(volume) {
        try {
            this.microphoneVolume = Math.max(0, Math.min(1, volume));
            if (this.microphoneGain) {
                this.microphoneGain.gain.setValueAtTime(this.microphoneVolume, this.audioContext.currentTime);
            }
            
            if (window.StateManager) {
                window.StateManager.set('audio.microphoneVolume', this.microphoneVolume);
            }
            
        } catch (error) {
            console.error('❌ Erreur lors du changement de volume microphone:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'AudioManager.setMicrophoneVolume' });
            }
        }
    }

    setInstrumentVolume(volume) {
        try {
            this.instrumentVolume = Math.max(0, Math.min(1, volume));
            if (this.instrumentGain) {
                this.instrumentGain.gain.setValueAtTime(this.instrumentVolume, this.audioContext.currentTime);
            }
            
            if (window.StateManager) {
                window.StateManager.set('audio.instrumentVolume', this.instrumentVolume);
            }
            
        } catch (error) {
            console.error('❌ Erreur lors du changement de volume instrument:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'AudioManager.setInstrumentVolume' });
            }
        }
    }

    mute() {
        this.isMuted = true;
        if (this.masterGain) {
            this.masterGain.gain.setValueAtTime(0, this.audioContext.currentTime);
        }
        
        if (window.StateManager) {
            window.StateManager.set('audio.muted', true);
        }
    }

    unmute() {
        this.isMuted = false;
        if (this.masterGain) {
            this.masterGain.gain.setValueAtTime(this.volume, this.audioContext.currentTime);
        }
        
        if (window.StateManager) {
            window.StateManager.set('audio.muted', false);
        }
    }

    getFrequencyData() {
        try {
            if (this.microphoneAnalyzer) {
                const dataArray = new Float32Array(this.microphoneAnalyzer.frequencyBinCount);
                this.microphoneAnalyzer.getFloatFrequencyData(dataArray);
                return dataArray;
            }
            return new Float32Array(128);
        } catch (error) {
            console.error('❌ Erreur lors de la récupération des données de fréquence:', error);
            return new Float32Array(128);
        }
    }

    getStats() {
        return {
            isInitialized: this.isInitialized,
            isPlaying: this.isPlaying,
            isMuted: this.isMuted,
            volume: this.volume,
            metronomeVolume: this.metronomeVolume,
            microphoneVolume: this.microphoneVolume,
            instrumentVolume: this.instrumentVolume,
            sampleRate: this.audioContext ? this.audioContext.sampleRate : 0,
            activeTimers: this.analysisTimers.size
        };
    }

    setDebugMode(enabled) {
        this.debugMode = enabled;
        console.log(`🎵 Mode debug AudioManager: ${enabled ? 'activé' : 'désactivé'}`);
    }

    cleanup() {
        try {
            // Arrêter le microphone
            this.stopMicrophone();
            
            // Nettoyer les timers
            this.analysisTimers.forEach(timer => {
                clearTimeout(timer);
            });
            this.analysisTimers.clear();
            
            // Fermer le contexte audio
            if (this.audioContext && this.audioContext.state !== 'closed') {
                this.audioContext.close();
            }
            
            // Réinitialiser les variables
            this.isInitialized = false;
            this.isPlaying = false;
            
            console.log('🧹 AudioManager nettoyé');
            
        } catch (error) {
            console.error('❌ Erreur lors du nettoyage de AudioManager:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'AudioManager.cleanup' });
            }
        }
    }
}

// Installation globale
window.AudioManager = new AudioManager();
window.initAudioManager = () => AudioManager.initialize();
window.getAudioStats = () => AudioManager.getStats();
window.setAudioDebugMode = (enabled) => AudioManager.setDebugMode(enabled);

// Méthodes de compatibilité avec l'ancien code
window.AMP = {
    ...window.AMP, // Préserver les méthodes existantes
    playNote: (note) => AudioManager.playNote(note),
    playMetronomeTick: (freq, duration) => AudioManager.playMetronomeTick(freq, duration),
    startMicrophone: () => AudioManager.startMicrophone(),
    stopMicrophone: () => AudioManager.stopMicrophone(),
    setVolume: (volume) => AudioManager.setVolume(volume),
    getFrequencyData: () => AudioManager.getFrequencyData()
};

console.log('✅ AudioManager installé globalement'); 