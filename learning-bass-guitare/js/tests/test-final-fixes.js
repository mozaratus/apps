/**
 * Script de test pour les corrections finales
 */

/**
 * Test du redimensionnement avec vérification des notes
 */
function testResizeWithNotes() {
    console.log('🧪 === TEST REDIMENSIONNEMENT AVEC NOTES ===');
    
    // Réinitialiser le flag de redimensionnement
    if (typeof Ihm_Manche !== 'undefined') {
        Ihm_Manche.resizeInProgress = false;
    }
    
    // Compter les notes avant redimensionnement
    const notesBefore = document.querySelectorAll('#notes_div .note').length;
    console.log('📊 Notes avant redimensionnement:', notesBefore);
    
    // Simuler un redimensionnement
    if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.handleResize === 'function') {
        Ihm_Manche.handleResize();
        
        // Vérifier après un délai
        setTimeout(() => {
            const notesAfter = document.querySelectorAll('#notes_div .note').length;
            console.log('📊 Notes après redimensionnement:', notesAfter);
            
            if (notesAfter > 0 && notesAfter === notesBefore) {
                console.log('✅ Redimensionnement réussi - notes préservées');
            } else if (notesAfter > 0) {
                console.log('⚠️ Redimensionnement partiel - notes régénérées');
            } else {
                console.log('❌ Redimensionnement échoué - notes manquantes');
            }
        }, 1000);
    } else {
        console.log('❌ Fonction handleResize non disponible');
    }
}

/**
 * Test de la répétition d'exercice
 */
function testExerciseRepetition() {
    console.log('🧪 === TEST RÉPÉTITION EXERCICE ===');
    
    if (typeof JoueExo !== 'undefined' && typeof Ihm_exo !== 'undefined') {
        console.log('📊 Configuration de l\'exercice:');
        console.log(`   - nbRepeat: ${JoueExo.nbRepeat}`);
        console.log(`   - totalNotesAccExo: ${JoueExo.totalNotesAccExo}`);
        console.log(`   - exoLength: ${JoueExo.exoAccENCours_arr[JoueExo.numExo]?.length}`);
        
        // Vérifier la construction de scoreBass_arr
        if (typeof scoreBass_arr !== 'undefined') {
            console.log(`   - scoreBassLength: ${scoreBass_arr.length}`);
            console.log(`   - scoreBass: [${scoreBass_arr.slice(0, 5).join(', ')}...]`);
            
            // Calculer combien de répétitions sont possibles
            const notesPerRepeat = JoueExo.totalNotesAccExo;
            const possibleRepeats = Math.floor(scoreBass_arr.length / notesPerRepeat);
            console.log(`   - Répétitions possibles: ${possibleRepeats}`);
            
            if (possibleRepeats >= JoueExo.nbRepeat) {
                console.log('✅ Configuration correcte pour les répétitions');
            } else {
                console.log('⚠️ Configuration insuffisante pour les répétitions');
            }
        }
        
        console.log('✅ Test de répétition terminé');
    } else {
        console.log('❌ JoueExo ou Ihm_exo non disponible');
    }
}

/**
 * Test complet de l'exercice avec répétitions
 */
function testCompleteExerciseWithRepetitions() {
    console.log('🧪 === TEST COMPLET AVEC RÉPÉTITIONS ===');
    
    // Arrêter tout exercice en cours
    if (typeof JoueExo !== 'undefined' && JoueExo.play_b) {
        JoueExo.stop();
        console.log('🛑 Exercice précédent arrêté');
    }
    
    // Attendre un peu avant de relancer
    setTimeout(() => {
        if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.joueExoClick === 'function') {
            console.log('🎯 Lancement de l\'exercice...');
            
            // Lancer l'exercice
            Ihm_exo.joueExoClick();
            
            // Surveiller la progression
            let checkCount = 0;
            const maxChecks = 30; // 30 secondes max
            
            const progressMonitor = setInterval(() => {
                checkCount++;
                
                if (JoueExo.play_b) {
                    console.log(`📈 Progression: noteEncours=${Ihm_exo.noteEncours}, countRepeat=${JoueExo.countRepeat}/${JoueExo.nbRepeat}`);
                    
                    // Vérifier si l'exercice est terminé
                    if (JoueExo.countRepeat >= JoueExo.nbRepeat) {
                        console.log('✅ Exercice terminé avec toutes les répétitions');
                        clearInterval(progressMonitor);
                    }
                } else {
                    console.log('🛑 Exercice arrêté');
                    clearInterval(progressMonitor);
                }
                
                // Arrêter après maxChecks
                if (checkCount >= maxChecks) {
                    console.log('⏰ Timeout du test');
                    clearInterval(progressMonitor);
                }
            }, 1000);
            
        } else {
            console.log('❌ Fonction joueExoClick non disponible');
        }
    }, 1000);
}

