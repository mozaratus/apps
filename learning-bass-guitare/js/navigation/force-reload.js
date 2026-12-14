/**
 * Script pour forcer le rechargement et vérifier les corrections
 */
(function() {
    'use strict';
    
    console.log('🔄 Force reload script chargé');
    
    // Fonction pour vérifier les corrections
    function checkFixes() {
        console.log('🔍 Vérification des corrections...');
        
        // Vérifier que les fonctions essentielles sont disponibles
        const essentialFunctions = [
            'Ihm_listeExo',
            'Ihm_exo',
            'JoueExo',
            'Manche',
            'AudioIN'
        ];
        
        essentialFunctions.forEach(funcName => {
            if (typeof window[funcName] === 'undefined') {
                console.warn(`⚠️ ${funcName} non disponible`);
            } else {
                console.log(`✅ ${funcName} disponible`);
            }
        });
    }
    
    // Exécuter la vérification après le chargement
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', checkFixes);
    } else {
        checkFixes();
    }
    
    // Exposer la fonction globalement
    window.checkFixes = checkFixes;
    
})(); 