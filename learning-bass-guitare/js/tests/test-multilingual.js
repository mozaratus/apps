/**
 * Tests du système multilingue
 * ============================
 * 
 * Script de test pour vérifier le bon fonctionnement
 * du système multilingue de l'application.
 */

class MultilingualTester {
    constructor() {
        this.results = {
            systemLoaded: false,
            languageDetection: false,
            translations: {},
            interfaceUpdates: false,
            alertReplacement: false
        };
    }
    
    /**
     * Test complet du système multilingue
     */
    async runFullTest() {
        console.log('🌍 === TEST SYSTÈME MULTILINGUE ===');
        console.log('===================================');
        
        // Test 1: Vérification du chargement
        await this.testSystemLoading();
        
        // Test 2: Détection de langue
        await this.testLanguageDetection();
        
        // Test 3: Traductions
        await this.testTranslations();
        
        // Test 4: Mise à jour de l'interface
        await this.testInterfaceUpdates();
        
        // Test 5: Remplacement des alertes
        await this.testAlertReplacement();
        
        // Affichage des résultats
        this.displayResults();
        
        return this.results;
    }
    
    /**
     * Test 1: Vérification du chargement du système
     */
    async testSystemLoading() {
        console.log('\n1️⃣ Test du chargement du système...');
        
        const results = {
            languageManagerExists: false,
            globalFunctionsExist: false,
            textsLoaded: false
        };
        
        // Vérifier que LanguageManager existe
        if (window.LanguageManager) {
            results.languageManagerExists = true;
            console.log('✅ LanguageManager chargé');
        } else {
            console.log('❌ LanguageManager non trouvé');
        }
        
        // Vérifier les fonctions globales
        if (typeof window.t === 'function' && typeof window.setLanguage === 'function' && typeof window.getCurrentLanguage === 'function') {
            results.globalFunctionsExist = true;
            console.log('✅ Fonctions globales disponibles');
        } else {
            console.log('❌ Fonctions globales manquantes');
        }
        
        // Vérifier que les textes sont chargés
        if (window.LanguageManager && window.LanguageManager.texts && Object.keys(window.LanguageManager.texts).length > 0) {
            results.textsLoaded = true;
            console.log('✅ Textes chargés');
        } else {
            console.log('❌ Textes non chargés');
        }
        
        this.results.systemLoaded = results.languageManagerExists && results.globalFunctionsExist && results.textsLoaded;
        
        console.log('📊 Résultats chargement:', results);
        return results;
    }
    
    /**
     * Test 2: Détection de langue
     */
    async testLanguageDetection() {
        console.log('\n2️⃣ Test de la détection de langue...');
        
        const results = {
            currentLanguage: null,
            supportedLanguages: [],
            languageDetectionWorks: false,
            localStorageWorks: false
        };
        
        if (window.LanguageManager) {
            // Vérifier la langue actuelle
            results.currentLanguage = window.LanguageManager.getCurrentLanguage();
            console.log(`🌍 Langue actuelle: ${results.currentLanguage}`);
            
            // Vérifier les langues supportées
            results.supportedLanguages = window.LanguageManager.getSupportedLanguages();
            console.log(`🌍 Langues supportées: ${results.supportedLanguages.join(', ')}`);
            
            // Vérifier que la langue actuelle est supportée
            if (results.supportedLanguages.includes(results.currentLanguage)) {
                results.languageDetectionWorks = true;
                console.log('✅ Détection de langue fonctionnelle');
            } else {
                console.log('❌ Langue actuelle non supportée');
            }
            
            // Tester la sauvegarde en localStorage
            try {
                const testLang = 'en';
                window.LanguageManager.setLanguage(testLang);
                const savedLang = localStorage.getItem('app_language');
                if (savedLang === testLang) {
                    results.localStorageWorks = true;
                    console.log('✅ Sauvegarde localStorage fonctionnelle');
                } else {
                    console.log('❌ Sauvegarde localStorage échouée');
                }
                
                // Restaurer la langue originale
                window.LanguageManager.setLanguage(results.currentLanguage);
            } catch (error) {
                console.log('❌ Erreur test localStorage:', error.message);
            }
        }
        
        this.results.languageDetection = results.languageDetectionWorks && results.localStorageWorks;
        
        console.log('📊 Résultats détection:', results);
        return results;
    }
    
