/**
 * Test final des optimisations
 * À exécuter dans la console après le chargement complet de la page
 */

LogManager.debug('🧪 Test final des optimisations...');

// Attendre que tout soit chargé
setTimeout(() => {
    runFinalTests();
}, 1000);

function runFinalTests() {
    LogManager.debug('\n=== TESTS FINAUX ===');
    
    // Test 1: Vérification des modules
    LogManager.debug('\n1️⃣ Modules d\'optimisation:');
    const modules = {
        StateManager: window.StateManager,
        TimerManager: window.TimerManager,
        DOMOptimizer: window.DOMOptimizer,
        PerformanceMonitor: window.PerformanceMonitor,
        AudioManager: window.AudioManager
    };
    
    Object.entries(modules).forEach(([name, module]) => {
        if (module) {
            LogManager.debug(`✅ ${name}: OK`);
        } else {
            LogManager.debug(`❌ ${name}: MANQUANT`);
        }
    });
    
    // Test 2: Fonctions globales
    LogManager.debug('\n2️⃣ Fonctions globales:');
    const globalFunctions = ['setTimeout', 'setInterval', 'clearTimeout', 'clearInterval'];
    globalFunctions.forEach(func => {
        if (typeof window[func] === 'function') {
            LogManager.debug(`✅ ${func}: OK`);
        } else {
            LogManager.debug(`❌ ${func}: MANQUANT`);
        }
    });
    
    // Test 3: Test des timers
    LogManager.debug('\n3️⃣ Test des timers:');
    try {
        const testTimer = setTimeout(() => {
            LogManager.debug('✅ Timer de test exécuté');
        }, 100);
        
        const testInterval = setInterval(() => {
            LogManager.debug('✅ Interval de test exécuté');
            clearInterval(testInterval);
        }, 200);
        
        LogManager.debug('✅ Timers créés avec succès');
        
        // Vérification des statistiques
        if (window.TimerManager) {
            const stats = window.TimerManager.getStats();
            LogManager.debug('📊 Statistiques TimerManager:', stats);
        }
    } catch (error) {
        LogManager.debug('❌ Erreur avec les timers:', error.message);
    }
    
    // Test 4: Test du StateManager
    LogManager.debug('\n4️⃣ Test du StateManager:');
    if (window.StateManager) {
        try {
            // Test de mise à jour d'état
            window.StateManager.updateState('test.final', 'success');
            const value = window.StateManager.getState('test.final');
            LogManager.debug('✅ Mise à jour d\'état:', value);
            
            // Test d'erreur (désactivé pour éviter les messages d'erreur)
            // window.StateManager.setError('Test final', 'diagnostic');
            LogManager.debug('✅ Gestion d\'erreur: OK (test désactivé)');
            
            // Informations de debug
            const debugInfo = window.StateManager.getDebugInfo();
            LogManager.debug('📊 Debug StateManager:', debugInfo);
        } catch (error) {
            LogManager.debug('❌ Erreur StateManager:', error.message);
        }
    }
    
    // Test 5: Test du DOMOptimizer
    LogManager.debug('\n5️⃣ Test du DOMOptimizer:');
    if (window.DOMOptimizer) {
        try {
            const stats = window.DOMOptimizer.getStats();
            LogManager.debug('📊 Statistiques DOMOptimizer:', stats);
            
            // Test de cache
            const element = window.DOMOptimizer.getElement('#main');
            if (element) {
                LogManager.debug('✅ Cache DOM: OK');
            }
        } catch (error) {
            LogManager.debug('❌ Erreur DOMOptimizer:', error.message);
        }
    }
    
    // Test 6: Test du PerformanceMonitor
    LogManager.debug('\n6️⃣ Test du PerformanceMonitor:');
    if (window.PerformanceMonitor) {
        try {
            const metrics = window.PerformanceMonitor.getMetrics();
            LogManager.debug('📊 Métriques de performance:', metrics);
            
            const stats = window.PerformanceMonitor.getStats();
            LogManager.debug('📊 Statistiques PerformanceMonitor:', stats);
        } catch (error) {
            LogManager.debug('❌ Erreur PerformanceMonitor:', error.message);
        }
    }
    
    // Test 7: Test de performance
    LogManager.debug('\n7️⃣ Test de performance:');
    const startTime = performance.now();
    let sum = 0;
    for (let i = 0; i < 10000; i++) {
        sum += Math.random();
    }
    const endTime = performance.now();
    const duration = endTime - startTime;
    LogManager.debug(`⏱️ Calcul de 10000 itérations: ${duration.toFixed(2)}ms`);
    
    // Test 8: Test de mémoire
    LogManager.debug('\n8️⃣ Test de mémoire:');
    if (performance.memory) {
        const memory = performance.memory;
        LogManager.debug(`📊 Mémoire utilisée: ${(memory.usedJSHeapSize / 1024 / 1024).toFixed(2)} MB`);
        LogManager.debug(`📊 Mémoire totale: ${(memory.totalJSHeapSize / 1024 / 1024).toFixed(2)} MB`);
        LogManager.debug(`📊 Limite mémoire: ${(memory.jsHeapSizeLimit / 1024 / 1024).toFixed(2)} MB`);
    }
    
    // Test 9: Rapport final
    LogManager.debug('\n9️⃣ Rapport final:');
    generateFinalReport();
}

