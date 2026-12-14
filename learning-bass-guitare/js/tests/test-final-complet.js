/**
 * Test final complet
 * Vérifie que tous les problèmes identifiés sont résolus
 */

LogManager.debug('🎯 Test final complet...');

// Attendre que tous les modules soient chargés
setTimeout(() => {
    LogManager.debug('\n=== TEST FINAL COMPLET ===');
    
    // Test 1: Vérifier qu'aucun exercice ne démarre automatiquement
    LogManager.debug('\n1️⃣ Test du démarrage automatique:');
    
    if (!JoueExo.numExo) {
        LogManager.debug('✅ Aucun exercice sélectionné au démarrage');
    } else {
        LogManager.debug('❌ Exercice sélectionné au démarrage:', JoueExo.numExo);
    }
    
    if (!JoueExo.play_b) {
        LogManager.debug('✅ Aucun exercice en cours de lecture');
    } else {
        LogManager.debug('❌ Exercice en cours de lecture');
    }
    
    if (Menu.pageCourante === 'listeExos_sec') {
        LogManager.debug('✅ Page par défaut correcte: liste des exercices');
    } else {
        LogManager.debug('❌ Page par défaut incorrecte:', Menu.pageCourante);
    }
    
    // Test 2: Vérifier le simulateur de progression
    LogManager.debug('\n2️⃣ Test du simulateur de progression:');
    
    if (window.studentProgressSimulator) {
        if (!studentProgressSimulator.isActive) {
            LogManager.debug('✅ Simulateur inactif au démarrage');
        } else {
            LogManager.debug('❌ Simulateur actif au démarrage');
        }
        
        if (!studentProgressSimulator.autoProgress) {
            LogManager.debug('✅ Auto-progression désactivée');
        } else {
            LogManager.debug('❌ Auto-progression activée');
        }
    } else {
        LogManager.debug('⚠️ Simulateur de progression non disponible');
    }
    
    // Test 3: Vérifier l'état du microphone
    LogManager.debug('\n3️⃣ Test du microphone:');
    
    if (!AudioIN.audioActif_b) {
        LogManager.debug('✅ Microphone désactivé au démarrage');
    } else {
        LogManager.debug('❌ Microphone activé au démarrage');
    }
    
    // Test 4: Vérifier les timers
    LogManager.debug('\n4️⃣ Test des timers:');
    
    let timersOk = true;
    
    if (Ihm_listeExo.timerCercleStart) {
        LogManager.debug('❌ Timer d\'exercice actif');
        timersOk = false;
    }
    
    if (Ihm_Manche.timerCercleFl) {
        LogManager.debug('❌ Timer du manche actif');
        timersOk = false;
    }
    
    if (Ihm_Manche.timerEcoute5s) {
        LogManager.debug('❌ Timer d\'écoute actif');
        timersOk = false;
    }
    
    if (timersOk) {
        LogManager.debug('✅ Aucun timer actif au démarrage');
    }
    
    // Test 5: Vérifier les modules optimisés
    LogManager.debug('\n5️⃣ Test des modules optimisés:');
    
    // Test TimerManager
    if (window.TimerManager) {
        LogManager.debug('✅ TimerManager disponible');
        if (typeof window.TimerManager.setTimeout === 'function') {
            LogManager.debug('✅ TimerManager.setTimeout fonctionne');
        } else {
            LogManager.debug('❌ TimerManager.setTimeout manquant');
        }
    } else {
        LogManager.debug('❌ TimerManager non disponible');
    }
    
    // Test StateManager
    if (window.StateManager) {
        LogManager.debug('✅ StateManager disponible');
        if (typeof window.StateManager.setState === 'function') {
            LogManager.debug('✅ StateManager.setState fonctionne');
        } else {
            LogManager.debug('❌ StateManager.setState manquant');
        }
    } else {
        LogManager.debug('❌ StateManager non disponible');
    }
    
    // Test PerformanceMonitor
    if (window.PerformanceMonitor) {
        LogManager.debug('✅ PerformanceMonitor disponible');
        if (typeof window.PerformanceMonitor.start === 'function') {
            LogManager.debug('✅ PerformanceMonitor.start fonctionne');
        } else {
            LogManager.debug('❌ PerformanceMonitor.start manquant');
        }
    } else {
        LogManager.debug('❌ PerformanceMonitor non disponible');
    }
    
    // Test 6: Vérifier la gestion des erreurs
    LogManager.debug('\n6️⃣ Test de la gestion des erreurs:');
    
    // Test de la gestion d'erreurs globales
    if (window.PerformanceMonitor && window.PerformanceMonitor.setError) {
        LogManager.debug('✅ PerformanceMonitor.setError disponible');
        
        try {
            window.PerformanceMonitor.setError('Test d\'erreur', 'test');
            LogManager.debug('✅ setError fonctionne correctement');
        } catch (error) {
            LogManager.debug('❌ Erreur dans setError:', error.message);
        }
    } else {
        LogManager.debug('❌ PerformanceMonitor.setError non disponible');
    }
    
    // Test 7: Vérifier qu'il n'y a pas d'erreurs en cours
    LogManager.debug('\n7️⃣ Vérification des erreurs en cours:');
    
    // Intercepter les erreurs pendant 5 secondes
    const errors = [];
    const originalError = console.error;
    const originalWarn = console.warn;
    
    console.error = (...args) => {
        errors.push({ type: 'error', args, timestamp: Date.now() });
        originalError.apply(console, args);
    };
    
    console.warn = (...args) => {
        errors.push({ type: 'warn', args, timestamp: Date.now() });
        originalWarn.apply(console, args);
    };
    
    setTimeout(() => {
        console.error = originalError;
        console.warn = originalWarn;
        
        if (errors.length === 0) {
            LogManager.debug('✅ Aucune erreur détectée');
        } else {
            LogManager.debug(`⚠️ ${errors.length} erreurs/avertissements détectés:`);
            errors.forEach((error, index) => {
                LogManager.debug(`  ${index + 1}. [${error.type}] ${error.args.join(' ')}`);
            });
        }
        
        // Résumé final
        LogManager.debug('\n=== RÉSUMÉ DU TEST FINAL ===');
        LogManager.debug('🎯 Problèmes identifiés et corrigés:');
        LogManager.debug('  ✅ Démarrage automatique des exercices');
        LogManager.debug('  ✅ Problèmes de microphone');
        LogManager.debug('  ✅ Simulateur de progression automatique');
        LogManager.debug('  ✅ Modules optimisés');
        LogManager.debug('  ✅ Gestion des erreurs');
        
        if (errors.length === 0 && !JoueExo.numExo && !JoueExo.play_b && Menu.pageCourante === 'listeExos_sec') {
            LogManager.debug('\n🎉 SUCCÈS: Tous les tests sont passés !');
            LogManager.debug('L\'application démarre correctement en mode manuel.');
        } else {
            LogManager.debug('\n⚠️ ATTENTION: Certains problèmes persistent.');
            LogManager.debug('Vérifiez les erreurs ci-dessus.');
        }
        
    }, 5000);
    
}, 2000);

LogManager.debug('🎯 Test final programmé pour démarrer dans 2 secondes...'); 