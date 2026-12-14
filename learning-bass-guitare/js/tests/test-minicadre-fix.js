/**
 * Test de correction des miniCadres
 * Vérifie que les canvas se dessinent correctement après les corrections
 */

console.log('🧪 Test de correction des miniCadres...');

// Fonction de test complète
function testMiniCadreFix() {
    console.log('=== TEST MINICADRE FIX ===');
    
    // 1. Vérifier l'état initial
    console.log('📊 État initial:');
    console.log('- JoueExo.exoAccENCours_arr:', JoueExo.exoAccENCours_arr);
    console.log('- JoueExo.fretUsed_arr:', JoueExo.fretUsed_arr);
    
    // 2. Forcer la génération si nécessaire
    if (!JoueExo.exoAccENCours_arr || JoueExo.exoAccENCours_arr.length === 0) {
        console.log('🔄 Génération des données...');
        if (typeof JoueExo.generationArray === 'function') {
            JoueExo.generationArray();
        }
    }
    
    // 3. Vérifier les canvas
    const canvases = document.querySelectorAll('canvas[class^="visuAcc_"]');
    console.log('🎨 Canvas trouvés:', canvases.length);
    
    // 4. Forcer le dessin
    if (typeof Ihm_exo.creeCanvas === 'function') {
        console.log('🎨 Dessin des canvas...');
        Ihm_exo.creeCanvas();
    }
    
    // 5. Vérifier le résultat
    setTimeout(() => {
        console.log('✅ Test terminé');
        console.log('📊 État final:');
        console.log('- JoueExo.exoAccENCours_arr:', JoueExo.exoAccENCours_arr);
        console.log('- JoueExo.fretUsed_arr:', JoueExo.fretUsed_arr);
        
        // Vérifier si les canvas ont du contenu
        canvases.forEach((canvas, index) => {
            const ctx = canvas.getContext('2d');
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const hasContent = imageData.data.some(pixel => pixel !== 0);
            console.log(`🎨 Canvas ${index + 1} (${canvas.className}): ${hasContent ? '✅ Contenu' : '❌ Vide'}`);
        });
    }, 100);
}

// Exécuter le test après un délai
setTimeout(testMiniCadreFix, 2000);

// Exposer la fonction globalement
window.testMiniCadreFix = testMiniCadreFix; 