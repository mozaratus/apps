/**
 * Tests du nettoyage rightBox
 * ==========================
 * 
 * Script de test pour vérifier que le nettoyage des références
 * rightBox fonctionne correctement.
 */

class RightBoxCleanupTester {
    constructor() {
        this.results = {
            cleanupExecuted: false,
            rightBoxRemoved: false,
            elementsCleaned: false,
            errorsFixed: false,
            compatibilityCreated: false
        };
    }
    
    /**
     * Test complet du nettoyage rightBox
     */
    async runFullTest() {
        console.log('🧹 === TEST NETTOYAGE RIGHTBOX ===');
        console.log('==================================');
        
        // Test 1: Vérification du script de nettoyage
        await this.testCleanupScript();
        
        // Test 2: Vérification de la suppression de RightBox
        await this.testRightBoxRemoval();
        
        // Test 3: Vérification du nettoyage des éléments
        await this.testElementsCleanup();
        
        // Test 4: Vérification de la correction des erreurs
        await this.testErrorFixes();
        
        // Test 5: Vérification des éléments de compatibilité
        await this.testCompatibilityElements();
        
        // Affichage des résultats
        this.displayResults();
        
        return this.results;
    }
    
    /**
     * Test 1: Vérification du script de nettoyage
     */
    async testCleanupScript() {
        console.log('\n1️⃣ Test du script de nettoyage...');
        
        const results = {
            scriptExists: false,
            functionsAvailable: false,
            cleanupExecuted: false
        };
        
        // Vérifier que le script existe
        if (window.RightBoxCleanup) {
            results.scriptExists = true;
            console.log('✅ Script RightBoxCleanup chargé');
        } else {
            console.log('❌ Script RightBoxCleanup non trouvé');
        }
        
        // Vérifier les fonctions disponibles
        if (window.RightBoxCleanup && 
            typeof window.RightBoxCleanup.perform === 'function' &&
            typeof window.RightBoxCleanup.check === 'function') {
            results.functionsAvailable = true;
            console.log('✅ Fonctions de nettoyage disponibles');
        } else {
            console.log('❌ Fonctions de nettoyage manquantes');
        }
        
        // Vérifier si le nettoyage a été exécuté
        if (window.RightBoxCleanup) {
            const status = window.RightBoxCleanup.check();
            results.cleanupExecuted = !status.rightBoxExists;
            console.log('✅ Nettoyage exécuté:', results.cleanupExecuted);
        }
        
        this.results.cleanupExecuted = results.scriptExists && results.functionsAvailable;
        
        console.log('📊 Résultats script:', results);
        return results;
    }
    
    /**
     * Test 2: Vérification de la suppression de RightBox
     */
    async testRightBoxRemoval() {
        console.log('\n2️⃣ Test de la suppression de RightBox...');
        
        const results = {
            rightBoxExists: false,
            rightBoxFunctions: [],
            cleanupSuccessful: false
        };
        
        // Vérifier si RightBox existe encore
        if (typeof window.RightBox !== 'undefined') {
            results.rightBoxExists = true;
            console.log('⚠️ RightBox existe encore');
            
            // Lister les fonctions RightBox
            if (window.RightBox) {
                results.rightBoxFunctions = Object.getOwnPropertyNames(window.RightBox)
                    .filter(name => typeof window.RightBox[name] === 'function');
                console.log('📋 Fonctions RightBox:', results.rightBoxFunctions);
            }
        } else {
            console.log('✅ RightBox supprimé');
        }
        
        // Vérifier si le nettoyage a été efficace
        results.cleanupSuccessful = !results.rightBoxExists;
        
        this.results.rightBoxRemoved = results.cleanupSuccessful;
        
        console.log('📊 Résultats suppression:', results);
        return results;
    }
    
