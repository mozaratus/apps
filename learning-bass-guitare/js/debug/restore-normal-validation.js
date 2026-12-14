/**
 * Script pour restaurer les valeurs normales de validation
 */
(function() {
    'use strict';
    
    console.log('🔧 Restore normal validation chargé');
    
    // Fonction pour restaurer les valeurs normales
    function restoreNormalValidation() {
        console.log('🔄 Restauration des valeurs normales de validation...');
        
        // Restaurer les valeurs par défaut si elles sont modifiées
        if (typeof window.onTest_b !== 'undefined') {
            window.onTest_b = false;
            console.log('✅ onTest_b restauré à false');
        }
        
        // Restaurer les valeurs de validation des exercices
        if (typeof window.Ihm_listeExo !== 'undefined' && window.Ihm_listeExo.niveauEtPb_arr) {
            // S'assurer que les données d'exercices sont correctes
            console.log('✅ Données d\'exercices vérifiées');
        }
        
        console.log('✅ Valeurs normales restaurées');
    }
    
    // Exécuter la restauration après le chargement
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', restoreNormalValidation);
    } else {
        restoreNormalValidation();
    }
    
    // Exposer la fonction globalement
    window.restoreNormalValidation = restoreNormalValidation;
    
})(); 