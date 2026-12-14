/**
 * 🧪 TEST SIMPLE DES CORRECTIONS
 * 
 * Test rapide pour vérifier que les problèmes sont résolus
 */

console.log('🧪 Test simple des corrections...');

// Test des miniCadres
function testMiniCadres() {
    console.log('🎨 Test des miniCadres...');
    
    // Vérifier si les données sont générées
    if (JoueExo && JoueExo.exoAccENCours_arr && JoueExo.exoAccENCours_arr.length > 0) {
        console.log('✅ Données des exercices générées:', JoueExo.exoAccENCours_arr.length, 'exercices');
        
        // Vérifier les canvas
        const canvases = document.querySelectorAll('canvas[class^="visuAcc_"]');
        console.log('🎨 Canvas trouvés:', canvases.length);
        
        // Vérifier le contenu d'un canvas
        if (canvases.length > 0) {
            const canvas = canvases[0];
            const ctx = canvas.getContext('2d');
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const hasContent = imageData.data.some(pixel => pixel !== 0);
            console.log('🎨 Premier canvas a du contenu:', hasContent);
        }
    } else {
        console.log('❌ Données des exercices non générées');
    }
}

// Test du timing
function testTiming() {
    console.log('⏱️ Test du timing...');
    
    if (typeof Decompte !== 'undefined') {
        console.log('✅ Decompte disponible, pos:', Decompte.pos);
    } else {
        console.log('❌ Decompte non disponible');
    }
    
    if (typeof Ihm_exo !== 'undefined') {
        console.log('✅ Ihm_exo disponible');
        console.log('   - noteEncours:', Ihm_exo.noteEncours);
        console.log('   - pointeurPartoche_idx:', Ihm_exo.pointeurPartoche_idx);
    } else {
        console.log('❌ Ihm_exo non disponible');
    }
}

// Test de la fenêtre des 3 boutons
function testModal3Buttons() {
    console.log('🎯 Test de la fenêtre des 3 boutons...');
    
    const modal = document.querySelector('.modalCadre3Btn_div');
    if (modal) {
        console.log('✅ Fenêtre des 3 boutons trouvée');
        console.log('   - Visible:', modal.style.display !== 'none');
        console.log('   - Boutons:', modal.querySelectorAll('.btn_fermeSeq, .btnJoueExo, .btnDel, .cliclic').length);
    } else {
        console.log('❌ Fenêtre des 3 boutons non trouvée');
    }
}

// Test complet
function runTests() {
    console.log('🧪 === DÉBUT DES TESTS ===');
    
    testMiniCadres();
    testTiming();
    testModal3Buttons();
    
    console.log('🧪 === FIN DES TESTS ===');
}

// Exposer pour utilisation manuelle
window.testSimple = {
    testMiniCadres,
    testTiming,
    testModal3Buttons,
    runTests
};

// Test automatique après 2 secondes
setTimeout(runTests, 2000);

console.log('✅ Test simple chargé - Utilisez testSimple.runTests()'); 