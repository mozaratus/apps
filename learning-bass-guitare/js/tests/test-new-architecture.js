/**
 * Test de la Nouvelle Architecture - Learning Strings
 * Valide que tous les composants de la nouvelle architecture fonctionnent correctement
 * 
 * @author Learning Strings Team
 * @version 1.0.0
 */

class NewArchitectureTester {
    constructor() {
        this.tests = [];
        this.results = [];
        this.debugMode = false;
        
        console.log('🧪 Test de la nouvelle architecture initialisé');
    }
    
    /**
     * Lancer tous les tests
     */
    async runAllTests() {
        console.log('🚀 Démarrage des tests de la nouvelle architecture...');
        
        this.results = [];
        
        // Tests des systèmes de base
        await this.testCoreSystems();
        
        // Tests de l'état
        await this.testStateManagement();
        
        // Tests des événements
        await this.testEventSystem();
        
        // Tests de la gestion d'erreurs
        await this.testErrorHandling();
        
        // Tests d'initialisation
        await this.testInitialization();
        
        // Tests d'intégration
        await this.testIntegration();
        
        // Générer le rapport
        this.generateReport();
        
        console.log('✅ Tests de la nouvelle architecture terminés');
    }
    
    /**
     * Tester les systèmes de base
     */
    async testCoreSystems() {
        console.log('🔧 Test des systèmes de base...');
        
        // Test EventManager
        this.addTest('EventManager disponible', () => {
            return !!window.EventManager;
        });
        
        this.addTest('EventManager fonctionnel', () => {
            let eventReceived = false;
            window.EventManager.on('test:event', () => {
                eventReceived = true;
            });
            window.EventManager.emit('test:event');
            return eventReceived;
        });
        
        // Test ErrorHandler
        this.addTest('ErrorHandler disponible', () => {
            return !!window.ErrorHandler;
        });
        
        this.addTest('ErrorHandler capture les erreurs', () => {
            const initialErrorCount = window.ErrorHandler.getStats().totalErrors;
            window.ErrorHandler.handle(new Error('Test error'));
            const newErrorCount = window.ErrorHandler.getStats().totalErrors;
            return newErrorCount > initialErrorCount;
        });
        
        // Test StateManager
        this.addTest('StateManager disponible', () => {
            return !!window.StateManager;
        });
        
        this.addTest('StateManager fonctionnel', () => {
            window.StateManager.set('test.value', 'test');
            return window.StateManager.get('test.value') === 'test';
        });
        
        // Test InitializationManager
        this.addTest('InitializationManager disponible', () => {
            return !!window.InitializationManager;
        });
        
        this.addTest('InitializationManager peut enregistrer des modules', () => {
            const initialModuleCount = window.InitializationManager.getStats().totalModules;
            window.InitializationManager.registerModule('testModule', {
                initialize: async () => {}
            });
            const newModuleCount = window.InitializationManager.getStats().totalModules;
            return newModuleCount > initialModuleCount;
        });
        
        // Test App
        this.addTest('App disponible', () => {
            return !!window.App;
        });
        
        this.addTest('App peut obtenir le statut', () => {
            const status = window.App.getStatus();
            return status && typeof status.isInitialized === 'boolean';
        });
    }
    
    /**
     * Tester la gestion d'état
     */
    async testStateManagement() {
        console.log('📊 Test de la gestion d\'état...');
        
        this.addTest('État par défaut initialisé', () => {
            return window.StateManager.has('app.initialized') &&
                   window.StateManager.has('exercise.current') &&
                   window.StateManager.has('audio.initialized');
        });
        
        this.addTest('Abonnements fonctionnels', () => {
            let callbackCalled = false;
            const unsubscribe = window.StateManager.subscribe('test.subscription', () => {
                callbackCalled = true;
            });
            
            window.StateManager.set('test.subscription', 'value');
            unsubscribe();
            
            return callbackCalled;
        });
        
        this.addTest('Historique des changements', () => {
            const initialHistorySize = window.StateManager.getHistory().length;
            window.StateManager.set('test.history', 'value1');
            window.StateManager.set('test.history', 'value2');
            const newHistorySize = window.StateManager.getHistory().length;
            return newHistorySize > initialHistorySize;
        });
        
        this.addTest('Export de l\'état', () => {
            const exported = window.StateManager.export();
            return typeof exported === 'object' && exported !== null;
        });
    }
    