/**
 * Diagnostic en temps réel
 */
function realTimeDiagnostic() {
    console.log('🔍 === DIAGNOSTIC TEMPS RÉEL ===');
    
    if (typeof JoueExo !== 'undefined' && typeof Ihm_exo !== 'undefined') {
        const state = {
            play_b: JoueExo.play_b,
            noteEncours: Ihm_exo.noteEncours,
            countRepeat: JoueExo.countRepeat,
            nbRepeat: JoueExo.nbRepeat,
            bassPartoche_idx: Ihm_exo.bassPartoche_idx,
            pointeurPartoche_idx: Ihm_exo.pointeurPartoche_idx,
            exoLength: JoueExo.exoAccENCours_arr[JoueExo.numExo]?.length,
            scoreBassLength: typeof scoreBass_arr !== 'undefined' ? scoreBass_arr.length : 'N/A'
        };
        
        console.log('📊 État actuel:', state);
        
        // Vérifier la cohérence
        if (state.play_b && state.noteEncours >= state.exoLength) {
            console.log('⚠️ noteEncours >= exoLength - possible problème de répétition');
        }
        
        if (state.bassPartoche_idx >= state.scoreBassLength) {
            console.log('⚠️ bassPartoche_idx >= scoreBassLength - possible problème de synchronisation');
        }
        
        console.log('✅ Diagnostic terminé');
    } else {
        console.log('❌ Variables non disponibles');
    }
}

/**
 * Test de sélection d'exercice
 */
function testExerciseSelection() {
    console.log('🧪 === TEST SÉLECTION EXERCICE ===');
    
    // Sélectionner un exercice
    if (typeof Ihm_listeExo !== 'undefined' && typeof Ihm_listeExo.prepareExo === 'function') {
        console.log('🎯 Sélection de l\'exercice 1, difficulté 0...');
        Ihm_listeExo.prepareExo(1, 0);
        
        setTimeout(() => {
            console.log('📊 État après sélection:');
            console.log(`   - numExo: ${JoueExo.numExo}`);
            console.log(`   - nbRepeat: ${JoueExo.nbRepeat}`);
            console.log(`   - exoLength: ${JoueExo.exoAccENCours_arr[JoueExo.numExo]?.length}`);
            
            if (JoueExo.nbRepeat > 0) {
                console.log('✅ Exercice sélectionné avec répétitions');
            } else {
                console.log('⚠️ Exercice sélectionné sans répétitions');
            }
        }, 500);
        
    } else {
        console.log('❌ Fonction prepareExo non disponible');
    }
}

/**
 * Test spécifique de la logique de répétition
 */
function testRepetitionLogic() {
    console.log('🧪 === TEST LOGIQUE DE RÉPÉTITION ===');
    
    if (typeof JoueExo !== 'undefined' && typeof Ihm_exo !== 'undefined') {
        console.log('📊 Configuration actuelle:');
        console.log(`   - nbRepeat: ${JoueExo.nbRepeat}`);
        console.log(`   - totalNotesAccExo: ${JoueExo.totalNotesAccExo}`);
        console.log(`   - exoLength: ${JoueExo.exoAccENCours_arr[JoueExo.numExo]?.length}`);
        
        // Simuler la construction de scoreBass_arr
        if (typeof scoreBass_arr !== 'undefined') {
            console.log(`   - scoreBassLength: ${scoreBass_arr.length}`);
            console.log(`   - scoreBass: [${scoreBass_arr.slice(0, 8).join(', ')}...]`);
            
            // Calculer combien de temps par répétition
            const tempsParRepetition = scoreBass_arr.length / JoueExo.nbRepeat;
            console.log(`   - Temps par répétition: ${tempsParRepetition}`);
            
            // Vérifier la cohérence
            if (tempsParRepetition === JoueExo.totalNotesAccExo) {
                console.log('✅ Configuration cohérente - scoreBass_arr contient toutes les répétitions');
            } else {
                console.log('⚠️ Configuration incohérente - scoreBass_arr ne correspond pas aux répétitions');
            }
        }
        
        console.log('✅ Test de logique terminé');
    } else {
        console.log('❌ Variables non disponibles');
    }
}

/**
 * Test du système de scoring
 */
function testScoringSystem() {
    console.log('🧪 === TEST SYSTÈME DE SCORING ===');
    
    if (typeof JoueExo !== 'undefined') {
        console.log('📊 État du scoring:');
        console.log(`   - notesBienJouees: ${JoueExo.notesBienJouees}`);
        console.log(`   - notesMalJouees: ${JoueExo.notesMalJouees}`);
        console.log(`   - totalNotesAJouer: ${JoueExo.totalNotesAJouer}`);
        
        const totalCompte = JoueExo.notesBienJouees + JoueExo.notesMalJouees;
        console.log(`   - Total compté: ${totalCompte}`);
        
        if (totalCompte === JoueExo.totalNotesAJouer) {
            console.log('✅ Scoring correct - toutes les notes comptées');
        } else {
            console.log(`❌ Scoring incorrect - manque ${JoueExo.totalNotesAJouer - totalCompte} notes`);
        }
        
        console.log('✅ Test de scoring terminé');
    } else {
        console.log('❌ JoueExo non disponible');
    }
}

