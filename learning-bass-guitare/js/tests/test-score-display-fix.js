/**
 * Test de la correction du problème d'affichage du score
 * 
 * Ce script teste que le score n'est pas réinitialisé à 0 
 * quand l'exercice se termine et que la modal s'affiche.
 */

class ScoreDisplayTest {
    constructor() {
        this.testResults = [];
    }

    /**
     * Test 1: Vérifier que le score n'est pas réinitialisé dans stop()
     */
    testStopDoesNotResetScore() {
        console.log('🧪 === TEST 1: stop() ne réinitialise pas le score ===');
        
        // Simuler un score existant
        if (typeof JoueExo !== 'undefined') {
            JoueExo.notesBienJouees = 6;
            JoueExo.notesMalJouees = 1;
            JoueExo.totalNotesAJouer = 8;
        }
        
        const scoreBefore = {
            correct: JoueExo?.notesBienJouees || 0,
            incorrect: JoueExo?.notesMalJouees || 0,
            total: JoueExo?.totalNotesAJouer || 0
        };
        
        console.log(`📊 Score avant stop(): ${scoreBefore.correct} OK, ${scoreBefore.incorrect} KO, Total: ${scoreBefore.total}`);
        
        // Appeler stop() sur exerciseNoteDetection
        if (window.exerciseNoteDetection && typeof window.exerciseNoteDetection.stop === 'function') {
            window.exerciseNoteDetection.stop();
        }
        
        const scoreAfter = {
            correct: JoueExo?.notesBienJouees || 0,
            incorrect: JoueExo?.notesMalJouees || 0,
            total: JoueExo?.totalNotesAJouer || 0
        };
        
        console.log(`📊 Score après stop(): ${scoreAfter.correct} OK, ${scoreAfter.incorrect} KO, Total: ${scoreAfter.total}`);
        
        const testPassed = scoreAfter.correct === scoreBefore.correct && 
                          scoreAfter.incorrect === scoreBefore.incorrect;
        
        if (testPassed) {
            console.log('✅ TEST 1 RÉUSSI: Le score n\'a pas été réinitialisé');
            this.testResults.push({ test: 'stop() ne réinitialise pas le score', passed: true });
        } else {
            console.log('❌ TEST 1 ÉCHOUÉ: Le score a été réinitialisé');
            this.testResults.push({ test: 'stop() ne réinitialise pas le score', passed: false });
        }
    }

    /**
     * Test 2: Vérifier que start() réinitialise correctement le score
     */
    testStartResetsScore() {
        console.log('🧪 === TEST 2: start() réinitialise correctement le score ===');
        
        // Simuler un score existant
        if (typeof JoueExo !== 'undefined') {
            JoueExo.notesBienJouees = 6;
            JoueExo.notesMalJouees = 1;
            JoueExo.totalNotesAJouer = 8;
        }
        
        const scoreBefore = {
            correct: JoueExo?.notesBienJouees || 0,
            incorrect: JoueExo?.notesMalJouees || 0,
            total: JoueExo?.totalNotesAJouer || 0
        };
        
        console.log(`📊 Score avant start(): ${scoreBefore.correct} OK, ${scoreBefore.incorrect} KO, Total: ${scoreBefore.total}`);
        
        // Appeler start() sur exerciseNoteDetection
        if (window.exerciseNoteDetection && typeof window.exerciseNoteDetection.start === 'function') {
            const testExerciseData = {
                notes: ['G', 'B', 'D', 'F'],
                totalNotes: 4,
                speedBpm: 120
            };
            window.exerciseNoteDetection.start(testExerciseData);
        }
        
        const scoreAfter = {
            correct: JoueExo?.notesBienJouees || 0,
            incorrect: JoueExo?.notesMalJouees || 0,
            total: JoueExo?.totalNotesAJouer || 0
        };
        
        console.log(`📊 Score après start(): ${scoreAfter.correct} OK, ${scoreAfter.incorrect} KO, Total: ${scoreAfter.total}`);
        
        const testPassed = scoreAfter.correct === 0 && scoreAfter.incorrect === 0;
        
        if (testPassed) {
            console.log('✅ TEST 2 RÉUSSI: Le score a été correctement réinitialisé');
            this.testResults.push({ test: 'start() réinitialise correctement le score', passed: true });
        } else {
            console.log('❌ TEST 2 ÉCHOUÉ: Le score n\'a pas été réinitialisé');
            this.testResults.push({ test: 'start() réinitialise correctement le score', passed: false });
        }
    }

    /**
     * Test 3: Vérifier que Ihm_score.updateScore() affiche le bon score
     */
    testUpdateScoreDisplay() {
        console.log('🧪 === TEST 3: Ihm_score.updateScore() affiche le bon score ===');
        
        // Simuler un score
        if (typeof JoueExo !== 'undefined') {
            JoueExo.notesBienJouees = 6;
            JoueExo.notesMalJouees = 1;
            JoueExo.totalNotesAJouer = 8;
        }
        
        // Appeler updateScore()
        if (typeof Ihm_score !== 'undefined' && typeof Ihm_score.updateScore === 'function') {
            Ihm_score.updateScore();
        }
        
        // Vérifier l'affichage dans la modal
        const modalResult = document.querySelector(".modalWin_div .result");
        if (modalResult) {
            const modalContent = modalResult.innerHTML;
            console.log(`📱 Contenu de la modal: ${modalContent}`);
            
            const testPassed = modalContent.includes('6') && modalContent.includes('1');
            
            if (testPassed) {
                console.log('✅ TEST 3 RÉUSSI: La modal affiche le bon score');
                this.testResults.push({ test: 'Ihm_score.updateScore() affiche le bon score', passed: true });
            } else {
                console.log('❌ TEST 3 ÉCHOUÉ: La modal n\'affiche pas le bon score');
                this.testResults.push({ test: 'Ihm_score.updateScore() affiche le bon score', passed: false });
            }
        } else {
            console.log('⚠️ Modal non trouvée, test ignoré');
            this.testResults.push({ test: 'Ihm_score.updateScore() affiche le bon score', passed: 'ignored' });
        }
    }

    /**
     * Exécuter tous les tests
     */
    runAllTests() {
        console.log('🚀 === DÉBUT DES TESTS DE CORRECTION DU SCORE ===');
        
        this.testStopDoesNotResetScore();
        this.testStartResetsScore();
        this.testUpdateScoreDisplay();
        
        this.printResults();
    }

    /**
     * Afficher les résultats des tests
     */
    printResults() {
        console.log('\n📋 === RÉSULTATS DES TESTS ===');
        
        const passed = this.testResults.filter(r => r.passed === true).length;
        const failed = this.testResults.filter(r => r.passed === false).length;
        const ignored = this.testResults.filter(r => r.passed === 'ignored').length;
        
        this.testResults.forEach(result => {
            const status = result.passed === true ? '✅' : (result.passed === false ? '❌' : '⚠️');
            console.log(`${status} ${result.test}`);
        });
        
        console.log(`\n📊 Résumé: ${passed} réussis, ${failed} échoués, ${ignored} ignorés`);
        
        if (failed === 0) {
            console.log('🎉 TOUS LES TESTS SONT PASSÉS ! La correction fonctionne.');
        } else {
            console.log('⚠️ Certains tests ont échoué. Vérifiez la correction.');
        }
    }
}

// Instance globale
const scoreDisplayTest = new ScoreDisplayTest();

// Fonction globale pour lancer les tests
window.runScoreDisplayTests = function() {
    scoreDisplayTest.runAllTests();
};

console.log('🧪 ScoreDisplayTest chargé - Utilisez runScoreDisplayTests() pour tester la correction');
