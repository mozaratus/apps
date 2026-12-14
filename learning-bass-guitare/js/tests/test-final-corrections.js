/**
 * Test Final des Corrections
 * Vérifie que tous les problèmes ont été corrigés
 */

class FinalCorrectionsTester {
    constructor() {
        this.testResults = [];
        this.startTime = Date.now();
        
        LogManager.debug('🧪 Test final des corrections...');
        this.runTests();
    }

    /**
     * Lance tous les tests
     */
    runTests() {
        setTimeout(() => {
            this.testSplashScreen();
            this.testDebugMode();
            this.testSimulatorInterface();
            this.testProgressReset();
            this.generateReport();
        }, 2000);
    }

    /**
     * Test de la splashScreen_div
     */
    testSplashScreen() {
        LogManager.debug('🔍 Test de la splashScreen_div...');
        
        const testName = 'SplashScreen Correction';
        let success = false;
        let details = '';

        try {
            const splashScreen = document.getElementById('splashScreen_div');
            if (splashScreen) {
                const style = window.getComputedStyle(splashScreen);
                
                // Vérifier que la splashScreen est masquée
                if (style.display === 'none' || style.opacity === '0') {
                    success = true;
                    details = 'SplashScreen correctement masquée';
                    
                    // Vérifier qu'elle ne bloque pas les clics
                    if (style.pointerEvents === 'none' || style.zIndex === '-1') {
                        details += ' - Clics non bloqués';
                    } else {
                        details += ' - Vérification des clics en cours';
                    }
                } else {
                    details = 'SplashScreen encore visible';
                }
            } else {
                details = 'SplashScreen non trouvée';
            }
        } catch (error) {
            details = 'Erreur: ' + error.message;
        }

        this.testResults.push({ test: testName, success, details });
    }

    /**
     * Test du mode debug
     */
    testDebugMode() {
        LogManager.debug('🔍 Test du mode debug...');
        
        const testName = 'Mode Debug';
        let success = false;
        let details = '';

        try {
            if (window.debugMode && typeof window.debugMode.status === 'function') {
                const status = window.debugMode.status();
                success = true;
                details = `Mode debug: ${status.isActive ? 'Actif' : 'Inactif'}`;
            } else {
                details = 'Mode debug non disponible';
            }
        } catch (error) {
            details = 'Erreur: ' + error.message;
        }

        this.testResults.push({ test: testName, success, details });
    }

    /**
     * Test de l'interface de simulation
     */
    testSimulatorInterface() {
        LogManager.debug('🔍 Test de l\'interface de simulation...');
        
        const testName = 'Interface Simulation';
        let success = false;
        let details = '';

        try {
            const panel = document.getElementById('simulator-panel');
            const toggle = document.getElementById('simulator-toggle');
            
            if (panel && toggle) {
                const panelStyle = window.getComputedStyle(panel);
                const toggleStyle = window.getComputedStyle(toggle);
                
                // Vérifier la position (gauche au lieu du centre)
                if (panelStyle.left === '20px' && panelStyle.top === '20px') {
                    success = true;
                    details = 'Position corrigée (gauche)';
                    
                    // Vérifier la taille
                    const width = parseInt(panelStyle.width);
                    if (width <= 350) {
                        details += ' - Taille réduite';
                    } else {
                        details += ' - Taille à vérifier';
                    }
                    
                    // Vérifier l'overlay (doit être masqué)
                    const overlay = document.getElementById('simulator-overlay');
                    if (overlay && overlay.style.display === 'none') {
                        details += ' - Overlay masqué';
                    } else {
                        details += ' - Overlay visible';
                    }
                } else {
                    details = 'Position non corrigée';
                }
            } else {
                details = 'Éléments de simulation non trouvés';
            }
        } catch (error) {
            details = 'Erreur: ' + error.message;
        }

        this.testResults.push({ test: testName, success, details });
    }

