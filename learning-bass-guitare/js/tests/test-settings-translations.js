/**
 * Test des traductions des réglages
 * 
 * Ce script teste que tous les éléments liés aux réglages
 * sont correctement traduits en anglais
 */

class SettingsTranslationTest {
    constructor() {
        this.testResults = [];
        this.expectedTranslations = {
            'settings.modal.title': 'Settings',
            'settings.modal.instruments': 'Instruments',
            'settings.modal.audio': 'Audio',
            'settings.modal.diapason': 'Diapason',
            'settings.instruments.bass4': '4-String Bass',
            'settings.instruments.bass5': '5-String Bass',
            'settings.instruments.bass6': '6-String Bass',
            'settings.instruments.banjo': 'Banjo',
            'settings.instruments.guitar': 'Guitar',
            'settings.instruments.violin': 'Violin',
            'settings.handedness.left': 'Left-handed',
            'settings.handedness.right': 'Right-handed',
            'settings.position.high': 'High',
            'settings.position.low': 'Low',
            'settings.audio.volumes': 'Volumes',
            'settings.audio.bassGuitar': 'Bass/Guitar',
            'settings.audio.metronome': 'Metronome',
            'settings.audio.microphone': 'Microphone',
            'settings.audio.midi': 'MIDI',
            'settings.diapason.microphoneVisualization': 'Microphone Visualization',
            'settings.diapason.status.inactive': 'Microphone inactive'
        };
    }

    /**
     * Test 1: Vérifier que LanguageManager est disponible
     */
    testLanguageManagerAvailability() {
        console.log('🧪 === TEST 1: Disponibilité de LanguageManager ===');
        
        if (typeof window.LanguageManager !== 'undefined') {
            console.log('✅ LanguageManager disponible');
            this.testResults.push({ test: 'LanguageManager disponible', passed: true });
        } else {
            console.log('❌ LanguageManager non disponible');
            this.testResults.push({ test: 'LanguageManager disponible', passed: false });
        }
    }

    /**
     * Test 2: Vérifier que la langue est en anglais
     */
    testLanguageIsEnglish() {
        console.log('🧪 === TEST 2: Langue en anglais ===');
        
        if (window.LanguageManager) {
            const currentLanguage = window.LanguageManager.getCurrentLanguage();
            console.log(`🌍 Langue actuelle: ${currentLanguage}`);
            
            if (currentLanguage === 'en') {
                console.log('✅ Langue configurée en anglais');
                this.testResults.push({ test: 'Langue en anglais', passed: true });
            } else {
                console.log(`⚠️ Langue actuelle: ${currentLanguage} (doit être 'en')`);
                this.testResults.push({ test: 'Langue en anglais', passed: false });
            }
        } else {
            console.log('❌ LanguageManager non disponible');
            this.testResults.push({ test: 'Langue en anglais', passed: false });
        }
    }

    /**
     * Test 3: Vérifier que toutes les traductions sont disponibles
     */
    testAllTranslationsAvailable() {
        console.log('🧪 === TEST 3: Disponibilité des traductions ===');
        
        if (!window.LanguageManager) {
            console.log('❌ LanguageManager non disponible');
            this.testResults.push({ test: 'Traductions disponibles', passed: false });
            return;
        }

        let allAvailable = true;
        const missingTranslations = [];

        Object.entries(this.expectedTranslations).forEach(([key, expectedValue]) => {
            const parts = key.split('.');
            const category = parts[0];
            const subKey = parts.slice(1).join('.');
            
            try {
                const translation = window.LanguageManager.get(subKey, category);
                if (!translation) {
                    missingTranslations.push(key);
                    allAvailable = false;
                } else {
                    console.log(`✅ ${key}: "${translation}"`);
                }
            } catch (error) {
                missingTranslations.push(key);
                allAvailable = false;
                console.log(`❌ ${key}: Erreur - ${error.message}`);
            }
        });

        if (allAvailable) {
            console.log('✅ Toutes les traductions sont disponibles');
            this.testResults.push({ test: 'Traductions disponibles', passed: true });
        } else {
            console.log('❌ Traductions manquantes:', missingTranslations);
            this.testResults.push({ test: 'Traductions disponibles', passed: false });
        }
    }

    /**
     * Test 4: Vérifier que les éléments HTML sont traduits
     */
    testHTMLElementsTranslated() {
        console.log('🧪 === TEST 4: Éléments HTML traduits ===');
        
        let allTranslated = true;
        const untranslatedElements = [];

        // Vérifier les éléments avec data-translate
        const elements = document.querySelectorAll('[data-translate]');
        console.log(`🔍 ${elements.length} éléments avec data-translate trouvés`);

        elements.forEach(element => {
            const key = element.getAttribute('data-translate');
            const expectedText = this.expectedTranslations[key];
            
            if (expectedText) {
                const actualText = element.textContent.trim();
                if (actualText === expectedText) {
                    console.log(`✅ ${key}: "${actualText}"`);
                } else {
                    console.log(`❌ ${key}: attendu "${expectedText}", obtenu "${actualText}"`);
                    untranslatedElements.push(key);
                    allTranslated = false;
                }
            }
        });

        if (allTranslated) {
            console.log('✅ Tous les éléments HTML sont traduits');
            this.testResults.push({ test: 'Éléments HTML traduits', passed: true });
        } else {
            console.log('❌ Éléments non traduits:', untranslatedElements);
            this.testResults.push({ test: 'Éléments HTML traduits', passed: false });
        }
    }

