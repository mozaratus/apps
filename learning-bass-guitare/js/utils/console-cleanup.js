/**
 * 🧹 Nettoyage et organisation de la console
 * Script pour améliorer la lisibilité des logs
 */

// Attendre que LogManager soit chargé
setTimeout(() => {
    if (typeof logManager !== 'undefined') {
        console.log('🧹 Console cleanup activé');
        
        // Activer le mode silencieux pour les logs répétitifs
        logSilent(false); // Garder les logs actifs pour l'instant
        
        // Nettoyer la console
        logClear();
        
        // Afficher un résumé de l'état
        logGroup('📋', 'État de l\'application', true);
        
        // Vérifier AudioIN
        if (typeof AudioIN !== 'undefined') {
            logTable('🎤', 'AudioIN Status', {
                'ok_b': AudioIN.ok_b,
                'audioActif_b': AudioIN.audioActif_b,
                'audioContext': !!AudioIN.audioContext,
                'analyserNode': !!AudioIN.analyserNode,
                'microphone_stream': !!AudioIN.microphone_stream
            });
        } else {
            logWarn('⚠️', 'AudioIN non défini');
        }
        
        // Vérifier LogManager
        logTable('🎯', 'LogManager Status', logStatus());
        
        logGroupEnd();
        
        // Instructions pour l'utilisateur
        logGroup('💡', 'Commandes utiles', true);
        logInfo('🔇', 'logSilent(true) - Activer le mode silencieux');
        logInfo('🔊', 'logSilent(false) - Désactiver le mode silencieux');
        logInfo('🐛', 'logDebug(true) - Activer le mode debug');
        logInfo('🧹', 'logClear() - Nettoyer la console');
        logInfo('📊', 'getAudioINStatus() - Voir le statut AudioIN');
        logInfo('🎤', 'forceAudioINActivation() - Forcer l\'activation AudioIN');
        logGroupEnd();
        
    } else {
        console.log('⚠️ LogManager non disponible pour le cleanup');
    }
}, 2000);

// Fonction pour activer le mode silencieux pour les logs répétitifs
window.activateSilentMode = function() {
    if (typeof logSilent === 'function') {
        logSilent(true);
        console.log('🔇 Mode silencieux activé - Les logs répétitifs sont masqués');
        console.log('💡 Utilisez logSilent(false) pour les réactiver');
    } else {
        console.log('⚠️ LogManager non disponible');
    }
};

// Fonction pour désactiver le mode silencieux
window.deactivateSilentMode = function() {
    if (typeof logSilent === 'function') {
        logSilent(false);
        console.log('🔊 Mode silencieux désactivé - Tous les logs sont visibles');
    } else {
        console.log('⚠️ LogManager non disponible');
    }
};

// Fonction pour afficher un résumé rapide
window.showSummary = function() {
    logGroup('📊', 'Résumé rapide', true);
    
    if (typeof AudioIN !== 'undefined') {
        logStatus('🎤', 'AudioIN', AudioIN.ok_b && AudioIN.audioActif_b);
        logStatus('🔊', 'AudioContext', !!AudioIN.audioContext);
        logStatus('📈', 'AnalyserNode', !!AudioIN.analyserNode);
    }
    
    if (typeof logStatus === 'function') {
        const logStatus = logStatus();
        logStatus('🎯', 'LogManager', !logStatus.silentMode);
    }
    
    logGroupEnd();
};

console.log('🧹 Console cleanup script chargé');
console.log('Utilisez activateSilentMode() pour masquer les logs répétitifs');
console.log('Utilisez showSummary() pour un résumé rapide'); 