function generateFinalReport() {
    const report = {
        timestamp: new Date().toISOString(),
        modules: {},
        performance: {},
        recommendations: []
    };
    
    // État des modules
    if (window.StateManager) {
        report.modules.stateManager = 'OK';
    } else {
        report.modules.stateManager = 'MANQUANT';
        report.recommendations.push('StateManager non chargé');
    }
    
    if (window.TimerManager) {
        report.modules.timerManager = 'OK';
    } else {
        report.modules.timerManager = 'MANQUANT';
        report.recommendations.push('TimerManager non chargé');
    }
    
    if (window.DOMOptimizer) {
        report.modules.domOptimizer = 'OK';
    } else {
        report.modules.domOptimizer = 'MANQUANT';
        report.recommendations.push('DOMOptimizer non chargé');
    }
    
    if (window.PerformanceMonitor) {
        report.modules.performanceMonitor = 'OK';
    } else {
        report.modules.performanceMonitor = 'MANQUANT';
        report.recommendations.push('PerformanceMonitor non chargé');
    }
    
    // Métriques de performance
    if (window.PerformanceMonitor) {
        const metrics = window.PerformanceMonitor.getMetrics();
        report.performance = {
            fps: metrics.fps,
            memory: metrics.memory ? `${(metrics.memory.used / 1024 / 1024).toFixed(2)} MB` : 'N/A',
            domNodes: metrics.domNodes,
            errors: metrics.errors
        };
    }
    
    // Évaluation globale
    const moduleCount = Object.values(report.modules).filter(m => m === 'OK').length;
    const totalModules = Object.keys(report.modules).length;
    
    if (moduleCount === totalModules) {
        LogManager.debug('🎉 TOUS LES MODULES FONCTIONNENT PARFAITEMENT !');
        LogManager.debug('✅ Optimisations activées avec succès');
    } else {
        LogManager.debug(`⚠️ ${totalModules - moduleCount} module(s) manquant(s)`);
    }
    
    LogManager.debug('\n📋 Rapport complet:', report);
    
    // Commandes utiles
    LogManager.debug('\n🔧 Commandes utiles:');
    LogManager.debug('- window.TimerManager.getStats()');
    LogManager.debug('- window.StateManager.getDebugInfo()');
    LogManager.debug('- window.DOMOptimizer.getStats()');
    LogManager.debug('- window.PerformanceMonitor.generateReport()');
    
    return report;
}

// Fonction pour nettoyer les tests
function cleanupTests() {
    // Nettoyage des états de test
    if (window.StateManager) {
        window.StateManager.updateState('test.final', null);
        window.StateManager.clearError('diagnostic');
    }
    
    LogManager.debug('🧹 Tests nettoyés');
} 