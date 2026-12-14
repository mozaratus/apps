/**
 * Script de test pour valider la refactorisation
 * Vérifie que tous les modules fonctionnent correctement
 */

class RefactorisationTester {
    constructor() {
        this.tests = [];
        this.results = {
            passed: 0,
            failed: 0,
            total: 0
        };
    }

    /**
     * Exécute tous les tests
     */
    async runAllTests() {
        console.log('🧪 Démarrage des tests de refactorisation...');
        
        // Tests des modules de base
        await this.testEventEmitter();
        await this.testModuleLoader();
        await this.testAudioManager();
        await this.testExerciseManager();
        await this.testUIManager();
        await this.testBassGame();
        await this.testIntegration();
        
        // Afficher les résultats
        this.displayResults();
    }

    /**
     * Test du module EventEmitter
     */
    async testEventEmitter() {
        this.addTest('EventEmitter - Création', () => {
            const emitter = new EventEmitter();
            return emitter !== null && typeof emitter.on === 'function';
        });

        this.addTest('EventEmitter - Émission d\'événements', () => {
            const emitter = new EventEmitter();
            let received = false;
            
            emitter.on('test', () => {
                received = true;
            });
            
            emitter.emit('test');
            return received;
        });

        this.addTest('EventEmitter - Suppression d\'écouteurs', () => {
            const emitter = new EventEmitter();
            let count = 0;
            
            const listener = () => count++;
            
            emitter.on('test', listener);
            emitter.emit('test');
            emitter.off('test', listener);
            emitter.emit('test');
            
            return count === 1;
        });
    }

    /**
     * Test du module ModuleLoader
     */
    async testModuleLoader() {
        this.addTest('ModuleLoader - Création', () => {
            const loader = new ModuleLoader();
            return loader !== null && typeof loader.loadAllModules === 'function';
        });

        this.addTest('ModuleLoader - Configuration des modules', () => {
            const loader = new ModuleLoader();
            return loader.moduleConfig && 
                   loader.moduleConfig.EventEmitter &&
                   loader.moduleConfig.AudioManager;
        });
    }

    /**
     * Test du module AudioManager
     */
    async testAudioManager() {
        this.addTest('AudioManager - Création', () => {
            const audioManager = new AudioManager();
            return audioManager !== null && 
                   typeof audioManager.init === 'function';
        });

        this.addTest('AudioManager - Configuration', () => {
            const audioManager = new AudioManager();
            return audioManager.config &&
                   audioManager.config.sampleRate === 44100 &&
                   audioManager.config.bufferSize === 2048;
        });

        this.addTest('AudioManager - Fréquences des notes', () => {
            const audioManager = new AudioManager();
            return audioManager.noteFrequencies &&
                   audioManager.noteFrequencies.size > 0 &&
                   audioManager.noteFrequencies.has('A4');
        });
    }

    /**
     * Test du module ExerciseManager
     */
    async testExerciseManager() {
        this.addTest('ExerciseManager - Création', () => {
            const exerciseManager = new ExerciseManager();
            return exerciseManager !== null && 
                   typeof exerciseManager.loadExercises === 'function';
        });

        this.addTest('ExerciseManager - Configuration', () => {
            const exerciseManager = new ExerciseManager();
            return exerciseManager.config &&
                   exerciseManager.config.types &&
                   exerciseManager.config.types.length > 0;
        });

        this.addTest('ExerciseManager - Conversion des exercices', () => {
            const exerciseManager = new ExerciseManager();
            const exercises = exerciseManager.convertLegacyExercises();
            return Array.isArray(exercises) && exercises.length > 0;
        });
    }

    /**
     * Test du module UIManager
     */
    async testUIManager() {
        this.addTest('UIManager - Création', () => {
            const uiManager = new UIManager();
            return uiManager !== null && 
                   typeof uiManager.init === 'function';
        });

        this.addTest('UIManager - Cache DOM', () => {
            const uiManager = new UIManager();
            return uiManager.domCache instanceof Map;
        });

        this.addTest('UIManager - Configuration des vues', () => {
            const uiManager = new UIManager();
            return uiManager.views &&
                   uiManager.views.main === 'main' &&
                   uiManager.views.exercise === 'exercise';
        });
    }

    /**
     * Test du module BassGame
     */
    async testBassGame() {
        this.addTest('BassGame - Création', () => {
            const bassGame = new BassGame();
            return bassGame !== null && 
                   bassGame.state &&
                   bassGame.state.isPlaying === false;
        });

        this.addTest('BassGame - État initial', () => {
            const bassGame = new BassGame();
            return bassGame.state.currentExercise === null &&
                   bassGame.state.score.notesBienJouees === 0 &&
                   bassGame.state.score.notesMalJouees === 0;
        });

        this.addTest('BassGame - Méthodes', () => {
            const bassGame = new BassGame();
            return typeof bassGame.startExercise === 'function' &&
                   typeof bassGame.stopExercise === 'function' &&
                   typeof bassGame.getState === 'function';
        });
    }

