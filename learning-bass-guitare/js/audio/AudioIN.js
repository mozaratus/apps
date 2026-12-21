/**
 * Allume et éteind le micro
 * 
 * Récupère le fréquence jouée, ou la note correspondante.
 * 
 */

function AudioIN() {
    var frequences_arr_ref = [];

}

AudioIN.frequencyBins = null;
AudioIN.analyserNode = null;
AudioIN.microphone_stream = null;
AudioIN.bufferLength = null;
// jouée en ce moment
AudioIN.freq_actu = null;

AudioIN.audioContext = null;

AudioIN.BUFF_SIZE_Hz = 16384;
// (2048: 19-20Hz d'écart)  (4096: 11Hz d'écart)   (8192 : 5-6Hz d'écart)  (16384(maxi) : 2-3Hz d'écart)  
AudioIN.SAMPLE_RATE = 44100;
AudioIN.rate = (AudioIN.SAMPLE_RATE / AudioIN.BUFF_SIZE_Hz); // /2

AudioIN.audioActif_b = false;
AudioIN.dbAmpCut = -40;
// micro
AudioIN.volumeIn = .01;
// mp3
AudioIN.volumeOut = 0.5; // 0..1 (était 8, incohérent avec le slider)
AudioIN.gain_node = null;
//
AudioIN.ok_b = false;
AudioIN.affAlertOut = 0;
// Mode de détection (héritage LS_OLD par défaut)
AudioIN.useLegacyPitchDetection = true;
// Forcer le pipeline EXACT LS_OLD (temporaire)
AudioIN.strictLegacyMode = true;
// Debug console: log des fréquences (réduit par défaut)
AudioIN.debugLogFreq = false;
AudioIN._lastLogMs = 0;
AudioIN._lastLogFreq = 0;

AudioIN._logFreq = function(source, freq){
    if (!AudioIN.debugLogFreq) return;
    const now = performance && performance.now ? performance.now() : Date.now();
    // Throttle à ~30 Hz et éviter les logs identiques
    if (now - AudioIN._lastLogMs > 33 && Math.abs(freq - AudioIN._lastLogFreq) > 0.1) {
        console.log(`[PITCH:${source}] ${freq.toFixed(2)} Hz`);
        AudioIN._lastLogMs = now;
        AudioIN._lastLogFreq = freq;
    }
};
// Lissage de la fréquence détectée
AudioIN.pitchHistory = [];
AudioIN.smoothingWindow = 5; // taille fenêtre médiane

AudioIN._smoothFrequency = function(newFreq) {
    if (!newFreq || !isFinite(newFreq)) return 0;
    AudioIN.pitchHistory.push(newFreq);
    if (AudioIN.pitchHistory.length > AudioIN.smoothingWindow) {
        AudioIN.pitchHistory.shift();
    }
    const arr = AudioIN.pitchHistory.slice().sort((a,b)=>a-b);
    const mid = Math.floor(arr.length/2);
    return arr.length % 2 ? arr[mid] : (arr[mid-1] + arr[mid]) / 2;
};

//-----------------------------------------------------------------

// --------- Detect if WebAudio API are supported
var webAudio = {
    isSupported: false,
    isCreateMediaStreamSourceSupported: false
};

['AudioContext', 'webkitAudioContext', 'mozAudioContext', 'msAudioContext'].forEach(function (item) {
    if (webAudio.isSupported) {
        return;
    }

    if (item in window) {
        webAudio.isSupported = true;

        if (window[item] && 'createMediaStreamSource' in window[item].prototype) {
            webAudio.isCreateMediaStreamSourceSupported = true;
        }
    }
});
//------------------------------------------------------------------

var AudioContext = window.AudioContext // Default
    || window.webkitAudioContext // Safari and old versions of Chrome
    || false;

/**
 * 
 * Contient toutes les propriétées qui peuvent être changées via l'interface
 * ou qui doivent réinitialisées.
 * 
 */
AudioIN.init = function () {
    AudioIN.audioActif_b = false;
};

/**
 * 
 * On/Off sur l'entrée audio en fonction du booleen AudioIN.audioActif_b
 * on/Off sur l'Ihm_audio
 * 
 */
AudioIN.onOff = function () {
    if (!AudioIN.audioActif_b) {
        AudioIN.on();
    } else {
        if (AudioIN.ok_b) {
            AudioIN.off();
        }
    }
}


/**
 * 
 */
/**
 * Explique à l'utilisateur, une fois par session, comment autoriser le micro
 * quand getUserMedia échoue (permission refusée, pas de micro…).
 * Textes : errors.microphoneHelpTitle / microphoneHelpText / microphoneHelpOk (js/utils/textes.js).
 */
