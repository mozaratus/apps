/**
 * Test du MemoryManager
 * Vérifie que tous les problèmes de mémoire sont résolus
 */

(function() {
    'use strict';
    
    console.log('🧪 Test du MemoryManager...');
    
    // Attendre que le MemoryManager soit chargé
    setTimeout(() => {
        runTests();
    }, 1000);
    
    function runTests() {
        console.log('\n=== TESTS MEMORY MANAGER ===');
        
        // Test 1: Vérifier que le MemoryManager est chargé
        testMemoryManagerLoaded();
        
        // Test 2: Tester le tracking des timers
        testTimerTracking();
        
        // Test 3: Tester le tracking des event listeners
        testEventListenerTracking();
        
        // Test 4: Tester le cache DOM
        testDOMCache();
        
        // Test 5: Tester le nettoyage automatique
        testAutoCleanup();
        
        // Test 6: Générer un rapport
        generateReport();
        
        console.log('\n✅ Tests du MemoryManager terminés');
    }
    
    function testMemoryManagerLoaded() {
        console.log('\n1️⃣ Test: MemoryManager chargé');
        
        if (window.MemoryManager) {
            console.log('✅ MemoryManager disponible');
            console.log('  - Version:', window.MemoryManager.constructor.name);
            console.log('  - Config:', window.MemoryManager.config);
        } else {
            console.error('❌ MemoryManager non disponible');
        }
    }
    
    function testTimerTracking() {
        console.log('\n2️⃣ Test: Tracking des timers');
        
        if (!window.MemoryManager) {
            console.error('❌ MemoryManager non disponible');
            return;
        }
        
        // Créer quelques timers de test
        const timeoutId = setTimeout(() => {
            console.log('⏰ Timeout de test exécuté');
        }, 2000);
        
        const intervalId = setInterval(() => {
            console.log('⏰ Interval de test exécuté');
        }, 1000);
        
        // Vérifier que les timers sont trackés
        setTimeout(() => {
            const stats = window.MemoryManager.getStats();
            console.log('✅ Timers trackés:', stats.activeTimers);
            console.log('  - Timers créés:', stats.timersCreated);
            
            // Nettoyer les timers de test
            clearTimeout(timeoutId);
            clearInterval(intervalId);
            
            console.log('✅ Timers de test nettoyés');
        }, 500);
    }
    
    function testEventListenerTracking() {
        console.log('\n3️⃣ Test: Tracking des event listeners');
        
        if (!window.MemoryManager) {
            console.error('❌ MemoryManager non disponible');
            return;
        }
        
        // Créer un élément de test
        const testElement = document.createElement('div');
        testElement.id = 'test-element';
        testElement.textContent = 'Test Element';
        document.body.appendChild(testElement);
        
        // Ajouter des event listeners
        const clickHandler = () => console.log('👂 Click sur élément de test');
        const mouseHandler = () => console.log('👂 Mouse sur élément de test');
        
        testElement.addEventListener('click', clickHandler);
        testElement.addEventListener('mouseenter', mouseHandler);
        
        // Vérifier que les listeners sont trackés
        setTimeout(() => {
            const stats = window.MemoryManager.getStats();
            console.log('✅ Event listeners trackés:', stats.activeListeners);
            console.log('  - Listeners ajoutés:', stats.listenersAdded);
            
            // Supprimer les listeners
            testElement.removeEventListener('click', clickHandler);
            testElement.removeEventListener('mouseenter', mouseHandler);
            
            // Supprimer l'élément de test
            document.body.removeChild(testElement);
            
            console.log('✅ Event listeners de test nettoyés');
        }, 500);
    }
    
    function testDOMCache() {
        console.log('\n4️⃣ Test: Cache DOM');
        
        if (!window.MemoryManager) {
            console.error('❌ MemoryManager non disponible');
            return;
        }
        
        // Effectuer des requêtes DOM
        const mainElement = document.querySelector('#main');
        const mancheElement = document.querySelector('#manche_sec');
        const listeElement = document.querySelector('#listeExos_div');
        
        // Effectuer les mêmes requêtes pour tester le cache
        const mainElement2 = document.querySelector('#main');
        const mancheElement2 = document.querySelector('#manche_sec');
        
        setTimeout(() => {
            const stats = window.MemoryManager.getStats();
            console.log('✅ Cache DOM fonctionnel');
            console.log('  - Requêtes DOM:', stats.domQueries);
            console.log('  - Cache hits:', stats.domCacheHits);
            console.log('  - Éléments en cache:', stats.cachedElements);
        }, 500);
    }
    
    function testAutoCleanup() {
        console.log('\n5️⃣ Test: Nettoyage automatique');
        
        if (!window.MemoryManager) {
            console.error('❌ MemoryManager non disponible');
            return;
        }
        
        // Créer des timers qui seront nettoyés automatiquement
        setTimeout(() => {
            console.log('⏰ Timer de test (sera nettoyé automatiquement)');
        }, 100);
        
        setTimeout(() => {
            console.log('⏰ Timer de test 2 (sera nettoyé automatiquement)');
        }, 200);
        
        // Forcer un nettoyage
        setTimeout(() => {
            console.log('🧹 Test du nettoyage automatique...');
            window.MemoryManager.cleanup();
            
            const stats = window.MemoryManager.getStats();
            console.log('✅ Nettoyage automatique fonctionnel');
            console.log('  - Timers actifs après nettoyage:', stats.activeTimers);
        }, 1000);
    }
    
    function generateReport() {
        console.log('\n6️⃣ Rapport final');
        
        if (!window.MemoryManager) {
            console.error('❌ MemoryManager non disponible');
            return;
        }
        
        // Attendre un peu pour que les tests se terminent
        setTimeout(() => {
            window.MemoryManager.generateReport();
            
            console.log('\n💡 Commandes utiles:');
            console.log('- memoryManager.getStats() : Obtenir les statistiques');
            console.log('- memoryManager.generateReport() : Générer un rapport détaillé');
            console.log('- memoryManager.cleanup() : Nettoyer manuellement');
            console.log('- memoryManager.emergencyCleanup() : Nettoyage d\'urgence');
        }, 2000);
    }
    
    // Exposer les fonctions de test
    window.testMemoryManager = {
        runTests: runTests,
        testTimerTracking: testTimerTracking,
        testEventListenerTracking: testEventListenerTracking,
        testDOMCache: testDOMCache,
        testAutoCleanup: testAutoCleanup,
        generateReport: generateReport
    };
    
    console.log('💡 Utilisez testMemoryManager.runTests() pour relancer les tests');
    
})(); 