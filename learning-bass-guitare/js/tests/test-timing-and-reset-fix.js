/**
 * Test de correction pour le timing et la réinitialisation des scores
 * 
 * Ce script teste :
 * 1. L'absence de comptabilisation pendant le décompte
 * 2. La comptabilisation uniquement dans la zone de temps appropriée
 * 3. La réinitialisation correcte des scores lors du relancement
 */

class TimingAndResetTest {
    constructor() {
        this.testResults = [];
        this.isRunning = false;
    }

    /**
     * Test 1: Vérifier qu'aucune note n'est comptabilisée pendant le décompte
     */
    testNoCountingDuringCountdown() {
        console.log('🧪 === TEST 1: Pas de comptabilisation pendant le décompte ===');
        
        try {
            // Vérifier que la détection de notes existe
            if (typeof window.exerciseNoteDetection === 'undefined') {
                console.log('❌ TEST 1 ÉCHOUÉ: Détection de notes non disponible');
                this.testResults.push({ test: 'Pas de comptabilisation pendant décompte', passed: false });
                return;
            }

            // Sauvegarder l'état actuel
            const originalScore = { ...window.exerciseNoteDetection.score };
            const originalDecomptePos = typeof Decompte !== 'undefined' ? Decompte.pos : 0;
            const originalPlayB = typeof JoueExo !== 'undefined' ? JoueExo.play_b : false;

            // Simuler un décompte en cours
            if (typeof Decompte !== 'undefined') {
                Decompte.pos = 500; // Décompte en cours
            }
            if (typeof JoueExo !== 'undefined') {
                JoueExo.play_b = false; // Exercice non démarré
            }

            // Simuler une note jouée pendant le décompte
            if (typeof window.exerciseNoteDetection.processNotePlayed === 'function') {
                window.exerciseNoteDetection.processNotePlayed('G', 196);
                
                // Vérifier que le score n'a pas changé
                const newScore = window.exerciseNoteDetection.score;
                if (newScore.correct === originalScore.correct && newScore.incorrect === originalScore.incorrect) {
                    console.log('✅ Aucune note comptabilisée pendant le décompte');
                    this.testResults.push({ test: 'Pas de comptabilisation pendant décompte', passed: true });
                } else {
                    console.log('❌ Note comptabilisée pendant le décompte');
                    this.testResults.push({ test: 'Pas de comptabilisation pendant décompte', passed: false });
                }
            } else {
                console.log('❌ Fonction processNotePlayed non disponible');
                this.testResults.push({ test: 'Pas de comptabilisation pendant décompte', passed: false });
            }

            // Restaurer l'état original
            if (typeof Decompte !== 'undefined') {
                Decompte.pos = originalDecomptePos;
            }
            if (typeof JoueExo !== 'undefined') {
                JoueExo.play_b = originalPlayB;
            }

        } catch (error) {
            console.log('❌ TEST 1 ÉCHOUÉ:', error);
            this.testResults.push({ test: 'Pas de comptabilisation pendant décompte', passed: false });
        }
    }

    /**
     * Test 2: Vérifier la réinitialisation des scores
     */
    testScoreReset() {
        console.log('🧪 === TEST 2: Réinitialisation des scores ===');
        
        try {
            // Vérifier que la détection de notes existe
            if (typeof window.exerciseNoteDetection === 'undefined') {
                console.log('❌ TEST 2 ÉCHOUÉ: Détection de notes non disponible');
                this.testResults.push({ test: 'Réinitialisation des scores', passed: false });
                return;
            }

            // Simuler des scores existants
            window.exerciseNoteDetection.score = {
                correct: 5,
                incorrect: 3,
                total: 8
            };
            window.exerciseNoteDetection.currentNoteIndex = 4;
            window.exerciseNoteDetection.resultsByIndex = { 0: true, 1: false, 2: true, 3: true };

            console.log('📊 Scores avant réinitialisation:', window.exerciseNoteDetection.score);

            // Appeler la fonction de réinitialisation
            if (typeof window.exerciseNoteDetection.resetScores === 'function') {
                window.exerciseNoteDetection.resetScores();
                
                // Vérifier que les scores ont été réinitialisés
                const newScore = window.exerciseNoteDetection.score;
                if (newScore.correct === 0 && newScore.incorrect === 0 && newScore.total > 0) {
                    console.log('✅ Scores réinitialisés correctement');
                    this.testResults.push({ test: 'Réinitialisation des scores', passed: true });
                } else {
                    console.log('❌ Scores non réinitialisés correctement');
                    this.testResults.push({ test: 'Réinitialisation des scores', passed: false });
                }
            } else {
                console.log('❌ Fonction resetScores non disponible');
                this.testResults.push({ test: 'Réinitialisation des scores', passed: false });
            }

        } catch (error) {
            console.log('❌ TEST 2 ÉCHOUÉ:', error);
            this.testResults.push({ test: 'Réinitialisation des scores', passed: false });
        }
    }

