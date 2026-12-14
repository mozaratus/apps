/**
 * TEST DE DÉBOGAGE DES TRADUCTIONS
 * =================================
 * 
 * Script pour diagnostiquer les problèmes de traduction
 */

class TranslationDebugger {
    constructor() {
        this.results = {
            languageManager: false,
            translationApplier: false,
            elementsFound: 0,
            elementsTranslated: 0,
            missingTranslations: [],
            errors: []
        };
    }

    /**
     * Tester l'état du système de traduction
     */
    testTranslationSystem() {
        console.log('🔍 === TEST DU SYSTÈME DE TRADUCTION ===');
        
        // Test 1: Vérifier LanguageManager
        this.testLanguageManager();
        
        // Test 2: Vérifier TranslationApplier
        this.testTranslationApplier();
        
        // Test 3: Vérifier les éléments avec data-translate
        this.testDataTranslateElements();
        
        // Test 4: Vérifier les traductions manquantes
        this.testMissingTranslations();
        
        // Afficher les résultats
        this.printResults();
        
        return this.results;
    }

    /**
     * Tester LanguageManager
     */
    testLanguageManager() {
        console.log('\n📋 Test 1: LanguageManager');
        
        if (typeof window.LanguageManager === 'undefined') {
            this.results.errors.push('LanguageManager non défini');
            console.log('❌ LanguageManager non défini');
            return;
        }

        if (typeof window.LanguageManager.get !== 'function') {
            this.results.errors.push('LanguageManager.get non disponible');
            console.log('❌ LanguageManager.get non disponible');
            return;
        }

        // Afficher la langue actuelle
        console.log('🌍 Langue actuelle:', window.LanguageManager.getCurrentLanguage());
        console.log('🌍 Langues supportées:', window.LanguageManager.getSupportedLanguages());

        // Tester une traduction simple
        try {
            const testTranslation = window.LanguageManager.get('title', 'settings');
            console.log('✅ LanguageManager fonctionnel');
            console.log('   - Test traduction settings.title:', testTranslation);
            this.results.languageManager = true;
        } catch (error) {
            this.results.errors.push(`Erreur LanguageManager: ${error.message}`);
            console.log('❌ Erreur LanguageManager:', error.message);
        }
    }

    /**
     * Tester TranslationApplier
     */
    testTranslationApplier() {
        console.log('\n📋 Test 2: TranslationApplier');
        
        if (typeof window.translationApplier === 'undefined') {
            this.results.errors.push('TranslationApplier non défini');
            console.log('❌ TranslationApplier non défini');
            return;
        }

        if (typeof window.translationApplier.init !== 'function') {
            this.results.errors.push('TranslationApplier.init non disponible');
            console.log('❌ TranslationApplier.init non disponible');
            return;
        }

        console.log('✅ TranslationApplier disponible');
        this.results.translationApplier = true;
    }

    /**
     * Tester les éléments avec data-translate
     */
    testDataTranslateElements() {
        console.log('\n📋 Test 3: Éléments data-translate');
        
        const elements = document.querySelectorAll('[data-translate]');
        this.results.elementsFound = elements.length;
        
        console.log(`📊 ${elements.length} éléments avec data-translate trouvés`);
        
        if (elements.length === 0) {
            this.results.errors.push('Aucun élément data-translate trouvé');
            console.log('❌ Aucun élément data-translate trouvé');
            return;
        }

        // Vérifier quelques éléments spécifiques
        const importantElements = [
            'settings.modal.title',
            'settings.modal.instruments',
            'settings.modal.audio',
            'settings.modal.diapason',
            'settings.handedness.left',
            'settings.handedness.right',
            'settings.position.high',
            'settings.position.low'
        ];

        importantElements.forEach(key => {
            const element = document.querySelector(`[data-translate="${key}"]`);
            if (element) {
                console.log(`✅ ${key}: trouvé`);
                this.results.elementsTranslated++;
            } else {
                console.log(`❌ ${key}: non trouvé`);
                this.results.missingTranslations.push(key);
            }
        });
    }

