/**
 * INTÉGRATION DES TRADUCTIONS COMPLÈTES
 * =====================================
 * 
 * Ce script intègre les traductions complètes dans le système existant
 * et met à jour le LanguageManager avec toutes les nouvelles traductions
 */

class TranslationIntegration {
    constructor() {
        this.integrationResults = {
            added: 0,
            updated: 0,
            errors: 0,
            details: []
        };
    }

    /**
     * Intégrer les traductions complètes
     */
    integrateCompleteTranslations() {
        console.log('🔄 Intégration des traductions complètes...');
        
        if (typeof window.completeTranslations === 'undefined') {
            console.error('❌ completeTranslations non trouvé');
            return false;
        }

        if (typeof window.LanguageManager === 'undefined') {
            console.error('❌ LanguageManager non trouvé');
            return false;
        }

        try {
            // Intégrer chaque langue
            Object.keys(window.completeTranslations).forEach(language => {
                this.integrateLanguage(language, window.completeTranslations[language]);
            });

            // Appliquer les nouvelles traductions
            window.LanguageManager.applyLanguage();
            
            console.log('✅ Intégration terminée');
            this.printResults();
            
            return true;
        } catch (error) {
            console.error('❌ Erreur lors de l\'intégration:', error);
            return false;
        }
    }

    /**
     * Intégrer une langue spécifique
     */
    integrateLanguage(language, translations) {
        console.log(`🌍 Intégration de la langue: ${language}`);
        
        try {
            // Vérifier si la langue existe déjà
            if (!window.LanguageManager.texts[language]) {
                window.LanguageManager.texts[language] = {};
                console.log(`➕ Nouvelle langue ajoutée: ${language}`);
            }

            // Intégrer les traductions par catégorie
            Object.keys(translations).forEach(category => {
                this.integrateCategory(language, category, translations[category]);
            });

        } catch (error) {
            console.error(`❌ Erreur lors de l'intégration de ${language}:`, error);
            this.integrationResults.errors++;
        }
    }

    /**
     * Intégrer une catégorie de traductions
     */
    integrateCategory(language, category, categoryTranslations) {
        try {
            // Créer la catégorie si elle n'existe pas
            if (!window.LanguageManager.texts[language][category]) {
                window.LanguageManager.texts[language][category] = {};
            }

            // Intégrer les traductions
            Object.keys(categoryTranslations).forEach(key => {
                const value = categoryTranslations[key];
                
                if (typeof value === 'object' && value !== null) {
                    // Sous-catégorie
                    if (!window.LanguageManager.texts[language][category][key]) {
                        window.LanguageManager.texts[language][category][key] = {};
                    }
                    
                    Object.keys(value).forEach(subKey => {
                        const subValue = value[subKey];
                        if (typeof subValue === 'string') {
                            window.LanguageManager.texts[language][category][key][subKey] = subValue;
                            this.integrationResults.added++;
                            this.integrationResults.details.push(`${language}.${category}.${key}.${subKey}`);
                        }
                    });
                } else if (typeof value === 'string') {
                    // Traduction simple
                    const existingValue = window.LanguageManager.texts[language][category][key];
                    if (existingValue !== value) {
                        window.LanguageManager.texts[language][category][key] = value;
                        if (existingValue) {
                            this.integrationResults.updated++;
                        } else {
                            this.integrationResults.added++;
                        }
                        this.integrationResults.details.push(`${language}.${category}.${key}`);
                    }
                }
            });

        } catch (error) {
            console.error(`❌ Erreur lors de l'intégration de ${language}.${category}:`, error);
            this.integrationResults.errors++;
        }
    }

    /**
     * Vérifier l'intégration
     */
    verifyIntegration() {
        console.log('🔍 Vérification de l\'intégration...');
        
        const verificationResults = {
            totalKeys: 0,
            missingKeys: [],
            verifiedKeys: []
        };

        try {
            Object.keys(window.completeTranslations).forEach(language => {
                const completeLang = window.completeTranslations[language];
                const currentLang = window.LanguageManager.texts[language];
                
                if (!currentLang) {
                    verificationResults.missingKeys.push(`Langue complète: ${language}`);
                    return;
                }

                Object.keys(completeLang).forEach(category => {
                    const completeCategory = completeLang[category];
                    const currentCategory = currentLang[category];
                    
                    if (!currentCategory) {
                        verificationResults.missingKeys.push(`${language}.${category}`);
                        return;
                    }

                    Object.keys(completeCategory).forEach(key => {
                        const completeValue = completeCategory[key];
                        const currentValue = currentCategory[key];
                        
                        verificationResults.totalKeys++;
                        
                        if (typeof completeValue === 'object' && completeValue !== null) {
                            // Vérifier les sous-catégories
                            if (!currentValue || typeof currentValue !== 'object') {
                                verificationResults.missingKeys.push(`${language}.${category}.${key}`);
                            } else {
                                Object.keys(completeValue).forEach(subKey => {
                                    const completeSubValue = completeValue[subKey];
                                    const currentSubValue = currentValue[subKey];
                                    
                                    if (currentSubValue === completeSubValue) {
                                        verificationResults.verifiedKeys.push(`${language}.${category}.${key}.${subKey}`);
                                    } else {
                                        verificationResults.missingKeys.push(`${language}.${category}.${key}.${subKey}`);
                                    }
                                });
                            }
                        } else if (currentValue === completeValue) {
                            verificationResults.verifiedKeys.push(`${language}.${category}.${key}`);
                        } else {
                            verificationResults.missingKeys.push(`${language}.${category}.${key}`);
                        }
                    });
                });
            });

            console.log(`📊 Vérification terminée:`);
            console.log(`   - Total des clés: ${verificationResults.totalKeys}`);
            console.log(`   - Clés vérifiées: ${verificationResults.verifiedKeys.length}`);
            console.log(`   - Clés manquantes: ${verificationResults.missingKeys.length}`);

            if (verificationResults.missingKeys.length > 0) {
                console.log(`⚠️ Clés manquantes:`, verificationResults.missingKeys.slice(0, 10));
                if (verificationResults.missingKeys.length > 10) {
                    console.log(`   ... et ${verificationResults.missingKeys.length - 10} autres`);
                }
            }

            return verificationResults;

        } catch (error) {
            console.error('❌ Erreur lors de la vérification:', error);
            return null;
        }
    }

