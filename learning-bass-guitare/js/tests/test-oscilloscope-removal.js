/**
 * Test - Vérification de la suppression de l'oscilloscope
 * =====================================================
 * 
 * Script pour vérifier que la suppression de l'oscilloscope
 * n'a pas cassé l'application
 */

class OscilloscopeRemovalTest {
    constructor() {
        this.testResults = [];
    }
    
    /**
     * Exécuter tous les tests
     */
    runAllTests() {
        console.log('🧪 TEST - Vérification de la suppression de l\'oscilloscope');
        console.log('========================================================');
        
        this.testHTMLElements();
        this.testCSSReferences();
        this.testJavaScriptReferences();
        this.testDiapasonVisualization();
        
        this.generateReport();
    }
    
    /**
     * Tester les éléments HTML
     */
    testHTMLElements() {
        console.log('\n📋 Test 1: Éléments HTML');
        
        // Vérifier que l'oscilloscope-container n'existe plus
        const oscilloscopeContainer = document.querySelector('.oscilloscope-container');
        if (!oscilloscopeContainer) {
            console.log('✅ oscilloscope-container supprimé du HTML');
            this.testResults.push({ test: 'HTML Elements', status: 'PASS', message: 'oscilloscope-container supprimé' });
        } else {
            console.error('❌ oscilloscope-container existe encore dans le HTML');
            this.testResults.push({ test: 'HTML Elements', status: 'FAIL', message: 'oscilloscope-container existe encore' });
        }
        
        // Vérifier que l'oscilloscope-canvas n'existe plus
        const oscilloscopeCanvas = document.getElementById('oscilloscope-canvas');
        if (!oscilloscopeCanvas) {
            console.log('✅ oscilloscope-canvas supprimé du HTML');
            this.testResults.push({ test: 'HTML Elements', status: 'PASS', message: 'oscilloscope-canvas supprimé' });
        } else {
            console.error('❌ oscilloscope-canvas existe encore dans le HTML');
            this.testResults.push({ test: 'HTML Elements', status: 'FAIL', message: 'oscilloscope-canvas existe encore' });
        }
    }
    
    /**
     * Tester les références CSS
     */
    testCSSReferences() {
        console.log('\n📋 Test 2: Références CSS');
        
        // Vérifier que les styles CSS ne sont plus appliqués
        const styleSheets = Array.from(document.styleSheets);
        let cssReferencesFound = false;
        
        try {
            for (const sheet of styleSheets) {
                const rules = Array.from(sheet.cssRules || sheet.rules || []);
                for (const rule of rules) {
                    if (rule.selectorText && rule.selectorText.includes('oscilloscope')) {
                        console.error('❌ Référence CSS trouvée:', rule.selectorText);
                        cssReferencesFound = true;
                    }
                }
            }
        } catch (e) {
            // Ignorer les erreurs CORS pour les feuilles de style externes
        }
        
        if (!cssReferencesFound) {
            console.log('✅ Aucune référence CSS à oscilloscope trouvée');
            this.testResults.push({ test: 'CSS References', status: 'PASS', message: 'Aucune référence CSS trouvée' });
        } else {
            this.testResults.push({ test: 'CSS References', status: 'FAIL', message: 'Références CSS trouvées' });
        }
    }
    
    /**
     * Tester les références JavaScript
     */
    testJavaScriptReferences() {
        console.log('\n📋 Test 3: Références JavaScript');
        
        // Vérifier que les fonctions oscilloscope n'existent plus
        const globalFunctions = Object.keys(window);
        const oscilloscopeFunctions = globalFunctions.filter(key => 
            key.toLowerCase().includes('oscilloscope') || 
            key.toLowerCase().includes('drawoscilloscope')
        );
        
        if (oscilloscopeFunctions.length === 0) {
            console.log('✅ Aucune fonction JavaScript oscilloscope trouvée');
            this.testResults.push({ test: 'JavaScript References', status: 'PASS', message: 'Aucune fonction oscilloscope trouvée' });
        } else {
            console.error('❌ Fonctions JavaScript oscilloscope trouvées:', oscilloscopeFunctions);
            this.testResults.push({ test: 'JavaScript References', status: 'FAIL', message: 'Fonctions oscilloscope trouvées' });
        }
    }
    
    /**
     * Tester DiapasonVisualization
     */
    testDiapasonVisualization() {
        console.log('\n📋 Test 4: DiapasonVisualization');
        
        // Vérifier que DiapasonVisualization fonctionne toujours
        if (typeof DiapasonVisualization !== 'undefined') {
            console.log('✅ Classe DiapasonVisualization disponible');
            
            // Vérifier que les propriétés canvas ont été supprimées
            const prototype = DiapasonVisualization.prototype;
            if (!prototype.hasOwnProperty('canvas') && !prototype.hasOwnProperty('ctx')) {
                console.log('✅ Propriétés canvas supprimées de DiapasonVisualization');
                this.testResults.push({ test: 'DiapasonVisualization', status: 'PASS', message: 'Propriétés canvas supprimées' });
            } else {
                console.error('❌ Propriétés canvas existent encore dans DiapasonVisualization');
                this.testResults.push({ test: 'DiapasonVisualization', status: 'FAIL', message: 'Propriétés canvas existent encore' });
            }
            
            // Vérifier que la fonction drawOscilloscope a été supprimée
            if (!prototype.hasOwnProperty('drawOscilloscope')) {
                console.log('✅ Fonction drawOscilloscope supprimée');
                this.testResults.push({ test: 'DiapasonVisualization', status: 'PASS', message: 'drawOscilloscope supprimée' });
            } else {
                console.error('❌ Fonction drawOscilloscope existe encore');
                this.testResults.push({ test: 'DiapasonVisualization', status: 'FAIL', message: 'drawOscilloscope existe encore' });
            }
        } else {
            console.error('❌ Classe DiapasonVisualization non disponible');
            this.testResults.push({ test: 'DiapasonVisualization', status: 'FAIL', message: 'Classe non disponible' });
        }
    }
    
    /**
     * Générer le rapport de test
     */
    generateReport() {
        console.log('\n📊 RAPPORT DE TEST');
        console.log('==================');
        
        const passedTests = this.testResults.filter(result => result.status === 'PASS');
        const failedTests = this.testResults.filter(result => result.status === 'FAIL');
        
        console.log(`✅ Tests réussis: ${passedTests.length}/${this.testResults.length}`);
        console.log(`❌ Tests échoués: ${failedTests.length}/${this.testResults.length}`);
        
        if (failedTests.length > 0) {
            console.log('\n❌ Tests échoués:');
            failedTests.forEach(test => {
                console.log(`  - ${test.test}: ${test.message}`);
            });
        }
        
        if (passedTests.length === this.testResults.length) {
            console.log('\n🎉 TOUS LES TESTS RÉUSSIS !');
            console.log('La suppression de l\'oscilloscope s\'est bien passée.');
        } else {
            console.log('\n⚠️ Certains tests ont échoué. Vérifiez les erreurs ci-dessus.');
        }
        
        return {
            total: this.testResults.length,
            passed: passedTests.length,
            failed: failedTests.length,
            results: this.testResults
        };
    }
}

// Exposer globalement
window.OscilloscopeRemovalTest = OscilloscopeRemovalTest;

// Auto-exécution après chargement
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        const test = new OscilloscopeRemovalTest();
        test.runAllTests();
    }, 2000);
});

console.log('🧪 Script de test de suppression de l\'oscilloscope chargé');