    /**
     * Test 5: Vérifier la modale des paramètres
     */
    testSettingsModal() {
        console.log('🧪 === TEST 5: Modale des paramètres ===');
        
        const modal = document.getElementById('settingsModal');
        if (!modal) {
            console.log('❌ Modale des paramètres non trouvée');
            this.testResults.push({ test: 'Modale des paramètres', passed: false });
            return;
        }

        // Vérifier le titre
        const title = modal.querySelector('.modal-title');
        if (title && title.textContent.includes('Settings')) {
            console.log('✅ Titre de la modale traduit');
        } else {
            console.log('❌ Titre de la modale non traduit');
            this.testResults.push({ test: 'Modale des paramètres', passed: false });
            return;
        }

        // Vérifier les onglets
        const tabs = modal.querySelectorAll('.modal-tab');
        const expectedTabs = ['Instruments', 'Audio', 'Diapason'];
        let tabsOk = true;

        tabs.forEach((tab, index) => {
            if (expectedTabs[index] && tab.textContent.includes(expectedTabs[index])) {
                console.log(`✅ Onglet ${expectedTabs[index]} traduit`);
            } else {
                console.log(`❌ Onglet ${expectedTabs[index]} non traduit`);
                tabsOk = false;
            }
        });

        if (tabsOk) {
            console.log('✅ Tous les onglets sont traduits');
            this.testResults.push({ test: 'Modale des paramètres', passed: true });
        } else {
            this.testResults.push({ test: 'Modale des paramètres', passed: false });
        }
    }

    /**
     * Test 6: Vérifier les instruments
     */
    testInstruments() {
        console.log('🧪 === TEST 6: Instruments ===');
        
        const instrumentCards = document.querySelectorAll('.instrument-card span[data-translate]');
        const expectedInstruments = [
            'settings.instruments.bass4',
            'settings.instruments.bass5', 
            'settings.instruments.bass6',
            'settings.instruments.banjo',
            'settings.instruments.guitar',
            'settings.instruments.violin'
        ];

        let allInstrumentsOk = true;

        instrumentCards.forEach((card, index) => {
            const key = card.getAttribute('data-translate');
            const expectedText = this.expectedTranslations[key];
            const actualText = card.textContent.trim();

            if (expectedText && actualText === expectedText) {
                console.log(`✅ Instrument ${index + 1}: "${actualText}"`);
            } else {
                console.log(`❌ Instrument ${index + 1}: attendu "${expectedText}", obtenu "${actualText}"`);
                allInstrumentsOk = false;
            }
        });

        if (allInstrumentsOk) {
            console.log('✅ Tous les instruments sont traduits');
            this.testResults.push({ test: 'Instruments traduits', passed: true });
        } else {
            this.testResults.push({ test: 'Instruments traduits', passed: false });
        }
    }

    /**
     * Exécuter tous les tests
     */
    runAllTests() {
        console.log('🚀 === DÉBUT DES TESTS DE TRADUCTION DES RÉGLAGES ===');
        
        this.testLanguageManagerAvailability();
        this.testLanguageIsEnglish();
        this.testAllTranslationsAvailable();
        this.testHTMLElementsTranslated();
        this.testSettingsModal();
        this.testInstruments();
        
        this.printResults();
    }

    /**
     * Afficher les résultats des tests
     */
    printResults() {
        console.log('\n📋 === RÉSULTATS DES TESTS ===');
        
        const passed = this.testResults.filter(r => r.passed === true).length;
        const failed = this.testResults.filter(r => r.passed === false).length;
        
        this.testResults.forEach(result => {
            const status = result.passed ? '✅' : '❌';
            console.log(`${status} ${result.test}`);
        });
        
        console.log(`\n📊 Résumé: ${passed} réussis, ${failed} échoués`);
        
        if (failed === 0) {
            console.log('🎉 TOUS LES TESTS SONT PASSÉS ! Les traductions fonctionnent parfaitement.');
        } else {
            console.log('⚠️ Certains tests ont échoué. Vérifiez les traductions.');
        }
    }
}

// Instance globale
const settingsTranslationTest = new SettingsTranslationTest();

// Fonction globale pour lancer les tests
window.runSettingsTranslationTests = function() {
    settingsTranslationTest.runAllTests();
};

console.log('🧪 SettingsTranslationTest chargé - Utilisez runSettingsTranslationTests() pour tester les traductions');