    /**
     * Afficher les résultats de l'intégration
     */
    printResults() {
        console.log('\n📋 === RÉSULTATS DE L\'INTÉGRATION ===');
        console.log(`✅ Traductions ajoutées: ${this.integrationResults.added}`);
        console.log(`🔄 Traductions mises à jour: ${this.integrationResults.updated}`);
        console.log(`❌ Erreurs: ${this.integrationResults.errors}`);
        
        if (this.integrationResults.details.length > 0) {
            console.log('\n📝 Détails des modifications:');
            this.integrationResults.details.slice(0, 20).forEach(detail => {
                console.log(`   - ${detail}`);
            });
            
            if (this.integrationResults.details.length > 20) {
                console.log(`   ... et ${this.integrationResults.details.length - 20} autres`);
            }
        }
    }

    /**
     * Comparer les traductions existantes avec les complètes
     */
    compareTranslations() {
        console.log('🔍 Comparaison des traductions...');
        
        const comparison = {
            languages: {},
            totalDifferences: 0
        };

        Object.keys(window.completeTranslations).forEach(language => {
            comparison.languages[language] = {
                added: 0,
                updated: 0,
                missing: 0,
                details: []
            };

            const completeLang = window.completeTranslations[language];
            const currentLang = window.LanguageManager.texts[language] || {};

            Object.keys(completeLang).forEach(category => {
                const completeCategory = completeLang[category];
                const currentCategory = currentLang[category] || {};

                Object.keys(completeCategory).forEach(key => {
                    const completeValue = completeCategory[key];
                    const currentValue = currentCategory[key];

                    if (typeof completeValue === 'object' && completeValue !== null) {
                        // Comparer les sous-catégories
                        if (!currentValue || typeof currentValue !== 'object') {
                            comparison.languages[language].added++;
                            comparison.languages[language].details.push(`+ ${category}.${key} (nouvelle sous-catégorie)`);
                        } else {
                            Object.keys(completeValue).forEach(subKey => {
                                const completeSubValue = completeValue[subKey];
                                const currentSubValue = currentValue[subKey];

                                if (currentSubValue === undefined) {
                                    comparison.languages[language].added++;
                                    comparison.languages[language].details.push(`+ ${category}.${key}.${subKey}`);
                                } else if (currentSubValue !== completeSubValue) {
                                    comparison.languages[language].updated++;
                                    comparison.languages[language].details.push(`~ ${category}.${key}.${subKey}`);
                                }
                            });
                        }
                    } else {
                        if (currentValue === undefined) {
                            comparison.languages[language].added++;
                            comparison.languages[language].details.push(`+ ${category}.${key}`);
                        } else if (currentValue !== completeValue) {
                            comparison.languages[language].updated++;
                            comparison.languages[language].details.push(`~ ${category}.${key}`);
                        }
                    }
                });
            });

            comparison.totalDifferences += comparison.languages[language].added + comparison.languages[language].updated;
        });

        console.log('📊 Comparaison terminée:');
        Object.keys(comparison.languages).forEach(language => {
            const lang = comparison.languages[language];
            console.log(`   ${language}: +${lang.added} ~${lang.updated}`);
        });

        return comparison;
    }
}

// Instance globale
const translationIntegration = new TranslationIntegration();

// Fonctions globales
window.translationIntegration = translationIntegration;

/**
 * Intégrer les traductions complètes
 */
function integrateCompleteTranslations() {
    return translationIntegration.integrateCompleteTranslations();
}

/**
 * Vérifier l'intégration
 */
function verifyTranslationIntegration() {
    return translationIntegration.verifyIntegration();
}

/**
 * Comparer les traductions
 */
function compareTranslations() {
    return translationIntegration.compareTranslations();
}

console.log('🔄 TranslationIntegration chargé - Utilisez integrateCompleteTranslations() pour intégrer les traductions');
