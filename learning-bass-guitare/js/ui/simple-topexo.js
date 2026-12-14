/**
 * Script simple pour initialiser le manche
 */

(function() {
    'use strict';
    
    function initManche() {
        console.log('🎸 Initialisation du manche');
        
        // Attendre un peu que le DOM soit prêt
        setTimeout(() => {
            // Appeler les fonctions d'initialisation du manche si elles existent
            if (typeof windowEvent !== 'undefined' && windowEvent.dessineManche) {
                console.log('✅ Appel de windowEvent.dessineManche()');
                windowEvent.dessineManche();
            }
            
            if (typeof windowEvent !== 'undefined' && windowEvent.reDessineManche) {
                console.log('✅ Appel de windowEvent.reDessineManche()');
                windowEvent.reDessineManche();
            }
            
            // Forcer un redimensionnement pour déclencher l'initialisation
            console.log('🔄 Déclenchement d\'un redimensionnement');
            window.dispatchEvent(new Event('resize'));
            
        }, 100);
    }
    
    function initManche() {
        console.log('🎸 Initialisation du manche');
        
        // Attendre un peu que le DOM soit prêt
        setTimeout(() => {
            // Appeler les fonctions d'initialisation du manche si elles existent
            if (typeof windowEvent !== 'undefined' && windowEvent.dessineManche) {
                console.log('✅ Appel de windowEvent.dessineManche()');
                windowEvent.dessineManche();
            }
            
            if (typeof windowEvent !== 'undefined' && windowEvent.reDessineManche) {
                console.log('✅ Appel de windowEvent.reDessineManche()');
                windowEvent.reDessineManche();
            }
            
            // Forcer un redimensionnement pour déclencher l'initialisation
            console.log('🔄 Déclenchement d\'un redimensionnement');
            window.dispatchEvent(new Event('resize'));
            
        }, 100);
    }
    

    

    
    function init() {
        console.log('🚀 Initialisation du script simple');
        
        // Initialiser le manche
        initManche();
    }
    
    // Exposer la fonction globalement
    window.SimpleTopExo = {
        initManche: initManche
    };
    
    // Lancer automatiquement
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})(); 