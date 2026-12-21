/**
 * MODALE DES PARAMÈTRES - NOUVELLE INTERFACE
 * ==========================================
 * 
 * Remplace l'ancien système #ridoRightBox par une modale moderne
 * avec onglets pour une meilleure expérience utilisateur
 */

class ModalSettings {
    constructor() {
        this.isOpen = false;
        this.currentTab = 'instruments';
        this.modalElement = null;
        this.overlayElement = null;
        this.settingsButton = null;
        
        // Ne pas s'initialiser automatiquement
        // this.init();
    }
    
    init() {
        console.log('🎛️ Initialisation de ModalSettings...');
        
        // S'assurer que le DOM est prêt
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.createModalStructure();
                this.bindEvents();
                this.initializeDefaultValues();
                
                // Créer le bouton après que les exercices soient générés
                this.createSettingsButtonAfterExercises();
                
                // Appliquer les sélections visuelles immédiatement
                setTimeout(() => {
                    this.applyVisualSelections();
                }, 50);
                console.log('✅ ModalSettings initialisé (après DOMContentLoaded)');
            });
        } else {
            // DOM déjà prêt
            this.createModalStructure();
            this.bindEvents();
            this.initializeDefaultValues();
            
            // Créer le bouton après que les exercices soient générés
            this.createSettingsButtonAfterExercises();
            
            // Appliquer les sélections visuelles immédiatement
            setTimeout(() => {
                this.applyVisualSelections();
            }, 50);
            console.log('✅ ModalSettings initialisé (DOM déjà prêt)');
        }
        
        // S'assurer que la modale est masquée au démarrage
        setTimeout(() => {
            if (this.overlayElement) {
                this.overlayElement.style.display = 'none';
                this.overlayElement.classList.remove('active');
            }
        }, 100);
    }
    
    /**
     * Initialiser les valeurs par défaut au lancement de l'application
     */
    initializeDefaultValues() {
        console.log('🎛️ Initialisation des valeurs par défaut...');
        
        // Vérifier et définir les valeurs par défaut si elles n'existent pas
        if (!localStorage.getItem('choixInstrument')) {
            localStorage.setItem('choixInstrument', 'choixIns_B4');
            console.log('🎸 Instrument par défaut initialisé: choixIns_B4');
        }
        
        if (!localStorage.getItem('choixGD')) {
            localStorage.setItem('choixGD', 'Droite');
            console.log('🤚 Main dominante par défaut initialisée: Droite');
        }
        
        localStorage.setItem('choixHautBas', 'Bas');
        localStorage.setItem('selectedPosition', 'Bas');
        console.log('⬇️ Position des cordes fixée: corde grave en bas');
        
        // Initialiser les valeurs audio par défaut
        if (!localStorage.getItem('volumeBass')) {
            localStorage.setItem('volumeBass', '50');
            console.log('🎵 Volume Bass par défaut initialisé: 50%');
        }
        
        if (!localStorage.getItem('volumeMetronome')) {
            localStorage.setItem('volumeMetronome', '10');
            console.log('🎵 Volume Metronome par défaut initialisé: 10%');
        }
        
        if (!localStorage.getItem('volumeMicrophone')) {
            localStorage.setItem('volumeMicrophone', '80');
            console.log('🎵 Volume Microphone par défaut initialisé: 80%');
        }
        

        
        if (!localStorage.getItem('volumeMancheSombre')) {
            localStorage.setItem('volumeMancheSombre', '20');
            console.log('🎵 Volume Manche Sombre par défaut initialisé: 20%');
        }
        
        // Appliquer les valeurs par défaut au système après un délai
        // pour s'assurer que tous les modules sont chargés
        setTimeout(() => {
            this.applySelectionsToSystem();
        }, 100);
        
        console.log('✅ Valeurs par défaut initialisées');
    }
    
    createModalStructure() {
        // Créer l'overlay
        this.overlayElement = document.createElement('div');
        this.overlayElement.className = 'modal-overlay';
        this.overlayElement.id = 'modalSettingsOverlay';
        this.overlayElement.style.display = 'none';
        
        // Créer la modale
        this.modalElement = document.createElement('div');
        this.modalElement.className = 'modal-settings';
        this.modalElement.innerHTML = `
            <div class="modal-header">
                <h2 class="modal-title">${window.LanguageManager ? window.LanguageManager.get('modal.title', 'settings') : 'Settings'}</h2>
                <button class="modal-close" id="modalSettingsClose" aria-label="Fermer"><img class="ui-icon ui-icon--close" src="img/ui-icons/close.png" alt="" aria-hidden="true"></button>
            </div>
            
            <div class="modal-tabs">
                <button class="modal-tab active" data-tab="instruments">
                    ${window.ImageManager ? window.ImageManager.createImageHTML('icons', 'guitar', { width: 20, style: { marginRight: '8px' } }) : '<img src="img/ui-icons/guitarNoir.png" width="20" alt="Instruments" style="margin-right: 8px;">'}
                    &nbsp;${window.LanguageManager ? window.LanguageManager.get('modal.instruments', 'settings') : 'Instruments'}
                </button>
                <button class="modal-tab" data-tab="audio">
                    ${window.ImageManager ? window.ImageManager.createImageHTML('icons', 'speaker', { width: 20, style: { marginRight: '8px' } }) : '<img src="img/ui-icons/speaker.png" width="20" alt="Audio" style="margin-right: 8px;">'}
                    &nbsp;${window.LanguageManager ? window.LanguageManager.get('modal.audio', 'settings') : 'Audio'}
                </button>
                <button class="modal-tab" data-tab="diapa">
                    ${window.ImageManager ? window.ImageManager.createImageHTML('icons', 'diapa', { width: 20, style: { marginRight: '8px' } }) : '<img src="img/ui-icons/diapasonBlanc.png" width="20" alt="Diapason" style="margin-right: 8px;">'}
                    &nbsp;${window.LanguageManager ? window.LanguageManager.get('modal.diapason', 'settings') : 'Diapason'}
                </button>
            </div>
            
            <div class="modal-content">
                <div class="modal-tab-content active" id="tab-instruments">
                    <div id="modal-introChoix">
                        <!-- Le contenu de #introChoix sera migré ici -->
                        <div class="loading">${window.LanguageManager ? window.LanguageManager.get('instruments.loading', 'settings') : 'Loading instruments...'}</div>
                    </div>
                </div>
                
                <div class="modal-tab-content" id="tab-audio">
                    <div id="modal-paramSet">
                        <!-- Le contenu de #paramSet_sec sera migré ici -->
                        <div class="loading">${window.LanguageManager ? window.LanguageManager.get('audio.loading', 'settings') : 'Loading audio settings...'}</div>
                    </div>
                </div>
                
                <div class="modal-tab-content" id="tab-diapa">
                    <div id="modal-diapa">
                        <!-- Le contenu du diapason sera migré ici -->
                        <div class="loading">${window.LanguageManager ? window.LanguageManager.get('diapason.loading', 'settings') : 'Loading diapason...'}</div>
                    </div>
                </div>
            </div>
        `;
        
        // Assembler la structure
        this.overlayElement.appendChild(this.modalElement);
        document.body.appendChild(this.overlayElement);
        
        console.log('✅ Structure modale créée');
    }
    
    createSettingsButton() {
        // Créer le bouton paramètres
        this.settingsButton = document.createElement('div');
        this.settingsButton.className = 'settings-button';
        this.settingsButton.id = 'settingsButton';
        this.settingsButton.innerHTML = '<img src="img/ui-icons/gear.png" alt="' + ((window.t && window.t('common.settings')) || '') + '">';
        
        // Ajouter le bouton à listeExos_div
        const listeExosDiv = document.getElementById('listeExos_div');
        if (listeExosDiv) {
            listeExosDiv.appendChild(this.settingsButton);
            console.log('✅ Bouton paramètres ajouté à listeExos_div');
            
            // Ajouter l'événement de clic au bouton
            this.settingsButton.addEventListener('click', () => {
                console.log('🎛️ Clic sur le bouton settings');
                // S'assurer que la modale est initialisée
                if (!this.overlayElement) {
                    console.log('🎛️ Création de la structure de la modale...');
                    this.createModalStructure();
                    this.bindEvents();
                }
                console.log('🎛️ Ouverture de la modale...');
                this.open();
            });
            console.log('✅ Événement click ajouté au bouton paramètres');
        } else {
            console.warn('⚠️ listeExos_div non trouvé');
        }
    }
    
    // Méthode pour créer le bouton après que les exercices soient générés
    createSettingsButtonAfterExercises() {
        // Vérifier si listeExos_div a du contenu
        const listeExosDiv = document.getElementById('listeExos_div');
        if (listeExosDiv && listeExosDiv.children.length > 0) {
            // Si le bouton n'existe pas encore, le créer
            if (!document.getElementById('settingsButton')) {
                this.createSettingsButton();
            }
        } else {
            // Réessayer plus tard
            setTimeout(() => {
                this.createSettingsButtonAfterExercises();
            }, 500);
        }
    }
    
    // Méthode pour forcer la mise à jour de la visibilité (maintenue pour compatibilité)
    forceUpdateVisibility() {
        // Plus nécessaire car le bouton suit automatiquement listeExos_div
        console.log('🎛️ Mise à jour de visibilité non nécessaire (bouton dans listeExos_div)');
    }
    
    // Méthode pour forcer l'affichage du bouton (maintenue pour compatibilité)
    showSettingsButton() {
        // Plus nécessaire car le bouton suit automatiquement listeExos_div
        console.log('🎛️ Affichage forcé non nécessaire (bouton dans listeExos_div)');
    }
    
    // Méthode pour forcer le masquage du bouton (maintenue pour compatibilité)
    hideSettingsButton() {
        // Plus nécessaire car le bouton suit automatiquement listeExos_div
        console.log('🎛️ Masquage forcé non nécessaire (bouton dans listeExos_div)');
    }
    
    bindEvents() {
        // Les événements du bouton sont maintenant ajoutés dans createSettingsButton
        console.log('✅ Événements du bouton gérés dans createSettingsButton');
        
        // Bouton de fermeture
        const closeButton = document.getElementById('modalSettingsClose');
        if (closeButton) {
            closeButton.addEventListener('click', () => {
                this.close();
            });
        }
        
        // Fermeture en cliquant sur l'overlay
        this.overlayElement.addEventListener('click', (e) => {
            if (e.target === this.overlayElement) {
                this.close();
            }
        });
        
        // Navigation des onglets
        const tabs = this.modalElement.querySelectorAll('.modal-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.dataset.tab;
                this.switchTab(tabName);
            });
        });
        
        // Fermeture avec Échap
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });
        
        // Surveiller les changements de page
        this.setupPageChangeMonitoring();
        
        console.log('✅ Événements liés');
    }
    
    setupPageChangeMonitoring() {
        // Écouter l'événement de génération des exercices
        if (window.EventManager) {
            window.EventManager.on('exercises:generated', (data) => {
                console.log('🎛️ Exercices générés détectés, création du bouton paramètres...');
                this.createSettingsButtonAfterExercises();
            });
        }
    }
    
    open() {
        if (this.isOpen) return;
        
        console.log('🎛️ Ouverture de la modale des paramètres');
        
        this.isOpen = true;
        this.overlayElement.style.display = 'flex';
        this.overlayElement.classList.add('active');
        document.body.style.overflow = 'hidden'; // Empêcher le scroll
        
        // Charger le contenu du premier onglet
        this.loadTabContent('instruments');
        
        // Masquer l'ancien #ridoRightBox temporairement
        this.hideOldRightBox();
    }
    
    /**
     * Fermer la modale
     */
    close() {
        const modal = document.getElementById('settingsModal');
        if (modal) {
            modal.style.display = 'none';
            
            // Arrêter le monitoring de fréquence
            this.stopFrequencyMonitoring();
            this.isOpen = false;
            
            console.log('✅ Modale des paramètres fermée');
        }
    }
    
    switchTab(tabName) {
        console.log(`🎛️ Changement d'onglet vers: ${tabName}`);
        
        // Mettre à jour les onglets
        const tabs = this.modalElement.querySelectorAll('.modal-tab');
        const tabContents = this.modalElement.querySelectorAll('.modal-tab-content');
        
        tabs.forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.tab === tabName) {
                tab.classList.add('active');
            }
        });
        
        tabContents.forEach(content => {
            content.classList.remove('active');
            if (content.id === `tab-${tabName}`) {
                content.classList.add('active');
            }
        });
        
        this.currentTab = tabName;
        
        // Gérer l'activation/désactivation du vu-mètre selon l'onglet
        this.handleTabSpecificActions(tabName);
        
        // Charger le contenu de l'onglet
        this.loadTabContent(tabName);
    }
    
    loadTabContent(tabName) {
        console.log(`🎛️ Chargement du contenu pour l'onglet: ${tabName}`);
        
        switch (tabName) {
            case 'instruments':
                this.loadInstrumentsContent();
                break;
            case 'audio':
                this.loadAudioContent();
                break;
            case 'diapa':
                this.loadDiapaContent();
                break;
        }
    }
    
    loadInstrumentsContent() {
        const container = document.getElementById('modal-introChoix');
        if (!container) return;
        
        // Charger le contenu avec 3 parties distinctes séparées par HR
        container.innerHTML = `
            <!-- PARTIE 1: Instruments -->
            <div class="instrument">
                <div class='unSelectCase' id="choixIns_B4">
                    <img src="img/accueil/Basse4Cordes.png" alt="" />
                    <span>${window.t ? window.t('instruments.bass4') : 'Basse 4 Cordes'}</span>
                </div>
                <div class='unSelectCase' id="choixIns_B5">
                    <img src="img/accueil/Basse5Cordes.png" alt="" />
                    <span>${window.t ? window.t('instruments.bass5') : 'Basse 5 Cordes'}</span>
                </div>
                <div class='unSelectCase' id="choixIns_G">
                    <img src="img/accueil/guitare-couleur.svg" alt="" />
                    <span>${window.t ? window.t('instruments.guitar') : 'Guitare'}</span>
                </div>
            </div>
            
            <hr />
            
            <!-- PARTIE 2: Gauche/Droite -->
            <div class="gaucheDroite">
                <div class='unSelectCase' id="choixGD_Gauche">
                    <img src="img/icone/gaucherBassisteIco.svg" alt="Gaucher" />
                    <span>${window.t ? window.t('instruments.leftHanded') : 'Gaucher'}</span>
                </div>
                <div class='unSelectCase' id="choixGD_Droite">
                    <img src="img/icone/droitierBassisteIco.svg" alt="Droitier" />
                    <span>${window.t ? window.t('instruments.rightHanded') : 'Droitier'}</span>
                </div>
            </div>
            
            <hr />
            
        `;
        
        // Ajouter les événements de clic pour les instruments
        this.setupInstrumentEvents();
        
        // Appliquer immédiatement les sélections visuelles basées sur localStorage
        this.applyButtonSelections();
    }
    
    loadAudioContent() {
        const container = document.getElementById('modal-paramSet');
        if (!container) return;
        
        // Charger le contenu audio avec layout moderne
        container.innerHTML = `
            <div class="audio-controls">
                <!-- Volume Bass -->
                <div class="audio-control">
                    <div class="audio-control-icon"><img class="ui-icon ui-icon--title" src="img/ui-icons/guitarNoir.png" alt=""></div>
                    <div class="audio-control-content">
                        <div class="audio-control-label">${t('audio.bassGuitarVolume')}</div>
                        <div class="audio-slider-container">
                            <input type="range" min="1" max="100" value="50" id="range_BassVol" class="audio-slider" />
                            <span class="audio-value">50%</span>
                        </div>
                    </div>
                </div>
                
                <!-- Volume Metronome -->
                <div class="audio-control">
                    <div class="audio-control-icon"><img class="ui-icon ui-icon--title" src="img/ui-icons/alarmNoir.png" alt=""></div>
                    <div class="audio-control-content">
                        <div class="audio-control-label">${t('audio.metronomeVolume')}</div>
                        <div class="audio-slider-container">
                            <input type="range" min="1" max="100" value="10" id="range_metronomeVol" class="audio-slider" />
                            <span class="audio-value">10%</span>
                        </div>
                    </div>
                </div>
                
                <!-- Volume Microphone avec Vu-mètre intégré -->
                <div class="audio-control microphone-control">
                    <div class="audio-control-icon"><img class="ui-icon ui-icon--title" src="img/ui-icons/micNoir.png" alt=""></div>
                    <div class="audio-control-content">
                        <div class="audio-control-label">${t('audio.microphoneVolume')}</div>
                        <div class="audio-slider-container">
                            <input type="range" min="1" max="100" value="30" id="range_microVol" class="audio-slider" />
                            <span class="audio-value">30%</span>
                        </div>
                        <!-- Vu-mètre intégré -->
                        <div class="vumeter-container">
                            <div class="vumeter-bar">
                                <div class="vumeter-fill vumeter-level-0" id="vumeter-fill"></div>
                                <div class="vumeter-peak" id="vumeter-peak"></div>
                            </div>
                            <div class="vumeter-status disconnected" id="vumeter-status">${t('audio.microphoneDisconnected')}</div>
                        </div>
                                                  <!-- Boutons supprimés car le microphone s'active automatiquement -->
                    </div>
                </div>
                
                <!-- Volume Accord/Piano -->
                <div class="audio-control">
                    <div class="audio-control-icon"><img class="ui-icon ui-icon--title" src="img/ui-icons/pianoNoir.png" alt=""></div>
                    <div class="audio-control-content">
                        <div class="audio-control-label">${t('audio.accordVolume')}</div>
                        <div class="audio-slider-container">
                            <input type="range" min="1" max="100" value="50" id="range_accordVol" class="audio-slider" />
                            <span class="audio-value">50%</span>
                        </div>
                    </div>
                </div>
                

                
                <!-- Volume Métronome Exercice -->
                <div class="audio-control">
                    <div class="audio-control-icon"><img class="ui-icon ui-icon--title" src="img/ui-icons/alarmNoir.png" alt=""></div>
                    <div class="audio-control-content">
                        <div class="audio-control-label">${t('audio.exerciseMetronomeVolume')}</div>
                        <div class="audio-slider-container">
                            <input type="range" min="1" max="100" value="30" id="range_mancheSombre" class="audio-slider" />
                            <span class="audio-value">30%</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Initialiser les événements audio
        this.setupAudioEvents();
        
        // Initialiser le vu-mètre microphone (sans le démarrer)
        this.setupMicrophoneVumeter();
        
        // Activer automatiquement le microphone
        this.activateMicrophoneAutomatically();
    }
    
    loadDiapaContent() {
        const container = document.getElementById('modal-diapa');
        if (!container) return;
        
        container.innerHTML = `
            <div class="diapason-container">
                <h3><img class="ui-icon ui-icon--title" src="img/ui-icons/diapasonBlanc.png" alt="" aria-hidden="true"> Diapason</h3>
                <div class="frequency-dial" id="frequency-dial">
                    <div class="dial-marks" id="dial-marks"></div>
                    <div class="dial-labels" id="dial-labels"></div>
                    <div class="dial-needle" id="dial-needle"></div>
                    <div class="frequency-indicator">
                        <div class="current-freq" id="current-freq">-- Hz</div>
                        <div class="freq-range">20Hz - 4000Hz</div>
                    </div>
                </div>
                <div class="test-controls" style="margin-top: 15px;">
                    <button class="button" onclick="testDialNeedle(440)" style="margin: 5px; padding: 8px 12px; font-size: 12px;">Test 440Hz</button>
                    <button class="button" onclick="testDialNeedle(880)" style="margin: 5px; padding: 8px 12px; font-size: 12px;">Test 880Hz</button>
                    <button class="button" onclick="testDialNeedle(20)" style="margin: 5px; padding: 8px 12px; font-size: 12px;">Test 20Hz</button>
                    <button class="button" onclick="testDialNeedle(4000)" style="margin: 5px; padding: 8px 12px; font-size: 12px;">Test 4000Hz</button>
                </div>
                <div class="status-indicator">
                    <span id="diapason-status" class="status-text">${t('diapason.waitingForMicrophone')}</span>
                </div>
            </div>
        `;
        
        // Initialiser le monitoring de fréquence (sans le démarrer)
        this.setupFrequencyMonitoring();
        
        // Initialiser le statut
        const diapasonStatus = document.getElementById('diapason-status');
        if (diapasonStatus) {
            if (typeof AudioIN !== 'undefined' && AudioIN.audioActif_b) {
                diapasonStatus.textContent = t('audio.microphoneActive') + ' - ' + t('common.ready');
                diapasonStatus.className = 'status-text active';
            } else {
                diapasonStatus.textContent = t('diapason.microphoneNotActive');
                diapasonStatus.className = 'status-text inactive';
            }
        }
    }
    
    hideOldRightBox() {
        const oldRightBox = document.getElementById('ridoRightBox');
        if (oldRightBox) {
            oldRightBox.style.display = 'none';
        }
    }
    
    showOldRightBox() {
        const oldRightBox = document.getElementById('ridoRightBox');
        if (oldRightBox) {
            oldRightBox.style.display = 'block';
        }
    }
    
    // Méthodes utilitaires pour l'intégration future
    getModalElement() {
        return this.modalElement;
    }
    
    getOverlayElement() {
        return this.overlayElement;
    }
    
    isModalOpen() {
        return this.isOpen;
    }
    
    loadCurrentSelections() {
        console.log('🎛️ Chargement des sélections actuelles...');
        
        // Charger l'instrument actuel depuis Manche ou localStorage
        let currentInstrument = localStorage.getItem('choixInstrument');
        if (!currentInstrument && window.Manche && window.Manche.nomInstrument) {
            currentInstrument = window.Manche.nomInstrument;
        }
        if (!currentInstrument) {
            currentInstrument = 'choixIns_B4'; // Valeur par défaut
            localStorage.setItem('choixInstrument', currentInstrument);
            console.log('🎸 Instrument par défaut défini:', currentInstrument);
        }
        
        console.log('🎸 Instrument actuel:', currentInstrument);
        
        // Sélectionner l'instrument dans l'interface
        const instrumentCard = document.querySelector(`#${currentInstrument}`);
        if (instrumentCard) {
            // Retirer la sélection de tous les instruments
            document.querySelectorAll('[id^="choixIns_"]').forEach(card => {
                card.classList.remove('selectCase');
                card.classList.add('unSelectCase');
            });
            // Sélectionner l'instrument actuel
            instrumentCard.classList.remove('unSelectCase');
            instrumentCard.classList.add('selectCase');
            console.log('✅ Instrument sélectionné:', currentInstrument);
        } else {
            console.warn('⚠️ Instrument non trouvé:', currentInstrument);
        }
        
        // Charger la main dominante
        let currentHandedness = localStorage.getItem('choixGD');
        if (!currentHandedness) {
            currentHandedness = 'Droite'; // Valeur par défaut
            localStorage.setItem('choixGD', currentHandedness);
            console.log('🤚 Main dominante par défaut définie:', currentHandedness);
        }
        
        console.log('🤚 Main dominante actuelle:', currentHandedness);
        
        // Sélectionner la main dominante dans l'interface
        const handednessId = currentHandedness === 'Gauche' ? 'choixGD_Gauche' : 'choixGD_Droite';
        const handednessCard = document.querySelector(`#${handednessId}`);
        if (handednessCard) {
            // Retirer la sélection de toutes les mains
            document.querySelectorAll('[id^="choixGD_"]').forEach(card => {
                card.classList.remove('selectCase');
                card.classList.add('unSelectCase');
            });
            // Sélectionner la main actuelle
            handednessCard.classList.remove('unSelectCase');
            handednessCard.classList.add('selectCase');
            console.log('✅ Main dominante sélectionnée:', currentHandedness);
        } else {
            console.warn('⚠️ Main dominante non trouvée:', handednessId);
        }
        
        // Charger la position
        let currentPosition = localStorage.getItem('choixHautBas');
        if (!currentPosition) {
            currentPosition = 'Haut'; // Valeur par défaut
            localStorage.setItem('choixHautBas', currentPosition);
            console.log('⬆️ Position par défaut définie:', currentPosition);
        }
        
        console.log('⬆️ Position actuelle:', currentPosition);
        
        // Sélectionner la position dans l'interface
        const positionId = currentPosition === 'Haut' ? 'choix_hautBas_div_H' : 'choix_hautBas_div_B';
        const positionCard = document.querySelector(`#${positionId}`);
        if (positionCard) {
            // Retirer la sélection de toutes les positions
            document.querySelectorAll('#choix_hautBas_div_H, #choix_hautBas_div_B').forEach(card => {
                card.classList.remove('selectCase');
                card.classList.add('unSelectCase');
            });
            // Sélectionner la position actuelle
            positionCard.classList.remove('unSelectCase');
            positionCard.classList.add('selectCase');
            console.log('✅ Position sélectionnée:', currentPosition);
        } else {
            console.warn('⚠️ Position non trouvée:', positionId);
        }
        
        // Appliquer les changements au système si les fonctions sont disponibles
        this.applySelectionsToSystem();
        
        // Appliquer les sélections visuelles pour s'assurer de la cohérence
        this.applyVisualSelections();
    }
    
    /**
     * Appliquer les sélections au système global
     */
    applySelectionsToSystem() {
        console.log('🔧 Application des sélections au système...');
        
        // Appliquer l'instrument
        const currentInstrument = localStorage.getItem('choixInstrument') || 'choixIns_B4';
        if (typeof choixInstru === 'function') {
            // Chercher l'élément dans l'interface principale d'abord
            let instrumentCard = document.querySelector(`#${currentInstrument}`);
            
            // Si pas trouvé dans l'interface principale, créer un élément temporaire
            if (!instrumentCard) {
                console.log('🎸 Élément instrument non trouvé dans l\'interface, création temporaire');
                instrumentCard = { id: currentInstrument, className: '' };
            }
            
            console.log('🎸 Application de l\'instrument:', currentInstrument);
            choixInstru(instrumentCard);
        }
        
        // Appliquer la main dominante
        const currentHandedness = localStorage.getItem('choixGD') || 'Droite';
        if (typeof choixInstruGD === 'function') {
            const handednessId = currentHandedness === 'Gauche' ? 'choixGD_Gauche' : 'choixGD_Droite';
            
            // Chercher l'élément dans l'interface principale d'abord
            let handednessCard = document.querySelector(`#${handednessId}`);
            
            // Si pas trouvé dans l'interface principale, créer un élément temporaire
            if (!handednessCard) {
                console.log('🤚 Élément main dominante non trouvé dans l\'interface, création temporaire');
                handednessCard = { id: handednessId, className: '' };
            }
            
            console.log('🤚 Application de la main dominante:', currentHandedness);
            choixInstruGD(handednessCard);
        }
        
        // Appliquer la position
        const currentPosition = localStorage.getItem('choixHautBas') || 'Bas';
        if (typeof choixHautBas === 'function') {
            const positionId = currentPosition === 'Haut' ? 'choix_hautBas_div_H' : 'choix_hautBas_div_B';
            
            // Chercher l'élément dans l'interface principale d'abord
            let positionCard = document.querySelector(`#${positionId}`);
            
            // Si pas trouvé dans l'interface principale, créer un élément temporaire
            if (!positionCard) {
                console.log('⬆️ Élément position non trouvé dans l\'interface, création temporaire');
                positionCard = { id: positionId, className: '' };
            }
            
            const positionValue = currentPosition === 'Haut' ? 'haut' : 'bas';
            console.log('⬆️ Application de la position:', currentPosition);
            choixHautBas(positionCard, positionValue);
        }
        
        // Appliquer les sélections visuelles aux éléments existants
        this.applyVisualSelections();
        
        console.log('✅ Sélections appliquées au système');
    }
    
    /**
     * Appliquer les sélections visuelles aux éléments existants
     */
    applyButtonSelections() {
        console.log('🎨 Application des sélections de boutons...');
        
        // 1. Récupérer les valeurs (localStorage ou défaut)
        const instrument = localStorage.getItem('choixInstrument') || 'choixIns_B4';
        const handedness = localStorage.getItem('choixGD') || 'Droite';
        const position = localStorage.getItem('choixHautBas') || 'Bas';
        
        console.log(`🎸 Instrument: ${instrument}`);
        console.log(`🤚 Main dominante: ${handedness}`);
        console.log(`⬆️ Position: ${position}`);
        
        // 2. Appliquer les classes CSS pour les instruments
        document.querySelectorAll('[id^="choixIns_"]').forEach(card => {
            if (card.id === instrument) {
                card.classList.remove('unSelectCase');
                card.classList.add('selectCase');
                console.log(`✅ Instrument sélectionné: ${card.id}`);
            } else {
                card.classList.remove('selectCase');
                card.classList.add('unSelectCase');
            }
        });
        
        // 3. Appliquer les classes CSS pour la main dominante
        const handednessId = handedness === 'Gauche' ? 'choixGD_Gauche' : 'choixGD_Droite';
        document.querySelectorAll('[id^="choixGD_"]').forEach(card => {
            if (card.id === handednessId) {
                card.classList.remove('unSelectCase');
                card.classList.add('selectCase');
                console.log(`✅ Main dominante sélectionnée: ${card.id}`);
            } else {
                card.classList.remove('selectCase');
                card.classList.add('unSelectCase');
            }
        });
        
        // 4. Appliquer les classes CSS pour la position
        const positionId = position === 'Haut' ? 'choix_hautBas_div_H' : 'choix_hautBas_div_B';
        document.querySelectorAll('#choix_hautBas_div_H, #choix_hautBas_div_B').forEach(card => {
            if (card.id === positionId) {
                card.classList.remove('unSelectCase');
                card.classList.add('selectCase');
                console.log(`✅ Position sélectionnée: ${card.id}`);
            } else {
                card.classList.remove('selectCase');
                card.classList.add('unSelectCase');
            }
        });
        
        console.log('✅ Sélections de boutons appliquées');
    }
    
    applyVisualSelections() {
        console.log('🎨 Application des sélections visuelles...');
        
        // Appliquer la sélection visuelle pour l'instrument
        const currentInstrument = localStorage.getItem('choixInstrument') || 'choixIns_B4';
        const instrumentCard = document.querySelector(`#${currentInstrument}`);
        if (instrumentCard) {
            // Retirer la sélection de tous les instruments
            document.querySelectorAll('[id^="choixIns_"]').forEach(card => {
                card.classList.remove('selectCase');
                card.classList.add('unSelectCase');
            });
            // Sélectionner l'instrument actuel
            instrumentCard.classList.remove('unSelectCase');
            instrumentCard.classList.add('selectCase');
            console.log('✅ Sélection visuelle instrument appliquée:', currentInstrument);
        } else {
            console.log('⚠️ Élément instrument non trouvé pour sélection visuelle:', currentInstrument);
        }
        
        // Appliquer la sélection visuelle pour la main dominante
        const currentHandedness = localStorage.getItem('choixGD') || 'Droite';
        const handednessId = currentHandedness === 'Gauche' ? 'choixGD_Gauche' : 'choixGD_Droite';
        const handednessCard = document.querySelector(`#${handednessId}`);
        if (handednessCard) {
            // Retirer la sélection de toutes les mains
            document.querySelectorAll('[id^="choixGD_"]').forEach(card => {
                card.classList.remove('selectCase');
                card.classList.add('unSelectCase');
            });
            // Sélectionner la main actuelle
            handednessCard.classList.remove('unSelectCase');
            handednessCard.classList.add('selectCase');
            console.log('✅ Sélection visuelle main dominante appliquée:', currentHandedness);
        } else {
            console.log('⚠️ Élément main dominante non trouvé pour sélection visuelle:', handednessId);
        }
        
        // Appliquer la sélection visuelle pour la position
        const currentPosition = localStorage.getItem('choixHautBas') || 'Bas';
        const positionId = currentPosition === 'Haut' ? 'choix_hautBas_div_H' : 'choix_hautBas_div_B';
        const positionCard = document.querySelector(`#${positionId}`);
        if (positionCard) {
            // Retirer la sélection de toutes les positions
            document.querySelectorAll('#choix_hautBas_div_H, #choix_hautBas_div_B').forEach(card => {
                card.classList.remove('selectCase');
                card.classList.add('unSelectCase');
            });
            // Sélectionner la position actuelle
            positionCard.classList.remove('unSelectCase');
            positionCard.classList.add('selectCase');
            console.log('✅ Sélection visuelle position appliquée:', currentPosition);
        } else {
            console.log('⚠️ Élément position non trouvé pour sélection visuelle:', positionId);
        }
        
        console.log('✅ Sélections visuelles appliquées');
    }
    
    setupAudioEvents() {
        console.log('🎵 Configuration des événements audio...');
        
        // Volume Bass
        const bassVolSlider = document.getElementById('range_BassVol');
        if (bassVolSlider) {
            // Charger la valeur sauvegardée ou utiliser la valeur par défaut (compat clés)
            const volumeBass = localStorage.getItem('volume-volume-bass') || localStorage.getItem('volumeBass') || '50';
            bassVolSlider.value = volumeBass;
            const span = bassVolSlider.nextElementSibling;
            if (span) span.textContent = volumeBass + '%';
            
            // Mettre à jour AudioIN si disponible
            if (typeof AudioIN !== 'undefined') {
                AudioIN.volumeOut = Math.max(0, Math.min(1, parseInt(volumeBass, 10) / 100));
            }
            
            bassVolSlider.addEventListener('input', (e) => {
                const v = e.target.value;
                const span = e.target.nextElementSibling;
                if (span) span.textContent = v + '%';
                
                // Mettre à jour AudioIN si disponible
                if (typeof AudioIN !== 'undefined') {
                    AudioIN.volumeOut = v / 100;
                }
                
                // Sauvegarder dans localStorage
                localStorage.setItem('volumeBass', v);
            });
            
            console.log('🎵 Volume Bass configuré:', volumeBass + '%');
        }
        
        // Volume Metronome
        const metronomeVolSlider = document.getElementById('range_metronomeVol');
        if (metronomeVolSlider) {
            // Charger la valeur sauvegardée ou utiliser la valeur par défaut
            const volumeMetronome = localStorage.getItem('volumeMetronome') || '10';
            metronomeVolSlider.value = volumeMetronome;
            const span = metronomeVolSlider.nextElementSibling;
            if (span) span.textContent = volumeMetronome + '%';
            
            metronomeVolSlider.addEventListener('input', (e) => {
                const v = e.target.value;
                const span = e.target.nextElementSibling;
                if (span) span.textContent = v + '%';
                
                // Sauvegarder dans localStorage
                localStorage.setItem('volumeMetronome', v);
            });
            
            console.log('🎵 Volume Metronome configuré:', volumeMetronome + '%');
        }
        
        // Volume Microphone
        const microVolSlider = document.getElementById('range_microVol');
        if (microVolSlider) {
            // Charger la valeur sauvegardée ou utiliser la valeur par défaut
            const volumeMicrophone = localStorage.getItem('volumeMicrophone') || '30';
            microVolSlider.value = volumeMicrophone;
            const span = microVolSlider.nextElementSibling;
            if (span) span.textContent = volumeMicrophone + '%';
            
            microVolSlider.addEventListener('input', (e) => {
                const v = e.target.value;
                const span = e.target.nextElementSibling;
                if (span) span.textContent = v + '%';
                
                // Sauvegarder dans localStorage
                localStorage.setItem('volumeMicrophone', v);
            });
            
            console.log('🎵 Volume Microphone configuré:', volumeMicrophone + '%');
        }
        
        // Volume Accord/Piano
        const accordVolSlider = document.getElementById('range_accordVol');
        if (accordVolSlider) {
            // Charger la valeur sauvegardée ou utiliser la valeur par défaut
            const volumeAccord = localStorage.getItem('volumeAccord') || '50';
            accordVolSlider.value = volumeAccord;
            const span = accordVolSlider.nextElementSibling;
            if (span) span.textContent = volumeAccord + '%';
            
            let isPlaying = false;
            
            accordVolSlider.addEventListener('input', (e) => {
                const v = e.target.value;
                const span = e.target.nextElementSibling;
                if (span) span.textContent = v + '%';
                
                // Mettre à jour AMP.volumeMidi si disponible
                if (typeof AMP !== 'undefined') {
                    AMP.volumeMidi = v / 100;
                }
                
                // Sauvegarder dans localStorage
                localStorage.setItem('volumeAccord', v);
                
                // Jouer un son de test (accord Am)
                if (!isPlaying) {
                    this.playAccordTestSound(v / 100);
                    isPlaying = true;
                    setTimeout(() => {
                        isPlaying = false;
                    }, 800);
                }
            });
            
            console.log('🎵 Volume Accord configuré:', volumeAccord + '%');
        }
        

        
        // Volume Manche Sombre
        const mancheSombreVolSlider = document.getElementById('range_mancheSombreVol');
        if (mancheSombreVolSlider) {
            // Charger la valeur sauvegardée ou utiliser la valeur par défaut
            const volumeMancheSombre = localStorage.getItem('volumeMancheSombre') || '20';
            mancheSombreVolSlider.value = volumeMancheSombre;
            const span = mancheSombreVolSlider.nextElementSibling;
            if (span) span.textContent = volumeMancheSombre + '%';
            
            mancheSombreVolSlider.addEventListener('input', (e) => {
                const v = e.target.value;
                const span = e.target.nextElementSibling;
                if (span) span.textContent = v + '%';
                
                // Sauvegarder dans localStorage
                localStorage.setItem('volumeMancheSombre', v);
            });
            
            console.log('🎵 Volume Manche Sombre configuré:', volumeMancheSombre + '%');
        }
        
        console.log('✅ Événements audio configurés');
    }
    
    /**
     * Test intelligent du microphone
     */
    async testMicrophoneIntelligently() {
        try {
            // Vérifier si AudioIN est disponible
            if (typeof AudioIN === 'undefined') {
                return {
                    success: false,
                    message: 'AudioIN non disponible',
                    realMicrophone: false
                };
            }
            
            // Vérifier les permissions microphone
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                return {
                    success: false,
                    message: 'getUserMedia non disponible',
                    realMicrophone: false
                };
            }
            
            // Tester l'accès au microphone
            let stream = null;
            try {
                stream = await navigator.mediaDevices.getUserMedia({ 
                    audio: {
                        echoCancellation: true,
                        noiseSuppression: true,
                        autoGainControl: true
                    } 
                });
                
                // Vérifier si on a vraiment un stream audio
                const audioTracks = stream.getAudioTracks();
                if (audioTracks.length === 0) {
                    stream.getTracks().forEach(track => track.stop());
                    return {
                        success: false,
                        message: 'Aucune piste audio détectée',
                        realMicrophone: false
                    };
                }
                
                // Activer AudioIN
                if (!AudioIN.audioActif_b) {
                    AudioIN.on();
                }
                
                // Attendre un peu pour l'initialisation
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                // Vérifier l'état d'AudioIN
                const hasRealAudioContext = !!AudioIN.audioContext;
                const hasAnalyser = !!AudioIN.analyserNode;
                const hasStream = !!AudioIN.microphone_stream;
                
                // Arrêter le stream de test
                stream.getTracks().forEach(track => track.stop());
                
                // Déterminer si c'est un vrai microphone
                const realMicrophone = hasRealAudioContext && hasAnalyser && hasStream;
                
                if (realMicrophone) {
                    return {
                        success: true,
                        message: 'Microphone connecté et actif',
                        realMicrophone: true,
                        details: {
                            audioContext: hasRealAudioContext,
                            analyser: hasAnalyser,
                            stream: hasStream
                        }
                    };
                } else {
                    return {
                        success: true,
                        message: 'AudioIN activé (mode simulation)',
                        realMicrophone: false,
                        details: {
                            audioContext: hasRealAudioContext,
                            analyser: hasAnalyser,
                            stream: hasStream
                        }
                    };
                }
                
            } catch (error) {
                if (stream) {
                    stream.getTracks().forEach(track => track.stop());
                }
                
                if (error.name === 'NotAllowedError') {
                    return {
                        success: false,
                        message: 'Autorisation microphone refusée',
                        realMicrophone: false
                    };
                } else if (error.name === 'NotFoundError') {
                    return {
                        success: false,
                        message: 'Aucun microphone détecté',
                        realMicrophone: false
                    };
                } else {
                    return {
                        success: false,
                        message: `Erreur: ${error.message}`,
                        realMicrophone: false
                    };
                }
            }
            
        } catch (error) {
            return {
                success: false,
                message: `Erreur inattendue: ${error.message}`,
                realMicrophone: false
            };
        }
    }
    
    setupMicrophoneVumeter() {
        const vumeterFill = document.getElementById('vumeter-fill');
        const vumeterStatus = document.getElementById('vumeter-status');
        
        if (!vumeterFill || !vumeterStatus) {
            console.warn('⚠️ Éléments du vu-mètre non trouvés');
            return;
        }
        
        let animationId = null;
        let isActive = false;
        let frameCount = 0;
        
        // Variables pour l'indicateur de niveau maximum
        let currentPeak = 0;
        let peakTimeout = null;
        
        function updateVumeter(level = 0) {
            const vumeterPeak = document.getElementById('vumeter-peak');
            if (!vumeterFill) return;
            
            // Convertir le niveau (0-1) en pourcentage (0-100)
            const percentage = Math.round(level * 100);
            
            // Supprimer toutes les classes de niveau
            vumeterFill.className = 'vumeter-fill';
            
            // Ajouter la classe de niveau appropriée
            if (percentage > 0) {
                const levelClass = `vumeter-level-${Math.min(percentage, 100)}`;
                vumeterFill.classList.add(levelClass);
            }
            
            // Gérer l'indicateur de niveau maximum
            updatePeakIndicator(percentage);
            
            // Debug: afficher le pourcentage seulement si > 5%
            if (percentage > 5) {
                console.log('🎤 Vu-mètre:', percentage + '%');
            }
        }
        
        function updatePeakIndicator(percentage) {
            const vumeterPeak = document.getElementById('vumeter-peak');
            if (!vumeterPeak) return;
            
            // Mettre à jour le niveau maximum si le nouveau niveau est plus élevé
            if (percentage > currentPeak) {
                currentPeak = percentage;
                vumeterPeak.style.width = currentPeak + '%';
                vumeterPeak.classList.remove('fade-out');
                
                // Réinitialiser le timeout de disparition
                if (peakTimeout) {
                    clearTimeout(peakTimeout);
                }
                
                // Programmer la disparition après 1 seconde
                peakTimeout = setTimeout(() => {
                    vumeterPeak.classList.add('fade-out');
                    
                    // Réinitialiser le peak après la disparition
                    setTimeout(() => {
                        currentPeak = 0;
                        vumeterPeak.style.width = '0%';
                        vumeterPeak.classList.remove('fade-out');
                    }, 1000);
                }, 1000);
            }
        }
        
        function startVumeterMonitoring() {
            if (isActive) return;
            
            isActive = true;
            
            // Debug: vérifier l'état d'AudioIN (une seule fois)
            if (typeof AudioIN !== 'undefined') {
                console.log('🎤 AudioIN status initial:', {
                    ok: AudioIN.ok_b,
                    active: AudioIN.audioActif_b,
                    analyser: !!AudioIN.analyserNode
                });
            }
            
            // Utiliser le AudioLevelProvider global
            if (typeof addAudioLevelListener === 'function') {
                // Ajouter un listener pour les changements de niveau
                addAudioLevelListener((level) => {
                    if (!isActive) return;
                    
                    let status = 'déconnecté';
                    
                    // Déterminer le statut basé sur le niveau
                    if (level > 0.005) {
                        status = 'connecté';
                    } else if (typeof AudioIN !== 'undefined' && AudioIN.ok_b) {
                        status = 'connecté';
                    }
                    
                    updateVumeter(level);
                    
                    if (vumeterStatus) {
                        if (status === 'connecté') {
                            vumeterStatus.textContent = level > 0.02 ? (window.t('settings.diapason.status.active') || '') : (window.t('settings.diapason.connectedMicrophone') || '');
                            vumeterStatus.className = 'vumeter-status connected';
                        } else {
                            vumeterStatus.textContent = window.t('audio.microphoneDisconnected') || '';
                            vumeterStatus.className = 'vumeter-status disconnected';
                        }
                    }
                });
                
                // Le monitoring sera démarré par handleTabSpecificActions quand l'onglet audio est actif
                console.log('🎤 Vu-mètre: Prêt à être activé');
                
                console.log('🎤 Vu-mètre: Utilisation du AudioLevelProvider');
            } else {
                console.warn('⚠️ AudioLevelProvider non disponible, utilisation du mode fallback');
                // Mode fallback (ancien code)
                monitorMicrophoneFallback();
            }
        }
        
        function monitorMicrophoneFallback() {
            function monitorMicrophone() {
                if (!isActive) return;
                
                try {
                    let level = 0;
                    let status = 'déconnecté';
                    
                    // Vérifier si AudioIN est disponible et actif
                    if (typeof AudioIN !== 'undefined' && AudioIN.audioActif_b && AudioIN.analyserNode) {
                        // Utiliser l'analyserNode pour obtenir le vrai niveau audio
                        const bufferLength = AudioIN.analyserNode.frequencyBinCount;
                        const timeDataArray = new Uint8Array(bufferLength);
                        
                        // Obtenir les données temporelles (niveau audio réel)
                        AudioIN.analyserNode.getByteTimeDomainData(timeDataArray);
                        
                        // Calculer le niveau RMS (Root Mean Square)
                        let sum = 0;
                        let count = 0;
                        
                        for (let i = 0; i < bufferLength; i++) {
                            // Convertir les données 8-bit en valeurs signées (-128 à 127)
                            const sample = (timeDataArray[i] - 128) / 128;
                            sum += sample * sample; // Carré pour RMS
                            count++;
                        }
                        
                        if (count > 0) {
                            const rms = Math.sqrt(sum / count);
                            level = Math.min(rms, 1.0); // Limiter à 1.0
                            
                            // Appliquer une courbe de réponse pour un meilleur rendu visuel
                            level = Math.pow(level, 0.5); // Courbe plus sensible
                            
                            // Seuil minimal pour éviter le bruit
                            if (level < 0.005) {
                                level = 0;
                            }
                            
                            status = 'connecté';
                        }
                        
                    } else if (typeof AudioIN !== 'undefined' && AudioIN.ok_b) {
                        // AudioIN autorisé mais pas encore actif
                        level = 0.005; // Niveau très faible pour indiquer "connecté"
                        status = 'connecté';
                    }
                    
                    updateVumeter(level);
                    
                    if (vumeterStatus) {
                        if (status === 'connecté') {
                            vumeterStatus.textContent = level > 0.02 ? (window.t('settings.diapason.status.active') || '') : (window.t('settings.diapason.connectedMicrophone') || '');
                            vumeterStatus.className = 'vumeter-status connected';
                        } else {
                            vumeterStatus.textContent = window.t('audio.microphoneDisconnected') || '';
                            vumeterStatus.className = 'vumeter-status disconnected';
                        }
                    }
                    
                } catch (error) {
                    console.warn('⚠️ Erreur monitoring microphone:', error);
                    updateVumeter(0);
                    if (vumeterStatus) {
                        vumeterStatus.textContent = window.t('settings.diapason.status.error') || '';
                        vumeterStatus.className = 'vumeter-status disconnected';
                    }
                }
                
                animationId = requestAnimationFrame(monitorMicrophone);
            }
            
            monitorMicrophone();
        }
        
        function stopVumeterMonitoring() {
            isActive = false;
            
            // Arrêter le AudioLevelProvider
            if (typeof stopAudioLevelMonitoring === 'function') {
                stopAudioLevelMonitoring();
            }
            
            // Arrêter l'animation frame si elle existe
            if (animationId) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
            
            updateVumeter(0);
        }
        
        // Événements pour les boutons
        // Boutons microphone supprimés car activation automatique
        
        // Démarrer le monitoring automatiquement
        console.log('🎤 Démarrage du monitoring du vu-mètre...');
        startVumeterMonitoring();
    }
    
    setupInstrumentEvents() {
        // Événements pour les instruments
        const instrumentCards = document.querySelectorAll('[id^="choixIns_"]');
        instrumentCards.forEach(card => {
            card.addEventListener('click', (e) => {
                e.stopPropagation();
                
                // Retirer la sélection de tous les instruments
                document.querySelectorAll('[id^="choixIns_"]').forEach(c => {
                    c.classList.remove('selectCase');
                    c.classList.add('unSelectCase');
                });
                
                // Sélectionner l'instrument cliqué
                card.classList.remove('unSelectCase');
                card.classList.add('selectCase');
                
                // Sauvegarder dans localStorage
                localStorage.setItem('choixInstrument', card.id);
                
                // Appeler la fonction originale si elle existe
                if (typeof choixInstru === 'function') {
                    console.log('🎸 Appel de choixInstru pour:', card.id);
                    choixInstru(card);
                } else {
                    console.warn('⚠️ Fonction choixInstru non disponible');
                }
                
                console.log('🎸 Instrument sélectionné:', card.id);
            });
        });
        
        // Événements pour gauche/droite
        const handednessCards = document.querySelectorAll('[id^="choixGD_"]');
        handednessCards.forEach(card => {
            card.addEventListener('click', (e) => {
                e.stopPropagation();
                
                // Retirer la sélection de toutes les mains
                document.querySelectorAll('[id^="choixGD_"]').forEach(c => {
                    c.classList.remove('selectCase');
                    c.classList.add('unSelectCase');
                });
                
                // Sélectionner la main cliquée
                card.classList.remove('unSelectCase');
                card.classList.add('selectCase');
                
                // Sauvegarder dans localStorage
                const handedness = card.id === 'choixGD_Gauche' ? 'Gauche' : 'Droite';
                localStorage.setItem('choixGD', handedness);
                
                // Appeler la fonction originale si elle existe
                if (typeof choixInstruGD === 'function') {
                    console.log('🤚 Appel de choixInstruGD pour:', card.id);
                    choixInstruGD(card);
                } else {
                    console.warn('⚠️ Fonction choixInstruGD non disponible');
                }
                
                console.log('🤚 Main sélectionnée:', handedness);
            });
        });
        
        // Événements pour haut/bas
        const positionCards = document.querySelectorAll('#choix_hautBas_div_B, #choix_hautBas_div_H');
        positionCards.forEach(card => {
            card.addEventListener('click', (e) => {
                e.stopPropagation();
                
                // Retirer la sélection de toutes les positions
                document.querySelectorAll('#choix_hautBas_div_B, #choix_hautBas_div_H').forEach(c => {
                    c.classList.remove('selectCase');
                });
                
                // Sélectionner la position cliquée
                card.classList.add('selectCase');
                
                // Déterminer la position
                const position = card.id === 'choix_hautBas_div_H' ? 'Haut' : 'Bas';
                localStorage.setItem('choixHautBas', position);
                
                // Appeler la fonction originale si elle existe
                if (typeof choixHautBas === 'function') {
                    const value = card.id === 'choix_hautBas_div_H' ? 'haut' : 'bas';
                    console.log('⬆️ Appel de choixHautBas pour:', card.id, 'position:', value);
                    choixHautBas(card, value);
                } else {
                    console.warn('⚠️ Fonction choixHautBas non disponible');
                }
                
                console.log('⬆️ Position sélectionnée:', position);
            });
        });
    }
    
    /**
     * Activer automatiquement le microphone quand l'onglet audio est ouvert
     */
    async activateMicrophoneAutomatically() {
        const vumeterStatus = document.getElementById('vumeter-status');
        
        if (vumeterStatus) {
            vumeterStatus.textContent = window.t('diapason.autoActivation') || '';
            vumeterStatus.className = 'vumeter-status connecting';
        }
        
        try {
            console.log('🎤 Activation automatique du microphone...');
            
            // Vérifier si getUserMedia est disponible
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('getUserMedia non supporté');
            }
            
            // Demander l'accès au microphone
            const stream = await navigator.mediaDevices.getUserMedia({ 
                audio: { 
                    echoCancellation: true, 
                    noiseSuppression: true, 
                    autoGainControl: true 
                } 
            });
            
            // Vérifier qu'il y a des pistes audio
            const audioTracks = stream.getAudioTracks();
            if (audioTracks.length === 0) {
                throw new Error('Aucune piste audio détectée');
            }
            
            // Activer AudioIN si nécessaire
            if (typeof AudioIN !== 'undefined' && !AudioIN.audioActif_b) {
                console.log('🎤 Activation d\'AudioIN...');
                AudioIN.on();
                
                // Attendre que AudioIN soit prêt
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
            
            // Démarrer le monitoring du vu-mètre
            if (typeof startVumeterMonitoring === 'function') {
                startVumeterMonitoring();
            }
            
            // Arrêter le stream de test (AudioIN a maintenant son propre stream)
            stream.getTracks().forEach(track => track.stop());
            
            // Mettre à jour le statut
            if (vumeterStatus) {
                vumeterStatus.textContent = window.t('settings.diapason.connectedMicrophone') || '';
                vumeterStatus.className = 'vumeter-status connected';
            }
            
            console.log('✅ Microphone activé automatiquement');
            
        } catch (error) {
            console.warn('⚠️ Erreur activation automatique microphone:', error);
            
            if (vumeterStatus) {
                if (error.name === 'NotAllowedError') {
                    vumeterStatus.textContent = window.t('diapason.permissionRequired') || '';
                    vumeterStatus.className = 'vumeter-status disconnected';
                } else if (error.name === 'NotFoundError') {
                    vumeterStatus.textContent = window.t('errors.microphoneNotFound') || '';
                    vumeterStatus.className = 'vumeter-status disconnected';
                } else {
                    vumeterStatus.textContent = window.t('settings.diapason.status.error') || '';
                    vumeterStatus.className = 'vumeter-status disconnected';
                }
            }
        }
    }
    
    /**
     * Gérer les actions spécifiques à chaque onglet
     */
    handleTabSpecificActions(tabName) {
        console.log(`🎛️ Actions spécifiques pour l'onglet: ${tabName}`);
        
        switch (tabName) {
            case 'audio':
                // Activer le vu-mètre quand on entre dans l'onglet audio
                this.activateVumeter();
                break;
            case 'diapa':
                // Activer le monitoring de fréquence quand on entre dans l'onglet diapason
                this.activateFrequencyMonitoring();
                break;
            default:
                // Désactiver le vu-mètre et le monitoring de fréquence pour les autres onglets
                this.deactivateVumeter();
                this.deactivateFrequencyMonitoring();
                break;
        }
    }
    
    /**
     * Activer le vu-mètre
     */
    activateVumeter() {
        console.log('🎤 Activation du vu-mètre...');
        
        // Démarrer le monitoring du vu-mètre
        if (typeof startVumeterMonitoring === 'function') {
            startVumeterMonitoring();
        }
        
        // Démarrer le AudioLevelProvider si nécessaire
        if (typeof startAudioLevelMonitoring === 'function') {
            startAudioLevelMonitoring();
        }
    }
    
    /**
     * Désactiver le vu-mètre
     */
    deactivateVumeter() {
        console.log('🎤 Désactivation du vu-mètre...');
        
        // Arrêter le monitoring du vu-mètre
        if (typeof stopVumeterMonitoring === 'function') {
            stopVumeterMonitoring();
        }
        
        // Arrêter le AudioLevelProvider
        if (typeof stopAudioLevelMonitoring === 'function') {
            stopAudioLevelMonitoring();
        }
    }
    
    /**
     * Activer le monitoring de fréquence
     */
    activateFrequencyMonitoring() {
        console.log('🎵 Activation du monitoring de fréquence...');
        
        // Forcer l'activation d'AudioIN si nécessaire
        if (typeof AudioIN !== 'undefined' && !AudioIN.audioActif_b) {
            console.log('🎵 Forçage de l\'activation d\'AudioIN...');
            AudioIN.on();
        }
        
        // Mettre à jour le statut
        const diapasonStatus = document.getElementById('diapason-status');
        if (diapasonStatus) {
            if (typeof AudioIN !== 'undefined' && AudioIN.audioActif_b) {
                diapasonStatus.textContent = t('diapason.monitoringActive') + ' - ' + t('diapason.speakInMicrophone');
                diapasonStatus.className = 'status-text active';
            } else {
                diapasonStatus.textContent = t('diapason.microphoneNotActive');
                diapasonStatus.className = 'status-text inactive';
            }
        }
        
        // Démarrer le monitoring de fréquence
        if (typeof AudioIN !== 'undefined' && typeof AudioIN.startAudio === 'function') {
            AudioIN.startAudio();
            console.log('✅ Monitoring audio démarré automatiquement');
        } else if (typeof window.startAudioMonitoring === 'function') {
            window.startAudioMonitoring();
            console.log('✅ Monitoring audio démarré via startAudioMonitoring');
        } else {
            console.log('ℹ️ Monitoring audio non disponible, utilisation du monitoring interne');
        }
        
        // Forcer le démarrage du monitoring de fréquence après un délai
        setTimeout(() => {
            if (typeof startFrequencyMonitoring === 'function') {
                console.log('🎵 Démarrage forcé du monitoring de fréquence...');
                startFrequencyMonitoring();
            }
        }, 1000);
    }
    
    /**
     * Arrêter l'intervalle de mise à jour de l'accordeur (le micro reste actif)
     */
    stopFrequencyMonitoring() {
        if (this.frequencyInterval) {
            clearInterval(this.frequencyInterval);
            this.frequencyInterval = null;
        }
    }
    
    /**
     * Désactiver le monitoring de fréquence
     */
    deactivateFrequencyMonitoring() {
        console.log('🎵 Désactivation du monitoring de fréquence...');
        
        // Arrêter le monitoring de fréquence
        if (typeof stopDiapasonMonitoring === 'function') {
            stopDiapasonMonitoring();
        }
    }
    
    /**
     * Configurer le monitoring de fréquence simple
     */
    setupFrequencyMonitoring() {
        const frequencyValue = document.getElementById('frequency-value');
        const noteValue = document.getElementById('note-value');
        const frequencyFill = document.getElementById('frequency-fill');
        const diapasonStatus = document.getElementById('diapason-status');
        
        if (!frequencyValue || !noteValue || !frequencyFill || !diapasonStatus) {
            console.warn('⚠️ Éléments d\'affichage fréquence non trouvés');
            return;
        }
        
        console.log('🎵 Configuration du monitoring de fréquence simple...');
        
        // Vérifier si AudioIN est déjà actif (activation automatique)
        if (typeof AudioIN !== 'undefined' && AudioIN.audioActif_b) {
            console.log('✅ AudioIN déjà actif - monitoring configuré');
            diapasonStatus.textContent = window.t('settings.diapason.status.active') || '';
            diapasonStatus.className = 'status-text active';
        } else {
            console.log('⚠️ AudioIN non actif - attente activation automatique...');
            diapasonStatus.textContent = window.t('diapason.waitingForMicrophone') || '';
            diapasonStatus.className = 'status-text inactive';
        }
        
        // Fonction de mise à jour simple
        const updateFrequency = () => {
            // Paramètres fermés : ne plus détecter ni écrire dans le DOM
            const settingsModal = document.getElementById('settingsModal');
            const modalVisible = (settingsModal && window.getComputedStyle(settingsModal).display !== 'none') || this.isOpen;
            if (!modalVisible) {
                this.stopFrequencyMonitoring();
                return;
            }
            if (typeof AudioIN !== 'undefined' && AudioIN.audioActif_b && AudioIN.freq_actu) {
                const fobj = AudioIN.freq_actu;
                const frequency = Number(fobj.freq) || 0;
                const amplitude = Number(fobj.amplitude) || -Infinity;
                
                if (amplitude > -110 && frequency >= 20 && frequency <= 4000) {
                    // Mettre à jour le nouvel accordeur (aiguille fixe, disque qui tourne)
                    if (window.TunerDial && typeof window.TunerDial.setFrequency === 'function') {
                        window.TunerDial.setFrequency(frequency);
                    }

                    // Compatibilité anciens éléments (masqués)
                    frequencyValue.textContent = Math.round(frequency);
                    
                    // Mettre à jour la note
                    if (typeof AudioIN.noteFromPitch === 'function') {
                        const note = AudioIN.noteFromPitch(frequency);
                        noteValue.textContent = note || '--';
                    }
                    
                    // Mettre à jour la barre de fréquence
                    const percentage = ((frequency - 20) / (4000 - 20)) * 100;
                    frequencyFill.style.width = Math.max(0, Math.min(100, percentage)) + '%';
                    
                    diapasonStatus.textContent = window.t('diapason.frequencyDetected') || '';
                    diapasonStatus.className = 'status-text active';
                } else {
                    // Signal trop faible
                    if (window.TunerDial && typeof window.TunerDial.reset === 'function') {
                        window.TunerDial.reset();
                    }
                    frequencyValue.textContent = '--';
                    noteValue.textContent = '--';
                    frequencyFill.style.width = '0%';
                    diapasonStatus.textContent = window.t('diapason.signalTooWeak') || '';
                    diapasonStatus.className = 'status-text inactive';
                }
            } else {
                // AudioIN non disponible ou non actif
                if (window.TunerDial && typeof window.TunerDial.reset === 'function') {
                    window.TunerDial.reset();
                }
                frequencyValue.textContent = '--';
                noteValue.textContent = '--';
                frequencyFill.style.width = '0%';
                diapasonStatus.textContent = window.t('diapason.waitingForSignal') || '';
                diapasonStatus.className = 'status-text inactive';
            }
        };
        
        // Mettre à jour immédiatement
        updateFrequency();
        
        // Mettre à jour toutes les 100ms
        this.stopFrequencyMonitoring(); // évite d'empiler plusieurs intervalles
        this.frequencyInterval = setInterval(updateFrequency, 100);
        
        console.log('✅ Monitoring de fréquence simple configuré');
    }
    
    /**
     * Activer AudioIN avec toutes les méthodes disponibles
     */
    activateAudioIN() {
        if (typeof AudioIN !== 'undefined') {
            console.log('✅ AudioIN disponible, tentative d\'activation...');
            
            // Essayer toutes les méthodes d'activation
            const methods = [
                'startAudio',
                'startMonitoring', 
                'activateAudio',
                'requestMicrophonePermission'
            ];
            
            methods.forEach(method => {
                if (typeof AudioIN[method] === 'function') {
                    try {
                        AudioIN[method]();
                        console.log(`✅ AudioIN.${method}() appelé`);
                    } catch (error) {
                        console.warn(`⚠️ Erreur AudioIN.${method}():`, error);
                    }
                }
            });
            
            // Vérifier le statut
            if (AudioIN.audioActif_b) {
                console.log('✅ AudioIN activé avec succès');
            } else {
                console.log('⚠️ AudioIN non activé, tentative de réactivation...');
                // Réessayer après un délai
                setTimeout(() => {
                    this.activateAudioIN();
                }, 1000);
            }
        } else {
            console.log('❌ AudioIN non disponible');
        }
        
        // Essayer d'autres méthodes de monitoring
        if (typeof window.startAudioMonitoring === 'function') {
            window.startAudioMonitoring();
            console.log('✅ startAudioMonitoring() appelé');
        }
        
        if (typeof window.startDiapasonMonitoring === 'function') {
            window.startDiapasonMonitoring();
            console.log('✅ startDiapasonMonitoring() appelé');
        }
    }
    
    /**
     * Mettre à jour l'affichage de la fréquence
     */
    updateFrequencyDisplay(frequency, isSimulated = false) {
        const freqRange = document.querySelector('.freq-range');
        if (freqRange) {
            if (frequency && frequency >= 20 && frequency <= 4000) {
                const suffix = isSimulated ? ' ' + (window.t('diapason.simulated') || '') : '';
                freqRange.textContent = `${Math.round(frequency)}Hz${suffix}`;
            } else {
                freqRange.textContent = '20Hz - 4000Hz';
            }
        }
    }
    
    /**
     * Créer le cadran de fréquence avec les marques et labels
     */
    createFrequencyDial() {
        const dialMarks = document.getElementById('dial-marks');
        const dialLabels = document.getElementById('dial-labels');
        
        if (!dialMarks || !dialLabels) {
            console.warn('⚠️ Éléments du cadran non trouvés');
            return;
        }
        
        // Vider les conteneurs existants
        dialMarks.innerHTML = '';
        dialLabels.innerHTML = '';
        
        // Créer les marques principales (tous les 500Hz)
        for (let i = 0; i <= 8; i++) {
            const frequency = i * 500; // 0, 500, 1000, 1500, 2000, 2500, 3000, 3500, 4000
            const angle = this.frequencyToAngle(frequency);
            
            // Marque principale
            const mark = document.createElement('div');
            mark.className = 'dial-mark major';
            mark.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
            dialMarks.appendChild(mark);
            
            // Label
            if (frequency > 0 && frequency <= 4000) {
                const label = document.createElement('div');
                label.className = 'dial-label';
                label.textContent = frequency + 'Hz';
                label.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
                dialLabels.appendChild(label);
            }
        }
        
        // Créer les marques mineures (tous les 100Hz)
        for (let i = 1; i < 40; i++) {
            const frequency = i * 100;
            if (frequency % 500 !== 0) { // Éviter les doublons avec les marques principales
                const angle = this.frequencyToAngle(frequency);
                
                const mark = document.createElement('div');
                mark.className = 'dial-mark minor';
                mark.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
                dialMarks.appendChild(mark);
            }
        }
        
        console.log('✅ Cadran de fréquence créé avec graduations centrées');
    }
    
    /**
     * Convertir une fréquence en angle (180° à 0°)
     * 20Hz = 180°, 4000Hz = 0°
     */
    frequencyToAngle(frequency) {
        const minFreq = 20;
        const maxFreq = 4000;
        const minAngle = 180;
        const maxAngle = 0;
        
        // Limiter la fréquence dans la plage
        const clampedFreq = Math.max(minFreq, Math.min(maxFreq, frequency));
        
        // Conversion logarithmique pour une meilleure répartition
        const logMin = Math.log(minFreq);
        const logMax = Math.log(maxFreq);
        const logFreq = Math.log(clampedFreq);
        
        const ratio = (logFreq - logMin) / (logMax - logMin);
        const angle = minAngle + (maxAngle - minAngle) * ratio;
        
        return angle;
    }
    
    /**
     * Mettre à jour la position de l'aiguille
     */
    updateDialNeedle(frequency) {
        const needle = document.getElementById('dial-needle');
        const currentFreq = document.getElementById('current-freq');
        
        if (!needle || !currentFreq) {
            console.warn('⚠️ Éléments du cadran non trouvés pour updateDialNeedle');
            return;
        }
        
        console.log(`🎯 Mise à jour aiguille: ${frequency ? frequency + 'Hz' : 'reset'}`);
        
        if (frequency && frequency >= 20 && frequency <= 4000) {
            const angle = this.frequencyToAngle(frequency);
            
            // Ajouter la classe moving pour une animation plus fluide
            needle.classList.add('moving');
            
            // Mettre à jour la position de l'aiguille
            needle.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
            
            // Mettre à jour l'affichage de la fréquence
            currentFreq.textContent = Math.round(frequency) + ' Hz';
            
            console.log(`✅ Aiguille mise à jour: ${frequency}Hz → ${angle}°`);
            
            // Retirer la classe moving après l'animation
            setTimeout(() => {
                needle.classList.remove('moving');
            }, 100);
        } else {
            // Fréquence hors plage ou invalide
            needle.style.transform = `translate(-50%, -50%) rotate(180deg)`; // Position par défaut
            currentFreq.textContent = '-- Hz';
            console.log('🔄 Aiguille remise à la position par défaut (180°)');
        }
    }
    
    /**
     * Joue un son de test pour l'accord (Am)
     */
    playAccordTestSound(volumePercent) {
        try {
            // Utiliser TestAudio.playPiano si disponible
            if (typeof TestAudio !== 'undefined' && TestAudio.playPiano) {
                // Jouer un accord Am (A, C, E)
                if (typeof AMP !== 'undefined' && AMP.instruPiano) {
                    const currentTime = AMP.actx ? AMP.actx.currentTime : 0;
                    
                    // Note A (La) - 57
                    // Note C (Do) - 60  
                    // Note E (Mi) - 64
                    const notes = [57, 60, 64];
                    
                    notes.forEach(note => {
                        try {
                            if (typeof AMP.instruPiano.then === 'function') {
                                AMP.instruPiano.then(function (piano) {
                                    piano.play(note, currentTime, { gain: volumePercent * 0.3 })
                                        .stop(currentTime + 0.8);
                                });
                            } else if (typeof AMP.instruPiano.play === 'function') {
                                AMP.instruPiano.play(note, currentTime, { gain: volumePercent * 0.3 })
                                    .stop(currentTime + 0.8);
                            }
                        } catch (error) {
                            console.log('🔧 Erreur lors du test audio accord:', error);
                        }
                    });
                }
            } else {
                // Fallback avec Web Audio API
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                
                // Accord Am : A(220Hz), C(261.63Hz), E(329.63Hz)
                const frequencies = [220, 261.63, 329.63];
                
                frequencies.forEach(freq => {
                    const oscillator = audioContext.createOscillator();
                    const gainNode = audioContext.createGain();
                    
                    oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);
                    oscillator.type = 'triangle';
                    gainNode.gain.setValueAtTime(volumePercent * 0.1, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
                    
                    oscillator.connect(gainNode);
                    gainNode.connect(audioContext.destination);
                    
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.8);
                });
            }
            
            console.log('🎹 Son de test accord joué avec volume:', Math.round(volumePercent * 100) + '%');
            
        } catch (error) {
            console.warn('⚠️ Erreur lors du test audio accord:', error);
        }
    }
}

