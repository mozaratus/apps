/**
 * Script de diagnostic pour affAccordJoue_sec
 * Vérifie l'état de l'élément et force sa visibilité
 */

(function() {
    'use strict';
    
    console.log('🔍 DIAGNOSTIC affAccordJoue_sec');
    
    // Fonction pour forcer la visibilité
    function forceAccordJoueVisible() {
        const element = document.getElementById('affAccordJoue_sec');
        
        if (!element) {
            console.error('❌ Élément affAccordJoue_sec non trouvé dans le DOM');
            return false;
        }
        
        console.log('✅ Élément affAccordJoue_sec trouvé:', element);
        
        // Vérifier l'état actuel
        const computedStyle = window.getComputedStyle(element);
        console.log('📊 État actuel:');
        console.log('   - display:', computedStyle.display);
        console.log('   - visibility:', computedStyle.visibility);
        console.log('   - opacity:', computedStyle.opacity);
        console.log('   - position:', computedStyle.position);
        console.log('   - z-index:', computedStyle.zIndex);
        
        // Forcer la visibilité avec plusieurs méthodes
        element.style.setProperty('display', 'block', 'important');
        element.style.setProperty('visibility', 'visible', 'important');
        element.style.setProperty('opacity', '1', 'important');
        element.style.setProperty('position', 'relative', 'important');
        element.style.setProperty('z-index', '1000', 'important');
        
        // Vérifier après modification
        const newComputedStyle = window.getComputedStyle(element);
        console.log('📊 État après modification:');
        console.log('   - display:', newComputedStyle.display);
        console.log('   - visibility:', newComputedStyle.visibility);
        console.log('   - opacity:', newComputedStyle.opacity);
        
        // Vérifier si l'élément est visible
        const isVisible = newComputedStyle.display !== 'none' && 
                         newComputedStyle.visibility !== 'hidden' && 
                         parseFloat(newComputedStyle.opacity) > 0;
        
        if (isVisible) {
            console.log('✅ affAccordJoue_sec est maintenant visible');
            
            // Ajouter du contenu pour le rendre plus visible
            const h1Element = element.querySelector('h1');
            if (h1Element) {
                h1Element.textContent = 'G Maj';
                h1Element.style.color = '#fff';
                h1Element.style.fontSize = '16px';
                console.log('✅ Contenu ajouté à affAccordJoue_sec');
            }
            
            return true;
        } else {
            console.error('❌ affAccordJoue_sec reste invisible malgré les modifications');
            return false;
        }
    }
    
    // Exécuter le diagnostic
    const success = forceAccordJoueVisible();
    
    // Ajouter une fonction globale pour pouvoir la rappeler
    window.forceAccordJoueVisible = forceAccordJoueVisible;
    
    console.log('🔍 DIAGNOSTIC TERMINÉ - Succès:', success);
    
})();