    /**
     * Tester le système d'événements
     */
    async testEventSystem() {
        console.log('📡 Test du système d\'événements...');
        
        this.addTest('Événements one-time', () => {
            let callCount = 0;
            window.EventManager.once('test:once', () => {
                callCount++;
            });
            
            window.EventManager.emit('test:once');
            window.EventManager.emit('test:once'); // Ne devrait pas être appelé
            
            return callCount === 1;
        });
        
        this.addTest('Suppression d\'écouteurs', () => {
            let callCount = 0;
            const callback = () => callCount++;
            
            window.EventManager.on('test:off', callback);
            window.EventManager.emit('test:off');
            window.EventManager.off('test:off', callback);
            window.EventManager.emit('test:off'); // Ne devrait pas être appelé
            
            return callCount === 1;
        });
        
        this.addTest('Gestion d\'erreurs dans les callbacks', () => {
            let errorEventEmitted = false;
            window.EventManager.on('error:callback', () => {
                errorEventEmitted = true;
            });
            
            window.EventManager.on('test:error', () => {
                throw new Error('Test callback error');
            });
            
            window.EventManager.emit('test:error');
            
            return errorEventEmitted;
        });
        
        this.addTest('Statistiques des événements', () => {
            const stats = window.EventManager.getStats();
            return typeof stats === 'object' && 
                   typeof stats.totalEvents === 'number' &&
                   typeof stats.totalListeners === 'number';
        });
    }
    
    /**
     * Tester la gestion d'erreurs
     */
    async testErrorHandling() {
        console.log('🛡️ Test de la gestion d\'erreurs...');
        
        this.addTest('Capture d\'erreurs globales', () => {
            const initialErrorCount = window.ErrorHandler.getStats().totalErrors;
            
            // Simuler une erreur globale
            setTimeout(() => {
                throw new Error('Test global error');
            }, 0);
            
            // Attendre un peu pour que l'erreur soit capturée
            return new Promise(resolve => {
                setTimeout(() => {
                    const newErrorCount = window.ErrorHandler.getStats().totalErrors;
                    resolve(newErrorCount > initialErrorCount);
                }, 100);
            });
        });
        
        this.addTest('Erreurs DOM', () => {
            const initialErrorCount = window.ErrorHandler.getStats().totalErrors;
            window.ErrorHandler.handleDOMError('#nonexistent', 'test');
            const newErrorCount = window.ErrorHandler.getStats().totalErrors;
            return newErrorCount > initialErrorCount;
        });
        
        this.addTest('Erreurs Canvas', () => {
            const initialErrorCount = window.ErrorHandler.getStats().totalErrors;
            window.ErrorHandler.handleCanvasError('testCanvas', 'getContext');
            const newErrorCount = window.ErrorHandler.getStats().totalErrors;
            return newErrorCount > initialErrorCount;
        });
        
        this.addTest('Export des erreurs', () => {
            const exported = window.ErrorHandler.exportErrors();
            return typeof exported === 'string' && exported.length > 0;
        });
    }
    
    /**
     * Tester l'initialisation
     */
    async testInitialization() {
        console.log('🚀 Test de l\'initialisation...');
        
        this.addTest('Ordre d\'initialisation calculé', () => {
            const order = window.InitializationManager.getStats().initializationOrder;
            return Array.isArray(order) && order.length > 0;
        });
        
        this.addTest('Statut d\'initialisation', () => {
            const status = window.InitializationManager.getInitializationStatus();
            return typeof status === 'object' && 
                   typeof status.totalModules === 'number' &&
                   Array.isArray(status.initializedModules);
        });
        
        this.addTest('Modules enregistrés', () => {
            const stats = window.InitializationManager.getStats();
            return stats.totalModules > 0;
        });
    }
    