    /**
     * Test d'intégration
     */
    async testIntegration() {
        this.addTest('Intégration - Modules disponibles', () => {
            return window.EventEmitter &&
                   window.AudioManager &&
                   window.ExerciseManager &&
                   window.UIManager &&
                   window.BassGame;
        });

        this.addTest('Intégration - Configuration globale', () => {
            return window.APP_CONFIG &&
                   window.APP_CONFIG.version &&
                   window.APP_CONFIG.audio;
        });

        this.addTest('Intégration - Application principale', () => {
            return window.app &&
                   window.app.isInitialized !== undefined;
        });
    }

    /**
     * Ajoute un test
     */
    addTest(name, testFunction) {
        this.tests.push({
            name: name,
            test: testFunction
        });
    }

    /**
     * Exécute un test
     */
    async runTest(test) {
        try {
            const result = await test.test();
            if (result) {
                console.log(`✅ ${test.name}`);
                this.results.passed++;
            } else {
                console.log(`❌ ${test.name}`);
                this.results.failed++;
            }
        } catch (error) {
            console.log(`❌ ${test.name} - Erreur: ${error.message}`);
            this.results.failed++;
        }
        this.results.total++;
    }

    /**
     * Exécute tous les tests d'un module
     */
    async runModuleTests(moduleName, testFunctions) {
        console.log(`\n🧪 Tests du module ${moduleName}...`);
        
        for (const testFunction of testFunctions) {
            await testFunction();
        }
    }

    /**
     * Affiche les résultats
     */
    displayResults() {
        console.log('\n📊 Résultats des tests:');
        console.log(`✅ Tests réussis: ${this.results.passed}`);
        console.log(`❌ Tests échoués: ${this.results.failed}`);
        console.log(`📈 Total: ${this.results.total}`);
        
        const successRate = (this.results.passed / this.results.total) * 100;
        console.log(`🎯 Taux de réussite: ${successRate.toFixed(1)}%`);
        
        if (this.results.failed === 0) {
            console.log('🎉 Tous les tests sont passés! La refactorisation est validée.');
        } else {
            console.log('⚠️ Certains tests ont échoué. Vérifiez les modules.');
        }
    }

    /**
     * Test de performance
     */
    async testPerformance() {
        console.log('\n⚡ Tests de performance...');
        
        // Test de création d'instances
        const startTime = performance.now();
        for (let i = 0; i < 100; i++) {
            new EventEmitter();
        }
        const endTime = performance.now();
        
        console.log(`⏱️ Création de 100 EventEmitter: ${(endTime - startTime).toFixed(2)}ms`);
        
        // Test de gestion d'événements
        const emitter = new EventEmitter();
        const listeners = [];
        
        const startEventTime = performance.now();
        for (let i = 0; i < 1000; i++) {
            const listener = () => {};
            listeners.push(listener);
            emitter.on('test', listener);
        }
        emitter.emit('test');
        const endEventTime = performance.now();
        
        console.log(`⏱️ 1000 événements: ${(endEventTime - startEventTime).toFixed(2)}ms`);
    }

    /**
     * Test de mémoire
     */
    async testMemory() {
        console.log('\n🧠 Tests de mémoire...');
        
        const initialMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;
        
        // Créer et détruire des instances
        for (let i = 0; i < 100; i++) {
            const audioManager = new AudioManager();
            const exerciseManager = new ExerciseManager();
            const uiManager = new UIManager();
            
            // Simuler la destruction
            if (audioManager.destroy) audioManager.destroy();
            if (exerciseManager.destroy) exerciseManager.destroy();
            if (uiManager.destroy) uiManager.destroy();
        }
        
        const finalMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;
        const memoryDiff = finalMemory - initialMemory;
        
        console.log(`💾 Utilisation mémoire: ${(memoryDiff / 1024 / 1024).toFixed(2)}MB`);
    }
}

// Fonction utilitaire pour attendre
function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Démarrer les tests quand la page est chargée
document.addEventListener('DOMContentLoaded', async () => {
    // Attendre que l'application soit initialisée
    await wait(2000);
    
    const tester = new RefactorisationTester();
    await tester.runAllTests();
    
    // Tests optionnels de performance
    if (window.APP_CONFIG && window.APP_CONFIG.debug) {
        await tester.testPerformance();
        await tester.testMemory();
    }
});

// Exposer le testeur globalement pour le débogage
window.RefactorisationTester = RefactorisationTester; 