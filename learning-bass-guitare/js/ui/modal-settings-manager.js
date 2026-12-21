/**
 * Modal Settings Manager
 * Gestion des paramètres de la modale (instruments, mains, positions, etc.)
 */

class ModalSettingsManager {
    constructor() {
        this.initializeEventListeners();
        this.loadSavedSelections();
        this.initVolumeControls();
        this.setupMicrophoneGate();
    }

    /**
     * Désactive l'accès aux exercices tant que le micro n'est pas actif.
     * Ouvre aussi les paramètres sur l'onglet Diapason au démarrage.
     */
    setupMicrophoneGate() {
        const apply = () => {
            this.syncMicrophoneReadyState();
            this.openSettingsOnStartup();
        };

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', apply);
        } else {
            // DOM déjà prêt
            setTimeout(apply, 0);
        }

        // Surveiller l'état du micro (activation depuis d'autres chemins possibles)
        this._micGateInterval = setInterval(() => this.syncMicrophoneReadyState(), 1000);
    }

    isMicrophoneReady() {
        return !!(typeof AudioIN !== 'undefined' && AudioIN && AudioIN.audioActif_b && AudioIN.ok_b && AudioIN.analyserNode);
    }

    syncMicrophoneReadyState() {
        const ready = this.isMicrophoneReady();
        document.body.classList.toggle('mic-not-ready', !ready);

        const status = document.getElementById('diapason-status');
        const button = document.getElementById('diapason-mic-connect');
        const translate = (key, fallback) => {
            const value = window.LanguageManager?.get(key);
            return value && value !== key ? value : fallback;
        };

        if (ready) {
            if (button) {
                button.innerHTML = '<img class="ui-icon ui-icon--label" src="img/ui-icons/micBlanc.png" alt="" aria-hidden="true"> ' + translate('settings.diapason.connectedMicrophone', 'Microphone connecté');
                button.disabled = false;
                button.classList.add('is-connected');
            }
            if (status && (status.classList.contains('inactive') || status.textContent === 'Microphone inactive' || status.textContent === 'Microphone inactif' || status.textContent === '')) {
                status.textContent = translate('settings.diapason.status.active', 'Microphone actif');
                status.className = 'status-text active';
            }
        }

        return ready;
    }

    openSettingsOnStartup() {
        // Ouvrir les paramètres directement sur le diapason pour faciliter l'activation du micro
        try {
            if (this._startupSettingsOpened) return;
            if (this.isMicrophoneReady()) {
                this._startupSettingsOpened = true;
                console.log('🎤 Micro déjà actif - pas d\'ouverture automatique des paramètres');
                return;
            }
            this._startupSettingsOpened = true;
            this.openSettingsModal();
            this.switchTab('diapa');
            console.log('⚙️ Ouverture automatique des paramètres (onglet Diapason, micro inactif)');
        } catch (e) {
            console.warn('⚠️ Impossible d\'ouvrir les paramètres au démarrage:', e);
        }
    }

    /**
     * Initialise les écouteurs d'événements
     */
    initializeEventListeners() {
        // Écouteurs pour les boutons de la modale
        document.addEventListener('DOMContentLoaded', () => {
            this.setupModalButtons();
        });
    }

    /**
     * Configure les boutons de la modale
     */
    setupModalButtons() {
        // Bouton d'ouverture
        const openButton = document.querySelector('[onclick="openSettingsModal()"]');
        if (openButton) {
            openButton.onclick = () => this.openSettingsModal();
        }

        // Bouton de fermeture
        const closeButton = document.querySelector('[onclick="closeSettingsModal()"]');
        if (closeButton) {
            closeButton.onclick = () => this.closeSettingsModal();
        }
    }

    /**
     * Ouvre la modale des paramètres
     */
    openSettingsModal() {
        const modal = document.getElementById('settingsModal');
        if (modal) {
            modal.style.display = 'block';
            // Libellé et contenu de l'onglet « Mes autres apps » dans la langue courante
            if (window.AutresApps) {
                window.AutresApps.applyLabels(modal);
                window.AutresApps.render(document.getElementById('autres-apps-host'));
            }
            this.afficheLangues();
            this.syncTabIcons();
            console.log('✅ Modale ouverte');
            // Si l'onglet Diapason était resté actif, relancer l'accordeur
            const diapaTab = document.getElementById('diapa-tab');
            if (diapaTab && diapaTab.classList.contains('active') &&
                typeof startDiapasonVisualization === 'function') {
                startDiapasonVisualization();
            }
        } else {
            console.log('❌ Élément settingsModal non trouvé');
        }
    }

    /** Drapeaux des langues, sous les instruments (langue/langue-menu.js) */
    afficheLangues() {
        const hote = document.getElementById('langue-host');
        if (!hote || !window.LangueMenu || !window.LanguageManager) return;
        window.LangueMenu.render(hote, {
            langues: window.LanguageManager.getSupportedLanguages(),
            courante: () => window.LanguageManager.currentLanguage,
            choisir: (code) => {
                window.LanguageManager.setLanguage(code);
                if (window.AutresApps) {
                    window.AutresApps.applyLabels(document.getElementById('settingsModal'));
                    window.AutresApps.render(document.getElementById('autres-apps-host'));
                }
                // Les noms des exercices sont écrits à la création de la liste : on la refait
                if (typeof Ihm_listeExo !== 'undefined' && typeof Ihm_listeExo.genereHTML === 'function') {
                    Ihm_listeExo.genereHTML(true);
                }
                this.syncMicrophoneReadyState();
            }
        });
    }

    /**
     * Ferme la modale des paramètres
     */
    closeSettingsModal() {
        const modal = document.getElementById('settingsModal');
        if (modal) {
            modal.style.display = 'none';
            console.log('✅ Modale fermée');
        }
        if (window.Batterie) window.Batterie.arreterEcoute();
        // Paramètres quittés : on cesse de détecter/afficher la fréquence.
        // Le micro (AudioIN) reste volontairement actif.
        if (typeof stopDiapasonVisualization === 'function') {
            stopDiapasonVisualization();
        }
        if (window.ModalSettings && typeof window.ModalSettings.stopFrequencyMonitoring === 'function') {
            window.ModalSettings.stopFrequencyMonitoring();
        }
    }

    /**
     * Met à jour les icônes des onglets selon l'état actif (fond sombre = blanc, fond blanc = noir)
     */
    syncTabIcons() {
        document.querySelectorAll('.modal-tab[data-icon-active][data-icon-inactive]').forEach(btn => {
            const img = btn.querySelector('img.ui-icon');
            if (!img) return;
            img.src = btn.classList.contains('active') ? btn.dataset.iconActive : btn.dataset.iconInactive;
        });
    }

    /**
     * Change d'onglet dans la modale
     */
    switchTab(tabName) {
        // Masquer tous les onglets
        const tabContents = document.querySelectorAll('.modal-tab-content');
        tabContents.forEach(tab => tab.classList.remove('active'));
        
        // Désactiver tous les boutons d'onglet
        const tabButtons = document.querySelectorAll('.modal-tab');
        tabButtons.forEach(btn => btn.classList.remove('active'));
        
        // Activer l'onglet sélectionné
        const selectedTab = document.getElementById(tabName + '-tab');
        const selectedButton = document.querySelector(`[data-tab="${tabName}"]`);
        
        if (selectedTab) {
            selectedTab.classList.add('active');
        }
        if (selectedButton) {
            selectedButton.classList.add('active');
        }

        this.syncTabIcons();

        // Onglet Batterie (js/batterie.js) : construit à la première ouverture, écoute d'essai coupée en le quittant
        if (window.Batterie) {
            if (tabName === 'batterie') {
                const host = document.getElementById('batterie-host');
                if (host && !host.hasChildNodes()) window.Batterie.construireReglages(host);
                window.Batterie.majBoutonEcoute();
            } else {
                window.Batterie.arreterEcoute();
            }
        }
        
        // Gérer la visualisation audio pour l'onglet diapason
        if (tabName === 'diapa') {
            setTimeout(() => {
                this.initializeDiapasonTab();
            }, 100);
        } else {
            if (typeof stopDiapasonVisualization === 'function') {
                stopDiapasonVisualization();
            }
        }
    }

    /**
     * Initialise l'onglet diapason
     */
    initializeDiapasonTab() {
        // Forcer l'initialisation de ModalSettings
        if (typeof window.initModalSettings === 'function') {
            window.initModalSettings();
            console.log('✅ ModalSettings initialisé');
        }
        
        if (typeof startDiapasonVisualization === 'function') {
            startDiapasonVisualization();
        }
    }

    connectDiapasonMicrophone() {
        const button = document.getElementById('diapason-mic-connect');
        const status = document.getElementById('diapason-status');
        const translate = (key, fallback) => {
            const value = window.LanguageManager?.get(key);
            return value && value !== key ? value : fallback;
        };
        const setStatus = (state, message) => {
            if (button) {
                const buttonText = state === 'connected'
                    ? translate('settings.diapason.connectedMicrophone', 'Microphone connecté')
                    : state === 'connecting'
                        ? translate('settings.diapason.connectingMicrophone', 'Connexion au microphone...')
                        : translate('settings.diapason.connectMicrophone', 'Connecter le microphone');
                button.innerHTML = '<img class="ui-icon ui-icon--label" src="img/ui-icons/micBlanc.png" alt="" aria-hidden="true"> ' + buttonText;
                button.disabled = state === 'connecting';
                button.classList.toggle('is-connected', state === 'connected');
            }
            if (status) {
                status.textContent = message;
                status.className = `status-text ${state === 'connected' ? 'active' : state === 'error' ? 'error' : 'inactive'}`;
            }
        };

        if (typeof AudioIN === 'undefined' || typeof AudioIN.on !== 'function') {
            const errorMessage = translate(
                'settings.diapason.microphonePermissionError',
                'Le microphone n’est pas disponible dans cette application.'
            );
            setStatus('error', errorMessage);
            console.error('❌ AudioIN indisponible pour la connexion au microphone');
            return;
        }

        if (AudioIN.audioActif_b && AudioIN.ok_b && AudioIN.analyserNode) {
            setStatus('connected', translate('settings.diapason.status.active', 'Microphone actif'));
            if (typeof startDiapasonVisualization === 'function') {
                startDiapasonVisualization();
            }
            return;
        }

        setStatus('connecting', translate('settings.diapason.status.connecting', 'Connexion...'));
        AudioIN.on().then(() => {
            if (!AudioIN.audioActif_b || !AudioIN.ok_b || !AudioIN.analyserNode) {
                throw new Error('La capture du microphone n’a pas démarré.');
            }
            setStatus('connected', translate('settings.diapason.status.active', 'Microphone actif'));
            if (typeof startDiapasonVisualization === 'function') {
                startDiapasonVisualization();
            }
        }).catch(error => {
            console.error('❌ Connexion au microphone impossible:', error);
            if (typeof stopDiapasonVisualization === 'function') {
                stopDiapasonVisualization();
            }
            setStatus(
                'error',
                translate(
                    'settings.diapason.microphonePermissionError',
                    'Connexion impossible. Vérifiez l’autorisation d’accès au microphone.'
                )
            );
        }).finally(() => {
            if (button) button.disabled = false;
        });
    }

    /**
     * Sélectionne un instrument
     */
    selectInstrument(instrument) {
        console.log('🎸 Instrument sélectionné:', instrument);
        
        // Retirer la sélection de tous les instruments
        document.querySelectorAll('.instrument-card').forEach(card => {
            card.classList.remove('selectCase', 'selected');
        });
        
        // Sélectionner l'instrument cliqué
        const selectedCard = document.querySelector(`[data-instrument="${instrument}"]`);
        if (selectedCard) {
            selectedCard.classList.add('selectCase', 'selected');
        }
        
        // Sauvegarder la sélection
        localStorage.setItem('selectedInstrument', instrument);
        
        // Utiliser InstrumentManager pour changer l'instrument
        if (typeof InstrumentManager !== 'undefined' && typeof InstrumentManager.changeInstrument === 'function') {
            InstrumentManager.changeInstrument(instrument);
        } else {
            console.error('❌ InstrumentManager non disponible');
        }
    }

    /**
     * Sélectionne la main dominante
     */
    selectHandedness(handedness) {
        console.log('🤚 Main sélectionnée:', handedness);
        
        // Retirer la sélection de toutes les mains
        document.querySelectorAll('.handedness-card').forEach(card => {
            card.classList.remove('selectCase', 'selected');
        });
        
        // Sélectionner la main cliquée
        const selectedCard = document.querySelector(`[data-handedness="${handedness}"]`);
        if (selectedCard) {
            selectedCard.classList.add('selectCase', 'selected');
        }
        
        // Sauvegarder la sélection
        localStorage.setItem('selectedHandedness', handedness);
        
        // Utiliser InstrumentManager pour changer la main dominante
        if (typeof InstrumentManager !== 'undefined' && typeof InstrumentManager.changeHandedness === 'function') {
            InstrumentManager.changeHandedness(handedness);
        } else {
            console.error('❌ InstrumentManager non disponible');
        }
    }

    /**
     * Sélectionne la position
     */
    selectPosition() {
        const position = 'Bas';
        localStorage.setItem('choixHautBas', position);
        localStorage.setItem('selectedPosition', position);

        if (typeof Manche !== 'undefined') {
            Manche.grosseCordeEnHaut_b = false;
        }

        if (typeof InstrumentManager !== 'undefined' && typeof InstrumentManager.changePosition === 'function') {
            InstrumentManager.changePosition(position);
        } else {
            console.error('❌ InstrumentManager non disponible');
        }
    }

    /**
     * Charge les sélections sauvegardées
     */
    loadSavedSelections() {
        console.log('📂 Chargement des sélections sauvegardées...');
        
        const availableInstruments = [...document.querySelectorAll('.instrument-card')]
            .map(card => card.dataset.instrument);
        const savedInstrument = [
            localStorage.getItem('selectedInstrument'),
            localStorage.getItem('choixInstrument')
        ]
            .map(instrument => instrument?.replace(/^choixIns_/, ''))
            .find(instrument => availableInstruments.includes(instrument)) || 'B4';
        this.selectInstrument(savedInstrument);
        
        // Charger la main dominante
        const savedHandedness = localStorage.getItem('choixGD')
            || localStorage.getItem('selectedHandedness')
            || 'Droite';
        if (savedHandedness) {
            this.selectHandedness(savedHandedness);
        }
        
        localStorage.setItem('choixHautBas', 'Bas');
        localStorage.setItem('selectedPosition', 'Bas');
        if (typeof Manche !== 'undefined') {
            Manche.grosseCordeEnHaut_b = false;
        }
    }

    /**
     * Initialise les contrôles de volume
     */
    initVolumeControls() {
        const volumeSliders = document.querySelectorAll('.volume-slider');
        
        volumeSliders.forEach(slider => {
            const valueSpan = slider.nextElementSibling;
            
            // Charger la valeur sauvegardée (nouvelle clé + fallback legacy)
            let savedValue = localStorage.getItem('volume-' + slider.id);
            if (savedValue === null || savedValue === undefined) {
                if (slider.id === 'volume-bass') savedValue = localStorage.getItem('volumeBass');
                if (slider.id === 'volume-metronome') savedValue = localStorage.getItem('volumeMetronome');
            }
            if (savedValue !== null && savedValue !== undefined) {
                slider.value = savedValue;
                if (valueSpan) {
                    valueSpan.textContent = savedValue + '%';
                }
            }

            // Appliquer la valeur (même par défaut) aux systèmes audio réels
            const appliedValue = parseInt(slider.value, 10);
            if (slider.id === 'volume-bass' && typeof AudioIN !== 'undefined') {
                AudioIN.volumeOut = Math.max(0, Math.min(1, (isNaN(appliedValue) ? 50 : appliedValue) / 100));
            }
            if (slider.id === 'volume-metronome') {
                const metronomeAudio = document.getElementById('metronome_wav');
                if (metronomeAudio) metronomeAudio.volume = Math.max(0, Math.min(1, (isNaN(appliedValue) ? 10 : appliedValue) / 100));
            }
            if (slider.id === 'volume-accord' && typeof AMP !== 'undefined') {
                AMP.volumeMidi = Math.max(0, Math.min(1, (isNaN(appliedValue) ? 50 : appliedValue) / 100));
            }
            
            // Variables pour la prévisualisation audio
            let audioContext = null;
            let oscillator = null;
            let gainNode = null;
            let isPlaying = false;
            
            // Fonction pour jouer un son de test
            const playTestSound = (volume) => {
                try {
                    const volumePercent = parseInt(volume) / 100;
                    
                    switch(slider.id) {
                        case 'volume-bass':
                            this.playBassTestSound(volumePercent, audioContext, oscillator, gainNode);
                            break;
                            
                        case 'volume-metronome':
                            this.playMetronomeTestSound(volumePercent);
                            break;
                            
                        case 'volume-microphone':
                            this.playMicrophoneTestSound(volumePercent, audioContext, oscillator, gainNode);
                            break;
                            
                        case 'volume-midi':
                            this.playMidiTestSound(volumePercent, audioContext, oscillator, gainNode);
                            break;
                            
                        case 'volume-accord':
                            this.playAccordAmTestSound(volumePercent);
                            break;
                    }
                    
                    isPlaying = true;
                    setTimeout(() => {
                        isPlaying = false;
                    }, 1000);
                    
                } catch (error) {
                    console.warn('⚠️ Erreur prévisualisation audio:', error);
                }
            };
            
            // Événement de changement avec prévisualisation
            slider.addEventListener('input', function() {
                const value = this.value;
                if (valueSpan) {
                    valueSpan.textContent = value + '%';
                }
                
                // Sauvegarder dans localStorage (nouvelle clé + compat legacy)
                localStorage.setItem('volume-' + this.id, value);
                if (this.id === 'volume-bass') localStorage.setItem('volumeBass', value);
                if (this.id === 'volume-metronome') localStorage.setItem('volumeMetronome', value);

                // Appliquer aux systèmes audio réels
                const v = Math.max(0, Math.min(1, parseInt(value, 10) / 100));
                if (this.id === 'volume-bass' && typeof AudioIN !== 'undefined') {
                    AudioIN.volumeOut = v;
                }
                if (this.id === 'volume-metronome') {
                    const metronomeAudio = document.getElementById('metronome_wav');
                    if (metronomeAudio) metronomeAudio.volume = v;
                }
                if (this.id === 'volume-accord' && typeof AMP !== 'undefined') {
                    AMP.volumeMidi = v;
                }
                
                // Jouer le son de prévisualisation
                if (!isPlaying) {
                    playTestSound(value);
                }
                
                console.log('🔊 Volume changé:', this.id, value + '%');
            });
            
            // Événement de fin de manipulation
            slider.addEventListener('change', function() {
                const value = this.value;
                
                // Jouer un son final pour confirmer
                setTimeout(() => {
                    playTestSound(value);
                }, 100);
            });
        });
    }

    /**
     * Joue un son de test pour la basse
     */
    playBassTestSound(volumePercent, audioContext, oscillator, gainNode) {
        // Vrai son de basse (js/audio/sampler.js), dans le contexte audio de l'app
        // quand il existe : pas de rechargement des sons à chaque mouvement du curseur
        if (typeof Sampler !== 'undefined') {
            if (!audioContext) {
                audioContext = (typeof AMP !== 'undefined' && AMP.actx) ||
                    new (window.AudioContext || window.webkitAudioContext)();
            }

            Sampler.instrument(audioContext, 'basse').then((bass) => {
                // Note G1, au même volume que les notes jouées sur le manche
                bass.play('G1', audioContext.currentTime, { gain: volumePercent, duration: 1.0 });
            }).catch((error) => {
                console.warn('⚠️ Erreur chargement basse:', error);
                // Repli : son synthétique
                this.playSyntheticBassSound(volumePercent, audioContext, oscillator, gainNode);
            });
        } else {
            this.playSyntheticBassSound(volumePercent, audioContext, oscillator, gainNode);
        }
    }

    /**
     * Joue un son synthétique de basse
     */
    playSyntheticBassSound(volumePercent, audioContext, oscillator, gainNode) {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        if (oscillator) {
            oscillator.stop();
            oscillator.disconnect();
        }
        
        oscillator = audioContext.createOscillator();
        gainNode = audioContext.createGain();
        
        oscillator.frequency.setValueAtTime(98, audioContext.currentTime);
        oscillator.type = 'sawtooth';
        gainNode.gain.setValueAtTime(volumePercent * 0.2, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.0);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 1.0);
    }

    /**
     * Joue un son de test pour le métronome
     */
    playMetronomeTestSound(volumePercent) {
        const metronomeAudio = document.getElementById('metronome_wav');
        if (metronomeAudio) {
            metronomeAudio.volume = volumePercent;
            metronomeAudio.currentTime = 0;
            metronomeAudio.play();
        }
    }

    /**
     * Joue un son de test pour le microphone
     */
    playMicrophoneTestSound(volumePercent, audioContext, oscillator, gainNode) {
        // Son de référence (La 440Hz)
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        if (oscillator) {
            oscillator.stop();
            oscillator.disconnect();
        }
        
        oscillator = audioContext.createOscillator();
        gainNode = audioContext.createGain();
        
        oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(volumePercent * 0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    }

    /**
     * Joue un son de test pour MIDI
     */
    playMidiTestSound(volumePercent, audioContext, oscillator, gainNode) {
        // Son de piano MIDI
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        if (oscillator) {
            oscillator.stop();
            oscillator.disconnect();
        }
        
        oscillator = audioContext.createOscillator();
        gainNode = audioContext.createGain();
        
        oscillator.frequency.setValueAtTime(261, audioContext.currentTime); // C4
        oscillator.type = 'triangle'; // Son plus doux pour MIDI
        gainNode.gain.setValueAtTime(volumePercent * 0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.8);
    }
    
    /**
     * Joue un accord Am (La mineur) avec le vrai piano Soundfont
     * Utilise exactement la même technique que dans la pratique
     */
    playAccordAmTestSound(volumePercent) {
        try {
            // Vérifier que AMP et le piano sont disponibles
            if (typeof AMP === 'undefined' || !AMP.instruPiano) {
                console.warn('⚠️ AMP.instruPiano non disponible pour le test accord');
                return;
            }
            
            // Accord Am (La mineur) : A, C, E
            // Notes MIDI : A=69, C=72, E=76 (octave 5 - 1 octave plus haut que la pratique)
            // La pratique utilise +48 (2 octaves), on utilise +36 (1 octave de plus)
            const accordAmNotes = [69, 72, 76];
            const duree = 2.0; // Même durée que dans la pratique
            
            console.log('🎹 Test accord Am avec piano Soundfont (même technique que pratique), volume:', volumePercent + '%');
            
            // Utiliser la technique de TestAudio.playPiano avec AMP.volumeMidi
            accordAmNotes.forEach(note => {
                try {
                    if (typeof AMP.instruPiano.then === 'function') {
                        // Piano Soundfont (Promise) - utilise AMP.volumeMidi pour le volume
                        AMP.instruPiano.then(function (piano) {
                            piano.play(note, AMP.actx.currentTime, { gain: AMP.volumeMidi })
                                .stop(AMP.actx.currentTime + duree);
                        });
                    } else if (typeof AMP.instruPiano.play === 'function') {
                        // Piano Soundfont (objet direct) - utilise AMP.volumeMidi pour le volume
                        AMP.instruPiano.play(note, AMP.actx.currentTime, { gain: AMP.volumeMidi })
                            .stop(AMP.actx.currentTime + duree);
                    }
                } catch (error) {
                    console.warn('⚠️ Erreur lors du test accord Am:', error);
                }
            });
            
        } catch (error) {
            console.warn('⚠️ Erreur dans playAccordAmTestSound:', error);
        }
    }
}

// Initialisation globale
window.ModalSettingsManager = new ModalSettingsManager();

// Fonctions globales pour compatibilité
window.openSettingsModal = () => window.ModalSettingsManager.openSettingsModal();
window.closeSettingsModal = () => window.ModalSettingsManager.closeSettingsModal();
window.switchTab = (tabName) => window.ModalSettingsManager.switchTab(tabName);
window.selectInstrument = (instrument) => window.ModalSettingsManager.selectInstrument(instrument);
window.selectHandedness = (handedness) => window.ModalSettingsManager.selectHandedness(handedness);
window.selectPosition = () => window.ModalSettingsManager.selectPosition();
window.connectDiapasonMicrophone = () => window.ModalSettingsManager.connectDiapasonMicrophone();