AudioIN.aideMicroAffichee_b = false;
AudioIN.afficheAideMicro = function () {
    if (AudioIN.aideMicroAffichee_b || !document.body) return;
    var lm = window.LanguageManager;
    if (!lm || typeof lm.get !== 'function') return;
    var titre = lm.get('microphoneHelpTitle', 'errors');
    var texte = lm.get('microphoneHelpText', 'errors');
    var ok = lm.get('microphoneHelpOk', 'errors');
    if (!titre || !texte || !ok) return;
    AudioIN.aideMicroAffichee_b = true;

    var fond = document.createElement('div');
    fond.className = 'aide-micro-fond';
    var boite = document.createElement('div');
    boite.className = 'aide-micro-boite';
    boite.setAttribute('role', 'alertdialog');
    var h = document.createElement('h3');
    h.textContent = titre;
    var p = document.createElement('p');
    p.textContent = texte;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'aide-micro-ok';
    btn.textContent = ok;
    btn.addEventListener('click', function () { if (fond.parentNode) fond.parentNode.removeChild(fond); });
    boite.append(h, p, btn);
    fond.appendChild(boite);
    document.body.appendChild(fond);
};

AudioIN.on = async function () {
    console.log('🎤 AudioIN.on() appelé');

    // Déjà actif et fonctionnel
    if (AudioIN.audioActif_b && AudioIN.ok_b && AudioIN.analyserNode && AudioIN.microphone_stream) {
        console.log('🎤 AudioIN déjà actif');
        return;
    }

    // Nettoyer un éventuel état partiel avant de relancer
    try {
        if (AudioIN.microphone_stream && typeof AudioIN.microphone_stream.getTracks === 'function') {
            AudioIN.microphone_stream.getTracks().forEach(function (t) { try { t.stop(); } catch (_e) {} });
        }
    } catch (_e) {}
    AudioIN.microphone_stream = null;
    AudioIN.analyserNode = null;

    AudioIN.audioActif_b = true;
    console.log('🎤 AudioIN.audioActif_b mis à true');
    affGrosseNotejouee_sec.style.opacity = "1";
    Ihm_glob.btnPlay.classList.add('shdowRed');

    // Initialiser le microphone via l'ancien système
    try {
        console.log('🎤 Tentative d\'initialisation AudioIN...');
        
        // latencyHint: 'interactive','playback'
        AudioContext = window.AudioContext // Default
            || window.webkitAudioContext // Safari and old versions of Chrome
            || false;

        if (AudioContext) {
            if (!AudioIN.audioContext || AudioIN.audioContext.state === 'closed') {
                AudioIN.audioContext = new AudioContext({ latencyHint: 0.002 });
            } else if (AudioIN.audioContext.state === 'suspended') {
                try { await AudioIN.audioContext.resume(); } catch (_e) {}
            }
            console.log('✅ AudioContext prêt');
        } else {
            AudioIN.ok_b = false;
            AudioIN.audioActif_b = false;
            console.warn("⚠️ Web Audio API non supportée par ce navigateur");
            return;
        }

        AudioIN.gain_node = null;
    var constraints = { 
        audio: {
            channelCount: 1,
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
        }, 
        video: false 
    };

        console.log('🎤 Demande getUserMedia...');
        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        console.log('✅ getUserMedia réussi');
        
        start_microphone(mediaStream);
        AudioIN.ok_b = true;
        console.log('✅ AudioIN initialisé avec succès');
    } catch (e) {
        console.error('❌ Erreur AudioIN.on():', e);
        AudioIN.ok_b = false;
        AudioIN.audioActif_b = false;
        AudioIN.microphone_stream = null;
        AudioIN.analyserNode = null;
        try { if (Ihm_glob && Ihm_glob.btnPlay) Ihm_glob.btnPlay.classList.remove('shdowRed'); } catch (_e) {}
        try { if (typeof affGrosseNotejouee_sec !== 'undefined' && affGrosseNotejouee_sec) affGrosseNotejouee_sec.style.opacity = ".21"; } catch (_e) {}
        AudioIN.afficheAideMicro();
        throw e;
    }
    function start_microphone(mediaS) {
        console.log('🎤 start_microphone() appelé');

        AudioIN.gain_node = AudioIN.audioContext.createGain();
        // NE PAS connecter à destination pour éviter le feedback microphone → haut-parleurs
        // AudioIN.gain_node.connect(AudioIN.audioContext.destination);

        // volume micro
        AudioIN.gain_node.gain.value = AudioIN.volumeIn;

        //
        AudioIN.microphone_stream = AudioIN.audioContext.createMediaStreamSource(mediaS);
        console.log('✅ MediaStreamSource créé');
        
        // --- setup FFT (version moderne sans ScriptProcessor)
        AudioIN.analyserNode = AudioIN.audioContext.createAnalyser();
        AudioIN.analyserNode.smoothingTimeConstant = 0.0;
        AudioIN.analyserNode.minDecibels = -120;
        AudioIN.analyserNode.maxDecibels = -10;
        AudioIN.analyserNode.fftSize = AudioIN.BUFF_SIZE_Hz;
        AudioIN.bufferLength = AudioIN.analyserNode.frequencyBinCount;

        // Connecter le microphone à l'analyseur (pour l'analyse)
        AudioIN.microphone_stream.connect(AudioIN.analyserNode);
        
        // Connecter le microphone au gain (pour le contrôle du volume, sans destination)
        AudioIN.microphone_stream.connect(AudioIN.gain_node);

        //-------------------------------------------------------
        // Fonction de traitement audio (mode strict hérité LS_OLD ou moderne)
        function processAudio() {
            if (AudioIN.audioActif_b && AudioIN.analyserNode) {
                if (AudioIN.strictLegacyMode) {
                    // ----- LS_OLD EXACT -----
                    // tableau d'entier non signé sur 8 bits.
                    AudioIN.frequencyBins = new Uint8Array(AudioIN.bufferLength);
                    // crée le tableau AudioIN.frequencyBins
                    AudioIN.analyserNode.getByteTimeDomainData(AudioIN.frequencyBins);
                    // création et convertion : tableau des freq, à analyser pour trouver la freq jouée.
                    frequences_arr_ref = new Float32Array(AudioIN.frequencyBins);
                    AudioIN.analyserNode.getFloatFrequencyData(frequences_arr_ref);
                    // Essayer HPS pour privilégier la fondamentale; fallback legacy si échec
                    let freqInfo = AudioIN.calculateHertzHPS(frequences_arr_ref);
                    if (!freqInfo || !freqInfo.freq) {
                        freqInfo = AudioIN.calculateHertzLegacy(frequences_arr_ref);
                    }
                    
                    // CORRECTION : Vérifier si la fréquence est suspecte (95Hz constant)
                    if (freqInfo && freqInfo.freq) {
                        const freq = freqInfo.freq;
                        const amplitude = freqInfo.amplitude;
                        
                        // Filtrer les fréquences suspectes (95Hz ± 2Hz avec amplitude faible)
                        if (Math.abs(freq - 95) < 2 && amplitude < -50) {
                            console.log('⚠️ Fréquence suspecte détectée:', freq, 'Hz, amplitude:', amplitude, '- ignorée');
                            freqInfo = { freq: 0, amplitude: -Infinity };
                        }
                    }
                    
                    AudioIN.freq_actu = freqInfo;

                    // Publier directement la fréquence mesurée
                    const freqLegacy = Math.max(0, AudioIN.freq_actu.freq || 0);
                    const freqStr = freqLegacy ? freqLegacy.toFixed(2) + " Hz" : "--";
                    Diapa.updateAffNote(freqStr);
                    AudioIN._logFreq('LEGACY', freqLegacy);

                    // Mettre à jour Manche pour compat
                    let recup = AudioIN.noteFromPitch(freqLegacy);
                    Manche.noteJouee = recup.nom;
                    Manche.freq_jouee = Math.floor(freqLegacy);

                    // Historique minimal
                    Manche.noteJouee_arr.push({ "note": Manche.noteJouee, "freq": Manche.freq_jouee });
                    return; // ne pas exécuter la voie moderne
                }
                // Récupérer les données temporelles en float pour YIN
                const sampleRate = AudioIN.audioContext ? AudioIN.audioContext.sampleRate : AudioIN.SAMPLE_RATE;
        const timeDomain = new Float32Array(AudioIN.bufferLength);
        AudioIN.analyserNode.getFloatTimeDomainData(timeDomain);

                // Détection prioritaire: YIN (meilleure sensibilité monophonique)
                let rawFreq = 0;
                let rms = 0;
                const yin = AudioIN.detectPitchYIN(timeDomain, sampleRate);
                if (yin && yin.freq > 0) {
                    rawFreq = yin.freq;
                    rms = yin.rms || 0;
                } else {
                    // Fallback FFT avec interpolation parabolique autour du pic
                    const freqData = new Float32Array(AudioIN.bufferLength);
                    AudioIN.analyserNode.getFloatFrequencyData(freqData);
                    const res = AudioIN.detectPitchFFT(freqData, sampleRate, AudioIN.analyserNode.fftSize);
                    rawFreq = res.freq || 0;
                }

                // Lissage médian avec détection de saut (ne pas lisser si changement > 60 cents)
                let smoothed = rawFreq;
                const last = AudioIN.pitchHistory.length ? AudioIN.pitchHistory[AudioIN.pitchHistory.length - 1] : 0;
                if (last > 0 && rawFreq > 0) {
                    const cents = 1200 * Math.log2(rawFreq / last);
                    if (Math.abs(cents) > 60) {
                        // saut notable: réinitialiser l'historique pour réactivité
                        AudioIN.pitchHistory = [rawFreq];
                    } else {
                        smoothed = AudioIN._smoothFrequency(rawFreq);
                    }
                } else {
                    smoothed = AudioIN._smoothFrequency(rawFreq);
                }
                const amplitudeDb = rms > 0 ? (20 * Math.log10(Math.max(rms, 1e-6))) : -60;
                AudioIN.freq_actu = { freq: smoothed, amplitude: amplitudeDb.toFixed(2) };
                console.log('🎵 AudioIN.freq_actu mis à jour:', AudioIN.freq_actu);
                AudioIN._logFreq(yin && yin.freq > 0 ? 'YIN' : 'FFT', smoothed);
                
                // Vérifier le niveau audio avant de traiter la fréquence
                const audioLevel = typeof AudioLevelProvider !== 'undefined' && AudioLevelProvider.isActive ? AudioLevelProvider.currentLevel : 0;
                
                // Fallback: utiliser l'amplitude directe si AudioLevelProvider n'est pas disponible
                const amplitude = parseFloat(AudioIN.freq_actu.amplitude);
                const hasValidAudioLevel = audioLevel > 3; // seuil plus tolérant
                const hasValidAmplitude = amplitude > -110; // seuil assoupli pour capter des signaux faibles
                
                // Debug: afficher le niveau audio (COMMENTÉ pour améliorer les performances)
                // console.log('🎵 AudioIN - Niveau audio:', audioLevel + '%, Amplitude:', amplitude + 'dB, Fréquence:', AudioIN.freq_actu.freq + 'Hz');
                
                // Seuil minimal pour éviter les fausses détections
                if ((hasValidAudioLevel || hasValidAmplitude) && AudioIN.freq_actu.freq >= 40 && AudioIN.freq_actu.freq < 2200) {
                    //---------------------------------------------------------
                    // On mémorise      noté jouée 
                    //                  frequencé jouée On les affiche
                    //
                    // On positionne le doigt
                    //
                    let recup = AudioIN.noteFromPitch(AudioIN.freq_actu.freq);
                Manche.noteJouee = recup.nom;
                Manche.freq_jouee = Math.floor(AudioIN.freq_actu.freq); //.toFixed(2);

                // recherche le fréquence correcte pour cette note
                let pasT_b = 0;
                let nn = 5;
                let freq0 = -1;

                // cherche freq réf.
                while (!pasT_b) {
                    if (Manche.freq_all_arr000[nn - 1] < Manche.freq_jouee && Manche.freq_jouee <= Manche.freq_all_arr000[nn]) {
                        pasT_b = 1;
                    }
                    nn++;
                    if (nn >= Manche.freq_all_arr000.length - 1) {
                        pasT_b = 10;
                    }
                }

                // récup la freq de référence.
                if (pasT_b === 1) {
                    if (Manche.noteStrings[(nn % 12)] === Manche.noteJouee) {
                        freq0 = Manche.freq_all_arr000[nn];
                    } else {
                        freq0 = Manche.freq_all_arr000[nn - 1];
                    }
                }

                // affichage: fréquence uniquement, haute précision
                const freqStr = (AudioIN.freq_actu && AudioIN.freq_actu.freq)
                    ? (AudioIN.freq_actu.freq).toFixed(2) + " Hz"
                    : (Manche.freq_jouee + " Hz");
                Diapa.updateAffNote(freqStr);

                //AudioIN.freq_actu.amplitude + "Db";

                Manche.noteJouee_arr.push({ "note": Manche.noteJouee, "freq": Manche.freq_jouee });

                //Ihm_Manche.calcPosDoigt();

                // } else {
                //     Diapa.updateAffNote("??");
                // }

                // dessin de la frequence
                //if (RightBox.winActif === 'diapa') {
                // Oscillo.caTourne = true;
                // Oscillo.ondes_draw_fx();

                //}
                } else {
                    // Niveau audio trop faible, ne pas afficher de fréquence
                    Diapa.updateAffNote("--");
                }
            }
        }
        
        // Option 1 (précise, comme l'ancienne version): traiter dans un ScriptProcessor pour déclenchement à chaque buffer audio
        try {
            const scriptProcessor = AudioIN.audioContext.createScriptProcessor(256, 1, 1);
            // Alimenter le processor depuis l'analyseur pour déclencher onaudioprocess
            AudioIN.analyserNode.connect(scriptProcessor);
            // Le connecter à destination (silencieux) pour activer le flux
            scriptProcessor.connect(AudioIN.audioContext.destination);
            scriptProcessor.onaudioprocess = function() {
                if (AudioIN.audioActif_b) {
                    processAudio();
                }
            };
        } catch (_e) {
            // Option 2 (fallback): boucle requestAnimationFrame
            function startAudioLoop() {
                if (AudioIN.audioActif_b) {
                    processAudio();
                    requestAnimationFrame(startAudioLoop);
                }
            }
            startAudioLoop();
        }
    }
};


