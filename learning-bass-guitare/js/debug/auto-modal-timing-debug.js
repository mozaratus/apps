/**
 * Script d'activation automatique du diagnostic de timing de la modal
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('🔍 AutoModalTimingDebug - Surveillance des exercices');
    
    // Surveiller l'ajout de l'interface d'exercice
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            mutation.addedNodes.forEach(function(node) {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    // Vérifier si l'interface d'exercice est ajoutée
                    if (node.classList && node.classList.contains('pour_exoArpege_sec')) {
                        console.log('🎯 Interface d\'exercice détectée - Activation du diagnostic de timing');
                        setTimeout(() => {
                            if (typeof startModalTimingDebug === 'function') {
                                startModalTimingDebug();
                            }
                        }, 500);
                    }
                }
            });
        });
    });
    
    observer.observe(document.body, { childList: true, subtree: true });
    
    // Écouter les clics sur les boutons d'exercice
    document.addEventListener('click', function(event) {
        if (event.target.closest('.btnExo')) {
            console.log('🎯 Bouton d\'exercice cliqué - Activation du diagnostic de timing');
            setTimeout(() => {
                if (typeof startModalTimingDebug === 'function') {
                    startModalTimingDebug();
                }
            }, 1000);
        }
    });
});

console.log('🔍 AutoModalTimingDebug chargé - Le diagnostic de timing sera activé automatiquement lors des exercices');
