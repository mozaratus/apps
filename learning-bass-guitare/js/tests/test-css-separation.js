/**
 * Test de la séparation CSS #topExo vs .top-exo-nav
 */

(function() {
    'use strict';
    
    console.log('🔍 TEST SÉPARATION CSS #topExo vs .top-exo-nav');
    
    const topExoElement = document.getElementById('topExo');
    
    if (!topExoElement) {
        console.error('❌ Élément #topExo non trouvé');
        return;
    }
    
    console.log('✅ Élément #topExo trouvé:', topExoElement);
    console.log('🎨 Classes:', topExoElement.className);
    
    // Vérifier les styles appliqués
    const computedStyle = window.getComputedStyle(topExoElement);
    
    console.log('📊 STYLES APPLIQUÉS:');
    console.log('   STRUCTURE (#topExo):');
    console.log('     - display:', computedStyle.display);
    console.log('     - flex-direction:', computedStyle.flexDirection);
    console.log('     - align-items:', computedStyle.alignItems);
    console.log('     - justify-content:', computedStyle.justifyContent);
    console.log('     - padding:', computedStyle.padding);
    console.log('     - gap:', computedStyle.gap);
    
    console.log('   APPARENCE (.top-exo-nav):');
    console.log('     - background:', computedStyle.background);
    console.log('     - border-bottom:', computedStyle.borderBottom);
    console.log('     - box-shadow:', computedStyle.boxShadow);
    console.log('     - backdrop-filter:', computedStyle.backdropFilter);
    
    // Vérifier si affAccordJoue_sec est visible
    const accordElement = document.getElementById('affAccordJoue_sec');
    if (accordElement) {
        const accordComputedStyle = window.getComputedStyle(accordElement);
        const accordRect = accordElement.getBoundingClientRect();
        
        console.log('🎵 AFFACCORDJOUE_SEC:');
        console.log('     - display:', accordComputedStyle.display);
        console.log('     - visibility:', accordComputedStyle.visibility);
        console.log('     - opacity:', accordComputedStyle.opacity);
        console.log('     - rect:', accordRect);
        
        const isVisible = accordComputedStyle.display !== 'none' && 
                         accordComputedStyle.visibility !== 'hidden' && 
                         parseFloat(accordComputedStyle.opacity) > 0 &&
                         accordRect.width > 0 && 
                         accordRect.height > 0;
        
        console.log('     - visible:', isVisible);
        
        if (!isVisible) {
            console.log('🔧 Tentative de correction automatique...');
            
            // Appliquer les corrections
            accordElement.style.setProperty('display', 'block', 'important');
            accordElement.style.setProperty('visibility', 'visible', 'important');
            accordElement.style.setProperty('opacity', '1', 'important');
            
            setTimeout(() => {
                const newComputedStyle = window.getComputedStyle(accordElement);
                const newRect = accordElement.getBoundingClientRect();
                
                const isNowVisible = newComputedStyle.display !== 'none' && 
                                   newComputedStyle.visibility !== 'hidden' && 
                                   parseFloat(newComputedStyle.opacity) > 0 &&
                                   newRect.width > 0 && 
                                   newRect.height > 0;
                
                console.log('✅ Correction appliquée - visible:', isNowVisible);
            }, 100);
        }
    } else {
        console.warn('⚠️ Élément affAccordJoue_sec non trouvé');
    }
    
    // Vérifier les conflits potentiels
    console.log('🔍 VÉRIFICATION CONFLITS:');
    
    // Chercher les règles CSS qui pourraient entrer en conflit
    const styleSheets = Array.from(document.styleSheets);
    let conflictCount = 0;
    
    styleSheets.forEach((sheet, index) => {
        try {
            const rules = Array.from(sheet.cssRules || sheet.rules);
            rules.forEach(rule => {
                if (rule.selectorText) {
                    if (rule.selectorText.includes('#topExo') && 
                        (rule.selectorText.includes('background') || 
                         rule.selectorText.includes('color') || 
                         rule.selectorText.includes('border'))) {
                        console.warn(`⚠️ Conflit potentiel dans ${sheet.href || 'inline'}:`, rule.selectorText);
                        conflictCount++;
                    }
                }
            });
        } catch (e) {
            // Ignorer les erreurs CORS
        }
    });
    
    if (conflictCount === 0) {
        console.log('✅ Aucun conflit CSS détecté');
    } else {
        console.log(`⚠️ ${conflictCount} conflit(s) CSS potentiel(s) détecté(s)`);
    }
    
    console.log('🔍 TEST TERMINÉ');
    
})();