/**
 * Test du positionnement du cercle de flèches
 */
function testCirclePositioning() {
    console.log('🧪 === TEST POSITIONNEMENT CERCLE ===');
    
    if (typeof Ihm_exo !== 'undefined' && typeof JoueExo !== 'undefined') {
        console.log('📊 État actuel:');
        console.log(`   - noteEncours: ${Ihm_exo.noteEncours}`);
        console.log(`   - exoLength: ${JoueExo.exoAccENCours_arr[JoueExo.numExo]?.length}`);
        console.log(`   - play_b: ${JoueExo.play_b}`);
        
        // Vérifier quelle note devrait être pointée
        if (Ihm_exo.noteEncours >= 0 && Ihm_exo.noteEncours < JoueExo.exoAccENCours_arr[JoueExo.numExo].length) {
            const currentNote = JoueExo.exoAccENCours_arr[JoueExo.numExo][Ihm_exo.noteEncours];
            console.log(`   - Note courante: fret=${currentNote.fret}, corde=${currentNote.corde}`);
            
            // Tester le positionnement du cercle
            if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.cerclesPos_arrow === 'function') {
                console.log('🎯 Test du positionnement du cercle...');
                Ihm_Manche.cerclesPos_arrow();
                console.log('✅ Cercle positionné');
            } else {
                console.log('❌ Fonction cerclesPos_arrow non disponible');
            }
        } else {
            console.log('⚠️ noteEncours invalide');
        }
        
        console.log('✅ Test de positionnement terminé');
    } else {
        console.log('❌ Variables non disponibles');
    }
}

/**
 * Test du redimensionnement avec vérification des positions
 */
function testResizeWithPositions() {
    console.log('🧪 === TEST REDIMENSIONNEMENT AVEC POSITIONS ===');
    
    // Réinitialiser le flag de redimensionnement
    if (typeof Ihm_Manche !== 'undefined') {
        Ihm_Manche.resizeInProgress = false;
    }
    
    // Capturer les positions avant redimensionnement
    const positionsBefore = {
        width: Manche.width,
        frette0: Manche.frette_arr?.[0]?.posX,
        corde0: Manche.corde_arr?.[0]?.posY
    };
    console.log('📊 Positions avant redimensionnement:', positionsBefore);
    
    // Simuler un redimensionnement
    if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.handleResize === 'function') {
        Ihm_Manche.handleResize();
        
        // Vérifier après un délai
        setTimeout(() => {
            const positionsAfter = {
                width: Manche.width,
                frette0: Manche.frette_arr?.[0]?.posX,
                corde0: Manche.corde_arr?.[0]?.posY
            };
            console.log('📊 Positions après redimensionnement:', positionsAfter);
            
            if (positionsAfter.width !== positionsBefore.width) {
                console.log('✅ Largeur mise à jour');
            } else {
                console.log('⚠️ Largeur non mise à jour');
            }
            
            if (positionsAfter.frette0 !== positionsBefore.frette0) {
                console.log('✅ Positions des frettes recalculées');
            } else {
                console.log('⚠️ Positions des frettes non recalculées');
            }
            
            if (positionsAfter.corde0 !== positionsBefore.corde0) {
                console.log('✅ Positions des cordes recalculées');
            } else {
                console.log('⚠️ Positions des cordes non recalculées');
            }
        }, 1000);
    } else {
        console.log('❌ Fonction handleResize non disponible');
    }
}

// Exposer les fonctions globalement
window.testResizeWithNotes = testResizeWithNotes;
window.testExerciseRepetition = testExerciseRepetition;
window.testCompleteExerciseWithRepetitions = testCompleteExerciseWithRepetitions;
window.realTimeDiagnostic = realTimeDiagnostic;
window.testExerciseSelection = testExerciseSelection;
window.testRepetitionLogic = testRepetitionLogic;
window.testScoringSystem = testScoringSystem;
window.testCirclePositioning = testCirclePositioning;
window.testResizeWithPositions = testResizeWithPositions;

console.log('🧪 Script de test final chargé - utilisez testResizeWithNotes(), testExerciseRepetition(), testCompleteExerciseWithRepetitions(), realTimeDiagnostic(), testExerciseSelection(), testRepetitionLogic(), testScoringSystem(), testCirclePositioning(), ou testResizeWithPositions()'); 