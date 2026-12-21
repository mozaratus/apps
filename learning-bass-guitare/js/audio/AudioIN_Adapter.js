/**
 * AudioIN_Adapter - Adaptateur pour maintenir la compatibilité
 * avec l'ancien système AudioIN tout en utilisant le nouveau AudioManager
 */

// Instance globale du nouveau AudioManager
let audioManager = null;

// Variables pour maintenir la compatibilité avec l'ancien système
const AudioIN_Adapter = {
    frequencyBins: null,
    analyserNode: null,
    microphone_stream: null,
    bufferLength: null,
    freq_actu: null,
    audioContext: null,
    BUFF_SIZE_Hz: 16384,
    SAMPLE_RATE: 44100,
    rate: 44100 / 16384,
    audioActif_b: false,
    dbAmpCut: -40,
    volumeIn: 0.01,
    volumeOut: 8,
    gain_node: null,
    ok_b: false,
    affAlertOut: 0,
    _isStarting: false, // garde anti-start simultanés
    _isStopping: false, // garde anti-stop simultanés
    _monitorRafId: null, // boucle de monitoring légère
    
    /**
     * Initialisation - maintient la compatibilité
     */
    init: function() {
        this.audioActif_b = false;
        this.ok_b = false;
        this._isStarting = false;
        this._isStopping = false;
        
        // Création de l'instance AudioManager seulement si disponible
        if (!audioManager && typeof AudioManager !== 'undefined') {
            try {
                audioManager = new AudioManager();
                
                // Configuration des callbacks
                audioManager.onFrequencyDetected = (frequencyInfo) => {
                    this.freq_actu = {
                        freq: frequencyInfo.frequency,
                        amplitude: frequencyInfo.amplitude
                    };
                    
                    // Mise à jour des variables de compatibilité
                    this.frequencyBins = new Uint8Array(this.bufferLength || 8192);
                    this.analyserNode = audioManager.analyserNode;
                    this.microphone_stream = audioManager.microphoneStream;
                    this.audioContext = audioManager.audioContext;
                    this.gain_node = audioManager.gainNode;
                    
                    // Appel de la logique existante
                    this.processFrequencyData();
                };
                
                audioManager.onNoteDetected = (noteInfo) => {
                    // Mise à jour des variables Manche pour compatibilité
                    if (window.Manche) {
                        Manche.noteJouee = noteInfo.name;
                        Manche.freq_jouee = Math.floor(noteInfo.frequency);
                        
                        // Ajout à l'historique des notes jouées
                        if (!Manche.noteJouee_arr) Manche.noteJouee_arr = [];
                        Manche.noteJouee_arr.push({
                            note: noteInfo.name,
                            freq: Manche.freq_jouee
                        });
                    }
                    
                    // Mise à jour de l'affichage
                    this.updateDisplay(noteInfo);
                };
                
                audioManager.onError = (error) => {
                    console.error('Erreur AudioManager:', error);
                    this.ok_b = false;
                    this.audioActif_b = false;
                };
                
                console.log('✅ AudioManager initialisé avec succès');
            } catch (error) {
                console.error('❌ Erreur lors de l\'initialisation AudioManager:', error);
                audioManager = null;
            }
        } else if (typeof AudioManager === 'undefined') {
            console.warn('⚠️ AudioManager non disponible - mode simulation activé');
        }
    },
    
    /**
     * Traitement des données de fréquence - logique existante
     */
    processFrequencyData: function() {
        if (!this.freq_actu) return;
        
        // Recherche de la fréquence de référence (logique existante)
        let pasT_b = 0;
        let nn = 5;
        let freq0 = -1;
        
        if (window.Manche && window.Manche.freq_all_arr000) {
            while (!pasT_b) {
                if (Manche.freq_all_arr000[nn - 1] < this.freq_actu.freq && 
                    this.freq_actu.freq <= Manche.freq_all_arr000[nn]) {
                    pasT_b = 1;
                }
                nn++;
                if (nn >= Manche.freq_all_arr000.length - 1) {
                    pasT_b = 10;
                }
            }
            
            // Récupération de la fréquence de référence
            if (pasT_b === 1) {
                if (Manche.noteStrings[(nn % 12)] === Manche.noteJouee) {
                    freq0 = Manche.freq_all_arr000[nn];
                } else {
                    freq0 = Manche.freq_all_arr000[nn - 1];
                }
            }
        }
        
        // Mise à jour de l'affichage
        this.updateDisplay({
            name: Manche.noteJouee,
            frequency: this.freq_actu.freq,
            referenceFreq: freq0
        });
    },
    
    /**
     * Mise à jour de l'affichage
     */
    updateDisplay: function(noteInfo) {
        // Mise à jour de l'affichage principal
        if (window.affGrosseNotejouee_sec) {
            affGrosseNotejouee_sec.style.opacity = "1";
        }
        
        // Mise à jour du diapason
        if (window.Diapa) {
            let html = Math.floor(noteInfo.frequency || 0) + "Hz<br />" + (noteInfo.name || "?");
            
            // Ajouter la fréquence de référence si disponible
            if (noteInfo.referenceFreq && noteInfo.referenceFreq > 0) {
                html += "<br />(" + noteInfo.referenceFreq + "Hz)";
            }
            
            Diapa.updateAffNote(html);
        }
        
        // Mise à jour de l'interface
        if (window.Ihm_glob && window.Ihm_glob.btnPlay && window.Ihm_glob.btnPlay.classList) {
            Ihm_glob.btnPlay.classList.add('shdowRed');
        }
    },
    
    /**
     * On/Off - maintient la compatibilité
     */
    onOff: function() {
        if (!this.audioActif_b) {
            this.on();
        } else {
            if (this.ok_b) {
                this.off();
            }
        }
    },

    isLocalBlackHoleTestMode: function() {
        const hostname = window.location.hostname;
        const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';
        return isLocalhost && new URLSearchParams(window.location.search).get('audioInput') === 'blackhole';
    },

    requestMicrophonePermission: function() {
        if (!window.cordova || window.cordova.platformId !== 'android') {
            return Promise.resolve();
        }

        const permissions = window.cordova.plugins && window.cordova.plugins.permissions;
        if (!permissions || typeof permissions.checkPermission !== 'function') {
            return Promise.reject(new Error('Le service de permission du microphone Android est indisponible.'));
        }

        const recordAudioPermission = permissions.RECORD_AUDIO || 'android.permission.RECORD_AUDIO';
        return new Promise((resolve, reject) => {
            permissions.checkPermission(recordAudioPermission, status => {
                if (status && status.hasPermission) {
                    resolve();
                    return;
                }

                permissions.requestPermission(recordAudioPermission, requestStatus => {
                    if (requestStatus && requestStatus.hasPermission) {
                        resolve();
                    } else {
                        reject(new Error('La permission d’accès au microphone a été refusée.'));
                    }
                }, reject);
            }, reject);
        });
    },
    
    /**
     * Démarrage - utilise le nouveau AudioManager
     */
    on: async function() {
        if (this._isStarting || this.audioActif_b) return this.ok_b; // garde anti-rentrées
        this._isStarting = true;
        let blackHoleTestInput = false;
        try {
            const audioManager = window.AudioManager;
            let audioManagerReady = Promise.resolve(!!audioManager);

            if (audioManager && !audioManager.isInitialized) {
                const initializeAudioManager = typeof audioManager.initialize === 'function'
                    ? () => audioManager.initialize()
                    : typeof window.initAudioManager === 'function'
                        ? () => window.initAudioManager()
                        : null;

                audioManagerReady = initializeAudioManager
                    ? Promise.resolve(initializeAudioManager()).then(async initialized => {
                        if (initialized === false) return false;
                        if (audioManager.audioContext?.state === 'suspended') {
                            await audioManager.audioContext.resume();
                        }
                        return true;
                    }).catch(error => {
                        console.warn('⚠️ Échec initialisation AudioManager:', error);
                        return false;
                    })
                    : Promise.resolve(false);
            } else if (audioManager?.audioContext?.state === 'suspended') {
                audioManagerReady = Promise.resolve(audioManager.audioContext.resume())
                    .then(() => true)
                    .catch(error => {
                        console.warn('⚠️ Échec de reprise AudioContext:', error);
                        return false;
                    });
            }

            const [audioReady] = await Promise.all([
                audioManagerReady,
                this.requestMicrophonePermission()
            ]);
            if (!audioReady) {
                throw new Error('Impossible d’initialiser le moteur audio de l’application.');
            }

            blackHoleTestInput = this.isLocalBlackHoleTestMode();
            // Préférer AudioManager s'il est présent
            if (audioManager) {
                // Démarrer le microphone via AudioManager
                if (typeof audioManager.startMicrophone === 'function') {
                    const ok = await audioManager.startMicrophone({ blackHoleTestInput });
                    if (ok) {
                        // Raccorder les références d'analyse pour compatibilité
                        this.analyserNode = audioManager.microphoneAnalyzer || null;
                        // Analyseur dédié à la mesure de la note (l'autre, 256 points,
                        // sert au vumètre et ne suffit pas pour les notes graves).
                        this.branchePitchAnalyser(audioManager);
                        this.audioContext = audioManager.audioContext || null;
                        this.microphone_stream = audioManager.microphoneStream || null;
                        this.ok_b = true;
                        this.audioActif_b = true;
                        console.log(blackHoleTestInput
                            ? '✅ AudioIN connecté à BlackHole'
                            : '✅ AudioIN connecté au microphone AudioManager');
                        // Démarrer un monitoring léger pour mettre à jour Manche.noteJouee / freq_jouee
                        this.startLightMonitor();
                        return true;
                    }
                }
            }

            if (blackHoleTestInput) {
                const message = 'Impossible d’activer l’entrée BlackHole. Vérifie que BlackHole est installé, que le navigateur y a accès et consulte la console.';
                throw new Error(message);
            }

            throw new Error('Impossible de démarrer la capture du microphone.');
        } catch (error) {
            console.error('Erreur lors du démarrage audio:', error);
            this.ok_b = false;
            this.audioActif_b = false;
            this.analyserNode = null;
            this.microphone_stream = null;
            // Expliquer comment autoriser le micro (défini dans AudioIN.js, une fois par session)
            if (typeof this.afficheAideMicro === 'function') this.afficheAideMicro();
            return false;
        } finally {
            this._isStarting = false;
        }
    },
    
    /**
     * Arrêt - utilise le nouveau AudioManager
     */
    off: function() {
        if (this._isStopping || !this.audioActif_b) return;
        this._isStopping = true;
        try {
            if (this.audioActif_b) {
                this.audioActif_b = false;
                this.ok_b = false;
                
                if (typeof window.AudioManager !== 'undefined' && window.AudioManager && typeof window.AudioManager.stop === 'function') {
                    window.AudioManager.stop();
                } else if (typeof window.AudioManager !== 'undefined' && window.AudioManager && typeof window.AudioManager.stopAudio === 'function') {
                    window.AudioManager.stopAudio();
                } else if (typeof window.AudioManager !== 'undefined' && window.AudioManager && typeof window.AudioManager.stopMicrophone === 'function') {
                    window.AudioManager.stopMicrophone();
                }
                // Arrêter le monitoring léger
                this.stopLightMonitor();
                this.microphone_stream = null;
            }
        } finally {
            this._isStopping = false;
        }
    },
    
    /**
     * Fonctions de compatibilité pour les calculs de fréquence
     */
    branchePitchAnalyser: function(audioManager) {
        try {
            const ctx = audioManager && audioManager.audioContext;
            const source = audioManager && audioManager.microphoneSource;
            if (!ctx || !source || typeof PitchDetect === 'undefined') return;
            if (this.pitchAnalyser && this.pitchAnalyser.context === ctx) {
                try { source.connect(this.pitchAnalyser); } catch (_e) {}
                return;
            }
            const an = ctx.createAnalyser();
            an.fftSize = 4096;               // ≈ 85 ms : assez pour 2 périodes du Si grave (31 Hz)
            an.smoothingTimeConstant = 0;
            source.connect(an);
            this.pitchAnalyser = an;
            this.pitchBuffer = new Float32Array(an.fftSize);
            this.rate = ctx.sampleRate / an.fftSize;
        } catch (e) {
            console.warn('⚠️ Analyseur de note indisponible :', e);
            this.pitchAnalyser = null;
        }
    },

    /**
     * Mesure de la note jouée (YIN, voir js/audio/pitch-detect.js).
     * amplitude = niveau du signal en dB (0 = maximum, -60 ≈ très faible).
     */
    mesureNote: function() {
        const an = this.pitchAnalyser;
        if (!an || typeof PitchDetect === 'undefined') return null;
        an.getFloatTimeDomainData(this.pitchBuffer);
        const r = PitchDetect.detect(this.pitchBuffer, an.context.sampleRate);
        return { freq: r.freq || 0, amplitude: r.rmsDb, clarity: r.clarity };
    },

    calculateHertz: function() {
        // Nouvelle mesure (fiable sur les notes graves) quand elle est disponible
        const mesure = this.mesureNote();
        if (mesure) return mesure;
        // Si on a un analyser valide (AudioIN ou AudioManager), calculer localement
        try {
            let analyser = this.analyserNode || (window.AudioManager && window.AudioManager.microphoneAnalyzer) || null;
            if (!analyser) return { freq: 0, amplitude: -Infinity };
            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Float32Array(bufferLength);
            analyser.getFloatFrequencyData(dataArray);
            // Utiliser d'abord HPS si disponible (meilleure fondamentale)
            if (window.AudioIN && typeof window.AudioIN.calculateHertzHPS === 'function') {
                const info = window.AudioIN.calculateHertzHPS(dataArray);
                if (info && info.freq > 0) return info;
            }
            // Sinon, interpolation parabolique autour du pic en dB
            let maxIndex = 1;
            let maxValue = dataArray[1] || -Infinity;
            for (let i = 2; i < dataArray.length - 1; i++) {
                if (dataArray[i] > maxValue) {
                    maxValue = dataArray[i];
                    maxIndex = i;
                }
            }
            const y_m1 = dataArray[maxIndex - 1];
            const y_0  = dataArray[maxIndex];
            const y_p1 = dataArray[maxIndex + 1];
            const denom = (2 * (2 * y_0 - y_m1 - y_p1));
            let delta = 0;
            if (denom !== 0) {
                delta = (y_p1 - y_m1) / denom;
                if (!isFinite(delta)) delta = 0;
            }
            const sampleRate = (window.AudioManager && window.AudioManager.audioContext) ? window.AudioManager.audioContext.sampleRate : 44100;
            const fftSize = (analyser.fftSize && analyser.fftSize) || (bufferLength * 2);
            const refinedIndex = maxIndex + delta;
            const frequency = (refinedIndex * sampleRate) / fftSize;
            return { freq: frequency, amplitude: y_0 };
        } catch (e) {
            console.warn('⚠️ calculateHertz local échoué:', e.message);
            return { freq: 0, amplitude: -Infinity };
        }
    },
    
    /**
     * Monitoring léger: met à jour Manche.noteJouee / freq_jouee à partir de l'analyser
     */
    startLightMonitor: function() {
        if (!this.analyserNode || this._monitorRafId) return;
        const loop = () => {
            try {
                if (!this.analyserNode || !this.audioActif_b) {
                    this._monitorRafId = null;
                    return;
                }
                const info = this.calculateHertz();
                const freq = info && info.freq ? info.freq : 0;
                const amp = info && (typeof info.amplitude === 'number') ? info.amplitude : -Infinity;
                // Rien de net (silence, bruit) : on l'indique, au lieu de garder la dernière note
                // indéfiniment (elle était comptée comme « jouée » pendant les silences).
                if (this.pitchAnalyser && (!freq || amp < -70)) {
                    this.freq_actu = { freq: 0, amplitude: amp, t: Date.now() };
                }
                // Seuils prudents
                if (amp > -100 && freq > 28 && freq < 2000 && (!this.pitchAnalyser || amp >= -70)) {
                    // Mettre à jour compatibilité
                    this.freq_actu = { freq: freq, amplitude: amp, t: Date.now() };
                    if (window.Manche) {
                        const noteInfo = (window.AudioManager && typeof window.AudioManager.frequencyToNote === 'function')
                            ? window.AudioManager.frequencyToNote(freq)
                            : { name: this.frequencyToNoteLocal(freq), noteNumber: -1 };
                        Manche.noteJouee = noteInfo.name || this.frequencyToNoteLocal(freq);
                        Manche.freq_jouee = Math.round(freq);
                        if (!Manche.noteJouee_arr) Manche.noteJouee_arr = [];
                        Manche.noteJouee_arr.push({ note: Manche.noteJouee, freq: Manche.freq_jouee, timestamp: Date.now() });
                    }
                }
            } catch (e) {
                // ignorer erreurs sporadiques
            }
            this._monitorRafId = window.requestAnimationFrame(loop);
        };
        this._monitorRafId = window.requestAnimationFrame(loop);
    },
    
    stopLightMonitor: function() {
        if (this._monitorRafId) {
            try { window.cancelAnimationFrame(this._monitorRafId); } catch(_e) {}
            this._monitorRafId = null;
        }
    },
    
    // Fallback local simple si AudioManager.frequencyToNote n'est pas dispo
    frequencyToNoteLocal: function(frequency) {
        const A4 = window.LS_REF_A4 || 440; // La de référence (440 ou 432 Hz)
        const A4_INDEX = 69;
        if (!frequency || frequency <= 0) return '--';
        const noteNumber = Math.round(12 * Math.log2(frequency / A4) + A4_INDEX);
        const noteNames = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
        const noteIndex = ((noteNumber % 12) + 12) % 12;
        const octave = Math.floor(noteNumber / 12) - 1;
        return noteNames[noteIndex] + octave;
    },
    
    noteFromPitch: function(frequency) {
        // Cette fonction n'est plus utilisée directement mais maintenue pour compatibilité
        if (audioManager) {
            const noteInfo = audioManager.frequencyToNote(frequency);
            return {
                nom: noteInfo.name,
                num: noteInfo.noteNumber
            };
        }
        return { nom: "?", num: -1 };
    },
    
    /**
     * Démarrer le monitoring des notes avec le microphone réel
     */
    startNoteMonitoring: function() {
        if (!this.audioActif_b) return;
        
        console.log('🎵 Démarrage monitoring des notes...');
        
        // Utiliser le microphone fix pour obtenir les données audio
        if (typeof microphoneFix !== 'undefined' && microphoneFix && microphoneFix.isInitialized) {
            this.noteMonitoringInterval = setInterval(() => {
                try {
                    if (microphoneFix && microphoneFix.analyser) {
                        const frequencyData = new Uint8Array(microphoneFix.analyser.frequencyBinCount);
                        microphoneFix.analyser.getByteFrequencyData(frequencyData);
                        
                        // Calculer la fréquence dominante
                        const dominantFrequency = this.calculateDominantFrequency(frequencyData);
                        
                        if (dominantFrequency > 0) {
                            // Convertir en note
                            const noteInfo = this.frequencyToNote(dominantFrequency);
                            
                            // Mettre à jour Manche.noteJouee
                            if (Manche) {
                                Manche.noteJouee = noteInfo.name;
                                Manche.freq_jouee = dominantFrequency;
                                
                                // Ajouter à l'historique
                                if (!Manche.noteJouee_arr) {
                                    Manche.noteJouee_arr = [];
                                }
                                Manche.noteJouee_arr.push({
                                    note: noteInfo.name,
                                    freq: dominantFrequency,
                                    timestamp: Date.now()
                                });
                                
                                // Mettre à jour l'affichage via Diapa
                                if (typeof Diapa !== 'undefined' && Diapa.updateAffNote) {
                                    const html = Math.floor(dominantFrequency) + "Hz<br />" + noteInfo.name;
                                    Diapa.updateAffNote(html);
                                }
                                
                                console.log(`🎵 Note détectée: ${noteInfo.name} (${dominantFrequency}Hz)`);
                            }
                        }
                    }
                } catch (error) {
                    console.warn('⚠️ Erreur monitoring notes:', error);
                }
            }, 100); // Vérification toutes les 100ms
        } else {
            console.warn('⚠️ Microphone fix non disponible pour le monitoring des notes');
        }
    },
    
    /**
     * Calculer la fréquence dominante
     */
    calculateDominantFrequency: function(frequencyData) {
        let maxIndex = 0;
        let maxValue = 0;
        
        for (let i = 0; i < frequencyData.length; i++) {
            if (frequencyData[i] > maxValue) {
                maxValue = frequencyData[i];
                maxIndex = i;
            }
        }
        
        // Convertir l'index en fréquence (approximatif)
        const sampleRate = 44100;
        const frequency = (maxIndex * sampleRate) / (2 * frequencyData.length);
        
        // Filtrer les fréquences trop basses ou trop hautes
        if (frequency < 80 || frequency > 1000) {
            return 0;
        }
        
        return frequency;
    },
    
    /**
     * Convertir une fréquence en note
     */
    frequencyToNote: function(frequency) {
        const A4 = window.LS_REF_A4 || 440; // La de référence (440 ou 432 Hz)
        const A4_INDEX = 69;
        
        if (frequency <= 0) {
            return { name: "", noteNumber: -1 };
        }
        
        const noteNumber = Math.round(12 * Math.log2(frequency / A4)) + A4_INDEX;
        const noteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
        const noteName = noteNames[noteNumber % 12];
        const octave = Math.floor(noteNumber / 12) - 1;
        
        return {
            name: noteName + octave,
            noteNumber: noteNumber
        };
    }
};

// Export pour compatibilité: fusionner dans window.AudioIN s'il existe déjà,
// sinon créer l'objet.
window.AudioIN = Object.assign(window.AudioIN || {}, AudioIN_Adapter);