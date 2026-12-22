// --- Configuration de la barre de statut ---
export function configureStatusBar() {
    if (typeof StatusBar !== 'undefined') {
        // Configurer la barre de statut pour qu'elle ne chevauche pas l'app
        StatusBar.overlaysWebView(false);
        StatusBar.backgroundColorByHexString('#1e3c72');
        StatusBar.styleLightContent();
        
        // Obtenir la hauteur de la barre de statut
        const statusBarHeight = StatusBar.isVisible ? StatusBar.height : 0;
        console.log('📏 Hauteur barre de statut:', statusBarHeight + 'px');
        
        // Appliquer la hauteur via CSS
        if (statusBarHeight > 0) {
            document.documentElement.style.setProperty('--status-bar-height', statusBarHeight + 'px');
            document.documentElement.style.setProperty('--safe-area-top', statusBarHeight + 'px');
            console.log('✅ Variables CSS mises à jour avec hauteur:', statusBarHeight + 'px');
        }
        
        console.log('✅ Barre de statut configurée');
    } else {
        console.log('⚠️ Plugin StatusBar non disponible');
        // Fallback : utiliser une valeur par défaut
        const defaultHeight = 24; // Hauteur typique sur Android
        document.documentElement.style.setProperty('--status-bar-height', defaultHeight + 'px');
        document.documentElement.style.setProperty('--safe-area-top', defaultHeight + 'px');
        console.log('🔄 Utilisation de la hauteur par défaut:', defaultHeight + 'px');
    }
}

// --- Détection automatique de la hauteur de la barre de statut ---
export function detectStatusBarHeight() {
    const screenHeight = window.screen.height;
    const windowHeight = window.innerHeight;
    const statusBarHeight = screenHeight - windowHeight;
    
    console.log('📱 Détection automatique:');
    console.log('   - Hauteur écran:', screenHeight + 'px');
    console.log('   - Hauteur fenêtre:', windowHeight + 'px');
    console.log('   - Hauteur barre de statut calculée:', statusBarHeight + 'px');
    
    // Appliquer la hauteur détectée
    if (statusBarHeight > 0) {
        document.documentElement.style.setProperty('--status-bar-height', statusBarHeight + 'px');
        document.documentElement.style.setProperty('--safe-area-top', statusBarHeight + 'px');
        console.log('✅ Hauteur appliquée via détection:', statusBarHeight + 'px');
        return statusBarHeight;
    }
    
    return 0;
}