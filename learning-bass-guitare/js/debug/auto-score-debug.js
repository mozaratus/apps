/**
 * Script pour activer automatiquement le diagnostic du score
 * Se lance quand un exercice démarre
 */

// Attendre que la page soit chargée
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔍 Auto-score-debug: Page chargée, surveillance activée');
    
    // Surveiller les changements dans l'interface d'exercice
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach(function(node) {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        // Vérifier si un exercice démarre
                        if (node.classList && node.classList.contains('pour_exoArpege_sec')) {
                            console.log('🎯 Exercice détecté - Activation du diagnostic score');
                            
                            // Attendre un peu que l'exercice soit initialisé
                            setTimeout(function() {
                                if (typeof startScoreDisplayDebug === 'function') {
                                    startScoreDisplayDebug();
                                    console.log('✅ Diagnostic score activé automatiquement');
                                } else {
                                    console.warn('⚠️ Fonction startScoreDisplayDebug non disponible');
                                }
                            }, 1000);
                        }
                    }
                });
            }
        });
    });
    
    // Observer les changements dans le body
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
    
    // Alternative: surveiller les clics sur les boutons d'exercice
    document.addEventListener('click', function(event) {
        if (event.target && event.target.classList && 
            (event.target.classList.contains('btnExo') || 
             event.target.closest('.btnExo'))) {
            
            console.log('🎯 Clic sur bouton exercice détecté');
            
            // Attendre que l'exercice démarre
            setTimeout(function() {
                if (typeof startScoreDisplayDebug === 'function') {
                    startScoreDisplayDebug();
                    console.log('✅ Diagnostic score activé via clic bouton');
                }
            }, 2000);
        }
    });
});

console.log('🔍 Auto-score-debug chargé - Surveillance automatique activée');
