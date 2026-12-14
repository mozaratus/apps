/**
 * Script pour désactiver tous les logs de debug
 * Utilisez disableAllDebugLogs() pour nettoyer la console
 */

function disableAllDebugLogs() {
    console.log('🔇 Désactivation de tous les logs de debug...');
    
    // Désactiver les logs de exercise-sync-debug.js
    if (window.exerciseSyncDebug) {
        window.exerciseSyncDebug.isActive = false;
        console.log('✅ exercise-sync-debug désactivé');
    }
    
    // Désactiver les logs de modal-timing-debug.js
    if (window.modalTimingDebug) {
        window.modalTimingDebug.isActive = false;
        console.log('✅ modal-timing-debug désactivé');
    }
    
    // Désactiver les logs de score-display-debug.js
    if (window.scoreDisplayDebug) {
        window.scoreDisplayDebug.isActive = false;
        console.log('✅ score-display-debug désactivé');
    }
    
    // Désactiver les logs de exercise-restart-debug.js
    if (window.exerciseRestartDebug) {
        window.exerciseRestartDebug.isActive = false;
        console.log('✅ exercise-restart-debug désactivé');
    }
    
    // Remplacer console.log par une fonction vide pour les logs de debug
    const originalConsoleLog = console.log;
    console.log = function(...args) {
        // Filtrer les logs de debug
        const message = args.join(' ');
        if (!message.includes('DEBUG') && 
            !message.includes('🔍') && 
            !message.includes('📊') && 
            !message.includes('🎵 DEBUG') &&
            !message.includes('Son détecté') &&
            !message.includes('Fréquence dominante')) {
            originalConsoleLog.apply(console, args);
        }
    };
    
    console.log('✅ Tous les logs de debug ont été désactivés');
    console.log('💡 Utilisez enableAllDebugLogs() pour les réactiver');
}

function enableAllDebugLogs() {
    console.log('🔊 Réactivation de tous les logs de debug...');
    
    // Réactiver les logs de exercise-sync-debug.js
    if (window.exerciseSyncDebug) {
        window.exerciseSyncDebug.isActive = true;
        console.log('✅ exercise-sync-debug réactivé');
    }
    
    // Réactiver les logs de modal-timing-debug.js
    if (window.modalTimingDebug) {
        window.modalTimingDebug.isActive = true;
        console.log('✅ modal-timing-debug réactivé');
    }
    
    // Réactiver les logs de score-display-debug.js
    if (window.scoreDisplayDebug) {
        window.scoreDisplayDebug.isActive = true;
        console.log('✅ score-display-debug réactivé');
    }
    
    // Réactiver les logs de exercise-restart-debug.js
    if (window.exerciseRestartDebug) {
        window.exerciseRestartDebug.isActive = true;
        console.log('✅ exercise-restart-debug réactivé');
    }
    
    // Restaurer console.log original
    if (window.originalConsoleLog) {
        console.log = window.originalConsoleLog;
    }
    
    console.log('✅ Tous les logs de debug ont été réactivés');
}

// Sauvegarder console.log original
window.originalConsoleLog = console.log;

// Exposer les fonctions globalement
window.disableAllDebugLogs = disableAllDebugLogs;
window.enableAllDebugLogs = enableAllDebugLogs;

console.log('🔇 Script de désactivation des logs de debug chargé');
console.log('💡 Utilisez disableAllDebugLogs() pour nettoyer la console');