    /**
     * Test 3: Vérification du nettoyage des éléments
     */
    async testElementsCleanup() {
        console.log('\n3️⃣ Test du nettoyage des éléments...');
        
        const rightBoxElements = [
            'ridoRightBox',
            'statusRightBox',
            'choix_hautBas_div_B',
            'choix_hautBas_div_H',
            'choixIns_B4',
            'choixIns_B5',
            'choixIns_B6',
            'choixIns_G',
            'choixIns_V',
            'choixIns_Bj'
        ];
        
        const results = {
            elementsFound: [],
            elementsMissing: [],
            cleanupSuccessful: false
        };
        
        // Vérifier chaque élément
        rightBoxElements.forEach(elementId => {
            const element = document.getElementById(elementId);
            if (element) {
                results.elementsFound.push(elementId);
                console.log(`⚠️ Élément trouvé: ${elementId}`);
            } else {
                results.elementsMissing.push(elementId);
                console.log(`✅ Élément manquant (nettoyé): ${elementId}`);
            }
        });
        
        // Vérifier si le nettoyage a été efficace
        results.cleanupSuccessful = results.elementsFound.length === 0;
        
        this.results.elementsCleaned = results.cleanupSuccessful;
        
        console.log('📊 Résultats éléments:', results);
        return results;
    }
    
    /**
     * Test 4: Vérification de la correction des erreurs
     */
    async testErrorFixes() {
        console.log('\n4️⃣ Test de la correction des erreurs...');
        
        const results = {
            referenceErrors: false,
            fallbacksCreated: false,
            errorsFixed: false
        };
        
        // Tester les références aux éléments manquants
        try {
            // Tester l'accès aux éléments qui devraient avoir des fallbacks
            if (window.choix_hautBas_div_B && window.choix_hautBas_div_H) {
                results.fallbacksCreated = true;
                console.log('✅ Fallbacks créés pour les éléments manquants');
                
                // Tester les propriétés des fallbacks
                if (window.choix_hautBas_div_B.className && window.choix_hautBas_div_H.className) {
                    console.log('✅ Propriétés des fallbacks fonctionnelles');
                }
            } else {
                console.log('❌ Fallbacks non créés');
            }
        } catch (error) {
            results.referenceErrors = true;
            console.log('❌ Erreurs de référence:', error.message);
        }
        
        // Vérifier si les erreurs sont corrigées
        results.errorsFixed = results.fallbacksCreated && !results.referenceErrors;
        
        this.results.errorsFixed = results.errorsFixed;
        
        console.log('📊 Résultats erreurs:', results);
        return results;
    }
    
    /**
     * Test 5: Vérification des éléments de compatibilité
     */
    async testCompatibilityElements() {
        console.log('\n5️⃣ Test des éléments de compatibilité...');
        
        const results = {
            containerExists: false,
            elementsCreated: 0,
            compatibilityWorking: false
        };
        
        // Vérifier le conteneur de compatibilité
        const container = document.getElementById('rightbox-compatibility-container');
        if (container) {
            results.containerExists = true;
            results.elementsCreated = container.children.length;
            console.log(`✅ Conteneur de compatibilité trouvé avec ${results.elementsCreated} éléments`);
        } else {
            console.log('❌ Conteneur de compatibilité non trouvé');
        }
        
        // Vérifier si la compatibilité fonctionne
        results.compatibilityWorking = results.containerExists && results.elementsCreated > 0;
        
        this.results.compatibilityCreated = results.compatibilityWorking;
        
        console.log('📊 Résultats compatibilité:', results);
        return results;
    }
    
    /**
     * Test de simulation d'erreurs rightBox
     */
    async testErrorSimulation() {
        console.log('\n🧪 Test de simulation d\'erreurs...');
        
        const results = {
            oldCodeWorks: false,
            newCodeWorks: false,
            migrationSuccessful: false
        };
        
        // Tester l'ancien code qui causait des erreurs
        try {
            // Simuler l'appel qui causait l'erreur
            if (typeof Ihm_ChIC !== 'undefined' && typeof Ihm_ChIC.allumeIhm_HautBas === 'function') {
                Ihm_ChIC.allumeIhm_HautBas('haut');
                results.oldCodeWorks = true;
                console.log('✅ Ancien code fonctionne (avec fallbacks)');
            } else {
                console.log('❌ Ihm_ChIC.allumeIhm_HautBas non disponible');
            }
        } catch (error) {
            console.log('❌ Erreur dans l\'ancien code:', error.message);
        }
        
        // Tester le nouveau code
        try {
            // Tester la nouvelle interface
            const positionCards = document.querySelectorAll('.position-card');
            if (positionCards.length > 0) {
                results.newCodeWorks = true;
                console.log('✅ Nouvelle interface disponible');
            } else {
                console.log('⚠️ Nouvelle interface non trouvée');
            }
        } catch (error) {
            console.log('❌ Erreur dans le nouveau code:', error.message);
        }
        
        // Vérifier la migration
        results.migrationSuccessful = results.oldCodeWorks && results.newCodeWorks;
        
        console.log('📊 Résultats migration:', results);
        return results;
    }
    