AudioIN.off = function () {
    // LogManager.debug("---------------- Audio OFF ------------- %o", AudioIN.audioContext);

    if (AudioIN.audioActif_b) {
        LogManager.debug("---> audioOFF");

        AudioIN.audioActif_b = false;
        Ihm_glob.btnPlay.classList.remove('shdowRed');
        affGrosseNotejouee_sec.style.opacity = ".21";
        Ihm_Manche.cacheNoteJouees();

        // Stopper les vraies pistes du stream micro (sinon le micro reste capturé/bloqué sur mobile)
        try {
            if (AudioIN.microphone_stream) {
                if (typeof AudioIN.microphone_stream.getTracks === 'function') {
                    AudioIN.microphone_stream.getTracks().forEach(function (t) { try { t.stop(); } catch (_e) {} });
                } else if (AudioIN.microphone_stream.mediaStream && typeof AudioIN.microphone_stream.mediaStream.getTracks === 'function') {
                    AudioIN.microphone_stream.mediaStream.getTracks().forEach(function (t) { try { t.stop(); } catch (_e) {} });
                }
            }
        } catch (e) {
            console.warn('Error stopping microphone tracks:', e);
        }
        AudioIN.microphone_stream = null;
        AudioIN.analyserNode = null;
        AudioIN.ok_b = false;

        try {
            if (AudioIN.audioContext) {
                AudioIN.audioContext.close();
            }
        } catch (error) {
            console.warn('Error AudioIN.audioContext.close.' + error);
        }
        AudioIN.audioContext = null;
    }

};


