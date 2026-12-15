// Couleur de la barre de statut, si le plugin StatusBar de Capacitor est présent.
// La place de la barre est gérée par Capacitor et par css/statusbar-fix.css.
document.addEventListener('DOMContentLoaded', function() {
    if (typeof Capacitor !== 'undefined' && Capacitor.Plugins && Capacitor.Plugins.StatusBar) {
        try {
            Capacitor.Plugins.StatusBar.setStyle({ style: 'DARK' });
            Capacitor.Plugins.StatusBar.setBackgroundColor({ color: '#1e3c72' });
        } catch (e) {
            console.warn('Erreur configuration StatusBar:', e);
        }
    }
});
