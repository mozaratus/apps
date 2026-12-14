/**
 * Script de test pour vérifier les corrections apportées au système de détection
 */

class TestCorrections {
    constructor() {
        this.testResults = [];
    }

    /**
     * Tester la correction du format des notes (ajout d'octaves)
     */
    testNoteFormatCorrection() {
        console.log('🧪 Test 1: Correction du format des notes');
        
        // Simuler des données d'exercice avec des notes sans octaves
        const exerciseData = {
            notes: ['G', 'A', 'B', 'C'],
            repetitions: 1
        };
        
        // Créer une instance temporaire pour tester
        const tempDetection = new ExerciseNoteDetection();
        const completeSequence = tempDetection.createCompleteNoteSequence(exerciseData);
        
        // Vérifier que toutes les notes ont maintenant un octave
        const allHaveOctaves = completeSequence.every(item => /\d/.test(item.note));
        const expectedNotes = ['G2', 'A2', 'B2', 'C2'];
        const notesMatch = completeSequence.every((item, index) => item.note === expectedNotes[index]);
        
        const result = {
            test: 'Note Format Correction',
            passed: allHaveOctaves && notesMatch,
            details: {
                originalNotes: exerciseData.notes,
                processedNotes: completeSequence.map(item => item.note),
                allHaveOctaves,
                notesMatch
            }
        };
        
        this.testResults.push(result);
        console.log('✅ Test 1 terminé:', result);
        return result;
    }

    /**
     * Tester la correction de la comparaison des notes
     */
    testNoteComparisonCorrection() {
        console.log('🧪 Test 2: Correction de la comparaison des notes');
        
        // Créer une instance temporaire
        const tempDetection = new ExerciseNoteDetection();
        
        // Simuler une séquence complète avec des notes originales
        tempDetection.completeSequence = [
            { note: 'G2', originalNote: 'G', originalIndex: 0 },
            { note: 'A2', originalNote: 'A', originalIndex: 1 }
        ];
        tempDetection.currentNoteIndex = 0;
        
        // Tester la comparaison avec des notes avec octaves
        const test1 = tempDetection.compareNotes('G3', 'G2'); // G3 vs G2 devrait être OK
        const test2 = tempDetection.compareNotes('A1', 'A2'); // A1 vs A2 devrait être OK
        const test3 = tempDetection.compareNotes('B2', 'G2'); // B2 vs G2 devrait être KO
        
        const result = {
            test: 'Note Comparison Correction',
            passed: test1 && test2 && !test3,
            details: {
                'G3 vs G2': test1,
                'A1 vs A2': test2,
                'B2 vs G2': test3
            }
        };
        
        this.testResults.push(result);
        console.log('✅ Test 2 terminé:', result);
        return result;
    }

    /**
     * Tester l'initialisation de la chaîne de scoring
     */
    testScoringChainInitialization() {
        console.log('🧪 Test 3: Initialisation de la chaîne de scoring');
        
        // Créer une instance temporaire
        const tempDetection = new ExerciseNoteDetection();
        
        // Vérifier que les méthodes nécessaires existent
        const hasScheduleNextNoteDetection = typeof tempDetection.scheduleNextNoteDetection === 'function';
        const hasStartListeningForNote = typeof tempDetection.startListeningForNote === 'function';
        const hasCompareAndScoreNote = typeof tempDetection.compareAndScoreNote === 'function';
        const hasWaitForCountdownAndStart = typeof tempDetection.waitForCountdownAndStart === 'function';
        
        const result = {
            test: 'Scoring Chain Initialization',
            passed: hasScheduleNextNoteDetection && hasStartListeningForNote && hasCompareAndScoreNote && hasWaitForCountdownAndStart,
            details: {
                scheduleNextNoteDetection: hasScheduleNextNoteDetection,
                startListeningForNote: hasStartListeningForNote,
                compareAndScoreNote: hasCompareAndScoreNote,
                waitForCountdownAndStart: hasWaitForCountdownAndStart
            }
        };
        
        this.testResults.push(result);
        console.log('✅ Test 3 terminé:', result);
        return result;
    }

    /**
     * Tester la progression de l'index dans compareAndScoreNote
     */
    testIndexProgression() {
        console.log('🧪 Test 4: Progression de l\'index dans compareAndScoreNote');
        
        // Créer une instance temporaire
        const tempDetection = new ExerciseNoteDetection();
        
        // Simuler un état d'exercice
        tempDetection.isActive = true;
        tempDetection.currentNoteIndex = 0;
        tempDetection.notesExpected = ['G2', 'A2', 'B2'];
        tempDetection.detectedNotesInWindow = [];
        tempDetection.score = { correct: 0, incorrect: 0, total: 3 };
        
        // Simuler une note correcte détectée
        tempDetection.detectedNotesInWindow.push({
            note: 'G3',
            frequency: 196,
            amplitude: -50,
            timestamp: Date.now()
        });
        
        // Appeler compareAndScoreNote
        const initialIndex = tempDetection.currentNoteIndex;
        tempDetection.compareAndScoreNote();
        const finalIndex = tempDetection.currentNoteIndex;
        
        const result = {
            test: 'Index Progression',
            passed: finalIndex === initialIndex + 1,
            details: {
                initialIndex,
                finalIndex,
                progression: finalIndex - initialIndex
            }
        };
        
        this.testResults.push(result);
        console.log('✅ Test 4 terminé:', result);
        return result;
    }

    /**
     * Exécuter tous les tests
     */
    runAllTests() {
        console.log('🚀 Démarrage des tests de correction...');
        
        this.testNoteFormatCorrection();
        this.testNoteComparisonCorrection();
        this.testScoringChainInitialization();
        this.testIndexProgression();
        
        // Résumé des résultats
        const passedTests = this.testResults.filter(r => r.passed).length;
        const totalTests = this.testResults.length;
        
        console.log('\n📊 Résumé des tests:');
        console.log(`✅ Tests réussis: ${passedTests}/${totalTests}`);
        
        this.testResults.forEach((result, index) => {
            const status = result.passed ? '✅' : '❌';
            console.log(`${status} Test ${index + 1}: ${result.test}`);
            if (!result.passed) {
                console.log(`   Détails:`, result.details);
            }
        });
        
        return {
            total: totalTests,
            passed: passedTests,
            failed: totalTests - passedTests,
            results: this.testResults
        };
    }
}

// Fonction globale pour exécuter les tests
window.testCorrections = function() {
    const tester = new TestCorrections();
    return tester.runAllTests();
};

// Exécuter automatiquement si le script est chargé
if (typeof ExerciseNoteDetection !== 'undefined') {
    console.log('🧪 Tests de correction disponibles. Utilisez testCorrections() pour les exécuter.');
} else {
    console.log('⚠️ ExerciseNoteDetection non disponible. Tests non exécutables.');
}