// Créer l'instance globale seulement quand nécessaire
window.ModalSettings = null;

// Fonction pour initialiser la modale quand nécessaire
window.initModalSettings = function() {
    if (!window.ModalSettings) {
        window.ModalSettings = new ModalSettings();
        window.ModalSettings.init();
    }
    return window.ModalSettings;
};

// Fonction globale pour forcer la mise à jour de la visibilité
window.updateSettingsButtonVisibility = function() {
    if (window.ModalSettings) {
        window.ModalSettings.forceUpdateVisibility();
    }
};

// Fonction globale pour forcer l'affichage du bouton (accueil)
window.showSettingsButton = function() {
    if (window.ModalSettings) {
        window.ModalSettings.showSettingsButton();
    }
};

// Fonction globale pour forcer le masquage du bouton (exercice)
window.hideSettingsButton = function() {
    if (window.ModalSettings) {
        window.ModalSettings.hideSettingsButton();
    }
};

// Fonction pour forcer l'activation du microphone (simplifiée)
window.forceActivateMicrophone = function() {
    console.log('🎤 Tentative d\'activation du microphone...');
    
    // Essayer d'activer AudioIN
    if (typeof AudioIN !== 'undefined') {
        if (typeof AudioIN.on === 'function') {
            AudioIN.on();
            console.log('✅ AudioIN.on() appelé');
        }
    }
    
    // Forcer la mise à jour du statut
    setTimeout(() => {
        const diapasonStatus = document.getElementById('diapason-status');
        if (diapasonStatus) {
            if (typeof AudioIN !== 'undefined' && AudioIN.audioActif_b) {
                diapasonStatus.textContent = window.t('diapason.microphoneEnabled') || '';
                diapasonStatus.className = 'status-text active';
            } else {
                diapasonStatus.textContent = window.t('settings.diapason.connectMicrophone') || '';
                diapasonStatus.className = 'status-text inactive';
            }
        }
    }, 1000);
};

console.log('🎛️ ModalSettings chargé et prêt (initialisation différée)'); 