/**
 * 
 * Retourne la férquence 'jouée' et l'amplitude
 * 
 * frequencies : arr de freq à analyser pour trouver la dominante.
 */
AudioIN.calculateHertz = function (frequencies) {
    // Sécurité
    if (!frequencies || frequencies.length === 0) {
        return { "freq": 0, "amplitude": -Infinity };
    }

    // Recherche de la valeur max sur toute la fenêtre utile de l'analyseur
    let maxIndex = 0;
    let maxValue = -Infinity;

    // Limiter la recherche à une bande pertinente (50Hz-2000Hz)
    const minFrequency = 50;
    const maxFrequency = 2000;
    const minIndex = Math.max(0, Math.floor(minFrequency / AudioIN.rate));
    const maxIndexLimit = Math.min(frequencies.length - 1, Math.ceil(maxFrequency / AudioIN.rate));

    for (let i = minIndex; i <= maxIndexLimit; i++) {
        const v = frequencies[i];
        if (v > maxValue) {
            maxValue = v;
            maxIndex = i;
        }
    }

    const freq = maxIndex * AudioIN.rate;
    return { "freq": freq, "amplitude": maxValue.toFixed(2) };
};

// Détection héritée (LS_OLD): recherche du pic sur ~1000 premiers bins
AudioIN.calculateHertzLegacy = function (frequencies) {
    if (!frequencies || frequencies.length === 0) {
        return { freq: 0, amplitude: -Infinity };
    }
    // Recherche du pic (LS_OLD) mais avec interpolation parabolique pour précision sub-bin
    var maxI = 1;
    var max = frequencies[1];
    var limit = Math.min(1000, frequencies.length - 1);
    for (var i = 2; i < limit; i++) {
        if (frequencies[i] > max) {
            max = frequencies[i];
            maxI = i;
        }
    }
    // Interpolation parabolique autour du pic (en dB)
    var y_m1 = frequencies[maxI - 1] || max;
    var y_0  = frequencies[maxI] || max;
    var y_p1 = frequencies[maxI + 1] || max;
    var denom = (2 * (2 * y_0 - y_m1 - y_p1));
    var delta = 0;
    if (denom !== 0) {
        delta = (y_p1 - y_m1) / denom; // -0.5..0.5 typiquement
        if (!isFinite(delta)) delta = 0;
    }
    var refinedIndex = maxI + delta;
    var freq = refinedIndex * AudioIN.rate;
    return { freq: freq, amplitude: y_0.toFixed(2) };
};

