/**
 * Script de test pour le correcteur d'événements de boutons
 * Permet de tester et diagnostiquer les problèmes de boutons
 */

class ButtonFixTester {
    constructor() {
        this.testResults = [];
        this.init();
    }

    /**
     * Initialise le testeur
     */
    init() {
        console.log('🧪 Testeur de correcteur de boutons initialisé');
        
        // Attendre que tout soit chargé
        setTimeout(() => {
            this.runTests();
        }, 2000);
    }

    /**
     * Lance tous les tests
     */
    runTests() {
        console.log('🧪 Démarrage des tests de boutons...');
        
        this.testResults = [];
        
        // Test 1: Vérifier que le correcteur est chargé
        this.testCorrecteurLoaded();
        
        // Test 2: Vérifier l'état des boutons
        this.testButtonStates();
        
        // Test 3: Vérifier les événements
        this.testButtonEvents();
        
        // Test 4: Test de simulation de clic
        this.testSimulatedClicks();
        
        // Afficher les résultats
        this.displayResults();
    }

    /**
     * Test 1: Vérifier que le correcteur est chargé
     */
    testCorrecteurLoaded() {
        const test = {
            name: 'Correcteur chargé',
            passed: false,
            details: ''
        };

        if (window.buttonEventFix) {
            test.passed = true;
            test.details = 'Correcteur d\'événements de boutons disponible';
        } else {
            test.details = 'Correcteur d\'événements de boutons non disponible';
        }

        this.testResults.push(test);
    }

    /**
     * Test 2: Vérifier l'état des boutons
     */
    testButtonStates() {
        const test = {
            name: 'État des boutons',
            passed: false,
            details: ''
        };

        const buttons = document.querySelectorAll("div[class*='numExDiff_']");
        
        if (buttons.length === 0) {
            test.details = 'Aucun bouton trouvé';
        } else {
            let activeButtons = 0;
            let clickableButtons = 0;

            buttons.forEach((button) => {
                const isActive = button.classList.contains('cliclic') && button.classList.contains('actifBtn');
                const hasEvents = window.buttonEventFix ? window.buttonEventFix.attachedEvents.has(button) : false;

                if (isActive) activeButtons++;
                if (hasEvents) clickableButtons++;
            });

            test.passed = activeButtons > 0;
            test.details = `${activeButtons}/${buttons.length} boutons actifs, ${clickableButtons}/${buttons.length} cliquables`;
        }

        this.testResults.push(test);
    }

    /**
     * Test 3: Vérifier les événements
     */
    testButtonEvents() {
        const test = {
            name: 'Événements de boutons',
            passed: false,
            details: ''
        };

        if (!window.buttonEventFix) {
            test.details = 'Correcteur non disponible';
            this.testResults.push(test);
            return;
        }

        // Forcer la correction des boutons
        window.buttonEventFix.forceFixAll();
        
        setTimeout(() => {
            const buttons = document.querySelectorAll("div[class*='numExDiff_']");
            let fixedButtons = 0;

            buttons.forEach((button) => {
                if (window.buttonEventFix.attachedEvents.has(button)) {
                    fixedButtons++;
                }
            });

            test.passed = fixedButtons > 0;
            test.details = `${fixedButtons}/${buttons.length} boutons corrigés`;

            this.testResults.push(test);
            this.displayResults();
        }, 500);
    }

    /**
     * Test 4: Test de simulation de clic
     */
    testSimulatedClicks() {
        const test = {
            name: 'Simulation de clics',
            passed: false,
            details: ''
        };

        const buttons = document.querySelectorAll("div[class*='numExDiff_']");
        let clickableButtons = 0;

        buttons.forEach((button) => {
            const isActive = button.classList.contains('cliclic') && button.classList.contains('actifBtn');
            if (isActive) {
                clickableButtons++;
            }
        });

        test.passed = clickableButtons > 0;
        test.details = `${clickableButtons} boutons cliquables trouvés`;

        this.testResults.push(test);
    }

    /**
     * Affiche les résultats des tests
     */
    displayResults() {
        console.log('🧪 === RÉSULTATS DES TESTS ===');
        
        let passedTests = 0;
        let totalTests = this.testResults.length;

        this.testResults.forEach((test, index) => {
            const status = test.passed ? '✅' : '❌';
            console.log(`${status} Test ${index + 1}: ${test.name} - ${test.details}`);
            if (test.passed) passedTests++;
        });

        console.log(`🧪 Résumé: ${passedTests}/${totalTests} tests réussis`);
        
        if (passedTests === totalTests) {
            console.log('🎉 Tous les tests sont passés !');
        } else {
            console.log('⚠️ Certains tests ont échoué');
        }
    }

    /**
     * Force la correction de tous les boutons
     */
    forceFix() {
        console.log('🔧 Correction forcée de tous les boutons...');
        
        if (window.buttonEventFix) {
            window.buttonEventFix.forceFixAll();
            console.log('✅ Correction terminée');
        } else {
            console.error('❌ Correcteur non disponible');
        }
    }

    /**
     * Affiche l'état détaillé des boutons
     */
    showDetailedState() {
        console.log('🔍 État détaillé des boutons:');
        
        const buttons = document.querySelectorAll("div[class*='numExDiff_']");
        
        buttons.forEach((button, index) => {
            const numExo = button.getAttribute('data-numExo') || button.getAttribute('data-numexo');
            const numDiff = button.getAttribute('data-numDiff') || button.getAttribute('data-numdiff');
            const isActive = button.classList.contains('cliclic') && button.classList.contains('actifBtn');
            const hasEvents = window.buttonEventFix ? window.buttonEventFix.attachedEvents.has(button) : false;
            
            console.log(`  Bouton ${index + 1}: ${numExo}.${numDiff} - Actif: ${isActive} - Événements: ${hasEvents}`);
        });
    }
}

// Initialiser le testeur
window.buttonFixTester = new ButtonFixTester();

// Exposer les fonctions globalement
window.testButtons = () => window.buttonFixTester.runTests();
window.forceFixButtons = () => window.buttonFixTester.forceFix();
window.showButtonState = () => window.buttonFixTester.showDetailedState();

console.log('🧪 Testeur de correcteur de boutons chargé'); 