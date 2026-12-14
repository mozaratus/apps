/**
 * Script de test pour vérifier les corrections apportées
 */

/**
 * Test de redimensionnement du manche
 */
function testMancheResize() {
    console.log('🧪 === TEST REDIMENSIONNEMENT MANCHE ===');
    
    // Simuler un redimensionnement
    if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.handleResize === 'function') {
        console.log('✅ Fonction handleResize disponible');
        
        // Sauvegarder l'état initial
        const initialNotes = document.querySelectorAll('#notes_div .note').length;
        console.log('📊 Notes initiales:', initialNotes);
        
        // Appeler la fonction de redimensionnement
        Ihm_Manche.handleResize();
        
        // Vérifier après un délai
        setTimeout(() => {
            const finalNotes = document.querySelectorAll('#notes_div .note').length;
            console.log('📊 Notes après redimensionnement:', finalNotes);
            
            if (finalNotes > 0) {
                console.log('✅ Redimensionnement réussi - notes présentes');
            } else {
                console.log('❌ Redimensionnement échoué - notes manquantes');
            }
        }, 1000);
        
    } else {
        console.log('❌ Fonction handleResize non disponible');
    }
}

/**
 * Test de progression de l'exercice
 */
function testExerciseProgression() {
    console.log('🧪 === TEST PROGRESSION EXERCICE ===');
    
    if (typeof JoueExo !== 'undefined' && typeof Ihm_exo !== 'undefined') {
        console.log('📊 État initial:');
        console.log(`   - noteEncours: ${Ihm_exo.noteEncours}`);
        console.log(`   - countRepeat: ${JoueExo.countRepeat}`);
        console.log(`   - nbRepeat: ${JoueExo.nbRepeat}`);
        console.log(`   - totalNotesAccExo: ${JoueExo.totalNotesAccExo}`);
        
        if (JoueExo.exoAccENCours_arr && JoueExo.exoAccENCours_arr[JoueExo.numExo]) {
            console.log(`   - exoLength: ${JoueExo.exoAccENCours_arr[JoueExo.numExo].length}`);
        }
        
        // Vérifier la construction de scoreBass_arr
        if (typeof scoreBass_arr !== 'undefined') {
            console.log(`   - scoreBassLength: ${scoreBass_arr.length}`);
            console.log(`   - scoreBass: [${scoreBass_arr.slice(0, 5).join(', ')}...]`);
        }
        
        console.log('✅ Test de progression terminé');
    } else {
        console.log('❌ JoueExo ou Ihm_exo non disponible');
    }
}

/**
 * Test complet de l'exercice
 */
function testCompleteExercise() {
    console.log('🧪 === TEST COMPLET EXERCICE ===');
    
    // Vérifier que l'exercice peut être lancé
    if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.joueExoClick === 'function') {
        console.log('✅ Fonction joueExoClick disponible');
        
        // Lancer l'exercice
        Ihm_exo.joueExoClick();
        
        // Vérifier l'état après lancement
        setTimeout(() => {
            if (JoueExo.play_b) {
                console.log('✅ Exercice lancé avec succès');
                console.log(`   - play_b: ${JoueExo.play_b}`);
                console.log(`   - noteEncours: ${Ihm_exo.noteEncours}`);
                console.log(`   - countRepeat: ${JoueExo.countRepeat}`);
            } else {
                console.log('❌ Échec du lancement de l\'exercice');
            }
        }, 2000);
        
    } else {
        console.log('❌ Fonction joueExoClick non disponible');
    }
}

// Exposer les fonctions de test globalement
window.testMancheResize = testMancheResize;
window.testExerciseProgression = testExerciseProgression;
window.testCompleteExercise = testCompleteExercise;

console.log('🧪 Script de test chargé - utilisez testMancheResize(), testExerciseProgression(), ou testCompleteExercise()'); 