/**
 * Détection fondamentale via Harmonic Product Spectrum (HPS)
 * Réduit l'influence des harmoniques supérieures en multipliant
 * les spectres compressés (par repliement integer des bins).
 */
AudioIN.calculateHertzHPS = function(frequencies) {
    try {
        if (!frequencies || frequencies.length < 32) {
            return { freq: 0, amplitude: -Infinity };
        }
        const N = frequencies.length;
        // Travailler en échelle linéaire de puissance approximative: convert dB -> amplitude
        // dB sont négatifs; utiliser 10^(dB/20) pour amplitude relative
        const mag = new Float32Array(N);
        for (let i = 0; i < N; i++) {
            const db = frequencies[i];
            mag[i] = Math.max(1e-8, Math.pow(10, db / 20));
        }
        // Nombre d'harmoniques à combiner
        const maxHarmonics = 5; // multiplier 2..5
        const hps = new Float32Array(N);
        for (let i = 0; i < N; i++) hps[i] = mag[i];
        for (let h = 2; h <= maxHarmonics; h++) {
            for (let i = 0; i < Math.floor(N / h); i++) {
                hps[i] *= mag[i * h];
            }
            // amortir la queue au-delà de N/h
            for (let i = Math.floor(N / h); i < N; i++) {
                hps[i] *= 1e-8;
            }
        }
        // Chercher le pic dans une bande utile (50..2000 Hz)
        const minFreq = 50;
        const maxFreq = 1200;
        const minBin = Math.max(1, Math.floor(minFreq / AudioIN.rate));
        const maxBin = Math.min(N - 2, Math.ceil(maxFreq / AudioIN.rate));
        // Chercher le plus fort pic, mais privilégier le plus BAS pic significatif
        let bestIdx = -1;
        let bestVal = 0;
        const peakThresh = 1e-6;
        for (let i = minBin + 1; i < maxBin - 1; i++) {
            const v = hps[i];
            if (v < peakThresh) continue;
            if (v > hps[i - 1] && v > hps[i + 1]) {
                if (bestIdx < 0 || v > bestVal) {
                    bestIdx = i;
                    bestVal = v;
                }
            }
        }
        if (bestIdx < 0) {
            return { freq: 0, amplitude: -Infinity };
        }

        // Interpolation parabolique autour du pic trouvé
        const y_m1 = hps[bestIdx - 1] || hps[bestIdx];
        const y_0 = hps[bestIdx] || hps[bestIdx - 1];
        const y_p1 = hps[bestIdx + 1] || hps[bestIdx];
        const denom = (2 * (2 * y_0 - y_m1 - y_p1));
        let delta = 0;
        if (denom !== 0) {
            delta = (y_p1 - y_m1) / denom;
            if (!isFinite(delta)) delta = 0;
        }
        let refinedIndex = bestIdx + delta;
        let freq = refinedIndex * AudioIN.rate;

        // Si la fréquence semble être une harmonique (par ex. > 400 Hz),
        // vérifier les sous-multiples 2..5 et choisir le plus bas plausible
        if (freq > 400) {
            let chosenFreq = freq;
            for (let h = 2; h <= 5; h++) {
                const candidate = freq / h;
                const candIdx = Math.round(candidate / AudioIN.rate);
                if (candIdx > minBin && candIdx < maxBin) {
                    // si l'énergie HPS au sous-multiple est proche (à un facteur), on préfère le plus bas
                    const ratio = hps[candIdx] / (hps[bestIdx] + 1e-12);
                    if (ratio > 0.2) { // seuil empirique
                        chosenFreq = candidate;
                        break;
                    }
                }
            }
            freq = chosenFreq;
        }
        // amplitude approx. reprendre dB au bin max original
        const ampDb = frequencies[Math.round(bestIdx)] || -120;
        return { freq: freq, amplitude: ampDb.toFixed(2) };
    } catch (_e) {
        return { freq: 0, amplitude: -Infinity };
    }
};

