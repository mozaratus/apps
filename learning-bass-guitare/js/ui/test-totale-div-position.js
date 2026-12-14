/**
 * Script de test pour vérifier le positionnement de #totale_div sous #topExo
 * Teste les différents scénarios de redimensionnement
 */

(function() {
    'use strict';
    
    function testTotaleDivPosition() {
        console.log('🧪 TEST DE POSITIONNEMENT #totale_div');
        console.log('=====================================');
        
        const topExo = document.getElementById('topExo');
        const totaleDiv = document.getElementById('totale_div');
        const mancheSec = document.getElementById('manche_sec');
        
        if (!topExo || !totaleDiv) {
            console.error('❌ #topExo ou #totale_div non trouvé');
            return;
        }
        
        // Obtenir les dimensions et positions
        const topExoRect = topExo.getBoundingClientRect();
        const totaleRect = totaleDiv.getBoundingClientRect();
        const mancheRect = mancheSec ? mancheSec.getBoundingClientRect() : null;
        
        console.log('📊 INFORMATIONS ACTUELLES:');
        console.log(`   - Largeur écran: ${window.innerWidth}px`);
        console.log(`   - Hauteur écran: ${window.innerHeight}px`);
        
        console.log('\n📍 #topExo:');
        console.log(`   - Position: top=${topExoRect.top}px, bottom=${topExoRect.bottom}px`);
        console.log(`   - Taille: ${topExoRect.width}x${topExoRect.height}px`);
        console.log(`   - Z-index: ${getComputedStyle(topExo).zIndex}`);
        
        console.log('\n📍 #totale_div:');
        console.log(`   - Position: top=${totaleRect.top}px, bottom=${totaleRect.bottom}px`);
        console.log(`   - Taille: ${totaleRect.width}x${totaleRect.height}px`);
        console.log(`   - Margin-top: ${getComputedStyle(totaleDiv).marginTop}`);
        console.log(`   - Z-index: ${getComputedStyle(totaleDiv).zIndex}`);
        
        if (mancheSec) {
            console.log('\n📍 #manche_sec:');
            console.log(`   - Position: top=${mancheRect.top}px, bottom=${mancheRect.bottom}px`);
            console.log(`   - Taille: ${mancheRect.width}x${mancheRect.height}px`);
            console.log(`   - Visible: ${mancheRect.top > topExoRect.bottom}`);
        }
        
        // Vérifier le chevauchement
        const isOverlapping = totaleRect.top < topExoRect.bottom;
        console.log(`\n🔍 CHEVAUCHEMENT: ${isOverlapping ? '❌ OUI' : '✅ NON'}`);
        
        if (isOverlapping) {
            console.log(`   - Chevauchement de ${topExoRect.bottom - totaleRect.top}px`);
        }
        
        // Vérifier la visibilité du manche
        if (mancheSec) {
            const mancheVisible = mancheRect.top > topExoRect.bottom;
            console.log(`🔍 MANCHE VISIBLE: ${mancheVisible ? '✅ OUI' : '❌ NON'}`);
            
            if (!mancheVisible) {
                console.log(`   - Manche caché de ${topExoRect.bottom - mancheRect.top}px`);
            }
        }
        
        return {
            topExoRect,
            totaleRect,
            mancheRect,
            isOverlapping,
            mancheVisible: mancheSec ? mancheRect.top > topExoRect.bottom : null
        };
    }
    
    function simulateMobileView() {
        console.log('\n📱 SIMULATION VUE MOBILE');
        console.log('========================');
        
        // Sauvegarder la largeur originale
        const originalWidth = window.innerWidth;
        
        // Simuler une largeur mobile
        const mobileWidth = 375;
        console.log(`   - Largeur simulée: ${mobileWidth}px`);
        
        // Déclencher un événement de redimensionnement
        const resizeEvent = new Event('resize');
        window.dispatchEvent(resizeEvent);
        
        // Attendre un peu et tester
        setTimeout(() => {
            console.log('   - Test après simulation mobile...');
            testTotaleDivPosition();
            
            // Restaurer la largeur originale
            console.log(`   - Restauration largeur: ${originalWidth}px`);
            const restoreEvent = new Event('resize');
            window.dispatchEvent(restoreEvent);
        }, 500);
    }
    
    function testResponsiveBreakpoints() {
        console.log('\n📱 TEST DES POINTS DE RUPTURE RESPONSIVE');
        console.log('=========================================');
        
        const breakpoints = [
            { width: 1200, name: 'Desktop Large' },
            { width: 768, name: 'Tablet' },
            { width: 480, name: 'Mobile Large' },
            { width: 375, name: 'Mobile Medium' },
            { width: 320, name: 'Mobile Small' }
        ];
        
        breakpoints.forEach((breakpoint, index) => {
            setTimeout(() => {
                console.log(`\n📱 Test ${breakpoint.name} (${breakpoint.width}px):`);
                
                // Simuler la largeur
                Object.defineProperty(window, 'innerWidth', {
                    writable: true,
                    configurable: true,
                    value: breakpoint.width
                });
                
                // Déclencher l'ajustement
                if (typeof adjustTotaleDivPosition === 'function') {
                    adjustTotaleDivPosition();
                }
                
                // Tester après un délai
                setTimeout(() => {
                    testTotaleDivPosition();
                }, 200);
                
            }, index * 1000);
        });
        
        // Restaurer la largeur originale après tous les tests
        setTimeout(() => {
            Object.defineProperty(window, 'innerWidth', {
                writable: true,
                configurable: true,
                value: window.screen.width
            });
            
            if (typeof adjustTotaleDivPosition === 'function') {
                adjustTotaleDivPosition();
            }
            
            console.log('\n✅ Tests terminés - largeur restaurée');
        }, breakpoints.length * 1000 + 500);
    }
    
    function createVisualDebug() {
        console.log('\n🎨 CRÉATION DÉBOGAGE VISUEL');
        console.log('============================');
        
        // Créer un indicateur visuel pour #topExo
        const topExoIndicator = document.createElement('div');
        topExoIndicator.id = 'debug-topexo-indicator';
        topExoIndicator.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            height: 2px;
            background: #ff0000;
            z-index: 10001;
            pointer-events: none;
        `;
        
        // Créer un indicateur visuel pour #totale_div
        const totaleIndicator = document.createElement('div');
        totaleIndicator.id = 'debug-totale-indicator';
        totaleIndicator.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            height: 2px;
            background: #00ff00;
            z-index: 10001;
            pointer-events: none;
        `;
        
        // Positionner les indicateurs
        const topExo = document.getElementById('topExo');
        const totaleDiv = document.getElementById('totale_div');
        
        if (topExo) {
            const topExoRect = topExo.getBoundingClientRect();
            topExoIndicator.style.top = topExoRect.bottom + 'px';
        }
        
        if (totaleDiv) {
            const totaleRect = totaleDiv.getBoundingClientRect();
            totaleIndicator.style.top = totaleRect.top + 'px';
        }
        
        document.body.appendChild(topExoIndicator);
        document.body.appendChild(totaleIndicator);
        
        console.log('✅ Indicateurs visuels créés:');
        console.log('   - Rouge: bas de #topExo');
        console.log('   - Vert: haut de #totale_div');
        console.log('   - Pour supprimer: document.getElementById("debug-topexo-indicator").remove()');
        console.log('   - Pour supprimer: document.getElementById("debug-totale-indicator").remove()');
        
        return { topExoIndicator, totaleIndicator };
    }
    
    // Exposer les fonctions globalement
    window.testTotaleDivPosition = testTotaleDivPosition;
    window.simulateMobileView = simulateMobileView;
    window.testResponsiveBreakpoints = testResponsiveBreakpoints;
    window.createVisualDebug = createVisualDebug;
    
    // Afficher les instructions au chargement
    setTimeout(() => {
        console.log('🧪 TESTS DE POSITIONNEMENT #totale_div DISPONIBLES');
        console.log('=================================================');
        console.log('   - testTotaleDivPosition() : Test complet');
        console.log('   - simulateMobileView() : Simulation vue mobile');
        console.log('   - testResponsiveBreakpoints() : Test tous les breakpoints');
        console.log('   - createVisualDebug() : Créer indicateurs visuels');
        console.log('');
        console.log('💡 Pour un test rapide: testTotaleDivPosition()');
    }, 3000);
    
})(); 