    /**
     * Afficher les résultats finaux
     */
    displayResults() {
        console.log('\n📊 === RÉSULTATS FINAUX NETTOYAGE ===');
        console.log('=====================================');
        
        const tests = [
            { name: 'Script de nettoyage', result: this.results.cleanupExecuted },
            { name: 'Suppression RightBox', result: this.results.rightBoxRemoved },
            { name: 'Nettoyage éléments', result: this.results.elementsCleaned },
            { name: 'Correction erreurs', result: this.results.errorsFixed },
            { name: 'Éléments compatibilité', result: this.results.compatibilityCreated }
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
            console.log('🎉 Parfait ! Le nettoyage rightBox est complet');
        } else if (percentage >= 80) {
            console.log('✅ Bon ! La plupart des références rightBox sont nettoyées');
        } else {
            console.log('⚠️ Attention ! Certaines références rightBox persistent');
        }
        
        // Recommandations
        console.log('\n💡 RECOMMANDATIONS:');
        if (!this.results.cleanupExecuted) {
            console.log('🔧 Vérifier le chargement du script de nettoyage');
        }
        if (!this.results.rightBoxRemoved) {
            console.log('🗑️ Forcer la suppression de RightBox manuellement');
        }
        if (!this.results.elementsCleaned) {
            console.log('🧹 Nettoyer manuellement les éléments restants');
        }
        if (!this.results.errorsFixed) {
            console.log('🔧 Vérifier les fallbacks pour les éléments manquants');
        }
        if (!this.results.compatibilityCreated) {
            console.log('🔧 Créer manuellement les éléments de compatibilité');
        }
    }
    
    /**
     * Test rapide
     */
    async quickTest() {
        console.log('⚡ Test rapide nettoyage rightBox...');
        
        const results = {
            rightBoxExists: typeof window.RightBox !== 'undefined',
            cleanupScriptExists: !!window.RightBoxCleanup,
            errorElements: [],
            success: false
        };
        
        // Vérifier les éléments qui causent des erreurs
        const problematicElements = ['choix_hautBas_div_B', 'choix_hautBas_div_H'];
        problematicElements.forEach(elementId => {
            if (!document.getElementById(elementId) && !window[elementId]) {
                results.errorElements.push(elementId);
            }
        });
        
        results.success = !results.rightBoxExists && results.cleanupScriptExists && results.errorElements.length === 0;
        
        console.log('📊 Résultats test rapide:', results);
        return results;
    }
}

// Exposer globalement
window.RightBoxCleanupTester = RightBoxCleanupTester;

// Fonction de test rapide
window.testRightBoxCleanupQuick = async function() {
    const tester = new RightBoxCleanupTester();
    return await tester.quickTest();
};

// Fonction de test complet
window.testRightBoxCleanupFull = async function() {
    const tester = new RightBoxCleanupTester();
    return await tester.runFullTest();
};

// Fonction de test de simulation d'erreurs
window.testRightBoxErrorSimulation = async function() {
    const tester = new RightBoxCleanupTester();
    return await tester.testErrorSimulation();
};

// Fonction pour forcer le nettoyage
window.forceRightBoxCleanup = function() {
    if (window.RightBoxCleanup) {
        console.log('🧹 Forçage du nettoyage rightBox...');
        window.RightBoxCleanup.perform();
        setTimeout(() => {
            window.RightBoxCleanup.check();
        }, 1000);
    } else {
        console.log('❌ RightBoxCleanup non disponible');
    }
};

console.log('🧹 RightBoxCleanupTester chargé - Utilisez testRightBoxCleanupQuick() ou testRightBoxCleanupFull()'); 