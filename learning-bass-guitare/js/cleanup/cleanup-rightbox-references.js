/**
 * Nettoyage des références rightBox - Doit être chargé avant la compatibilité
 */
(function() {
    'use strict';
    
    console.log('🧹 Cleanup rightbox references chargé');
    
    // Fonction pour nettoyer les références rightBox
    function cleanupRightBoxReferences() {
        console.log('🔧 Nettoyage des références rightBox...');
        
        // Supprimer les éléments rightBox s'ils existent
        const rightBoxElements = document.querySelectorAll('[id*="rightBox"], [class*="rightBox"]');
        rightBoxElements.forEach(element => {
            if (element && element.parentNode) {
                element.parentNode.removeChild(element);
            }
        });
        
        // Nettoyer les variables globales rightBox
        if (typeof window.RightBox !== 'undefined') {
            delete window.RightBox;
        }
        
        console.log('✅ Références rightBox nettoyées');
    }
    
    // Exécuter le nettoyage après le chargement
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', cleanupRightBoxReferences);
    } else {
        cleanupRightBoxReferences();
    }
    
    // Exposer la fonction globalement
    window.cleanupRightBoxReferences = cleanupRightBoxReferences;
    
})(); 