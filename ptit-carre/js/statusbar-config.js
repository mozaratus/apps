// Configuration de la barre de statut pour Capacitor
document.addEventListener('DOMContentLoaded', function() {
    // Attendre que Capacitor soit prêt
    if (typeof Capacitor !== 'undefined' && Capacitor.Plugins && Capacitor.Plugins.StatusBar) {
        try {
            Capacitor.Plugins.StatusBar.setStyle({
                style: 'DARK'
            });
            
            Capacitor.Plugins.StatusBar.setBackgroundColor({
                color: '#1e3c72'
            });
        } catch (e) {
            console.warn('Erreur configuration StatusBar:', e);
        }
        
        // Obtenir la hauteur de la barre de statut
        const statusBarHeight = 24; // Valeur par défaut pour Android
        console.log('📏 Hauteur barre de statut:', statusBarHeight + 'px');
        
        // Appliquer la hauteur via CSS
        document.documentElement.style.setProperty('--status-bar-height', statusBarHeight + 'px');
        document.documentElement.style.setProperty('--safe-area-top', statusBarHeight + 'px');
        console.log('✅ Variables CSS mises à jour avec hauteur:', statusBarHeight + 'px');
        
        console.log('✅ Barre de statut configurée pour Capacitor');
    } else {
        console.log('ℹ️ Plugin StatusBar Capacitor non actif, utilisation du fallback CSS');
        // Fallback : utiliser une valeur par défaut
        const defaultHeight = 24; // Hauteur typique sur Android
        document.documentElement.style.setProperty('--status-bar-height', defaultHeight + 'px');
        document.documentElement.style.setProperty('--safe-area-top', defaultHeight + 'px');
        console.log('🔄 Utilisation de la hauteur par défaut:', defaultHeight + 'px');
    }
}); 