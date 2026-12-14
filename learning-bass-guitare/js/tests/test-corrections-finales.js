/**
 * Script de test des corrections finales
 * Vérifie que tous les problèmes ont été résolus
 */

(function() {
    'use strict';
    
    console.log('🧪 Test des corrections finales...');
    
    // Attendre que tout soit chargé
    setTimeout(() => {
        testAllFixes();
    }, 2000);
    
    function testAllFixes() {
        console.log('\n=== TESTS DES CORRECTIONS FINALES ===');
        
        // Test 1: Vérifier que diagnostic-complet.js ne cause plus d'erreurs
        testDiagnosticComplet();
        
        // Test 2: Vérifier que la poignée fonctionne
        testPoignee();
        
        // Test 3: Vérifier que les erreurs affDiv sont corrigées
        testAffDiv();
        
        // Test 4: Vérifier qu'il n'y a plus de lancements automatiques
        testAutoLaunch();
        
        console.log('\n✅ Tests terminés');
    }
    
    function testDiagnosticComplet() {
        console.log('\n🔍 Test 1: diagnostic-complet.js');
        
        if (typeof window.optimizedModules !== 'undefined') {
            console.log('✅ optimizedModules correctement défini');
        } else {
            console.error('❌ optimizedModules non défini');
        }
        
        // Vérifier qu'il n'y a pas d'erreurs de redéclaration
        const errors = [];
        const originalError = console.error;
        console.error = (...args) => {
            if (args[0] && args[0].includes('already been declared')) {
                errors.push(args[0]);
            }
            originalError.apply(console, args);
        };
        
        setTimeout(() => {
            console.error = originalError;
            if (errors.length === 0) {
                console.log('✅ Aucune erreur de redéclaration détectée');
            } else {
                console.error('❌ Erreurs de redéclaration détectées:', errors);
            }
        }, 1000);
    }
    
    function testPoignee() {
        console.log('\n🔍 Test 2: Poignée RightBox');
        
        const poignee = document.querySelector('#ridoRightBox .poignee');
        const btnReglage = document.querySelector(".btn.reglage");
        const btnAudio = document.querySelector(".btn.audio");
        const btnDiapa = document.querySelector(".btn.diapa");
        
        if (poignee) {
            console.log('✅ Poignée trouvée');
            console.log('  - Style:', poignee.style.cssText || 'aucun');
            console.log('  - Display:', window.getComputedStyle(poignee).display);
            console.log('  - Visibility:', window.getComputedStyle(poignee).visibility);
        } else {
            console.error('❌ Poignée non trouvée');
        }
        
        if (btnReglage && btnAudio && btnDiapa) {
            console.log('✅ Tous les boutons trouvés');
            
            // Tester les événements
            const testEvent = new Event('click', { bubbles: true });
            btnReglage.dispatchEvent(testEvent);
            console.log('✅ Événement click testé sur bouton réglage');
        } else {
            console.error('❌ Boutons manquants:', {
                reglage: !!btnReglage,
                audio: !!btnAudio,
                diapa: !!btnDiapa
            });
        }
    }
    
    function testAffDiv() {
        console.log('\n🔍 Test 3: Fonction affDiv');
        
        if (typeof Ihm_listeExo !== 'undefined' && Ihm_listeExo.affDiv) {
            console.log('✅ Ihm_listeExo.affDiv disponible');
            
            // Tester l'appel sécurisé
            try {
                Ihm_listeExo.affDiv();
                console.log('✅ affDiv s\'exécute sans erreur');
            } catch (error) {
                console.error('❌ Erreur dans affDiv:', error);
            }
        } else {
            console.error('❌ Ihm_listeExo.affDiv non disponible');
        }
    }
    
    function testAutoLaunch() {
        console.log('\n🔍 Test 4: Lancements automatiques');
        
        // Vérifier que les scripts de débogage sont chargés
        if (window.debugAutoLaunch) {
            console.log('✅ debugAutoLaunch disponible');
            try {
                const report = debugAutoLaunch.getReport();
                console.log('  - Lancements détectés:', report.launches.length);
                if (report.launches.length === 0) {
                    console.log('✅ Aucun lancement automatique détecté');
                } else {
                    console.warn('⚠️ Lancements automatiques détectés:', report.launches);
                }
            } catch (error) {
                console.error('❌ Erreur lors du test debugAutoLaunch:', error);
            }
        } else {
            console.error('❌ debugAutoLaunch non disponible');
        }
        
        if (window.debugExoCadre) {
            console.log('✅ debugExoCadre disponible');
            try {
                const report = debugExoCadre.getReport();
                console.log('  - Affichages exo_cadre:', report.displays.length);
            } catch (error) {
                console.error('❌ Erreur lors du test debugExoCadre:', error);
            }
        } else {
            console.error('❌ debugExoCadre non disponible');
        }
    }
    
    // Exposer les fonctions de test
    window.testCorrectionsFinales = {
        testAll: testAllFixes,
        testDiagnostic: testDiagnosticComplet,
        testPoignee: testPoignee,
        testAffDiv: testAffDiv,
        testAutoLaunch: testAutoLaunch
    };
    
    console.log('💡 Utilisez testCorrectionsFinales.testAll() pour relancer tous les tests');
    
})(); 