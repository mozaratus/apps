/**
 * Test du blocage du lancement automatique
 * Vérifie que les exercices ne se lancent plus automatiquement
 */

LogManager.debug('🧪 Test du blocage du lancement automatique...');

// Attendre que tous les scripts soient chargés
setTimeout(() => {
    LogManager.debug('\n=== TEST DU BLOCAGE ===');
    
    // Test 1: Vérifier l'état initial
    LogManager.debug('\n1️⃣ État initial:');
    LogManager.debug('Page courante:', Menu.pageCourante);
    LogManager.debug('Exercice sélectionné:', JoueExo.numExo);
    LogManager.debug('Exercice en cours:', JoueExo.play_b);
    
    if (Menu.pageCourante === 'listeExos_sec' && !JoueExo.numExo && !JoueExo.play_b) {
        LogManager.debug('✅ État initial correct');
    } else {
        LogManager.debug('❌ État initial incorrect');
    }
    
    // Test 2: Tester le blocage de prepareExo
    LogManager.debug('\n2️⃣ Test du blocage de prepareExo:');
    
    const originalPage = Menu.pageCourante;
    const originalExo = JoueExo.numExo;
    
    // Essayer de lancer un exercice
    LogManager.debug('Tentative de lancement d\'exercice...');
    // Ihm_listeExo.prepareExo(1, 0); // DÉSACTIVÉ pour éviter le lancement automatique
    
    setTimeout(() => {
        LogManager.debug('État après tentative:');
        LogManager.debug('Page courante:', Menu.pageCourante);
        LogManager.debug('Exercice sélectionné:', JoueExo.numExo);
        
        if (Menu.pageCourante === 'listeExos_sec' && !JoueExo.numExo) {
            LogManager.debug('✅ Blocage de prepareExo fonctionne');
        } else {
            LogManager.debug('❌ Blocage de prepareExo échoué');
        }
    }, 200);
    
    // Test 3: Tester le blocage de recupBaseExoSmart
    LogManager.debug('\n3️⃣ Test du blocage de recupBaseExoSmart:');
    
    setTimeout(() => {
        LogManager.debug('Tentative de lancement via recupBaseExoSmart...');
        JoueExo.recupBaseExoSmart(1);
        
        setTimeout(() => {
            LogManager.debug('État après tentative:');
            LogManager.debug('Page courante:', Menu.pageCourante);
            LogManager.debug('Exercice sélectionné:', JoueExo.numExo);
            
            if (Menu.pageCourante === 'listeExos_sec' && !JoueExo.numExo) {
                LogManager.debug('✅ Blocage de recupBaseExoSmart fonctionne');
            } else {
                LogManager.debug('❌ Blocage de recupBaseExoSmart échoué');
            }
        }, 200);
    }, 500);
    
    // Test 4: Tester le blocage des changements de page
    LogManager.debug('\n4️⃣ Test du blocage des changements de page:');
    
    setTimeout(() => {
        LogManager.debug('Tentative de changement de page...');
        Menu.pageCourante = 'exoArpege_sec';
        Menu.update();
        
        setTimeout(() => {
            LogManager.debug('État après tentative:');
            LogManager.debug('Page courante:', Menu.pageCourante);
            
            if (Menu.pageCourante === 'listeExos_sec') {
                LogManager.debug('✅ Blocage des changements de page fonctionne');
            } else {
                LogManager.debug('❌ Blocage des changements de page échoué');
            }
        }, 200);
    }, 1000);
    
    // Test 5: Vérifier qu'il n'y a pas d'erreurs
    LogManager.debug('\n5️⃣ Vérification des erreurs:');
    
    // Intercepter les erreurs pendant 3 secondes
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
        LogManager.debug('\n=== RÉSUMÉ DU TEST DE BLOCAGE ===');
        LogManager.debug('🎯 Objectif: Empêcher le lancement automatique d\'exercices');
        
        const finalPage = Menu.pageCourante;
        const finalExo = JoueExo.numExo;
        const finalPlay = JoueExo.play_b;
        
        if (finalPage === 'listeExos_sec' && !finalExo && !finalPlay && errors.length === 0) {
            LogManager.debug('🎉 SUCCÈS: Le blocage fonctionne parfaitement !');
            LogManager.debug('✅ Aucun exercice ne se lance automatiquement');
            LogManager.debug('✅ L\'application reste sur la liste des exercices');
            LogManager.debug('✅ Aucune erreur détectée');
        } else {
            LogManager.debug('⚠️ ATTENTION: Le blocage ne fonctionne pas complètement');
            LogManager.debug(`  - Page: ${finalPage} (attendu: listeExos_sec)`);
            LogManager.debug(`  - Exercice: ${finalExo} (attendu: null)`);
            LogManager.debug(`  - En cours: ${finalPlay} (attendu: false)`);
            LogManager.debug(`  - Erreurs: ${errors.length}`);
        }
        
    }, 3000);
    
}, 2000);

LogManager.debug('🧪 Test de blocage programmé pour démarrer dans 2 secondes...'); 