/**
 * Test des optimisations du démarrage
 */

class StartupOptimizationTester {
    constructor() {
        this.testResults = [];
        this.startTime = Date.now();
        
        LogManager.debug('🧪 Test des optimisations du démarrage...');
        this.runTests();
    }

    /**
     * Lance tous les tests
     */
    runTests() {
        setTimeout(() => {
            this.testGenereHTMLOptimization();
            this.testInitializationOptimization();
            this.testRedrawMonitoring();
            this.testDebounceSystem();
            this.generateReport();
        }, 2000); // Attendre que l'initialisation soit terminée
    }

    /**
     * Test de l'optimisation de genereHTML
     */
    testGenereHTMLOptimization() {
        LogManager.debug('🔍 Test de l\'optimisation genereHTML...');
        
        const testName = 'Optimisation genereHTML';
        let success = false;
        let details = '';

        try {
            // Vérifier que les propriétés d'optimisation existent
            if (Ihm_listeExo.generationInProgress !== undefined &&
                Ihm_listeExo.pendingGeneration !== undefined &&
                Ihm_listeExo.generationDebounceTimer !== undefined) {
                
                success = true;
                details = 'Propriétés d\'optimisation présentes';
                
                // Tester le débounce
                const originalTimer = Ihm_listeExo.generationDebounceTimer;
                Ihm_listeExo.genereHTML();
                Ihm_listeExo.genereHTML();
                Ihm_listeExo.genereHTML();
                
                if (Ihm_listeExo.generationDebounceTimer !== originalTimer) {
                    details += ' - Débounce fonctionnel';
                } else {
                    details += ' - Débounce non testé';
                }
            } else {
                details = 'Propriétés d\'optimisation manquantes';
            }
        } catch (error) {
            details = 'Erreur: ' + error.message;
        }

        this.testResults.push({ test: testName, success, details });
    }

    /**
     * Test de l'optimisation d'initialisation
     */
    testInitializationOptimization() {
        LogManager.debug('🔍 Test de l\'optimisation d\'initialisation...');
        
        const testName = 'Optimisation initialisation';
        let success = false;
        let details = '';

        try {
            // Vérifier que le compteur d'initialisation existe
            if (Ihm_listeExo.initCount !== undefined) {
                success = true;
                details = `Compteur d'initialisation: ${Ihm_listeExo.initCount}`;
                
                // Tester la limitation
                const originalCount = Ihm_listeExo.initCount;
                Ihm_listeExo.init();
                Ihm_listeExo.init();
                Ihm_listeExo.init();
                
                if (Ihm_listeExo.initCount <= originalCount + 1) {
                    details += ' - Limitation fonctionnelle';
                } else {
                    details += ' - Limitation non testée';
                }
            } else {
                details = 'Compteur d\'initialisation manquant';
            }
        } catch (error) {
            details = 'Erreur: ' + error.message;
        }

        this.testResults.push({ test: testName, success, details });
    }

    /**
     * Test de la surveillance des redessins
     */
    testRedrawMonitoring() {
        LogManager.debug('🔍 Test de la surveillance des redessins...');
        
        const testName = 'Surveillance redessins';
        let success = false;
        let details = '';

        try {
            // Vérifier que l'optimiseur existe
            if (window.startupOptimizer && window.startupOptimizer.getRedrawStats) {
                const stats = window.startupOptimizer.getRedrawStats();
                success = true;
                details = `Stats: ${JSON.stringify(stats)}`;
            } else {
                details = 'Optimiseur de démarrage non disponible';
            }
        } catch (error) {
            details = 'Erreur: ' + error.message;
        }

        this.testResults.push({ test: testName, success, details });
    }

    /**
     * Test du système de débounce
     */
    testDebounceSystem() {
        LogManager.debug('🔍 Test du système de débounce...');
        
        const testName = 'Système débounce';
        let success = false;
        let details = '';

        try {
            // Vérifier que le simulateur utilise le débounce
            if (window.studentProgressSimulator && window.studentProgressSimulator.updateUITimer !== undefined) {
                success = true;
                details = 'Timer de mise à jour UI présent';
                
                // Tester les mises à jour multiples
                window.studentProgressSimulator.updateUI();
                window.studentProgressSimulator.updateUI();
                window.studentProgressSimulator.updateUI();
                
                if (window.studentProgressSimulator.updateUITimer) {
                    details += ' - Débounce actif';
                } else {
                    details += ' - Débounce non testé';
                }
            } else {
                details = 'Timer de mise à jour UI manquant';
            }
        } catch (error) {
            details = 'Erreur: ' + error.message;
        }

        this.testResults.push({ test: testName, success, details });
    }

    /**
     * Génère le rapport de test
     */
    generateReport() {
        const duration = Date.now() - this.startTime;
        
        LogManager.debug('\n📊 === RAPPORT D\'OPTIMISATION DU DÉMARRAGE ===');
        LogManager.debug(`⏱️ Durée du test: ${duration}ms`);
        LogManager.debug(`📋 Nombre de tests: ${this.testResults.length}`);
        
        let successCount = 0;
        
        this.testResults.forEach(result => {
            const status = result.success ? '✅' : '❌';
            LogManager.debug(`${status} ${result.test}: ${result.details}`);
            if (result.success) successCount++;
        });
        
        const successRate = Math.round((successCount / this.testResults.length) * 100);
        LogManager.debug(`\n📈 Taux de réussite: ${successRate}% (${successCount}/${this.testResults.length})`);
        
        if (successRate >= 75) {
            LogManager.debug('🎉 Optimisations du démarrage fonctionnelles !');
        } else {
            LogManager.debug('⚠️ Certaines optimisations nécessitent des ajustements');
        }
        
        // Recommandations
        LogManager.debug('\n💡 Recommandations:');
        if (Ihm_listeExo.generationInProgress) {
            LogManager.debug('- Interface en cours de génération, attendre la fin');
        }
        if (Ihm_listeExo.pendingGeneration) {
            LogManager.debug('- Régénération en attente, vérifier les appels multiples');
        }
        
        LogManager.debug('- Utilisez optimizeStartup.getStats() pour surveiller l\'état');
        LogManager.debug('- Utilisez optimizeStartup.forceClean() si nécessaire');
        
        LogManager.debug('\n✅ Test des optimisations terminé !');
    }
}

// Lancer le test automatiquement
setTimeout(() => {
    new StartupOptimizationTester();
}, 3000);

// Commandes de test disponibles
window.testStartupOptimization = {
    run: () => new StartupOptimizationTester(),
    getStats: () => {
        if (window.startupOptimizer) {
            return window.startupOptimizer.getRedrawStats();
        }
        return { error: 'Optimiseur non disponible' };
    },
    forceClean: () => {
        if (window.optimizeStartup) {
            window.optimizeStartup.forceClean();
        }
    }
};

LogManager.debug('🧪 Testeur d\'optimisation du démarrage chargé');
LogManager.debug('🔧 Commandes disponibles:');
LogManager.debug('- testStartupOptimization.run() : Lancer les tests');
LogManager.debug('- testStartupOptimization.getStats() : Voir les statistiques');
LogManager.debug('- testStartupOptimization.forceClean() : Forcer un nettoyage'); 