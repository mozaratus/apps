/**
 * Test de Correction du Comptage - Vérification des 8 notes
 * 
 * Ce script teste que le système compte correctement les 8 notes
 * au lieu de seulement 4
 */

class CountingFixTest {
    constructor() {
        this.testResults = [];
    }

    /**
     * Test 1: Vérifier que getActiveNoteIndex gère les 8 notes
     */
    testActiveNoteIndex() {
        console.log('🧪 === TEST 1: getActiveNoteIndex gère les 8 notes ===');
        
        if (typeof window.exerciseNoteDetection === 'undefined') {
            console.log('❌ exerciseNoteDetection non disponible');
            this.testResults.push({ test: 'getActiveNoteIndex gère les 8 notes', passed: false });
            return;
        }

        // Simuler un exercice avec 4 notes × 2 répétitions
        if (typeof JoueExo !== 'undefined') {
            JoueExo.countRepeat = 0;
            JoueExo.exoAccENCours_arr = { 1: [{ note: 'D' }, { note: 'E' }, { note: 'F' }, { note: 'G' }] };
            JoueExo.numExo = 1;
        }
        
        if (typeof Ihm_exo !== 'undefined') {
            // Test première répétition
            Ihm_exo.noteEncours = 0;
            let index = window.exerciseNoteDetection.getActiveNoteIndex();
            console.log(`   Index pour noteEncours=0: ${index} (attendu: 0)`);
            
            Ihm_exo.noteEncours = 3;
            index = window.exerciseNoteDetection.getActiveNoteIndex();
            console.log(`   Index pour noteEncours=3: ${index} (attendu: 3)`);
            
            // Test deuxième répétition
            if (typeof JoueExo !== 'undefined') {
                JoueExo.countRepeat = 1;
            }
            Ihm_exo.noteEncours = 0;
            index = window.exerciseNoteDetection.getActiveNoteIndex();
            console.log(`   Index pour répétition 1, noteEncours=0: ${index} (attendu: 4)`);
            
            Ihm_exo.noteEncours = 3;
            index = window.exerciseNoteDetection.getActiveNoteIndex();
            console.log(`   Index pour répétition 1, noteEncours=3: ${index} (attendu: 7)`);
            
            const testPassed = index === 7;
            if (testPassed) {
                console.log('✅ TEST 1 RÉUSSI: getActiveNoteIndex gère correctement les 8 notes');
                this.testResults.push({ test: 'getActiveNoteIndex gère les 8 notes', passed: true });
            } else {
                console.log('❌ TEST 1 ÉCHOUÉ: getActiveNoteIndex ne gère pas les 8 notes');
                this.testResults.push({ test: 'getActiveNoteIndex gère les 8 notes', passed: false });
            }
        } else {
            console.log('❌ Ihm_exo non disponible');
            this.testResults.push({ test: 'getActiveNoteIndex gère les 8 notes', passed: false });
        }
    }

    /**
     * Test 2: Vérifier que processNotePlayed traite les 8 notes
     */
    testProcessNotePlayed() {
        console.log('🧪 === TEST 2: processNotePlayed traite les 8 notes ===');
        
        if (typeof window.exerciseNoteDetection === 'undefined') {
            console.log('❌ exerciseNoteDetection non disponible');
            this.testResults.push({ test: 'processNotePlayed traite les 8 notes', passed: false });
            return;
        }

        // Réinitialiser l'exercice
        window.exerciseNoteDetection.resetExerciseState();
        
        // Simuler un exercice avec 8 notes
        const exerciseData = {
            notes: ['D', 'E', 'F', 'G'],
            nbRepeat: 2,
            speedBpm: 60
        };
        
        window.exerciseNoteDetection.start(exerciseData);
        
        // Simuler le traitement des 8 notes
        const testNotes = ['D', 'E', 'F', 'G', 'D', 'E', 'F', 'G'];
        const expectedResults = [true, true, true, true, true, true, true, true];
        
        for (let i = 0; i < testNotes.length; i++) {
            // Forcer l'index actuel
            window.exerciseNoteDetection.currentSequenceIndex = i;
            
            // Traiter la note
            window.exerciseNoteDetection.processNotePlayed(testNotes[i], 440);
            
            console.log(`   Note ${i}: ${testNotes[i]} → ${window.exerciseNoteDetection.resultsByIndex[i]}`);
        }
        
        // Vérifier que toutes les notes ont été traitées
        const processedCount = Object.keys(window.exerciseNoteDetection.resultsByIndex).length;
        const correctCount = Object.values(window.exerciseNoteDetection.resultsByIndex).filter(r => r === true).length;
        
        console.log(`   Notes traitées: ${processedCount}/8`);
        console.log(`   Notes correctes: ${correctCount}/8`);
        
        const testPassed = processedCount === 8 && correctCount === 8;
        if (testPassed) {
            console.log('✅ TEST 2 RÉUSSI: processNotePlayed traite correctement les 8 notes');
            this.testResults.push({ test: 'processNotePlayed traite les 8 notes', passed: true });
        } else {
            console.log('❌ TEST 2 ÉCHOUÉ: processNotePlayed ne traite pas les 8 notes');
            this.testResults.push({ test: 'processNotePlayed traite les 8 notes', passed: false });
        }
    }

