/**
 * CHARGEMENT DU SYSTÈME MULTILINGUE
 * =================================
 * 
 * Ce script charge le système multilingue et l'intègre
 * automatiquement dans l'application existante.
 */

(function () {
    'use strict';
    
    console.log('🌍 Chargement du système multilingue...');
    
    // Fonction pour charger le script multilingue
    function loadLanguageManager() {
        return new Promise((resolve, reject) => {
            // Vérifier si le script est déjà chargé
            if (window.LanguageManager) {
                console.log('✅ LanguageManager déjà chargé');
                resolve(window.LanguageManager);
                return;
            }
            
            // Créer le script
            const script = document.createElement('script');
            script.src = 'js/utils/textes.js';
            script.onload = () => {
                console.log('✅ Script multilingue chargé');
                resolve(window.LanguageManager);
            };
            script.onerror = () => {
                console.error('❌ Erreur lors du chargement du script multilingue');
                reject(new Error('Impossible de charger le système multilingue'));
            };
            
            // Ajouter le script au head
            document.head.appendChild(script);
        });
    }
    
    // Fonction pour appliquer les traductions aux éléments existants
    function applyTranslationsToExistingElements() {
        if (!window.LanguageManager) {
            console.warn('⚠️ LanguageManager non disponible');
            return;
        }
        
        console.log('🔄 Application des traductions aux éléments existants...');
        
        // Traduire les éléments avec des textes en dur
        const translations = [
            // Paramètres
            { selector: '.modal-title img[alt="Paramètres"]', key: 'common.settings', attr: 'alt' },
            { selector: '.modal-tab img[alt="Instruments"]', key: 'navigation.instruments', attr: 'alt' },
            { selector: '.modal-tab img[alt="Audio"]', key: 'audio.volume', attr: 'alt' },
            { selector: '.modal-tab img[alt="Diapason"]', key: 'navigation.diapason', attr: 'alt' },
            
            // Instruments
            { selector: '.instrument-card img[alt="Basse 4 Cordes"]', key: 'instruments.bass4', attr: 'alt' },
            { selector: '.instrument-card img[alt="Basse 5 Cordes"]', key: 'instruments.bass5', attr: 'alt' },
            { selector: '.instrument-card img[alt="Basse 6 Cordes"]', key: 'instruments.bass6', attr: 'alt' },
            { selector: '.instrument-card img[alt="Banjo"]', key: 'instruments.banjo', attr: 'alt' },
            { selector: '.instrument-card img[alt="Guitare"]', key: 'instruments.guitar', attr: 'alt' },
            { selector: '.instrument-card img[alt="Violon"]', key: 'instruments.violin', attr: 'alt' },
            { selector: '.handedness-card img[alt="Gaucher"]', key: 'instruments.leftHanded', attr: 'alt' },
            { selector: '.handedness-card img[alt="Droitier"]', key: 'instruments.rightHanded', attr: 'alt' },
            { selector: '.position-card img[alt="Bas"]', key: 'instruments.lowPosition', attr: 'alt' },
            { selector: '.position-card img[alt="Haut"]', key: 'instruments.highPosition', attr: 'alt' },
            
            // Audio
            { selector: '.audio-control-label:contains("Volume Basse/Guitare")', key: 'audio.bassGuitarVolume', type: 'text' },
            { selector: '.audio-control-label:contains("Volume MIDI")', key: 'audio.midiVolume', type: 'text' },
            { selector: '.audio-control-label:contains("Volume Métronome")', key: 'audio.metronomeVolume', type: 'text' },
            { selector: '.audio-control-label:contains("Volume Microphone")', key: 'audio.microphoneVolume', type: 'text' },
            
            // Messages d'aide microphone
            { selector: '.help-header h3', key: 'audio.microphoneHelpTitle', type: 'text' },
            { selector: '.help-header p', key: 'audio.microphoneHelpDescription', type: 'text' },
            { selector: '.step-content strong:contains("Paramètres du téléphone")', key: 'audio.microphoneStep1', type: 'text' },
            { selector: '.step-content strong:contains("Permissions")', key: 'audio.microphoneStep2', type: 'text' },
            { selector: '.step-content strong:contains("Autoriser")', key: 'audio.microphoneStep3', type: 'text' },
            { selector: '.step-content strong:contains("Redémarrer")', key: 'audio.microphoneStep4', type: 'text' },
            
            // Boutons
            { selector: '#testMicrophoneBtn', key: 'audio.microphoneTest', type: 'text' },
            { selector: '#requestPermissionBtn', key: 'audio.microphoneRequest', type: 'text' },
            
            // Diapason
            { selector: '#modal-diapa h3', key: 'diapason.title', type: 'text' },
            { selector: '#modal-diapa p:contains("Migration en cours")', key: 'diapason.migrationInProgress', type: 'text' },
            { selector: '#modal-diapa p:contains("Le contenu du diapason")', key: 'diapason.contentWillBeIntegrated', type: 'text' }
        ];
        
        translations.forEach(translation => {
            try {
                let elements;
                
                if (translation.selector.includes(':contains(')) {
                    // Sélecteur jQuery avec :contains
                    const selector = translation.selector.split(':contains(')[0];
                    const containsText = translation.selector.match(/:contains\("([^"]+)"\)/)[1];
                    elements = Array.from(document.querySelectorAll(selector)).filter(el => 
                        el.textContent.includes(containsText)
                    );
                } else {
                    elements = document.querySelectorAll(translation.selector);
                }
                
                elements.forEach(element => {
                    const text = window.LanguageManager.get(translation.key);
                    if (text && text !== translation.key) {
                        if (translation.attr) {
                            element.setAttribute(translation.attr, text);
                        } else if (translation.type === 'text') {
                            element.textContent = text;
                        }
                    }
                });
            } catch (error) {
                console.warn(`⚠️ Erreur lors de la traduction: ${translation.key}`, error);
            }
        });
        
        console.log('✅ Traductions appliquées aux éléments existants');
    }
    
    // Fonction pour remplacer les alertes existantes
    function replaceExistingAlerts() {
        if (!window.LanguageManager) return;
        
        console.log('🔄 Remplacement des alertes existantes...');
        
        // Remplacer les alertes dans les modules existants
        const alertReplacements = {
            // AudioIN.js
            'Sorry, but the Web Audio API is not supported by your browser.': 'errors.webAudioNotSupported',
            'Error capturing audio.': 'errors.audioCaptureError',
            'getUserMedia not supported in this browser.': 'errors.getUserMediaNotSupported',
            
            // Storage.js
            'Impossible de lire le fichier.': 'errors.fileReadError',
            
            // AudioIN_Adapter.js
            'Erreur d\'accès au microphone. Veuillez autoriser l\'accès au microphone et recharger la page.': 'errors.microphoneAccessError'
        };
        
        // Intercepter les appels à alert
        const originalAlert = window.alert;
        window.alert = function(message) {
            const translationKey = alertReplacements[message];
            if (translationKey) {
                const translatedMessage = window.LanguageManager.get(translationKey);
                return originalAlert(translatedMessage);
            }
            return originalAlert(message);
        };
        
        console.log('✅ Alertes remplacées');
    }
    
    // Fonction pour ajouter un sélecteur de langue dans les paramètres
    function addLanguageSelector() {
        // DÉSACTIVÉ : Ne pas ajouter l'onglet langue pour l'instant
        console.log('🌍 Sélecteur de langue désactivé (comme demandé)');
        return;
        
        if (!window.LanguageManager) return;
        
        console.log('🔄 Ajout du sélecteur de langue...');
        
        // Chercher la modale des paramètres
        const modalSettings = document.querySelector('.modal-settings');
        if (!modalSettings) {
            console.warn('⚠️ Modale des paramètres non trouvée');
            return;
        }
        
        // Ajouter un nouvel onglet pour la langue
        const tabsContainer = modalSettings.querySelector('.modal-tabs');
        if (tabsContainer) {
            const languageTab = document.createElement('button');
            languageTab.className = 'modal-tab';
            languageTab.setAttribute('data-tab', 'language');
            languageTab.innerHTML = '<img src="img/icone/settings-gear.svg" alt="' + (window.LanguageManager.get('settings.language') || '') + '">';
            tabsContainer.appendChild(languageTab);
            
            // Ajouter le contenu de l'onglet langue
            const contentContainer = modalSettings.querySelector('.modal-content');
            if (contentContainer) {
                const languageContent = document.createElement('div');
                languageContent.className = 'modal-tab-content';
                languageContent.id = 'tab-language';
                languageContent.innerHTML = `
                    <div class="language-selector">
                        <h3><img class="ui-icon ui-icon--title" src="img/ui-icons/globe.png" alt=""> ${window.LanguageManager.get('settings.language')}</h3>
                        <div class="language-options">
                            ${window.LanguageManager.getSupportedLanguages().map(lang => `
                                <div class="language-option ${lang === window.LanguageManager.getCurrentLanguage() ? 'active' : ''}" 
                                     data-language="${lang}">
                                    <span class="language-name">${window.LanguageManager.getLanguageName(lang)}</span>
                                    <span class="language-code">${lang.toUpperCase()}</span>
                                </div>
                            `).join('')}
                        </div>
                        <div class="language-info">
                            <p>${window.LanguageManager.get('info.languageChange') || ''}</p>
                        </div>
                    </div>
                `;
                contentContainer.appendChild(languageContent);
                
                // Ajouter les événements
                languageContent.querySelectorAll('.language-option').forEach(option => {
                    option.addEventListener('click', () => {
                        const language = option.dataset.language;
                        window.LanguageManager.setLanguage(language);
                        
                        // Mettre à jour l'interface
                        languageContent.querySelectorAll('.language-option').forEach(opt => {
                            opt.classList.remove('active');
                        });
                        option.classList.add('active');
                        
                        // Recharger les traductions
                        applyTranslationsToExistingElements();
                    });
                });
            }
        }
        
        console.log('✅ Sélecteur de langue ajouté');
    }
    
    // Fonction pour ajouter les styles CSS du sélecteur de langue
    function addLanguageStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .language-selector {
                padding: 20px;
            }
            
            .language-selector h3 {
                margin: 0 0 20px 0;
                color: #333;
                font-size: 18px;
                text-align: center;
            }
            
            .language-options {
                display: flex;
                flex-direction: column;
                gap: 10px;
                margin-bottom: 20px;
            }
            
            .language-option {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 15px;
                border: 2px solid #e0e0e0;
                border-radius: 8px;
                cursor: pointer;
                transition: all 0.2s ease;
                background: white;
            }
            
            .language-option:hover {
                border-color: #007bff;
                background: #f8f9fa;
            }
            
            .language-option.active {
                border-color: #007bff;
                background: #e3f2fd;
            }
            
            .language-name {
                font-size: 16px;
                font-weight: 600;
                color: #333;
            }
            
            .language-code {
                font-size: 14px;
                color: #666;
                background: #f0f0f0;
                padding: 4px 8px;
                border-radius: 4px;
            }
            
            .language-info {
                text-align: center;
                color: #666;
                font-size: 14px;
            }
            
            .language-info p {
                margin: 0;
            }
        `;
        document.head.appendChild(style);
    }
    
    // Fonction principale d'initialisation
    async function initMultilingual() {
        try {
            // Charger le gestionnaire de langues
            await loadLanguageManager();
            
            // Attendre que le DOM soit prêt
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => {
                    setTimeout(initMultilingualAfterLoad, 100);
                });
            } else {
                setTimeout(initMultilingualAfterLoad, 100);
            }
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation multilingue:', error);
        }
    }
    
    // Fonction appelée après le chargement du DOM
    function initMultilingualAfterLoad() {
        // Appliquer les traductions aux éléments existants
        applyTranslationsToExistingElements();
        
        // Remplacer les alertes existantes
        replaceExistingAlerts();
        
        // Ajouter les styles
        addLanguageStyles();
        
        // Ajouter le sélecteur de langue
        addLanguageSelector();
        
        // Écouter les changements de langue
        window.addEventListener('languageChanged', () => {
            console.log('🔄 Changement de langue détecté, mise à jour de l\'interface...');
            applyTranslationsToExistingElements();
        });
        
        console.log('✅ Système multilingue intégré avec succès');
    }
    
    // Démarrer l'initialisation
    initMultilingual();
    
})(); 