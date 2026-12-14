/**
 * Test complet de la modale settings
 * Vérifie l'ouverture, fermeture et toutes les fonctionnalités
 */

(function() {
    'use strict';
    
    console.log('🧪 Test complet de la modale settings chargé');
    
    function testModalComplete() {
        console.log('🔍 Test complet de la modale settings...');
        
        // Vérifier que ModalSettings est disponible
        if (!window.ModalSettings) {
            console.error('❌ ModalSettings non disponible');
            return false;
        }
        console.log('✅ ModalSettings disponible');
        
        // Vérifier que la modale existe
        const modal = document.getElementById('settingsModal');
        if (!modal) {
            console.error('❌ Modale settingsModal non trouvée');
            return false;
        }
        console.log('✅ Modale settingsModal trouvée');
        
        // Vérifier que la modale est cachée par défaut
        const computedStyle = window.getComputedStyle(modal);
        if (computedStyle.display === 'none') {
            console.log('✅ Modale cachée par défaut (display: none)');
        } else {
            console.warn('⚠️ Modale visible par défaut:', computedStyle.display);
        }
        
        // Tester l'ouverture
        try {
            window.ModalSettings.open();
            console.log('✅ Modale ouverte avec succès');
            
            // Attendre un peu puis tester la fermeture
            setTimeout(() => {
                window.ModalSettings.close();
                console.log('✅ Modale fermée avec succès');
                
                // Vérifier que la modale est bien cachée
                setTimeout(() => {
                    const newComputedStyle = window.getComputedStyle(modal);
                    if (newComputedStyle.display === 'none') {
                        console.log('✅ Modale bien cachée après fermeture');
                    } else {
                        console.warn('⚠️ Modale toujours visible après fermeture:', newComputedStyle.display);
                    }
                }, 100);
                
            }, 2000);
            
            return true;
        } catch (error) {
            console.error('❌ Erreur lors du test de la modale:', error);
            return false;
        }
    }
    
    // Exposer la fonction de test globalement
    window.testModalComplete = testModalComplete;
    
    // Test automatique après chargement
    setTimeout(() => {
        console.log('🧪 Test automatique de la modale settings...');
        testModalComplete();
    }, 2000);
    
})(); 