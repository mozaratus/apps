/**
 * Test de génération des notes du manche
 * Vérifie que Manche.frette_corde_notes_arr est correctement rempli
 */

console.log('🧪 Test de génération des notes du manche...');

// Fonction de test complète
function testNotesGeneration() {
    console.log('=== TEST GÉNÉRATION NOTES ===');
    
    // 1. Vérifier l'état initial
    console.log('🎸 État initial:');
    console.log('- Manche défini:', typeof Manche !== 'undefined');
    
    if (typeof Manche !== 'undefined') {
        console.log('- nomInstrument:', Manche.nomInstrument);
        console.log('- nbCordes:', Manche.nbCordes);
        console.log('- nbFrettes:', Manche.nbFrettes);
        console.log('- nomCordes_arr:', Manche.nomCordes_arr);
        console.log('- nomCordesVal_arr:', Manche.nomCordesVal_arr);
        console.log('- nomCordesValMidi_arr:', Manche.nomCordesValMidi_arr);
    }
    
    // 2. Vérifier les données de base nécessaires
    console.log('📊 Données de base:');
    console.log('- freq_all_arr:', Manche.freq_all_arr ? 'Présent' : 'Absent');
    console.log('- nomNotesDiese_arr:', Manche.nomNotesDiese_arr);
    console.log('- nomNotesDieseVal_arr:', Manche.nomNotesDieseVal_arr);
    
    // 3. Vérifier l'état des notes du manche
    console.log('🎵 État des notes du manche:');
    console.log('- frette_corde_notes_arr:', Manche.frette_corde_notes_arr ? 'Présent' : 'Absent');
    
    if (Manche.frette_corde_notes_arr) {
        console.log('- Taille du tableau:', Manche.frette_corde_notes_arr.length);
        
        // Vérifier quelques cases
        let notesValides = 0;
        let notesManquantes = 0;
        
        for (let f = 0; f < Math.min(5, Manche.nbFrettes); f++) {
            for (let c = 0; c < Math.min(3, Manche.nbCordes); c++) {
                if (Manche.frette_corde_notes_arr[f] && 
                    Manche.frette_corde_notes_arr[f][c] && 
                    Manche.frette_corde_notes_arr[f][c].note) {
                    console.log(`- Note [${f}][${c}]: ${Manche.frette_corde_notes_arr[f][c].note} (${Manche.frette_corde_notes_arr[f][c].noteOctave})`);
                    notesValides++;
                } else {
                    console.log(`- Note [${f}][${c}]: Manquante`);
                    notesManquantes++;
                }
            }
        }
        
        console.log(`📊 Résumé: ${notesValides} notes valides, ${notesManquantes} notes manquantes`);
    }
    
    // 4. Tester la fonction swap4_5C si nécessaire
    if (!Manche.frette_corde_notes_arr || Manche.frette_corde_notes_arr.length === 0) {
        console.log('🔄 Test de génération des notes...');
        
        if (typeof Ihm_ChIC !== 'undefined' && typeof Ihm_ChIC.swap4_5C === 'function') {
            console.log('✅ Fonction swap4_5C disponible, test de génération...');
            Ihm_ChIC.swap4_5C(Manche.nomInstrument);
            
            // Vérifier après génération
            setTimeout(() => {
                console.log('🔍 Vérification après génération:');
                if (Manche.frette_corde_notes_arr && Manche.frette_corde_notes_arr.length > 0) {
                    console.log('✅ Notes générées avec succès!');
                    
                    // Afficher quelques exemples
                    for (let f = 0; f < Math.min(3, Manche.nbFrettes); f++) {
                        for (let c = 0; c < Math.min(2, Manche.nbCordes); c++) {
                            if (Manche.frette_corde_notes_arr[f] && Manche.frette_corde_notes_arr[f][c]) {
                                console.log(`- Note [${f}][${c}]: ${Manche.frette_corde_notes_arr[f][c].note} (${Manche.frette_corde_notes_arr[f][c].noteOctave})`);
                            }
                        }
                    }
                } else {
                    console.log('❌ Échec de la génération des notes');
                }
            }, 100);
        } else {
            console.log('❌ Fonction swap4_5C non disponible');
        }
    }
    
    // 5. Vérifier les miniCadres
    console.log('🎨 État des miniCadres:');
    const miniCadres = document.querySelectorAll('.miniCadre');
    console.log('- Nombre de miniCadres trouvés:', miniCadres.length);
    
    if (miniCadres.length > 0) {
        miniCadres.forEach((cadre, index) => {
            const canvas = cadre.querySelector('canvas');
            if (canvas) {
                console.log(`- MiniCadre ${index}: Canvas présent`);
                
                // Vérifier si le canvas a du contenu
                const ctx = canvas.getContext('2d');
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const hasContent = imageData.data.some(pixel => pixel !== 0);
                console.log(`  - Contenu dessiné:`, hasContent);
            } else {
                console.log(`- MiniCadre ${index}: Pas de canvas`);
            }
        });
    }
    
    console.log('=== FIN DU TEST ===');
}

// Exécuter le test après un délai pour laisser le temps à l'initialisation
setTimeout(testNotesGeneration, 1000);

// Fonction pour forcer un nouveau test
window.testNotesGeneration = testNotesGeneration;

console.log('✅ Script de test de génération des notes chargé'); 