    /**
     * Tester l'intégration
     */
    async testIntegration() {
        console.log('🔗 Test d\'intégration...');
        
        this.addTest('Communication entre modules', () => {
            let stateChanged = false;
            let eventReceived = false;
            
            // Écouter les changements d'état
            window.StateManager.subscribe('test.integration', () => {
                stateChanged = true;
            });
            
            // Écouter les événements d'état
            window.EventManager.on('state:test.integration', () => {
                eventReceived = true;
            });
            
            // Changer l'état
            window.StateManager.set('test.integration', 'value');
            
            return stateChanged && eventReceived;
        });
        
        this.addTest('Gestion d\'erreurs intégrée', () => {
            let errorHandled = false;
            
            window.EventManager.on('error:occurred', () => {
                errorHandled = true;
            });
            
            window.ErrorHandler.handle(new Error('Integration test error'));
            
            return errorHandled;
        });
        
        this.addTest('Debug mode intégré', () => {
            window.App.setDebugMode(true);
            
            const eventDebug = window.EventManager.debugMode;
            const errorDebug = window.ErrorHandler.debugMode;
            const stateDebug = window.StateManager.debugMode;
            const initDebug = window.InitializationManager.debugMode;
            
            window.App.setDebugMode(false);
            
            return eventDebug && errorDebug && stateDebug && initDebug;
        });
    }
    
    /**
     * Ajouter un test
     * @param {string} name - Nom du test
     * @param {Function} testFunction - Fonction de test
     */
    addTest(name, testFunction) {
        this.tests.push({ name, testFunction });
    }
    
    /**
     * Exécuter un test
     * @param {Object} test - Test à exécuter
     */
    async executeTest(test) {
        try {
            const result = await test.testFunction();
            this.results.push({
                name: test.name,
                passed: result,
                error: null
            });
            
            if (this.debugMode) {
                console.log(`${result ? '✅' : '❌'} ${test.name}`);
            }
            
        } catch (error) {
            this.results.push({
                name: test.name,
                passed: false,
                error: error.message
            });
            
            if (this.debugMode) {
                console.error(`❌ ${test.name}: ${error.message}`);
            }
        }
    }
    
    /**
     * Exécuter tous les tests
     */
    async executeAllTests() {
        for (const test of this.tests) {
            await this.executeTest(test);
        }
    }
    
    /**
     * Générer le rapport
     */
    generateReport() {
        const totalTests = this.results.length;
        const passedTests = this.results.filter(r => r.passed).length;
        const failedTests = totalTests - passedTests;
        const successRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;
        
        console.log('\n📊 RAPPORT DES TESTS - NOUVELLE ARCHITECTURE');
        console.log('=' .repeat(50));
        console.log(`Total des tests: ${totalTests}`);
        console.log(`Tests réussis: ${passedTests} ✅`);
        console.log(`Tests échoués: ${failedTests} ❌`);
        console.log(`Taux de succès: ${successRate.toFixed(1)}%`);
        
        if (failedTests > 0) {
            console.log('\n❌ Tests échoués:');
            this.results.filter(r => !r.passed).forEach(result => {
                console.log(`  - ${result.name}: ${result.error || 'Échec'}`);
            });
        }
        
        console.log('\n✅ Tests réussis:');
        this.results.filter(r => r.passed).forEach(result => {
            console.log(`  - ${result.name}`);
        });
        
        // Recommandations
        console.log('\n💡 Recommandations:');
        if (successRate >= 90) {
            console.log('  - Architecture stable, prête pour la production');
        } else if (successRate >= 70) {
            console.log('  - Architecture fonctionnelle, quelques ajustements nécessaires');
        } else {
            console.log('  - Architecture nécessite des corrections importantes');
        }
        
        return {
            totalTests,
            passedTests,
            failedTests,
            successRate,
            results: this.results
        };
    }
    
    /**
     * Activer le mode debug
     * @param {boolean} enabled - Activer ou désactiver
     */
    setDebugMode(enabled) {
        this.debugMode = enabled;
    }
}

// Créer l'instance globale
window.NewArchitectureTester = new NewArchitectureTester();

// Fonction utilitaire pour lancer les tests
window.testNewArchitecture = () => NewArchitectureTester.runAllTests();

console.log('✅ NewArchitectureTester installé - Utilisez testNewArchitecture() pour lancer les tests'); 