/**
 * Détection FFT unifiée (héritée + interpolation parabolique sur l'échelle dB)
 */
AudioIN.detectPitchFFT = function(frequencyData, sampleRate, fftSize) {
    try {
        if (!frequencyData || frequencyData.length === 0) {
            return { freq: 0, amplitude: -Infinity };
        }
        const binCount = frequencyData.length; // = fftSize/2
        const minFreq = 50;
        const maxFreq = 2000;
        const binToFreq = (bin) => (bin * sampleRate) / (fftSize);
        const minBin = Math.max(1, Math.floor((minFreq * fftSize) / sampleRate));
        const maxBin = Math.min(binCount - 2, Math.ceil((maxFreq * fftSize) / sampleRate));

        // Chercher le bin de max en dB (le plus proche de 0)
        let maxBinIndex = minBin;
        let maxDb = -Infinity;
        for (let i = minBin; i <= maxBin; i++) {
            const v = frequencyData[i];
            if (v > maxDb) { maxDb = v; maxBinIndex = i; }
        }

        // Interpolation parabolique autour du pic (en dB)
        const y_m1 = frequencyData[maxBinIndex - 1];
        const y_0  = frequencyData[maxBinIndex];
        const y_p1 = frequencyData[maxBinIndex + 1];
        const denom = (2 * (2 * y_0 - y_m1 - y_p1));
        let delta = 0;
        if (denom !== 0) {
            delta = (y_p1 - y_m1) / denom; // -0.5..0.5 typiquement
        }
        const refinedBin = maxBinIndex + delta;
        const freq = binToFreq(refinedBin);
        return { freq: freq, amplitude: y_0 };
    } catch (_e) {
        return { freq: 0, amplitude: -Infinity };
    }
};