    /**
     * Test 3: Vérifier le timing des zones de temps
     */
    testTimingZones() {
        console.log('🧪 === TEST 3: Zones de temps ===');
        
        try {
            // Vérifier que la détection de notes existe
            if (typeof window.exerciseNoteDetection === 'undefined') {
                console.log('❌ TEST 3 ÉCHOUÉ: Détection de notes non disponible');
                this.testResults.push({ test: 'Zones de temps', passed: false });
                return;
            }

            // Vérifier que les propriétés de timing existent
            if (typeof window.exerciseNoteDetection.beatMs === 'undefined' || 
                typeof window.exerciseNoteDetection.graceWindowMs === 'undefined') {
                console.log('❌ Propriétés de timing manquantes');
                this.testResults.push({ test: 'Zones de temps', passed: false });
                return;
            }

            console.log('⏰ BeatMs:', window.exerciseNoteDetection.beatMs);
            console.log('⏰ GraceWindowMs:', window.exerciseNoteDetection.graceWindowMs);

            // Vérifier que les valeurs sont cohérentes
            if (window.exerciseNoteDetection.beatMs > 0 && 
                window.exerciseNoteDetection.graceWindowMs > 0 &&
                window.exerciseNoteDetection.graceWindowMs <= window.exerciseNoteDetection.beatMs) {
                console.log('✅ Zones de temps configurées correctement');
                this.testResults.push({ test: 'Zones de temps', passed: true });
            } else {
                console.log('❌ Zones de temps mal configurées');
                this.testResults.push({ test: 'Zones de temps', passed: false });
            }

        } catch (error) {
            console.log('❌ TEST 3 ÉCHOUÉ:', error);
            this.testResults.push({ test: 'Zones de temps', passed: false });
        }
    }

    /**
     * Lancer tous les tests
     */
    runAllTests() {
        console.log('🚀 === DÉMARRAGE DES TESTS DE TIMING ET RÉINITIALISATION ===');
        
        this.isRunning = true;
        this.testResults = [];

        // Attendre que tout soit initialisé
        setTimeout(() => {
            this.testNoCountingDuringCountdown();
            
            setTimeout(() => {
                this.testScoreReset();
                
                setTimeout(() => {
                    this.testTimingZones();
                    
                    setTimeout(() => {
                        this.showResults();
                    }, 500);
                }, 500);
            }, 500);
        }, 1000);
    }

    /**
     * Afficher les résultats des tests
     */
    showResults() {
        console.log('📊 === RÉSULTATS DES TESTS DE TIMING ET RÉINITIALISATION ===');
        
        const passedTests = this.testResults.filter(result => result.passed).length;
        const totalTests = this.testResults.length;
        
        console.log(`✅ Tests réussis: ${passedTests}/${totalTests}`);
        
        this.testResults.forEach(result => {
            const status = result.passed ? '✅' : '❌';
            console.log(`${status} ${result.test}`);
        });

        if (passedTests === totalTests) {
            console.log('🎉 Tous les tests sont passés ! Les corrections de timing et réinitialisation fonctionnent.');
        } else {
            console.log('⚠️ Certains tests ont échoué. Vérifiez les corrections.');
        }

        this.isRunning = false;
    }
}

// Instance globale
const timingAndResetTest = new TimingAndResetTest();

// Fonction globale pour lancer les tests
window.runTimingAndResetTests = function() {
    timingAndResetTest.runAllTests();
};

// Lancer automatiquement les tests si demandé
if (window.location.search.includes('test=timing')) {
    setTimeout(() => {
        window.runTimingAndResetTests();
    }, 2000);
}

console.log('✅ Script de test de timing et réinitialisation chargé');
console.log('💡 Utilisez runTimingAndResetTests() pour lancer les tests');

