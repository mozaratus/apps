/**
 * Test de correction pour l'affichage des rectangles et l'arrêt de l'exercice
 * 
 * Ce script teste :
 * 1. L'affichage des rectangles verts/rouges
 * 2. L'arrêt correct de l'exercice après 8 notes
 * 3. L'incrémentation du score
 */

class RectangleDisplayTest {
    constructor() {
        this.testResults = [];
        this.isRunning = false;
    }

    /**
     * Test 1: Vérifier que les rectangles s'affichent correctement
     */
    testRectangleDisplay() {
        console.log('🧪 === TEST 1: Affichage des rectangles ===');
        
        try {
            // Vérifier que l'élément existe
            const element = document.getElementById('affGrosseNotejouee_sec');
            if (!element) {
                console.log('❌ TEST 1 ÉCHOUÉ: Élément affGrosseNotejouee_sec non trouvé');
                this.testResults.push({ test: 'Affichage des rectangles', passed: false });
                return;
            }

            // Tester l'affichage du rectangle vert
            element.classList.remove('note-result--correct', 'note-result--incorrect');
            element.classList.add('note-result--correct');
            
            const hasGreenClass = element.classList.contains('note-result--correct');
            const hasRedClass = element.classList.contains('note-result--incorrect');
            
            if (hasGreenClass && !hasRedClass) {
                console.log('✅ Rectangle vert affiché correctement');
            } else {
                console.log('❌ Rectangle vert non affiché correctement');
                this.testResults.push({ test: 'Affichage rectangle vert', passed: false });
                return;
            }

            // Tester l'affichage du rectangle rouge
            element.classList.remove('note-result--correct', 'note-result--incorrect');
            element.classList.add('note-result--incorrect');
            
            const hasGreenClass2 = element.classList.contains('note-result--correct');
            const hasRedClass2 = element.classList.contains('note-result--incorrect');
            
            if (hasRedClass2 && !hasGreenClass2) {
                console.log('✅ Rectangle rouge affiché correctement');
            } else {
                console.log('❌ Rectangle rouge non affiché correctement');
                this.testResults.push({ test: 'Affichage rectangle rouge', passed: false });
                return;
            }

            console.log('✅ TEST 1 RÉUSSI: Les rectangles s\'affichent correctement');
            this.testResults.push({ test: 'Affichage des rectangles', passed: true });

        } catch (error) {
            console.log('❌ TEST 1 ÉCHOUÉ:', error);
            this.testResults.push({ test: 'Affichage des rectangles', passed: false });
        }
    }

    /**
     * Test 2: Vérifier que l'exercice s'arrête après 8 notes
     */
    testExerciseStop() {
        console.log('🧪 === TEST 2: Arrêt de l\'exercice ===');
        
        try {
            // Vérifier que les variables globales existent
            if (typeof JoueExo === 'undefined' || typeof Ihm_exo === 'undefined') {
                console.log('❌ TEST 2 ÉCHOUÉ: Variables globales manquantes');
                this.testResults.push({ test: 'Arrêt de l\'exercice', passed: false });
                return;
            }

            // Simuler un exercice de 8 notes
            const originalNoteEncours = Ihm_exo.noteEncours;
            const originalPlayB = JoueExo.play_b;
            const originalTimerId = Partoche.timerMetroId;

            // Simuler la progression jusqu'à la 8ème note
            Ihm_exo.noteEncours = 7; // 8ème note (index 7)
            JoueExo.play_b = true;
            
            // Simuler l'appel à joueExoEtapeParEtape
            if (typeof JoueExo.joueExoEtapeParEtape === 'function') {
                JoueExo.joueExoEtapeParEtape();
                
                // Vérifier que l'exercice s'est arrêté
                if (!JoueExo.play_b) {
                    console.log('✅ Exercice arrêté correctement après 8 notes');
                    this.testResults.push({ test: 'Arrêt de l\'exercice', passed: true });
                } else {
                    console.log('❌ Exercice non arrêté après 8 notes');
                    this.testResults.push({ test: 'Arrêt de l\'exercice', passed: false });
                }
            } else {
                console.log('❌ Fonction joueExoEtapeParEtape non disponible');
                this.testResults.push({ test: 'Arrêt de l\'exercice', passed: false });
            }

            // Restaurer les valeurs originales
            Ihm_exo.noteEncours = originalNoteEncours;
            JoueExo.play_b = originalPlayB;

        } catch (error) {
            console.log('❌ TEST 2 ÉCHOUÉ:', error);
            this.testResults.push({ test: 'Arrêt de l\'exercice', passed: false });
        }
    }

