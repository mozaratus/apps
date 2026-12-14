/**
 * ANALYSE SILENCIEUSE DU HAUT D'EXERCICE
 * ======================================
 * Version sans logs pour éviter le spam
 */

function silentTopExoAnalysis() {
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
    
    return results;
}

function createTopExoContainer() {
    // Supprimer l'ancien s'il existe
    const existing = document.getElementById('topExo');
    if (existing) existing.remove();
    
    // Créer le conteneur
    const topExo = document.createElement('div');
    topExo.id = 'topExo';
    topExo.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 60px;
        background: rgba(0,0,0,0.8);
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 10px;
        z-index: 1000;
    `;
    
    // Insérer au début de #main
    const main = document.getElementById('main');
    if (main) {
        main.insertBefore(topExo, main.firstChild);
        return topExo;
    }
    
    return null;
}

function moveElementsToTopExo() {
    const topExo = createTopExoContainer();
    if (!topExo) return false;
    
    const elements = [
        '.btn_fermeSeq.arrow.btnDel.cliclic',
        '#cadreSolfege_div',
        '#affAccordJoue_sec',
        '#affGrosseNotejouee_sec',
        '.scoreJoueur.noteRepeate2_fnd',
        '.btnJoueExo.playStop'
    ];
    
    let movedCount = 0;
    
    elements.forEach(selector => {
        const element = document.querySelector(selector);
        if (element) {
            // Réinitialiser les styles de position
            element.style.cssText = `
                position: relative !important;
                top: auto !important;
                left: auto !important;
                right: auto !important;
                margin: 0 5px;
            `;
            
            // Déplacer dans topExo
            topExo.appendChild(element);
            movedCount++;
        }
    });
    
    return movedCount;
}

// Exposer les fonctions
window.silentTopExoAnalysis = silentTopExoAnalysis;
window.createTopExoContainer = createTopExoContainer;
window.moveElementsToTopExo = moveElementsToTopExo;

// Pas de console.log pour éviter le spam 