/**
 * Gestionnaire de splashscreen Cordova
 */
(function() {
    'use strict';
    
    console.log('🎬 Splashscreen manager chargé');
    
    // Fonction pour masquer le splashscreen
    function hideSplashScreen() {
        const splashScreen = document.getElementById('splashScreen_div');
        if (splashScreen) {
            splashScreen.style.display = 'none';
            console.log('✅ Splashscreen masqué');
        }
    }
    
    // Fonction pour afficher le splashscreen
    function showSplashScreen() {
        const splashScreen = document.getElementById('splashScreen_div');
        if (splashScreen) {
            splashScreen.style.display = 'block';
            console.log('🎬 Splashscreen affiché');
        }
    }
    
    // Ne plus masquer automatiquement le splashscreen
    // Il sera masqué par AppInitializer à la fin de l'initialisation
    console.log('ℹ️ Splashscreen manager - masquage délégué à AppInitializer');
    
    // Exposer les fonctions globalement
    window.hideSplashScreen = hideSplashScreen;
    window.showSplashScreen = showSplashScreen;
    
})(); 