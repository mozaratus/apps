/**
 * Test de la modale settings
 * Vérifie que la modale s'ouvre et fonctionne correctement
 */

(function() {
    'use strict';
    
    console.log('🧪 Test de la modale settings chargé');
    
    function testSettingsModal() {
        console.log('🔍 Test de la modale settings...');
        
        // Vérifier que la modale existe
        const modal = document.getElementById('settingsModal');
        if (!modal) {
            console.error('❌ Modale settingsModal non trouvée');
            return false;
        }
        console.log('✅ Modale settingsModal trouvée');
        
        // Vérifier que openModal est disponible
        if (typeof window.openModal !== 'function') {
            console.error('❌ Fonction openModal non disponible');
            return false;
        }
        console.log('✅ Fonction openModal disponible');
        
        // Vérifier que closeModal est disponible
        if (typeof window.closeModal !== 'function') {
            console.error('❌ Fonction closeModal non disponible');
            return false;
        }
        console.log('✅ Fonction closeModal disponible');
        
        // Vérifier que switchTab est disponible
        if (typeof window.switchTab !== 'function') {
            console.error('❌ Fonction switchTab non disponible');
            return false;
        }
        console.log('✅ Fonction switchTab disponible');
        
        // Tester l'ouverture de la modale
        try {
            window.openModal();
            console.log('✅ Modale ouverte avec succès');
            
            // Attendre un peu puis fermer
            setTimeout(() => {
                window.closeModal();
                console.log('✅ Modale fermée avec succès');
            }, 2000);
            
            return true;
        } catch (error) {
            console.error('❌ Erreur lors de l\'ouverture de la modale:', error);
            return false;
        }
    }
    
    // Exposer la fonction de test globalement
    window.testSettingsModal = testSettingsModal;
    
    // Test automatique après chargement
    setTimeout(() => {
        console.log('🧪 Test automatique de la modale settings...');
        testSettingsModal();
    }, 1000);
    
})(); 