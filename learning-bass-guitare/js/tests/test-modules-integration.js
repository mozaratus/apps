class ModuleIntegrationTester {
    constructor() {
        this.testResults = new Map();
        this.debugMode = false;
        this.startTime = Date.now();
        console.log('🧪 ModuleIntegrationTester créé');
    }

    async runAllTests() {
        console.log('🧪 Début des tests d\'intégration des modules...');
        
        try {
            // Tests des modules de base
            await this.testCoreModules();
            
            // Tests des modules UI
            await this.testUIModules();
            
            // Tests des modules audio
            await this.testAudioModules();
            
            // Tests des modules de navigation
            await this.testNavigationModules();
            
            // Tests d'intégration
            await this.testIntegration();
            
            // Tests de compatibilité
            await this.testCompatibility();
            
            // Générer le rapport
            this.generateReport();
            
        } catch (error) {
            console.error('❌ Erreur lors des tests d\'intégration:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'ModuleIntegrationTester.runAllTests' });
            }
        }
    }

    async testCoreModules() {
        console.log('🧪 Test des modules de base...');
        
        const tests = [
            {
                name: 'EventManager',
                test: () => {
                    return window.EventManager && 
                           typeof window.EventManager.on === 'function' &&
                           typeof window.EventManager.emit === 'function';
                }
            },
            {
                name: 'StateManager',
                test: () => {
                    return window.StateManager && 
                           typeof window.StateManager.set === 'function' &&
                           typeof window.StateManager.get === 'function';
                }
            },
            {
                name: 'ErrorHandler',
                test: () => {
                    return window.ErrorHandler && 
                           typeof window.ErrorHandler.handle === 'function';
                }
            },
            {
                name: 'InitializationManager',
                test: () => {
                    return window.InitializationManager && 
                           typeof window.InitializationManager.registerModule === 'function';
                }
            },
            {
                name: 'App',
                test: () => {
                    return window.App && 
                           typeof window.App.getStatus === 'function';
                }
            }
        ];

        for (const test of tests) {
            const result = await this.executeTest(test);
            this.testResults.set(`core.${test.name}`, result);
        }
    }

    async testUIModules() {
        console.log('🧪 Test des modules UI...');
        
        const tests = [
            {
                name: 'MancheManager',
                test: () => {
                    return window.MancheManager && 
                           typeof window.MancheManager.initialize === 'function';
                }
            },
            {
                name: 'CanvasManager',
                test: () => {
                    return window.CanvasManager && 
                           typeof window.CanvasManager.creeCanvas === 'function';
                }
            },
            {
                name: 'Ihm_exo Compatibility',
                test: () => {
                    return window.Ihm_exo && 
                           typeof window.Ihm_exo.creeCanvas === 'function';
                }
            },
            {
                name: 'Canvas Creation',
                test: async () => {
                    try {
                        if (window.CanvasManager) {
                            const canvas = window.CanvasManager.creeCanvas(1);
                            return canvas && canvas.getContext;
                        }
                        return false;
                    } catch (error) {
                        console.error('❌ Erreur lors du test de création de canvas:', error);
                        return false;
                    }
                }
            }
        ];

        for (const test of tests) {
            const result = await this.executeTest(test);
            this.testResults.set(`ui.${test.name}`, result);
        }
    }

    async testAudioModules() {
        console.log('🧪 Test des modules audio...');
        
        const tests = [
            {
                name: 'AudioManager',
                test: () => {
                    return window.AudioManager && 
                           typeof window.AudioManager.initialize === 'function';
                }
            },
            {
                name: 'AMP Compatibility',
                test: () => {
                    return window.AMP && 
                           typeof window.AMP.playNote === 'function';
                }
            },
            {
                name: 'No AudioManager Duplicate',
                test: () => {
                    // Vérifier qu'il n'y a qu'une seule instance d'AudioManager
                    const audioManagers = Object.keys(window).filter(key => 
                        key.includes('AudioManager') || 
                        (window[key] && window[key].constructor && 
                         window[key].constructor.name === 'AudioManager')
                    );
                    return audioManagers.length <= 1;
                }
            }
        ];

        for (const test of tests) {
            const result = await this.executeTest(test);
            this.testResults.set(`audio.${test.name}`, result);
        }
    }

    async testNavigationModules() {
        console.log('🧪 Test des modules de navigation...');
        
        const tests = [
            {
                name: 'NavigationManager',
                test: () => {
                    return window.NavigationManager && 
                           typeof window.NavigationManager.initialize === 'function';
                }
            },
            {
                name: 'SimpleNavigation Compatibility',
                test: () => {
                    return window.SimpleNavigation && 
                           typeof window.SimpleNavigation.navigateTo === 'function';
                }
            },
            {
                name: 'Ihm_listeExo Compatibility',
                test: () => {
                    return window.Ihm_listeExo && 
                           typeof window.Ihm_listeExo.selectExercise === 'function';
                }
            }
        ];

        for (const test of tests) {
            const result = await this.executeTest(test);
            this.testResults.set(`navigation.${test.name}`, result);
        }
    }

    async testIntegration() {
        console.log('🧪 Test d\'intégration...');
        
        const tests = [
            {
                name: 'Module Communication',
                test: async () => {
                    try {
                        if (window.EventManager && window.StateManager) {
                            // Tester la communication entre modules
                            let eventReceived = false;
                            window.EventManager.on('test:integration', () => {
                                eventReceived = true;
                            });
                            
                            window.EventManager.emit('test:integration');
                            
                            // Attendre un peu pour l'événement
                            await new Promise(resolve => setTimeout(resolve, 100));
                            
                            return eventReceived;
                        }
                        return false;
                    } catch (error) {
                        console.error('❌ Erreur lors du test de communication:', error);
                        return false;
                    }
                }
            },
            {
                name: 'State Management',
                test: async () => {
                    try {
                        if (window.StateManager) {
                            const testValue = 'test_' + Date.now();
                            window.StateManager.set('test.integration', testValue);
                            const retrieved = window.StateManager.get('test.integration');
                            return retrieved === testValue;
                        }
                        return false;
                    } catch (error) {
                        console.error('❌ Erreur lors du test de gestion d\'état:', error);
                        return false;
                    }
                }
            },
            {
                name: 'Error Handling',
                test: async () => {
                    try {
                        if (window.ErrorHandler) {
                            let errorHandled = false;
                            const originalHandle = window.ErrorHandler.handle;
                            
                            window.ErrorHandler.handle = (error, context) => {
                                errorHandled = true;
                                originalHandle.call(window.ErrorHandler, error, context);
                            };
                            
                            // Déclencher une erreur de test
                            window.EventManager.emit('test:error');
                            
                            // Attendre un peu
                            await new Promise(resolve => setTimeout(resolve, 100));
                            
                            // Restaurer la méthode originale
                            window.ErrorHandler.handle = originalHandle;
                            
                            return errorHandled;
                        }
                        return false;
                    } catch (error) {
                        console.error('❌ Erreur lors du test de gestion d\'erreurs:', error);
                        return false;
                    }
                }
            }
        ];

        for (const test of tests) {
            const result = await this.executeTest(test);
            this.testResults.set(`integration.${test.name}`, result);
        }
    }

    async testCompatibility() {
        console.log('🧪 Test de compatibilité...');
        
        const tests = [
            {
                name: 'Legacy Functions',
                test: () => {
                    const legacyFunctions = [
                        'backToAccueil',
                        'Ihm_exo.creeCanvas',
                        'Ihm_Manche.cercles_arrowHide',
                        'JoueExo.playExercise',
                        'SimpleNavigation.navigateTo'
                    ];
                    
                    const missing = legacyFunctions.filter(func => {
                        const parts = func.split('.');
                        if (parts.length === 1) {
                            return typeof window[func] !== 'function';
                        } else {
                            const obj = window[parts[0]];
                            return !obj || typeof obj[parts[1]] !== 'function';
                        }
                    });
                    
                    if (missing.length > 0) {
                        console.warn('⚠️ Fonctions legacy manquantes:', missing);
                    }
                    
                    return missing.length === 0;
                }
            },
            {
                name: 'DOM Elements',
                test: () => {
                    const requiredElements = [
                        'main',
                        'listeExos_div',
                        'cadreSolfege_div'
                    ];
                    
                    const missing = requiredElements.filter(id => !document.getElementById(id));
                    
                    if (missing.length > 0) {
                        console.warn('⚠️ Éléments DOM manquants:', missing);
                    }
                    
                    return missing.length === 0;
                }
            },
            {
                name: 'MiniCadres',
                test: () => {
                    try {
                        // Vérifier si les miniCadres sont créés
                        const miniCadres = document.querySelectorAll('canvas[id*="miniCadre"]');
                        const hasMiniCadres = miniCadres.length > 0;
                        
                        if (!hasMiniCadres) {
                            console.warn('⚠️ Aucun miniCadre trouvé');
                        }
                        
                        return hasMiniCadres;
                    } catch (error) {
                        console.error('❌ Erreur lors du test des miniCadres:', error);
                        return false;
                    }
                }
            }
        ];

        for (const test of tests) {
            const result = await this.executeTest(test);
            this.testResults.set(`compatibility.${test.name}`, result);
        }
    }

    async executeTest(test) {
        try {
            const startTime = Date.now();
            const result = await test.test();
            const duration = Date.now() - startTime;
            
            return {
                name: test.name,
                success: result,
                duration: duration,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            console.error(`❌ Erreur dans le test ${test.name}:`, error);
            return {
                name: test.name,
                success: false,
                error: error.message,
                duration: 0,
                timestamp: new Date().toISOString()
            };
        }
    }

    generateReport() {
        const totalTests = this.testResults.size;
        const passedTests = Array.from(this.testResults.values()).filter(r => r.success).length;
        const failedTests = totalTests - passedTests;
        const duration = Date.now() - this.startTime;
        
        console.log('\n📊 RAPPORT DE TESTS D\'INTÉGRATION');
        console.log('=====================================');
        console.log(`⏱️  Durée totale: ${duration}ms`);
        console.log(`📈 Tests réussis: ${passedTests}/${totalTests} (${Math.round(passedTests/totalTests*100)}%)`);
        console.log(`❌ Tests échoués: ${failedTests}`);
        
        if (failedTests > 0) {
            console.log('\n❌ TESTS ÉCHOUÉS:');
            this.testResults.forEach((result, key) => {
                if (!result.success) {
                    console.log(`  - ${key}: ${result.error || 'Échec'}`);
                }
            });
        }
        
        console.log('\n✅ TESTS RÉUSSIS:');
        this.testResults.forEach((result, key) => {
            if (result.success) {
                console.log(`  - ${key} (${result.duration}ms)`);
            }
        });
        
        // Sauvegarder le rapport
        if (window.StateManager) {
            window.StateManager.set('tests.integration', {
                results: Array.from(this.testResults.entries()),
                summary: {
                    total: totalTests,
                    passed: passedTests,
                    failed: failedTests,
                    duration: duration
                }
            });
        }
        
        return {
            total: totalTests,
            passed: passedTests,
            failed: failedTests,
            duration: duration,
            results: this.testResults
        };
    }

    setDebugMode(enabled) {
        this.debugMode = enabled;
        console.log(`🧪 Mode debug ModuleIntegrationTester: ${enabled ? 'activé' : 'désactivé'}`);
    }
}

// Installation globale
window.ModuleIntegrationTester = new ModuleIntegrationTester();
window.testModuleIntegration = () => ModuleIntegrationTester.runAllTests();
window.setModuleIntegrationDebugMode = (enabled) => ModuleIntegrationTester.setDebugMode(enabled);

console.log('✅ ModuleIntegrationTester installé - Utilisez testModuleIntegration() pour lancer les tests'); 