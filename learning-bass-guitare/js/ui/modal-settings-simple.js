// ModalSettings (version simplifiée) - Gestion des paramètres
(function() {
    'use strict';
    
    let isOpen = false;
    let lastPage = '';
    
    // Fonction pour mettre à jour la visibilité du bouton paramètres (SIMPLIFIÉE)
    function updateSettingsButtonVisibility() {
        // Plus besoin de gérer la visibilité - le bouton est toujours visible dans #listeExos_div
        const settingsBtn = document.getElementById('settingsButton');
        if (settingsBtn) {
            settingsBtn.style.display = 'block';
        }
    }
    
    // Fonction pour surveiller les changements de page (SIMPLIFIÉE)
    function watchPageChanges() {
        // Plus besoin de surveiller les changements de page pour le bouton settings
        // Le bouton est maintenant intégré dans #listeExos_div
    }
    
    // Le bouton est maintenant créé directement dans ihm_listeExo.js
    // Plus besoin de createSettingsButton() ici
    
    // Supprimer l'ancien bouton s'il existe
    const oldSettingsBtn = document.getElementById('settingsButton');
    if (oldSettingsBtn && oldSettingsBtn.classList.contains('settings-button')) {
        oldSettingsBtn.remove();
    }
    
    // Gestion des événements clavier
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isOpen) {
            closeModal();
        }
    });
    
    // Événements pour les instruments (à ajouter après création de la modale)
    setTimeout(() => {
        setupInstrumentEvents();
        setupAudioEvents();
        setupAudioButtonEvents();
        loadCurrentSelections();
        setupMicrophoneHelp();
    }, 100);
    
    function setupInstrumentEvents() {
        // Événements pour les instruments
        const instrumentCards = document.querySelectorAll('.instrument-card');
        instrumentCards.forEach(card => {
            card.addEventListener('click', () => {
                // Retirer la sélection de tous les instruments
                instrumentCards.forEach(c => c.classList.remove('selected'));
                // Sélectionner l'instrument cliqué
                card.classList.add('selected');
                
                const instrument = card.dataset.instrument;
                
                // Sauvegarder dans localStorage
                localStorage.setItem('choixInstrument', instrument);
                
                // Utiliser la même fonction que l'ancien système
                if (typeof choixInstru === 'function') {
                    const instrumentId = `choixIns_${instrument === 'B4' ? 'B4' : instrument === 'B5' ? 'B5' : instrument === 'B6' ? 'B6' : instrument === 'Bj' ? 'Bj' : instrument === 'G' ? 'G' : 'V'}`;
                    const fakeDiv = { id: instrumentId, className: '' };
                    
                    choixInstru(fakeDiv);
                }
            });
        });
        
        // Événements pour gauche/droite
        const handednessCards = document.querySelectorAll('.handedness-card');
        handednessCards.forEach(card => {
            card.addEventListener('click', () => {
                handednessCards.forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                
                const handedness = card.dataset.handedness;
                
                // Sauvegarder dans localStorage
                localStorage.setItem('choixGD', handedness);
                
                // Utiliser la même fonction que l'ancien système
                if (typeof choixInstruGD === 'function') {
                    const handednessId = `choixGD_${handedness === 'Gauche' ? 'Gauche' : 'Droite'}`;
                    const fakeDiv = { id: handednessId, className: '' };
                    
                    choixInstruGD(fakeDiv);
                }
            });
        });
        
        // Événements pour haut/bas
        const positionCards = document.querySelectorAll('.position-card');
        positionCards.forEach(card => {
            card.addEventListener('click', () => {
                positionCards.forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                
                const position = card.dataset.position;
                
                // Sauvegarder dans localStorage
                localStorage.setItem('choixHautBas', position);
                
                // Utiliser la même fonction que l'ancien système
                if (typeof choixHautBas === 'function') {
                    const positionId = position === 'Haut' ? 'choix_hautBas_div_H' : 'choix_hautBas_div_B';
                    const fakeDiv = { id: positionId, className: '' };
                    
                    choixHautBas(fakeDiv, position === 'Haut' ? 'haut' : 'bas');
                }
            });
        });
    }
    
    function setupMicrophoneHelp() {
        const testMicrophoneBtn = document.getElementById('testMicrophoneBtn');
        const requestPermissionBtn = document.getElementById('requestPermissionBtn');
        const microphoneStatus = document.getElementById('microphoneStatus');
        
        if (testMicrophoneBtn) {
            testMicrophoneBtn.addEventListener('click', async () => {
                await testMicrophoneAccess();
            });
        }
        
        if (requestPermissionBtn) {
            requestPermissionBtn.addEventListener('click', async () => {
                await requestMicrophonePermission();
            });
        }
        
        // Vérifier l'état initial des permissions
        checkMicrophoneStatus();
    }
    
    async function testMicrophoneAccess() {
        const statusElement = document.getElementById('microphoneStatus');
        const statusDot = statusElement?.querySelector('.status-dot');
        const statusText = statusElement?.querySelector('.status-text');
        
        if (statusDot) statusDot.className = 'status-dot';
        if (statusText) statusText.textContent = 'Test en cours...';
        
        try {
            // Tester l'accès au microphone
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            // Arrêter le stream de test
            stream.getTracks().forEach(track => track.stop());
            
            // Succès
            if (statusDot) statusDot.classList.add('success');
            if (statusText) statusText.textContent = '✅ Microphone accessible !';
            
            // Mettre à jour le statut du vu-mètre
            if (window.updateVumeterStatus) {
                window.updateVumeterStatus(true);
            }
            
            // Forcer la synchronisation complète après un délai
            setTimeout(() => {
                if (window.syncVumeterStatus) {
                    window.syncVumeterStatus();
                }
            }, 1000);
            
        } catch (error) {
            console.error('❌ Erreur test microphone:', error);
            
            // Échec
            if (statusDot) statusDot.classList.add('error');
            
            let errorMessage = '❌ Erreur d\'accès au microphone';
            
            if (error.name === 'NotAllowedError') {
                errorMessage = '❌ Permission refusée - Autorisez l\'accès dans les paramètres';
            } else if (error.name === 'NotFoundError') {
                errorMessage = '❌ Aucun microphone détecté';
            } else if (error.name === 'NotSupportedError') {
                errorMessage = '❌ Microphone non supporté sur cet appareil';
            }
            
            if (statusText) statusText.textContent = errorMessage;
            
            // Mettre à jour le statut du vu-mètre en cas d'erreur
            if (window.updateVumeterStatus) {
                window.updateVumeterStatus(false);
            }
        }
    }
    
    async function requestMicrophonePermission() {
        const statusElement = document.getElementById('microphoneStatus');
        const statusDot = statusElement?.querySelector('.status-dot');
        const statusText = statusElement?.querySelector('.status-text');
        
        if (statusDot) statusDot.className = 'status-dot';
        if (statusText) statusText.textContent = 'Demande d\'autorisation...';
        
        try {
            // Demander l'autorisation
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            // Arrêter le stream de test
            stream.getTracks().forEach(track => track.stop());
            
            // Succès
            if (statusDot) statusDot.classList.add('success');
            if (statusText) statusText.textContent = '✅ Autorisation accordée ! Redémarrez l\'application.';
            
            // Mettre à jour l'état global
            if (typeof AudioIN !== 'undefined') {
                AudioIN.ok_b = true;
            }
            
            // Mettre à jour le statut du vu-mètre
            if (window.updateVumeterStatus) {
                window.updateVumeterStatus(true);
            }
            
            // Forcer la synchronisation complète après un délai
            setTimeout(() => {
                if (window.syncVumeterStatus) {
                    window.syncVumeterStatus();
                }
            }, 1000);
            
        } catch (error) {
            console.error('❌ Erreur demande autorisation:', error);
            
            // Échec
            if (statusDot) statusDot.classList.add('error');
            
            let errorMessage = '❌ Impossible d\'obtenir l\'autorisation';
            
            if (error.name === 'NotAllowedError') {
                errorMessage = '❌ Permission refusée - Allez dans Paramètres > Applications > Learning Strings Bass > Permissions > Microphone';
            } else if (error.name === 'NotFoundError') {
                errorMessage = '❌ Aucun microphone détecté sur cet appareil';
            }
            
            if (statusText) statusText.textContent = errorMessage;
            
            // Mettre à jour le statut du vu-mètre en cas d'erreur
            if (window.updateVumeterStatus) {
                window.updateVumeterStatus(false);
            }
        }
    }
    
    async function checkMicrophoneStatus() {
        const statusElement = document.getElementById('microphoneStatus');
        const statusDot = statusElement?.querySelector('.status-dot');
        const statusText = statusElement?.querySelector('.status-text');
        
        if (!statusElement) return;
        
        try {
            // Vérifier les permissions
            if (navigator.permissions && navigator.permissions.query) {
                const permission = await navigator.permissions.query({ name: 'microphone' });
                
                if (permission.state === 'granted') {
                    if (statusDot) statusDot.classList.add('success');
                    if (statusText) statusText.textContent = '✅ Microphone autorisé';
                    
                    // Mettre à jour le statut du vu-mètre
                    if (window.updateVumeterStatus) {
                        window.updateVumeterStatus(true);
                    }
                } else if (permission.state === 'denied') {
                    if (statusDot) statusDot.classList.add('error');
                    if (statusText) statusText.textContent = '❌ Microphone refusé - Autorisez dans les paramètres';
                    
                    // Mettre à jour le statut du vu-mètre
                    if (window.updateVumeterStatus) {
                        window.updateVumeterStatus(false);
                    }
                } else {
                    if (statusText) statusText.textContent = '⏳ Demande d\'autorisation nécessaire';
                }
            } else {
                // Fallback si l'API permissions n'est pas disponible
                if (statusText) statusText.textContent = 'ℹ️ Cliquez sur "Tester" pour vérifier l\'accès';
            }
            
        } catch (error) {
            console.warn('⚠️ Erreur vérification permissions:', error);
            if (statusText) statusText.textContent = 'ℹ️ Cliquez sur "Tester" pour vérifier l\'accès';
        }
    }
    
    function setupAudioEvents() {
        // Fonction utilitaire pour ajouter des événements sur plusieurs éléments
        function addListenerMulti(el, s, fn) {
            if (typeof el === 'string') {
                el = document.querySelectorAll(el);
            }
            if (el && el.length) {
                for (let i = 0; i < el.length; i++) {
                    el[i].addEventListener(s, fn);
                }
            }
        }
        
        // Volume Bass/Guitare
        const bassVolSlider = document.querySelector('.bass-volume-slider');
        if (bassVolSlider) {
            bassVolSlider.addEventListener('input', (e) => {
                const v = e.target.value;
                
                // Mettre à jour AudioIN si disponible
                if (typeof AudioIN !== 'undefined') {
                    AudioIN.volumeOut = v / 100;
                }
                
                // Sauvegarder dans localStorage
                localStorage.setItem('volumeBass', v);
            });
            
            // Test audio Bass
            const bassTestBtn = document.querySelector('.bass-test-btn');
            if (bassTestBtn) {
                bassTestBtn.addEventListener('mousedown', () => {
                    if (typeof AudioIN !== 'undefined' && AudioIN.testAudio) {
                        AudioIN.testAudio('bass');
                    }
                });
                
                bassTestBtn.addEventListener('mouseup', () => {
                    if (typeof AudioIN !== 'undefined' && AudioIN.stopTestAudio) {
                        AudioIN.stopTestAudio();
                    }
                });
            }
        }
        
        // Volume MIDI/Piano
        const midiVolSlider = document.querySelector('.midi-volume-slider');
        if (midiVolSlider) {
            midiVolSlider.addEventListener('input', (e) => {
                const v = e.target.value;
                
                // Sauvegarder dans localStorage
                localStorage.setItem('volumeMidi', v);
            });
            
            // Test audio Piano
            const midiTestBtn = document.querySelector('.midi-test-btn');
            if (midiTestBtn) {
                midiTestBtn.addEventListener('mousedown', () => {
                    if (typeof AudioIN !== 'undefined' && AudioIN.testAudio) {
                        AudioIN.testAudio('piano');
                    }
                });
                
                midiTestBtn.addEventListener('mouseup', () => {
                    if (typeof AudioIN !== 'undefined' && AudioIN.stopTestAudio) {
                        AudioIN.stopTestAudio();
                    }
                });
            }
        }
        
        // Volume Métronome
        const metronomeVolSlider = document.querySelector('.metronome-volume-slider');
        if (metronomeVolSlider) {
            metronomeVolSlider.addEventListener('input', (e) => {
                const v = e.target.value;
                
                // Sauvegarder dans localStorage
                localStorage.setItem('volumeMetronome', v);
            });
            
            // Test audio Métronome
            const metronomeTestBtn = document.querySelector('.metronome-test-btn');
            if (metronomeTestBtn) {
                metronomeTestBtn.addEventListener('mousedown', () => {
                    if (typeof AudioIN !== 'undefined' && AudioIN.testAudio) {
                        AudioIN.testAudio('metronome');
                    }
                });
                
                metronomeTestBtn.addEventListener('mouseup', () => {
                    if (typeof AudioIN !== 'undefined' && AudioIN.stopTestAudio) {
                        AudioIN.stopTestAudio();
                    }
                });
            }
        }
        
        // Volume Microphone
        const micVolSlider = document.querySelector('.mic-volume-slider');
        if (micVolSlider) {
            micVolSlider.addEventListener('input', (e) => {
                const v = e.target.value;
                
                // Sauvegarder dans localStorage
                localStorage.setItem('volumeMicrophone', v);
            });
        }
    }
    
    function loadCurrentSelections() {
        // Charger l'instrument actuel
        let currentInstrument = localStorage.getItem('choixInstrument');
        if (!currentInstrument) {
            currentInstrument = 'B4'; // Valeur par défaut
        }
        
        // Sélectionner l'instrument dans l'interface
        const instrumentCard = document.querySelector(`[data-instrument="${currentInstrument}"]`);
        if (instrumentCard) {
            instrumentCard.classList.add('selected');
        }
        
        // Charger la main dominante
        let currentHandedness = localStorage.getItem('choixGD');
        if (!currentHandedness) {
            currentHandedness = 'Droite'; // Valeur par défaut
        }
        
        // Sélectionner la main dominante dans l'interface
        const handednessCard = document.querySelector(`[data-handedness="${currentHandedness}"]`);
        if (handednessCard) {
            handednessCard.classList.add('selected');
        }
        
        // Charger la position
        let currentPosition = localStorage.getItem('choixHautBas');
        if (!currentPosition) {
            currentPosition = 'Haut'; // Valeur par défaut
        }
        
        // Sélectionner la position dans l'interface
        const positionCard = document.querySelector(`[data-position="${currentPosition}"]`);
        if (positionCard) {
            positionCard.classList.add('selected');
        }
        
        // Charger les volumes
        const bassVolSlider = document.querySelector('.bass-volume-slider');
        if (bassVolSlider) {
            const volumeBass = localStorage.getItem('volumeBass') || '50';
            bassVolSlider.value = volumeBass;
            if (typeof AudioIN !== 'undefined') {
                AudioIN.volumeOut = volumeBass / 100;
            }
        }
        
        const midiVolSlider = document.querySelector('.midi-volume-slider');
        if (midiVolSlider) {
            const volumeMidi = localStorage.getItem('volumeMidi') || '50';
            midiVolSlider.value = volumeMidi;
        }
        
        const metronomeVolSlider = document.querySelector('.metronome-volume-slider');
        if (metronomeVolSlider) {
            const volumeMetronome = localStorage.getItem('volumeMetronome') || '50';
            metronomeVolSlider.value = volumeMetronome;
        }
        
        const micVolSlider = document.querySelector('.mic-volume-slider');
        if (micVolSlider) {
            const volumeMicrophone = localStorage.getItem('volumeMicrophone') || '50';
            micVolSlider.value = volumeMicrophone;
        }
    }
    
    function setupAudioButtonEvents() {
        // Bouton test Bass
        const bassTestBtn = document.querySelector('.bass-test-btn');
        if (bassTestBtn) {
            bassTestBtn.addEventListener('mousedown', () => {
                if (typeof AudioIN !== 'undefined' && AudioIN.testAudio) {
                    AudioIN.testAudio('bass');
                }
            });
            
            bassTestBtn.addEventListener('mouseup', () => {
                if (typeof AudioIN !== 'undefined' && AudioIN.stopTestAudio) {
                    AudioIN.stopTestAudio();
                }
            });
        }
        
        // Bouton test MIDI
        const midiTestBtn = document.querySelector('.midi-test-btn');
        if (midiTestBtn) {
            midiTestBtn.addEventListener('mousedown', () => {
                if (typeof AudioIN !== 'undefined' && AudioIN.testAudio) {
                    AudioIN.testAudio('midi');
                }
            });
            
            midiTestBtn.addEventListener('mouseup', () => {
                if (typeof AudioIN !== 'undefined' && AudioIN.stopTestAudio) {
                    AudioIN.stopTestAudio();
                }
            });
        }
        
        // Bouton test Métronome
        const metronomeTestBtn = document.querySelector('.metronome-test-btn');
        if (metronomeTestBtn) {
            metronomeTestBtn.addEventListener('mousedown', () => {
                if (typeof AudioIN !== 'undefined' && AudioIN.testAudio) {
                    AudioIN.testAudio('metronome');
                }
            });
            
            metronomeTestBtn.addEventListener('mouseup', () => {
                if (typeof AudioIN !== 'undefined' && AudioIN.stopTestAudio) {
                    AudioIN.stopTestAudio();
                }
            });
        }
        
        // Mettre à jour les valeurs affichées des sliders
        const sliders = document.querySelectorAll('.audio-slider');
        sliders.forEach(slider => {
            const valueDisplay = slider.parentElement.querySelector('.audio-value');
            if (valueDisplay) {
                slider.addEventListener('input', (e) => {
                    valueDisplay.textContent = e.target.value;
                });
                // Initialiser la valeur affichée
                valueDisplay.textContent = slider.value;
            }
        });
    }
    
    function interceptReturnToHome() {
        // Intercepter Ihm_listeExo.affDiv pour détecter le retour à l'accueil
        if (typeof Ihm_listeExo !== 'undefined' && Ihm_listeExo.affDiv) {
            const originalAffDiv = Ihm_listeExo.affDiv;
            Ihm_listeExo.affDiv = function() {
                originalAffDiv.apply(this, arguments);
                
                // Mettre à jour Menu.pageCourante
                if (typeof Menu !== 'undefined') {
                    Menu.pageCourante = 'accueil';
                }
                
                // Mettre à jour la visibilité du bouton paramètres
                    updateSettingsButtonVisibility();
            };
        }
        
            // Définir backToAccueil si elle n'existe pas
    if (typeof backToAccueil === 'undefined') {
        window.backToAccueil = function() {
            console.log('🏠 Retour à l\'accueil');
            // Masquer les sections d'exercice
            const seqSec = document.getElementById('seq_sec');
            if (seqSec) seqSec.style.display = 'none';
            
            // Afficher la liste des exercices
            Ihm_listeExo.affDiv();
        };
    } else {
        const originalBackToAccueil = backToAccueil;
        window.backToAccueil = function() {
            originalBackToAccueil.apply(this, arguments);
                
                // Mettre à jour Menu.pageCourante
                if (typeof Menu !== 'undefined') {
                    Menu.pageCourante = 'accueil';
                }
                
                // Mettre à jour la visibilité du bouton paramètres
                    updateSettingsButtonVisibility();
            };
        }
    }
    
    // Intercepter le retour à l'accueil
    interceptReturnToHome();
    
    // Fonction pour ouvrir la modal
    function openModal() {
        const modal = document.getElementById('settingsModal');
        if (modal) {
            modal.style.display = 'flex';
            isOpen = true;
            
            // Initialiser le vu-mètre si nécessaire
            if (window.initMicrophoneVumeter) {
                window.initMicrophoneVumeter();
            }
        }
    }
    
    // Fonction pour fermer la modal
    function closeModal() {
        const modal = document.getElementById('settingsModal');
        if (modal) {
            modal.style.display = 'none';
            isOpen = false;
        }
    }
    
    // Fonction pour changer d'onglet
    function switchTab(tabName) {
        // Masquer tous les onglets
        const tabPanes = document.querySelectorAll('.modal-tab-content');
        tabPanes.forEach(pane => pane.classList.remove('active'));
        
        // Désactiver tous les boutons d'onglet
        const tabBtns = document.querySelectorAll('.modal-tab');
        tabBtns.forEach(btn => btn.classList.remove('active'));
        
        // Activer l'onglet sélectionné
        const selectedPane = document.getElementById(tabName + '-tab');
        const selectedBtn = document.querySelector(`[onclick="switchTab('${tabName}')"]`);
        
        if (selectedPane) selectedPane.classList.add('active');
        if (selectedBtn) selectedBtn.classList.add('active');
    }
    
    // Rendre les fonctions globales
    window.openModal = openModal;
    window.closeModal = closeModal;
    window.switchTab = switchTab;
    
    function initMicrophoneVumeter() {
        const vumeterFill = document.getElementById('vumeter-fill');
        const vumeterStatus = document.getElementById('vumeter-status');
        
        if (!vumeterFill || !vumeterStatus) {
            console.warn('⚠️ Éléments du vu-mètre non trouvés');
            return;
        }
        
        let animationId = null;
        let isActive = false;
        
        // Fonction pour mettre à jour le vu-mètre
        function updateVumeter(level = 0) {
            if (!vumeterFill || !vumeterStatus) return;
            
            // Convertir le niveau (0-1) en pourcentage et arrondir à la dizaine
            const percentage = Math.min(100, Math.max(0, Math.round(level * 100)));
            const levelClass = Math.floor(percentage / 10) * 10;
            
            // Supprimer toutes les classes de niveau existantes
            vumeterFill.classList.remove('vumeter-level-0', 'vumeter-level-10', 'vumeter-level-20', 
                                       'vumeter-level-30', 'vumeter-level-40', 'vumeter-level-50',
                                       'vumeter-level-60', 'vumeter-level-70', 'vumeter-level-80',
                                       'vumeter-level-90', 'vumeter-level-100');
            
            // Ajouter la classe correspondante au niveau
            vumeterFill.classList.add(`vumeter-level-${levelClass}`);
            
            // Mettre à jour le statut
            if (level > 0.01) {
                vumeterStatus.textContent = 'Microphone actif';
                vumeterStatus.className = 'vumeter-status connected';
                isActive = true;
            } else {
                vumeterStatus.textContent = 'Microphone connecté';
                vumeterStatus.className = 'vumeter-status connected';
                isActive = false;
            }
        }
        
        // Fonction pour démarrer la surveillance du microphone
        function startVumeterMonitoring() {
            if (animationId) return; // Déjà en cours
            
            function monitorMicrophone() {
                try {
                    let level = 0;
                    let audioSource = 'none';
                    let hasAudioSystem = false;
                    
                    // Vérifier si AudioIN est disponible et actif
                    if (typeof AudioIN !== 'undefined') {
                        hasAudioSystem = true;
                        
                        if (AudioIN.analyserNode && AudioIN.audioActif_b) {
                            const dataArray = new Uint8Array(AudioIN.analyserNode.frequencyBinCount);
                            AudioIN.analyserNode.getByteFrequencyData(dataArray);
                            
                            // Calculer le niveau moyen
                            let sum = 0;
                            for (let i = 0; i < dataArray.length; i++) {
                                sum += dataArray[i];
                            }
                            const average = sum / dataArray.length;
                            level = average / 255; // Normaliser entre 0 et 1
                            audioSource = 'AudioIN';
                            
                        } else if (AudioIN.ok_b && AudioIN.audioActif_b) {
                            // AudioIN est autorisé et actif mais pas d'analyserNode
                            level = 0.05; // Niveau très faible pour indiquer que le micro est connecté
                            audioSource = 'AudioIN-basic';
                        }
                    }
                    
                    // Vérifier AudioManager si AudioIN n'est pas disponible
                    if (!hasAudioSystem && typeof AudioManager !== 'undefined' && window.audioManager) {
                        hasAudioSystem = true;
                        
                        if (window.audioManager.isActive) {
                            level = window.audioManager.getCurrentLevel ? window.audioManager.getCurrentLevel() : 0.05;
                            audioSource = 'AudioManager';
                        }
                    }
                    
                    // Si aucun système audio n'est disponible, vérifier les permissions
                    if (!hasAudioSystem) {
                        // Vérifier si les permissions sont accordées
                        if (navigator.permissions && navigator.permissions.query) {
                            navigator.permissions.query({ name: 'microphone' }).then(permission => {
                                if (permission.state === 'granted') {
                                    // Permissions accordées mais système audio pas encore initialisé
                                    level = 0.02; // Niveau minimal pour indiquer "connecté"
                                    audioSource = 'permissions-granted';
                                }
                            });
                        }
                    }
                    
                    updateVumeter(level);
                    
                } catch (error) {
                    console.warn('⚠️ Erreur surveillance microphone:', error);
                    updateVumeter(0);
                }
                
                animationId = requestAnimationFrame(monitorMicrophone);
            }
            
            monitorMicrophone();
        }
        
        // Fonction pour arrêter la surveillance
        function stopVumeterMonitoring() {
            if (animationId) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
        }
        
        // Démarrer la surveillance quand la modal s'ouvre
        const originalOpenModal = openModal;
        openModal = function() {
            originalOpenModal();
            // Délai plus long pour s'assurer que les systèmes audio sont initialisés
                setTimeout(() => {
                startVumeterMonitoring();
                
                // Vérifier l'état des permissions et forcer la mise à jour si nécessaire
                if (navigator.permissions && navigator.permissions.query) {
                    navigator.permissions.query({ name: 'microphone' }).then(permission => {
                        if (permission.state === 'granted') {
                            window.updateVumeterStatus(true);
                        }
                    });
                }
            }, 500);
        };
        
        // Arrêter la surveillance quand la modal se ferme
        const originalCloseModal = closeModal;
        closeModal = function() {
            originalCloseModal();
            stopVumeterMonitoring();
        };
        
        // Initialiser le statut
        updateVumeter(0);
        vumeterStatus.textContent = 'Microphone déconnecté';
        vumeterStatus.className = 'vumeter-status disconnected';
        
        // Fonction pour forcer la mise à jour du statut quand le test réussit
        window.updateVumeterStatus = function(isConnected) {
            // Vérifier que les éléments existent
            if (!vumeterStatus) {
                console.warn('⚠️ Élément vumeter-status non trouvé');
                return;
            }
            
            if (isConnected) {
                vumeterStatus.textContent = 'Microphone connecté';
                vumeterStatus.className = 'vumeter-status connected';
                
                // Redémarrer la surveillance si le micro est maintenant connecté
                if (!isActive) {
                    startVumeterMonitoring();
                }
            } else {
                vumeterStatus.textContent = 'Microphone déconnecté';
                vumeterStatus.className = 'vumeter-status disconnected';
                
                // Arrêter la surveillance si le micro est déconnecté
                if (isActive) {
                    stopVumeterMonitoring();
                }
            }
        };
        
        // Fonction pour forcer la synchronisation immédiate
        window.syncVumeterStatus = function() {
            // Vérifier les permissions immédiatement
            if (navigator.permissions && navigator.permissions.query) {
                navigator.permissions.query({ name: 'microphone' }).then(permission => {
                    if (permission.state === 'granted') {
                        window.updateVumeterStatus(true);
                    } else {
                        window.updateVumeterStatus(false);
                    }
                });
            } else {
                // Fallback si l'API permissions n'est pas disponible
                navigator.mediaDevices.getUserMedia({ audio: true }).then(() => {
                    window.updateVumeterStatus(true);
                }).catch(() => {
                    window.updateVumeterStatus(false);
                });
            }
        };
        
        // Fonction pour forcer l'initialisation si nécessaire
        window.forceInitVumeter = function() {
            initMicrophoneVumeter();
        };
        
        // Fonction pour vérifier l'état réel du système audio
        window.checkAudioSystemStatus = function() {
            let audioStatus = {
                AudioIN: false,
                AudioManager: false,
                permissions: false,
                stream: false
            };
            
            // Vérifier AudioIN
            if (typeof AudioIN !== 'undefined') {
                audioStatus.AudioIN = true;
            }
            
            // Vérifier AudioManager
            if (typeof AudioManager !== 'undefined' && window.audioManager) {
                audioStatus.AudioManager = true;
            }
            
            // Vérifier les permissions
            if (navigator.permissions && navigator.permissions.query) {
                navigator.permissions.query({ name: 'microphone' }).then(permission => {
                    audioStatus.permissions = permission.state === 'granted';
                });
            }
            
            // Vérifier si un stream est actif
            navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
                audioStatus.stream = true;
                stream.getTracks().forEach(track => track.stop());
            }).catch(error => {
                // Stream non disponible
            });
            
            return audioStatus;
        };
    }
    
    // Initialiser le vu-mètre microphone
    initMicrophoneVumeter();
    
    // Configuration des événements audio
    setupAudioEvents();
    
})(); 