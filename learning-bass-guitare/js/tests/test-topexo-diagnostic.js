/**
 * Script de diagnostic pour #topExo
 * Vérifie l'état des éléments et leur déplacement
 */

(function() {
    'use strict';
    
    console.log('🔍 DIAGNOSTIC #topExo');
    
    // Vérifier #topExo
    const topExo = document.getElementById('topExo');
    if (topExo) {
        console.log('✅ #topExo trouvé:', topExo);
        console.log('📊 Contenu de #topExo:', topExo.children.length, 'éléments');
        console.log('🎨 Classes de #topExo:', topExo.className);
        console.log('📍 Position de #topExo:', topExo.offsetTop, 'px du haut');
    } else {
        console.error('❌ #topExo non trouvé');
    }
    
    // Vérifier les éléments à déplacer
    const elementsToCheck = [
        '.btn_fermeSeq.arrow.btnDel.cliclic',
        '#cadreSolfege_div',
        '#affAccordJoue_sec',
        '#affGrosseNotejouee_sec',
        '#cadreAffScore_div',
        '#cadreSpeedPlay_div'
    ];
    
    console.log('\n🔍 VÉRIFICATION DES ÉLÉMENTS À DÉPLACER:');
    elementsToCheck.forEach(selector => {
        const element = document.querySelector(selector);
        if (element) {
            console.log(`✅ ${selector}:`, element);
            console.log(`   📍 Position:`, element.offsetTop, 'px du haut');
            console.log(`   🎨 Classes:`, element.className);
            console.log(`   👤 Parent:`, element.parentElement ? element.parentElement.id || element.parentElement.className : 'body');
        } else {
            console.warn(`❌ ${selector}: non trouvé`);
        }
    });
    
    // Vérifier le manche
    const manche = document.getElementById('manche_sec');
    if (manche) {
        console.log('\n🎸 ÉTAT DU MANCHE:');
        console.log('✅ #manche_sec trouvé:', manche);
        console.log('📍 Position du manche:', manche.offsetTop, 'px du haut');
        console.log('📏 Dimensions du manche:', manche.offsetWidth, 'x', manche.offsetHeight);
        console.log('🎨 Classes du manche:', manche.className);
        console.log('👁️ Visibilité du manche:', window.getComputedStyle(manche).display);
    } else {
        console.error('❌ #manche_sec non trouvé');
    }
    
    // Vérifier si SimpleTopExo est disponible
    if (window.SimpleTopExo) {
        console.log('\n✅ SimpleTopExo disponible:', window.SimpleTopExo);
    } else {
        console.warn('⚠️ SimpleTopExo non disponible');
    }
    
    console.log('\n🔍 DIAGNOSTIC TERMINÉ');
    
})(); 