AudioIN.noteFromPitch = function (frequency) {
    // if (!frequency || frequency > 20000) {
    //     return "";
    // }
    // Référence choisie par l'utilisateur : La = 440 Hz ou 432 Hz
    var a4 = window.LS_REF_A4 || 440;
    var noteNum = Math.round(48 + 12 * (Math.log(frequency / a4) / Math.log(2))) % 12;
    if (noteNum >= 0) {
        return { "nom": Manche.noteStrings[noteNum], "num": noteNum }
    } else {
        return { "nom": "?", "num": -1 }
    }
};


/**
 * Détection de pitch par l'algorithme YIN (très sensible pour monophoniques)
 * timeData: Uint8Array (time-domain)
 * Retourne { freq, rms, prob } ou { freq:0 }
 */
AudioIN.detectPitchYIN = function(timeData, sampleRate) {
    try {
        if (!timeData || timeData.length < 64) return { freq: 0 };
        const N = timeData.length;
        // Convertir en float [-1,1], enlever l'offset DC
        let mean = 0; for (let i = 0; i < N; i++) mean += timeData[i]; mean /= N;
        const buf = new Float32Array(N);
        let sumsq = 0;
        for (let i = 0; i < N; i++) { const v = (timeData[i] - mean) / 128; buf[i] = v; sumsq += v*v; }
        const rms = Math.sqrt(sumsq / N);
        if (rms < 0.003) return { freq: 0 };

        const maxLag = Math.min(Math.floor(N / 2), Math.floor(sampleRate / 40));
        const diff = new Float32Array(maxLag);
        for (let tau = 1; tau < maxLag; tau++) {
            let d = 0;
            for (let i = 0; i < N - tau; i++) {
                const delta = buf[i] - buf[i + tau];
                d += delta * delta;
            }
            diff[tau] = d;
        }
        const cmnd = new Float32Array(maxLag);
        let runningSum = 0;
        cmnd[0] = 1;
        for (let tau = 1; tau < maxLag; tau++) {
            runningSum += diff[tau];
            cmnd[tau] = diff[tau] * tau / (runningSum || 1e-12);
        }

        const threshold = 0.15;
        let tauEstimate = -1;
        for (let tau = 2; tau < maxLag - 1; tau++) {
            if (cmnd[tau] < threshold && cmnd[tau] < cmnd[tau - 1]) {
                // minimum local sous le seuil
                while (tau + 1 < maxLag && cmnd[tau + 1] < cmnd[tau]) tau++;
                tauEstimate = tau;
                break;
            }
        }
        if (tauEstimate < 0) return { freq: 0 };

        // Interpolation parabolique autour du minimum
        const x1 = tauEstimate < 1 ? tauEstimate : tauEstimate - 1;
        const x2 = tauEstimate;
        const x3 = tauEstimate + 1 < maxLag ? tauEstimate + 1 : tauEstimate;
        const y1 = cmnd[x1], y2 = cmnd[x2], y3 = cmnd[x3];
        const denom = (2 * (2 * y2 - y1 - y3));
        let betterTau = tauEstimate;
        if (denom !== 0) {
            const delta = (y1 - y3) / denom;
            betterTau = tauEstimate + delta;
        }
        const freq = sampleRate / betterTau;
        if (freq < 40 || freq > 4000) return { freq: 0 };
        const prob = 1 - cmnd[tauEstimate];
        return { freq, rms, prob };
    } catch (_e) { return { freq: 0 }; }
};