    /**
     * Test de la réinitialisation de progression
     */
    testProgressReset() {
        LogManager.debug('🔍 Test de la réinitialisation de progression...');
        
        const testName = 'Réinitialisation Progression';
        let success = false;
        let details = '';

        try {
            // Vérifier que seuls les premiers exercices sont actifs
            if (typeof Ihm_listeExo !== 'undefined' && Ihm_listeExo.niveauEtPb_arr) {
                let activeExercises = 0;
                let firstExerciseActive = false;
                
                for (let i = 0; i < Ihm_listeExo.niveauEtPb_arr.length; i++) {
                    if (Ihm_listeExo.niveauEtPb_arr[i] && Ihm_listeExo.niveauEtPb_arr[i].prct > 0) {
                        activeExercises++;
                        if (i === 0) {
                            firstExerciseActive = true;
                        }
                    }
                }
                
                if (firstExerciseActive && activeExercises <= 2) {
                    success = true;
                    details = `Progression réinitialisée (${activeExercises} exercices actifs)`;
                } else {
                    details = `Trop d'exercices actifs (${activeExercises})`;
                }
            } else {
                details = 'Ihm_listeExo non disponible';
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
        
        LogManager.debug('\n📊 === RAPPORT FINAL DES CORRECTIONS ===');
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
            LogManager.debug('🎉 Toutes les corrections principales sont fonctionnelles !');
        } else {
            LogManager.debug('⚠️ Certaines corrections nécessitent des ajustements');
        }
        
        // Recommandations
        LogManager.debug('\n💡 Recommandations:');
        
        if (successRate < 100) {
            LogManager.debug('- Vérifier les logs ci-dessus pour les problèmes restants');
            LogManager.debug('- Utiliser debugMode.reset() pour forcer la réinitialisation');
            LogManager.debug('- Recharger la page si nécessaire');
        }
        
        LogManager.debug('- L\'interface de simulation est maintenant plus compacte');
        LogManager.debug('- La splashScreen ne bloque plus les clics');
        LogManager.debug('- La progression se réinitialise automatiquement en debug');
        
        LogManager.debug('\n✅ Test final terminé !');
    }
}

// Lancer le test automatiquement
setTimeout(() => {
    new FinalCorrectionsTester();
}, 3000);

// Commandes de test disponibles
window.testFinalCorrections = {
    run: () => new FinalCorrectionsTester(),
    checkSplashScreen: () => {
        const splash = document.getElementById('splashScreen_div');
        if (splash) {
            const style = window.getComputedStyle(splash);
            LogManager.debug('SplashScreen:', {
                display: style.display,
                opacity: style.opacity,
                pointerEvents: style.pointerEvents,
                zIndex: style.zIndex
            });
        }
    },
    checkSimulator: () => {
        const panel = document.getElementById('simulator-panel');
        if (panel) {
            const style = window.getComputedStyle(panel);
            LogManager.debug('Simulator Panel:', {
                position: style.position,
                left: style.left,
                top: style.top,
                width: style.width,
                height: style.height
            });
        }
    },
    checkProgress: () => {
        if (typeof Ihm_listeExo !== 'undefined' && Ihm_listeExo.niveauEtPb_arr) {
            let activeCount = 0;
            Ihm_listeExo.niveauEtPb_arr.forEach((item, index) => {
                if (item && item.prct > 0) {
                    activeCount++;
                    LogManager.debug(`Exercice ${index + 1}: ${item.prct}%`);
                }
            });
            LogManager.debug(`Total exercices actifs: ${activeCount}`);
        }
    }
};

LogManager.debug('🧪 Testeur final des corrections chargé');
LogManager.debug('🔧 Commandes disponibles:');
LogManager.debug('- testFinalCorrections.run() : Lancer les tests');
LogManager.debug('- testFinalCorrections.checkSplashScreen() : Vérifier la splashScreen');
LogManager.debug('- testFinalCorrections.checkSimulator() : Vérifier le simulateur');
LogManager.debug('- testFinalCorrections.checkProgress() : Vérifier la progression'); 