    /**
     * Test 3: Vérifier que la bordure reste fixe
     */
    testBorderStability() {
        console.log('🧪 === TEST 3: Bordure reste fixe ===');
        
        if (typeof window.exerciseNoteDetection === 'undefined') {
            console.log('❌ exerciseNoteDetection non disponible');
            this.testResults.push({ test: 'Bordure reste fixe', passed: false });
            return;
        }

        // Créer un élément de test
        const testElement = document.createElement('div');
        testElement.id = 'affGrosseNotejouee_sec';
        testElement.className = '';
        document.body.appendChild(testElement);
        
        // Test 1: Bordure verte
        window.exerciseNoteDetection.updateResultBorder(true);
        const hasGreenBorder = testElement.classList.contains('note-result--correct');
        console.log(`   Bordure verte appliquée: ${hasGreenBorder}`);
        
        // Test 2: Appeler plusieurs fois la même bordure
        window.exerciseNoteDetection.updateResultBorder(true);
        window.exerciseNoteDetection.updateResultBorder(true);
        window.exerciseNoteDetection.updateResultBorder(true);
        
        const stillHasGreenBorder = testElement.classList.contains('note-result--correct');
        const hasRedBorder = testElement.classList.contains('note-result--incorrect');
        
        console.log(`   Bordure verte maintenue: ${stillHasGreenBorder}`);
        console.log(`   Pas de bordure rouge: ${!hasRedBorder}`);
        
        // Test 3: Changer vers bordure rouge
        window.exerciseNoteDetection.updateResultBorder(false);
        const hasRedBorderAfter = testElement.classList.contains('note-result--incorrect');
        const hasGreenBorderAfter = testElement.classList.contains('note-result--correct');
        
        console.log(`   Bordure rouge appliquée: ${hasRedBorderAfter}`);
        console.log(`   Bordure verte supprimée: ${!hasGreenBorderAfter}`);
        
        // Nettoyer
        document.body.removeChild(testElement);
        
        const testPassed = hasGreenBorder && stillHasGreenBorder && !hasRedBorder && hasRedBorderAfter && !hasGreenBorderAfter;
        if (testPassed) {
            console.log('✅ TEST 3 RÉUSSI: Bordure reste stable');
            this.testResults.push({ test: 'Bordure reste fixe', passed: true });
        } else {
            console.log('❌ TEST 3 ÉCHOUÉ: Bordure ne reste pas stable');
            this.testResults.push({ test: 'Bordure reste fixe', passed: false });
        }
    }

    /**
     * Exécuter tous les tests
     */
    runAllTests() {
        console.log('🚀 === DÉBUT DES TESTS DE CORRECTION DU COMPTAGE ===');
        
        this.testActiveNoteIndex();
        this.testProcessNotePlayed();
        this.testBorderStability();
        
        this.showResults();
    }

    /**
     * Afficher les résultats
     */
    showResults() {
        console.log('📋 === RÉSULTATS DES TESTS ===');
        
        const passed = this.testResults.filter(r => r.passed === true).length;
        const total = this.testResults.length;
        
        this.testResults.forEach((result, index) => {
            const status = result.passed ? '✅' : '❌';
            console.log(`${status} Test ${index + 1}: ${result.test}`);
        });
        
        console.log(`\n🎯 Résumé: ${passed}/${total} tests réussis`);
        
        if (passed === total) {
            console.log('🎉 TOUS LES TESTS SONT PASSÉS ! Les corrections fonctionnent.');
        } else {
            console.log('⚠️ Certains tests ont échoué. Vérifiez les corrections.');
        }
    }
}

// Instance globale
window.countingFixTest = new CountingFixTest();

// Commande de test disponible dans la console
window.testCountingFix = () => window.countingFixTest.runAllTests();

console.log('🔧 Test de Correction du Comptage chargé. Utilisez:');
console.log('   testCountingFix() - Lancer tous les tests');

