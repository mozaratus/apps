/**
 * Test des corrections de détection de notes
 * Vérifie que les notes correctes sont bien validées
 */

console.log('🧪 Test des corrections de détection de notes');

// Simuler l'environnement de test
if (typeof window.exerciseNoteDetection === 'undefined') {
    console.log('❌ exerciseNoteDetection non trouvé');
} else {
    const detection = window.exerciseNoteDetection;
    
    console.log('✅ exerciseNoteDetection trouvé');
    
    // Test 1: Vérifier que les notes correctes sont validées
    console.log('\n🧪 Test 1: Validation des notes correctes');
    
    // Simuler une note correcte
    const testNote = 'D2';
    const testFrequency = 75;
    const expectedNote = 'D';
    
    console.log(`Test: ${testNote} (${testFrequency}Hz) vs attendue: ${expectedNote}`);
    
    // Appeler la fonction de comparaison
    const isCorrect = detection.compareNotes(testNote, expectedNote, testFrequency);
    console.log(`Résultat: ${isCorrect ? '✅ Correct' : '❌ Incorrect'}`);
    
    // Test 2: Vérifier que les notes incorrectes sont rejetées
    console.log('\n🧪 Test 2: Rejet des notes incorrectes');
    
    const wrongNote = 'C2';
    const wrongFrequency = 64;
    
    console.log(`Test: ${wrongNote} (${wrongFrequency}Hz) vs attendue: ${expectedNote}`);
    
    const isWrong = detection.compareNotes(wrongNote, expectedNote, wrongFrequency);
    console.log(`Résultat: ${isWrong ? '✅ Correct' : '❌ Incorrect'}`);
    
    // Test 3: Vérifier la correction des notes
    console.log('\n🧪 Test 3: Correction des notes');
    
    // Simuler un état où une note était marquée comme incorrecte
    detection.resultsByIndex = { 0: false };
    detection.score = { correct: 0, incorrect: 1, total: 1 };
    
    console.log('État initial: note 0 marquée comme incorrecte');
    console.log(`Score: ${detection.score.correct} OK, ${detection.score.incorrect} KO`);
    
    // Maintenant jouer la bonne note
    detection.processNoteImmediately(testNote, testFrequency);
    
    console.log('Après correction:');
    console.log(`Score: ${detection.score.correct} OK, ${detection.score.incorrect} KO`);
    console.log(`Note 0: ${detection.resultsByIndex[0] ? 'OK' : 'KO'}`);
    
    console.log('\n✅ Tests terminés');
}