    /**
     * Tester les traductions manquantes
     */
    testMissingTranslations() {
        console.log('\n📋 Test 4: Traductions manquantes');
        
        if (!this.results.languageManager) {
            console.log('⚠️ LanguageManager non disponible, test ignoré');
            return;
        }

        const testKeys = [
            { key: 'title', category: 'settings' },
            { key: 'instruments', category: 'settings' },
            { key: 'audio', category: 'settings' },
            { key: 'diapason', category: 'settings' },
            { key: 'left', category: 'settings.handedness' },
            { key: 'right', category: 'settings.handedness' },
            { key: 'high', category: 'settings.position' },
            { key: 'low', category: 'settings.position' }
        ];

        testKeys.forEach(({ key, category }) => {
            try {
                const translation = window.LanguageManager.get(key, category);
                if (translation) {
                    console.log(`✅ ${category}.${key}: "${translation}"`);
                } else {
                    console.log(`❌ ${category}.${key}: traduction manquante`);
                    this.results.missingTranslations.push(`${category}.${key}`);
                }
            } catch (error) {
                console.log(`❌ ${category}.${key}: erreur - ${error.message}`);
                this.results.missingTranslations.push(`${category}.${key}`);
            }
        });
    }

    /**
     * Afficher les résultats
     */
    printResults() {
        console.log('\n📊 === RÉSULTATS DU TEST ===');
        console.log(`✅ LanguageManager: ${this.results.languageManager ? 'OK' : 'ERREUR'}`);
        console.log(`✅ TranslationApplier: ${this.results.translationApplier ? 'OK' : 'ERREUR'}`);
        console.log(`📊 Éléments data-translate: ${this.results.elementsFound}`);
        console.log(`📊 Éléments traduits: ${this.results.elementsTranslated}`);
        console.log(`❌ Traductions manquantes: ${this.results.missingTranslations.length}`);
        console.log(`❌ Erreurs: ${this.results.errors.length}`);

        if (this.results.missingTranslations.length > 0) {
            console.log('\n⚠️ Traductions manquantes:');
            this.results.missingTranslations.forEach(key => {
                console.log(`   - ${key}`);
            });
        }

        if (this.results.errors.length > 0) {
            console.log('\n❌ Erreurs:');
            this.results.errors.forEach(error => {
                console.log(`   - ${error}`);
            });
        }

        // Recommandations
        console.log('\n💡 Recommandations:');
        if (!this.results.languageManager) {
            console.log('   - Vérifier que textes.js est chargé avant translation-applier.js');
        }
        if (!this.results.translationApplier) {
            console.log('   - Vérifier que translation-applier.js est chargé');
        }
        if (this.results.elementsFound === 0) {
            console.log('   - Vérifier que les éléments HTML ont bien l\'attribut data-translate');
        }
        if (this.results.missingTranslations.length > 0) {
            console.log('   - Ajouter les traductions manquantes dans textes.js');
        }
    }

    /**
     * Forcer l'application des traductions
     */
    forceApplyTranslations() {
        console.log('\n🔄 Force application des traductions...');
        
        if (window.translationApplier && typeof window.translationApplier.refresh === 'function') {
            window.translationApplier.refresh();
            console.log('✅ Traductions forcées');
        } else {
            console.log('❌ Impossible de forcer les traductions');
        }
    }

    /**
     * Tester une traduction spécifique
     */
    testSpecificTranslation(key, category) {
        console.log(`\n🔍 Test traduction spécifique: ${category}.${key}`);
        
        if (!window.LanguageManager) {
            console.log('❌ LanguageManager non disponible');
            return null;
        }

        try {
            const translation = window.LanguageManager.get(key, category);
            console.log(`   Résultat: "${translation}"`);
            return translation;
        } catch (error) {
            console.log(`   Erreur: ${error.message}`);
            return null;
        }
    }
}

// Instance globale
const translationDebugger = new TranslationDebugger();

// Fonctions globales
window.translationDebugger = translationDebugger;

/**
 * Lancer le test de débogage
 */
function debugTranslations() {
    return translationDebugger.testTranslationSystem();
}

/**
 * Forcer l'application des traductions
 */
function forceTranslations() {
    translationDebugger.forceApplyTranslations();
}

/**
 * Tester une traduction spécifique
 */
function testTranslation(key, category) {
    return translationDebugger.testSpecificTranslation(key, category);
}

console.log('🔍 TranslationDebugger chargé - Utilisez debugTranslations() pour diagnostiquer');
