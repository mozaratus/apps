/**
 * Script simplifié pour déplacer les éléments dans #topExo
 * Version nettoyée sans boucles infinies
 */

(function() {
    'use strict';
    
    // Les éléments à déplacer dans #topExo
    const ELEMENTS_TO_MOVE = [
        '.btn_fermeSeq.arrow.btnDel.cliclic',
        '#cadreSolfege_div',
        '#affAccordJoue_sec',
        '#affGrosseNotejouee_sec',
        '#cadreAffScore_div',
        '#cadreSpeedPlay_div'
    ];
    
    function moveElementsToTopExo() {
        const topExo = document.getElementById('topExo');
        if (!topExo) {
            return;
        }
        
        // Vider #topExo
        topExo.innerHTML = '';
        
        // Déplacer chaque élément
        ELEMENTS_TO_MOVE.forEach(selector => {
            const element = document.querySelector(selector);
            if (element) {
                topExo.appendChild(element);
            }
        });
    }
    
    function init() {
        // Attendre que le DOM soit prêt
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', moveElementsToTopExo);
        } else {
            moveElementsToTopExo();
        }
    }
    
    // Initialiser
    init();
})(); 