    /**
     * Test 3: Traductions
     */
    async testTranslations() {
        console.log('\n3️⃣ Test des traductions...');
        
        const testKeys = [
            'common.settings',
            'common.error',
            'common.success',
            'navigation.home',
            'instruments.bass4',
            'audio.volume',
            'exercises.start',
            'errors.webAudioNotSupported'
        ];
        
        const results = {
            frenchTranslations: {},
            englishTranslations: {},
            spanishTranslations: {},
            germanTranslations: {},
            allTranslationsWork: true
        };
        
        if (window.LanguageManager) {
            // Tester les traductions en français
            console.log('\n🇫🇷 Traductions françaises:');
            results.frenchTranslations = this.testLanguageTranslations('fr', testKeys);
            
            // Tester les traductions en anglais
            console.log('\n🇬🇧 Traductions anglaises:');
            results.englishTranslations = this.testLanguageTranslations('en', testKeys);
            
            // Tester les traductions en espagnol
            console.log('\n🇪🇸 Traductions espagnoles:');
            results.spanishTranslations = this.testLanguageTranslations('es', testKeys);
            
            // Tester les traductions en allemand
            console.log('\n🇩🇪 Traductions allemandes:');
            results.germanTranslations = this.testLanguageTranslations('de', testKeys);
            
            // Vérifier que toutes les traductions fonctionnent
            const allResults = [
                results.frenchTranslations,
                results.englishTranslations,
                results.spanishTranslations,
                results.germanTranslations
            ];
            
            results.allTranslationsWork = allResults.every(lang => 
                Object.values(lang).every(result => result.success)
            );
        }
        
        this.results.translations = results;
        
        console.log('📊 Résultats traductions:', results);
        return results;
    }
    
    /**
     * Tester les traductions pour une langue spécifique
     */
    testLanguageTranslations(language, keys) {
        const results = {};
        
        // Sauvegarder la langue actuelle
        const originalLanguage = window.LanguageManager.getCurrentLanguage();
        
        // Changer vers la langue de test
        window.LanguageManager.setLanguage(language);
        
        // Tester chaque clé
        keys.forEach(key => {
            const translation = window.LanguageManager.get(key);
            const success = translation && translation !== key;
            
            results[key] = {
                success,
                translation,
                expected: success ? 'Texte traduit' : 'Clé retournée'
            };
            
            const status = success ? '✅' : '❌';
            console.log(`${status} ${key}: ${translation}`);
        });
        
        // Restaurer la langue originale
        window.LanguageManager.setLanguage(originalLanguage);
        
        return results;
    }
    
    /**
     * Test 4: Mise à jour de l'interface
     */
    async testInterfaceUpdates() {
        console.log('\n4️⃣ Test de la mise à jour de l\'interface...');
        
        const results = {
            modalSettingsExists: false,
            languageTabExists: false,
            languageOptionsExist: false,
            interfaceUpdatesWork: false
        };
        
        // Vérifier que la modale des paramètres existe
        const modalSettings = document.querySelector('.modal-settings');
        if (modalSettings) {
            results.modalSettingsExists = true;
            console.log('✅ Modale des paramètres trouvée');
        } else {
            console.log('❌ Modale des paramètres non trouvée');
        }
        
        // Vérifier l'onglet langue
        const languageTab = document.querySelector('[data-tab="language"]');
        if (languageTab) {
            results.languageTabExists = true;
            console.log('✅ Onglet langue trouvé');
        } else {
            console.log('❌ Onglet langue non trouvé');
        }
        
        // Vérifier les options de langue
        const languageOptions = document.querySelectorAll('.language-option');
        if (languageOptions.length > 0) {
            results.languageOptionsExist = true;
            console.log(`✅ ${languageOptions.length} options de langue trouvées`);
        } else {
            console.log('❌ Options de langue non trouvées');
        }
        
        // Tester le changement de langue via l'interface
        if (languageOptions.length > 0) {
            try {
                // Simuler un clic sur la première option
                const firstOption = languageOptions[0];
                const originalLanguage = window.LanguageManager.getCurrentLanguage();
                const newLanguage = firstOption.dataset.language;
                
                // Ajouter un écouteur temporaire pour détecter le changement
                let languageChanged = false;
                const tempListener = (e) => {
                    languageChanged = true;
                    window.removeEventListener('languageChanged', tempListener);
                };
                window.addEventListener('languageChanged', tempListener);
                
                // Simuler le clic
                firstOption.click();
                
                // Attendre un peu pour voir si la langue change
                await new Promise(resolve => setTimeout(resolve, 100));
                
                if (languageChanged || window.LanguageManager.getCurrentLanguage() !== originalLanguage) {
                    results.interfaceUpdatesWork = true;
                    console.log('✅ Changement de langue via interface fonctionnel');
                } else {
                    console.log('❌ Changement de langue via interface échoué');
                }
                
                // Restaurer la langue originale
                window.LanguageManager.setLanguage(originalLanguage);
                
            } catch (error) {
                console.log('❌ Erreur test interface:', error.message);
            }
        }
        
        this.results.interfaceUpdates = results.modalSettingsExists && results.languageTabExists && results.languageOptionsExist;
        
        console.log('📊 Résultats interface:', results);
        return results;
    }
    
