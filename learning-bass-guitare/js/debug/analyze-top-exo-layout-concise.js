/**
 * ANALYSE CONCISE DE LA MISE EN PAGE DU HAUT D'EXERCICE
 * =====================================================
 * Version avec logs réduits
 */

function analyzeTopExoLayoutConcise() {
    console.log('🔍 ANALYSE CONCISE - HAUT D\'EXERCICE');
    
    const elements = [
        { selector: '.btn_fermeSeq.arrow.btnDel.cliclic', name: 'Bouton fermeture' },
        { selector: '#cadreSolfege_div', name: 'Cadre solfège' },
        { selector: '#affAccordJoue_sec', name: 'Affichage accord' },
        { selector: '#affGrosseNotejouee_sec', name: 'Affichage note' },
        { selector: '.scoreJoueur.noteRepeate2_fnd', name: 'Score joueur' },
        { selector: '.btnJoueExo.playStop', name: 'Bouton play' }
    ];
    
    const results = {
        found: [],
        missing: [],
        positions: []
    };
    
    elements.forEach(({ selector, name }) => {
        const element = document.querySelector(selector);
        if (element) {
            results.found.push(name);
            const rect = element.getBoundingClientRect();
            results.positions.push(`${name}: top=${Math.round(rect.top)}px`);
        } else {
            results.missing.push(name);
        }
    });
    
    console.log(`✅ Trouvés: ${results.found.join(', ')}`);
    if (results.missing.length > 0) {
        console.log(`❌ Manquants: ${results.missing.join(', ')}`);
    }
    console.log(`📍 Positions: ${results.positions.join(' | ')}`);
    
    return results;
}

function checkJSSelectors() {
    console.log('🔍 VÉRIFICATION SÉLECTEURS JS');
    
    const selectors = [
        '.btn_fermeSeq.arrow',
        '.btnJoueExo.playStop', 
        '#affGrosseNotejouee_sec',
        '#affAccordJoue_sec',
        '#cadreSolfege_div',
        '.scoreJoueur'
    ];
    
    const working = selectors.filter(s => document.querySelector(s));
    const broken = selectors.filter(s => !document.querySelector(s));
    
    console.log(`✅ Fonctionnels: ${working.length}/${selectors.length}`);
    if (broken.length > 0) {
        console.log(`❌ Cassés: ${broken.join(', ')}`);
    }
}

function quickTopExoSimulation() {
    console.log('🎨 SIMULATION #topExo');
    
    const topExo = document.createElement('div');
    topExo.id = 'topExo-sim';
    topExo.style.cssText = 'position:fixed;top:10px;left:10px;right:10px;height:60px;background:rgba(0,0,0,0.8);border:2px solid #fff;z-index:10000;display:flex;align-items:center;justify-content:space-between;padding:0 10px;';
    
    const elements = [
        '.btn_fermeSeq.arrow.btnDel.cliclic',
        '#cadreSolfege_div', 
        '#affAccordJoue_sec',
        '#affGrosseNotejouee_sec',
        '.scoreJoueur.noteRepeate2_fnd',
        '.btnJoueExo.playStop'
    ];
    
    elements.forEach(selector => {
        const element = document.querySelector(selector);
        if (element) {
            const clone = element.cloneNode(true);
            clone.style.cssText = 'position:relative!important;top:auto!important;left:auto!important;right:auto!important;margin:0 5px;';
            topExo.appendChild(clone);
        }
    });
    
    document.body.appendChild(topExo);
    console.log('✅ Simulation créée (supprimer: document.getElementById("topExo-sim").remove())');
}

// Exposer les fonctions
window.analyzeTopExoLayoutConcise = analyzeTopExoLayoutConcise;
window.checkJSSelectors = checkJSSelectors;
window.quickTopExoSimulation = quickTopExoSimulation;

console.log('🔍 Script d\'analyse concise chargé');
console.log('Commandes: analyzeTopExoLayoutConcise(), checkJSSelectors(), quickTopExoSimulation()'); 