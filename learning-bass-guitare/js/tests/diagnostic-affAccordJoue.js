/**
 * Script de diagnostic pour affAccordJoue_sec
 * À exécuter dans la console du navigateur
 */

(function() {
    'use strict';
    
    console.log('🔍 DIAGNOSTIC COMPLET affAccordJoue_sec');
    
    // Fonction de diagnostic complète
    function diagnosticComplet() {
        const element = document.getElementById('affAccordJoue_sec');
        
        if (!element) {
            console.error('❌ Élément affAccordJoue_sec non trouvé dans le DOM');
            console.log('🔍 Recherche d\'éléments similaires...');
            
            // Chercher des éléments similaires
            const similarElements = document.querySelectorAll('[id*="accord"], [id*="Accord"], [class*="accord"], [class*="Accord"]');
            if (similarElements.length > 0) {
                console.log('📋 Éléments similaires trouvés:', similarElements);
            }
            
            return false;
        }
        
        console.log('✅ Élément affAccordJoue_sec trouvé:', element);
        
        // Vérifier l'état actuel
        const computedStyle = window.getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        
        console.log('📊 ÉTAT ACTUEL:');
        console.log('   - display:', computedStyle.display);
        console.log('   - visibility:', computedStyle.visibility);
        console.log('   - opacity:', computedStyle.opacity);
        console.log('   - position:', computedStyle.position);
        console.log('   - z-index:', computedStyle.zIndex);
        console.log('   - width:', computedStyle.width);
        console.log('   - height:', computedStyle.height);
        console.log('   - top:', computedStyle.top);
        console.log('   - left:', computedStyle.left);
        console.log('   - rect:', rect);
        
        // Vérifier les classes CSS
        console.log('🎨 Classes CSS:', element.className);
        
        // Vérifier les styles inline
        console.log('🎨 Styles inline:', element.style.cssText);
        
        // Vérifier le parent
        const parent = element.parentElement;
        if (parent) {
            const parentComputedStyle = window.getComputedStyle(parent);
            console.log('👤 Parent:', parent.tagName, parent.id, parent.className);
            console.log('👤 Parent display:', parentComputedStyle.display);
            console.log('👤 Parent visibility:', parentComputedStyle.visibility);
        }
        
        // Vérifier si l'élément est visible
        const isVisible = computedStyle.display !== 'none' && 
                         computedStyle.visibility !== 'hidden' && 
                         parseFloat(computedStyle.opacity) > 0 &&
                         rect.width > 0 && 
                         rect.height > 0;
        
        console.log('👁️ Élément visible:', isVisible);
        
        return { element, computedStyle, rect, isVisible };
    }
    
    // Fonction pour forcer la visibilité
    function forcerVisibilite() {
        console.log('🔧 FORÇAGE DE LA VISIBILITÉ');
        
        const element = document.getElementById('affAccordJoue_sec');
        if (!element) {
            console.error('❌ Élément non trouvé');
            return false;
        }
        
        // Sauvegarder l'état original
        const originalState = {
            display: element.style.display,
            visibility: element.style.visibility,
            opacity: element.style.opacity,
            position: element.style.position,
            zIndex: element.style.zIndex
        };
        
        console.log('💾 État original sauvegardé:', originalState);
        
        // Forcer la visibilité avec !important
        element.style.setProperty('display', 'block', 'important');
        element.style.setProperty('visibility', 'visible', 'important');
        element.style.setProperty('opacity', '1', 'important');
        element.style.setProperty('position', 'relative', 'important');
        element.style.setProperty('z-index', '1000', 'important');
        element.style.setProperty('background-color', '#28a745', 'important');
        element.style.setProperty('color', 'white', 'important');
        element.style.setProperty('padding', '10px', 'important');
        element.style.setProperty('border-radius', '4px', 'important');
        element.style.setProperty('margin', '10px 0', 'important');
        element.style.setProperty('text-align', 'center', 'important');
        
        // Ajouter du contenu si vide
        const h1Element = element.querySelector('h1');
        if (h1Element) {
            if (!h1Element.textContent.trim()) {
                h1Element.textContent = 'G Maj';
            }
            h1Element.style.setProperty('margin', '0', 'important');
            h1Element.style.setProperty('font-size', '18px', 'important');
            h1Element.style.setProperty('color', 'white', 'important');
        }
        
        console.log('✅ Styles appliqués avec !important');
        
        // Vérifier après modification
        setTimeout(() => {
            const newComputedStyle = window.getComputedStyle(element);
            const newRect = element.getBoundingClientRect();
            
            console.log('📊 ÉTAT APRÈS MODIFICATION:');
            console.log('   - display:', newComputedStyle.display);
            console.log('   - visibility:', newComputedStyle.visibility);
            console.log('   - opacity:', newComputedStyle.opacity);
            console.log('   - rect:', newRect);
            
            const isNowVisible = newComputedStyle.display !== 'none' && 
                               newComputedStyle.visibility !== 'hidden' && 
                               parseFloat(newComputedStyle.opacity) > 0 &&
                               newRect.width > 0 && 
                               newRect.height > 0;
            
            if (isNowVisible) {
                console.log('✅ affAccordJoue_sec est maintenant visible !');
            } else {
                console.error('❌ affAccordJoue_sec reste invisible malgré les modifications');
            }
        }, 100);
        
        return true;
    }
    
    // Fonction pour restaurer l'état original
    function restaurerEtatOriginal() {
        console.log('🔄 RESTAURATION DE L\'ÉTAT ORIGINAL');
        
        const element = document.getElementById('affAccordJoue_sec');
        if (!element) {
            console.error('❌ Élément non trouvé');
            return false;
        }
        
        // Restaurer les styles
        element.style.removeProperty('display');
        element.style.removeProperty('visibility');
        element.style.removeProperty('opacity');
        element.style.removeProperty('position');
        element.style.removeProperty('z-index');
        element.style.removeProperty('background-color');
        element.style.removeProperty('color');
        element.style.removeProperty('padding');
        element.style.removeProperty('border-radius');
        element.style.removeProperty('margin');
        element.style.removeProperty('text-align');
        
        console.log('✅ État original restauré');
        
        return true;
    }
    
    // Exécuter le diagnostic
    const result = diagnosticComplet();
    
    // Ajouter les fonctions globales
    window.diagnosticAffAccordJoue = diagnosticComplet;
    window.forcerVisibiliteAffAccordJoue = forcerVisibilite;
    window.restaurerAffAccordJoue = restaurerEtatOriginal;
    
    console.log('🔍 DIAGNOSTIC TERMINÉ');
    console.log('📋 Fonctions disponibles:');
    console.log('   - diagnosticAffAccordJoue() : Diagnostic complet');
    console.log('   - forcerVisibiliteAffAccordJoue() : Forcer la visibilité');
    console.log('   - restaurerAffAccordJoue() : Restaurer l\'état original');
    
    return result;
    
})();

