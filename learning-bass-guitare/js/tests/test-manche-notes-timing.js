/**
 * Test du timing des notes du manche
 * Vérifie que Manche.frette_corde_notes_arr est correctement généré
 */

console.log('🧪 Test du timing des notes du manche...');

// Fonction de test complète
function testMancheNotesTiming() {
    console.log('=== TEST TIMING MANCHE NOTES ===');
    
    // 1. Vérifier que les fonctions de correction sont chargées
    console.log('🔧 Fonctions de correction:');
    console.log('- isMancheNotesComplete:', typeof window.isMancheNotesComplete);
    console.log('- forceMancheNotesGeneration:', typeof window.forceMancheNotesGeneration);
    console.log('- checkMancheNotesStatus:', typeof window.checkMancheNotesStatus);
    
    // 2. Vérifier l'état initial de Manche
    console.log('🎸 État initial de Manche:');
    console.log('- Manche défini:', typeof Manche !== 'undefined');
    
    if (typeof Manche !== 'undefined') {
        console.log('- nbFrettes:', Manche.nbFrettes);
        console.log('- nbCordes:', Manche.nbCordes);
        console.log('- nomInstrument:', Manche.nomInstrument);
        console.log('- frette_corde_notes_arr:', Manche.frette_corde_notes_arr ? 'Présent' : 'Absent');
        
        if (Manche.frette_corde_notes_arr) {
            console.log('- Taille du tableau:', Manche.frette_corde_notes_arr.length);
            
            // Vérifier quelques cases
            for (let f = 0; f < Math.min(3, Manche.nbFrettes); f++) {
                for (let c = 0; c < Math.min(2, Manche.nbCordes); c++) {
                    if (Manche.frette_corde_notes_arr[f] && Manche.frette_corde_notes_arr[f][c]) {
                        console.log(`- Note [${f}][${c}]:`, Manche.frette_corde_notes_arr[f][c]);
                    } else {
                        console.log(`- Note [${f}][${c}]: Manquante`);
                    }
                }
            }
        }
    }
    
    // 3. Tester la fonction de vérification des notes complètes
    if (typeof window.isMancheNotesComplete === 'function') {
        const notesComplete = window.isMancheNotesComplete();
        console.log('✅ isMancheNotesComplete():', notesComplete);
    }
    
    // 4. Vérifier l'état de JoueExo
    console.log('🎯 État de JoueExo:');
    console.log('- JoueExo défini:', typeof JoueExo !== 'undefined');
    
    if (typeof JoueExo !== 'undefined') {
        console.log('- exoAccENCours_arr:', JoueExo.exoAccENCours_arr ? JoueExo.exoAccENCours_arr.length : 'Absent');
        console.log('- fretUsed_arr:', JoueExo.fretUsed_arr ? JoueExo.fretUsed_arr.length : 'Absent');
        
        // Vérifier si les données sont générées
        if (JoueExo.exoAccENCours_arr && JoueExo.exoAccENCours_arr.length > 0) {
            console.log('✅ Données d\'exercices générées');
            
            // Afficher quelques exemples
            for (let i = 1; i < Math.min(3, JoueExo.exoAccENCours_arr.length); i++) {
                if (JoueExo.exoAccENCours_arr[i] && JoueExo.exoAccENCours_arr[i].length > 0) {
                    console.log(`- Exo ${i}:`, JoueExo.exoAccENCours_arr[i].length, 'notes');
                }
            }
        } else {
            console.log('❌ Données d\'exercices non générées');
        }
    }
    
    // 5. Tester la fonction de vérification du statut
    if (typeof window.checkMancheNotesStatus === 'function') {
        console.log('🔍 Test de checkMancheNotesStatus:');
        window.checkMancheNotesStatus();
    }
    
    // 6. Vérifier les miniCadres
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
setTimeout(testMancheNotesTiming, 1000);

// Fonction pour forcer un nouveau test
window.testMancheNotesTiming = testMancheNotesTiming;

console.log('✅ Script de test du timing des notes du manche chargé'); 