/**
 * Détection de pitch par autocorrélation sur les données temporelles
 * timeData: Uint8Array (0..255) issu de getByteTimeDomainData
 * sampleRate: fréquence d'échantillonnage en Hz
 * Retourne { freq: number, rms: number, clarity: number }
 */
AudioIN.detectPitchAutocorr = function (timeData, sampleRate) {
    try {
        if (!timeData || timeData.length === 0 || !sampleRate) {
            return { freq: 0, rms: 0, clarity: 0 };
        }

        const N = timeData.length;
        const floatBuffer = new Float32Array(N);
        let mean = 0;
        for (let i = 0; i < N; i++) mean += timeData[i];
        mean = mean / N; // ~128

        // Convertir en [-1,1] et retirer l'offset DC, appliquer Hann window
        let sumSquares = 0;
        for (let i = 0; i < N; i++) {
            const sample = ((timeData[i] - mean) / 128);
            const w = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (N - 1))); // Hann
            const v = sample * w;
            floatBuffer[i] = v;
            sumSquares += v * v;
        }
        const rms = Math.sqrt(sumSquares / N);
        if (rms < 0.005) {
            return { freq: 0, rms, clarity: 0 };
        }

        // Plage utile
        const minFrequency = 50;
        const maxFrequency = 1200; // limiter pour voix/instru monodiques, évite harmoniques hautes
        const minLag = Math.max(2, Math.floor(sampleRate / maxFrequency));
        const maxLag = Math.min(Math.floor(sampleRate / minFrequency), Math.floor(N / 2));

        // Calcul autocorrélation normalisée R(lag)/R(0)
        const ac = new Float32Array(maxLag + 1);
        for (let lag = 0; lag <= maxLag; lag++) {
            let s = 0;
            for (let i = 0; i < N - lag; i++) {
                s += floatBuffer[i] * floatBuffer[i + lag];
            }
            ac[lag] = s / (N - lag);
        }
        const r0 = ac[0] || 1e-9;
        for (let lag = 0; lag <= maxLag; lag++) ac[lag] = ac[lag] / r0;

        // Chercher le premier pic local au-dessus d'un seuil, après le premier creux
        let firstMinPassed = false;
        let bestLag = -1;
        let bestVal = 0;
        const peakThreshold = 0.3; // seuil de clarté
        for (let lag = minLag + 1; lag < maxLag - 1; lag++) {
            const v = ac[lag];
            if (!firstMinPassed) {
                // détecter le premier creux 
                if (ac[lag] < ac[lag - 1] && ac[lag] < ac[lag + 1]) {
                    firstMinPassed = true;
                }
                continue;
            }
            const isPeak = (v > ac[lag - 1] && v > ac[lag + 1]);
            if (isPeak && v >= peakThreshold) {
                bestLag = lag;
                bestVal = v;
                break; // préférer la fondamentale (plus basse) au premier pic suffisamment clair
            }
            // Sinon garder la meilleure valeur rencontrée (au cas où)
            if (isPeak && v > bestVal) {
                bestLag = lag;
                bestVal = v;
            }
        }

        if (bestLag < 0) {
            return { freq: 0, rms, clarity: 0 };
        }

        // Interpolation parabolique autour du pic
        let refinedLag = bestLag;
        if (bestLag > 1 && bestLag < maxLag - 1) {
            const yl = ac[bestLag - 1];
            const y0 = ac[bestLag];
            const yr = ac[bestLag + 1];
            const denom = (2 * (2 * y0 - yl - yr));
            if (denom !== 0) {
                const delta = (yr - yl) / denom;
                refinedLag = bestLag + delta;
            }
        }

        const freq = sampleRate / refinedLag;
        if (freq < 40 || freq > 4000) {
            return { freq: 0, rms, clarity: 0 };
        }
        return { freq: freq, rms: rms, clarity: bestVal };
    } catch (_e) {
        return { freq: 0, rms: 0, clarity: 0 };
    }
};


