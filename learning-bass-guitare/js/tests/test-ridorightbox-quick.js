/**
 * Test rapide pour #ridoRightBox
 * Vérifie et répare rapidement les problèmes
 */

(function() {
    'use strict';
    
    console.log('⚡ Test rapide #ridoRightBox...');
    
    // Attendre un peu puis tester
    setTimeout(() => {
        quickTest();
    }, 2000);
    
    function quickTest() {
        console.log('\n=== TEST RAPIDE #ridoRightBox ===');
        
        // 1. Vérifier si #ridoRightBox existe
        const ridoRightBox = document.querySelector('#ridoRightBox');
        
        if (!ridoRightBox) {
            console.log('❌ #ridoRightBox manquant - recréation...');
            
            // Utiliser la fonction de recréation
            if (window.fixRightBox && window.fixRightBox.recreate) {
                window.fixRightBox.recreate();
                console.log('✅ #ridoRightBox recréé');
            } else {
                console.error('❌ Fonction de recréation non disponible');
                return;
            }
        } else {
            console.log('✅ #ridoRightBox trouvé');
        }
        
        // 2. Vérifier la poignée
        const poignee = document.querySelector('#ridoRightBox .poignee');
        if (poignee) {
            console.log('✅ .poignee trouvée');
        } else {
            console.error('❌ .poignee manquante');
        }
        
        // 3. Vérifier les boutons
        const buttons = document.querySelectorAll('#ridoRightBox .btn');
        console.log(`📊 Boutons trouvés: ${buttons.length}`);
        
        if (buttons.length === 3) {
            console.log('✅ Tous les boutons présents');
        } else {
            console.warn(`⚠️ Nombre de boutons incorrect: ${buttons.length}/3`);
        }
        
        // 4. Vérifier la visibilité
        const isVisible = ridoRightBox && 
                         window.getComputedStyle(ridoRightBox).display !== 'none' &&
                         window.getComputedStyle(ridoRightBox).visibility !== 'hidden';
        
        console.log('👁️ Élément visible:', isVisible ? '✅ Oui' : '❌ Non');
        
        if (!isVisible && ridoRightBox) {
            console.log('🔧 Forçage de l\'affichage...');
            ridoRightBox.style.display = 'block';
            ridoRightBox.style.visibility = 'visible';
            ridoRightBox.style.opacity = '1';
        }
        
        // 5. Tester les événements
        const btnReglage = document.querySelector('#ridoRightBox .btn.reglage');
        if (btnReglage) {
            console.log('🧪 Test d\'événement sur bouton réglage...');
            const testEvent = new Event('click', { bubbles: true });
            btnReglage.dispatchEvent(testEvent);
            console.log('✅ Événement testé');
        }
        
        console.log('\n🎉 Test rapide terminé');
        console.log('💡 Utilisez debugRidoRightBox.diagnose() pour un diagnostic complet');
    }
    
    // Exposer la fonction de test
    window.quickTestRidoRightBox = quickTest;
    
    console.log('💡 Utilisez quickTestRidoRightBox() pour relancer le test rapide');
    
})(); 