    /**
     * Test 5: Remplacement des alertes
     */
    async testAlertReplacement() {
        console.log('\n5️⃣ Test du remplacement des alertes...');
        
        const results = {
            alertReplaced: false,
            confirmReplaced: false,
            promptReplaced: false,
            translationWorks: false
        };
        
        // Vérifier que alert a été remplacé
        const originalAlert = window.alert;
        if (originalAlert.toString().includes('translationKey')) {
            results.alertReplaced = true;
            console.log('✅ Alert remplacé');
        } else {
            console.log('❌ Alert non remplacé');
        }
        
        // Tester la traduction d'une alerte
        if (window.LanguageManager) {
            try {
                // Sauvegarder console.log
                const originalLog = console.log;
                let capturedMessage = null;
                
                // Intercepter console.log pour capturer le message
                console.log = (message) => {
                    capturedMessage = message;
                    originalLog(message);
                };
                
                // Tester une alerte qui devrait être traduite
                const testMessage = 'Sorry, but the Web Audio API is not supported by your browser.';
                window.alert(testMessage);
                
                // Vérifier si le message a été traduit
                const expectedTranslation = window.LanguageManager.get('errors.webAudioNotSupported');
                if (capturedMessage && capturedMessage !== testMessage) {
                    results.translationWorks = true;
                    console.log('✅ Traduction d\'alerte fonctionnelle');
                } else {
                    console.log('❌ Traduction d\'alerte échouée');
                }
                
                // Restaurer console.log
                console.log = originalLog;
                
            } catch (error) {
                console.log('❌ Erreur test traduction alerte:', error.message);
            }
        }
        
        this.results.alertReplacement = results.alertReplaced && results.translationWorks;
        
        console.log('📊 Résultats alertes:', results);
        return results;
    }
    
    /**
     * Afficher les résultats finaux
     */
    displayResults() {
        console.log('\n📊 === RÉSULTATS FINAUX ===');
        console.log('============================');
        
        const tests = [
            { name: 'Chargement du système', result: this.results.systemLoaded },
            { name: 'Détection de langue', result: this.results.languageDetection },
            { name: 'Traductions', result: this.results.translations.allTranslationsWork },
            { name: 'Mise à jour interface', result: this.results.interfaceUpdates },
            { name: 'Remplacement alertes', result: this.results.alertReplacement }
        ];
        
        tests.forEach(test => {
            const status = test.result ? '✅' : '❌';
            console.log(`${status} ${test.name}: ${test.result ? 'SUCCÈS' : 'ÉCHEC'}`);
        });
        
        const successCount = tests.filter(t => t.result).length;
        const totalCount = tests.length;
        const percentage = Math.round(successCount/totalCount*100);
        
        console.log(`\n📈 Score global: ${successCount}/${totalCount} (${percentage}%)`);
        
        if (percentage === 100) {
            console.log('🎉 Parfait ! Le système multilingue fonctionne correctement');
        } else if (percentage >= 80) {
            console.log('✅ Bon ! La plupart des fonctionnalités multilingues sont opérationnelles');
        } else {
            console.log('⚠️ Attention ! Certaines fonctionnalités multilingues nécessitent une vérification');
        }
        
        // Recommandations
        console.log('\n💡 RECOMMANDATIONS:');
        if (!this.results.systemLoaded) {
            console.log('🔧 Vérifier le chargement du script multilingue');
        }
        if (!this.results.languageDetection) {
            console.log('🌍 Vérifier la détection automatique de langue');
        }
        if (!this.results.translations.allTranslationsWork) {
            console.log('📝 Vérifier les traductions manquantes');
        }
        if (!this.results.interfaceUpdates) {
            console.log('🎨 Vérifier l\'interface de sélection de langue');
        }
        if (!this.results.alertReplacement) {
            console.log('🚨 Vérifier le remplacement des alertes');
        }
    }
    
    /**
     * Test rapide
     */
    async quickTest() {
        console.log('⚡ Test rapide multilingue...');
        
        const results = {
            systemLoaded: !!window.LanguageManager,
            currentLanguage: window.LanguageManager ? window.LanguageManager.getCurrentLanguage() : null,
            testTranslation: null,
            success: false
        };
        
        if (window.LanguageManager) {
            results.testTranslation = window.LanguageManager.get('common.settings');
            results.success = results.testTranslation && results.testTranslation !== 'common.settings';
        }
        
        console.log('📊 Résultats test rapide:', results);
        return results;
    }
}

// Exposer globalement
window.MultilingualTester = MultilingualTester;

// Fonction de test rapide
window.testMultilingualQuick = async function() {
    const tester = new MultilingualTester();
    return await tester.quickTest();
};

// Fonction de test complet
window.testMultilingualFull = async function() {
    const tester = new MultilingualTester();
    return await tester.runFullTest();
};

// Fonction de test des traductions
window.testTranslations = function() {
    if (!window.LanguageManager) {
        console.log('❌ LanguageManager non disponible');
        return;
    }
    
    console.log('🧪 Test des traductions...');
    
    const languages = ['fr', 'en', 'es', 'de'];
    const testKey = 'common.settings';
    
    languages.forEach(lang => {
        const originalLang = window.LanguageManager.getCurrentLanguage();
        window.LanguageManager.setLanguage(lang);
        const translation = window.LanguageManager.get(testKey);
        console.log(`${lang}: ${translation}`);
        window.LanguageManager.setLanguage(originalLang);
    });
};

console.log('🌍 MultilingualTester chargé - Utilisez testMultilingualQuick() ou testMultilingualFull()'); 