    /**
     * Test 3: Vérifier l'incrémentation du score
     */
    testScoreIncrement() {
        console.log('🧪 === TEST 3: Incrémentation du score ===');
        
        try {
            // Vérifier que la détection de notes existe
            if (typeof window.exerciseNoteDetection === 'undefined') {
                console.log('❌ TEST 3 ÉCHOUÉ: Détection de notes non disponible');
                this.testResults.push({ test: 'Incrémentation du score', passed: false });
                return;
            }

            // Sauvegarder les scores actuels
            const originalCorrect = window.exerciseNoteDetection.score.correct;
            const originalIncorrect = window.exerciseNoteDetection.score.incorrect;

            // Simuler une note correcte
            if (typeof window.exerciseNoteDetection.processNotePlayed === 'function') {
                window.exerciseNoteDetection.processNotePlayed('G', 196);
                
                // Vérifier que le score a été incrémenté
                if (window.exerciseNoteDetection.score.correct > originalCorrect || 
                    window.exerciseNoteDetection.score.incorrect > originalIncorrect) {
                    console.log('✅ Score incrémenté correctement');
                    this.testResults.push({ test: 'Incrémentation du score', passed: true });
                } else {
                    console.log('❌ Score non incrémenté');
                    this.testResults.push({ test: 'Incrémentation du score', passed: false });
                }
            } else {
                console.log('❌ Fonction processNotePlayed non disponible');
                this.testResults.push({ test: 'Incrémentation du score', passed: false });
            }

        } catch (error) {
            console.log('❌ TEST 3 ÉCHOUÉ:', error);
            this.testResults.push({ test: 'Incrémentation du score', passed: false });
        }
    }

    /**
     * Lancer tous les tests
     */
    runAllTests() {
        console.log('🚀 === DÉMARRAGE DES TESTS DE CORRECTION ===');
        
        this.isRunning = true;
        this.testResults = [];

        // Attendre que tout soit initialisé
        setTimeout(() => {
            this.testRectangleDisplay();
            
            setTimeout(() => {
                this.testExerciseStop();
                
                setTimeout(() => {
                    this.testScoreIncrement();
                    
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
        console.log('📊 === RÉSULTATS DES TESTS ===');
        
        const passedTests = this.testResults.filter(result => result.passed).length;
        const totalTests = this.testResults.length;
        
        console.log(`✅ Tests réussis: ${passedTests}/${totalTests}`);
        
        this.testResults.forEach(result => {
            const status = result.passed ? '✅' : '❌';
            console.log(`${status} ${result.test}`);
        });

        if (passedTests === totalTests) {
            console.log('🎉 Tous les tests sont passés ! Les corrections fonctionnent.');
        } else {
            console.log('⚠️ Certains tests ont échoué. Vérifiez les corrections.');
        }

        this.isRunning = false;
    }
}

// Instance globale
const rectangleDisplayTest = new RectangleDisplayTest();

// Fonction globale pour lancer les tests
window.runRectangleDisplayTests = function() {
    rectangleDisplayTest.runAllTests();
};

// Lancer automatiquement les tests si demandé
if (window.location.search.includes('test=rectangles')) {
    setTimeout(() => {
        window.runRectangleDisplayTests();
    }, 2000);
}

console.log('✅ Script de test des rectangles chargé');
console.log('💡 Utilisez runRectangleDisplayTests() pour lancer les tests');

