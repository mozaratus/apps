/**
 * ANALYSE DE LA MISE EN PAGE DU HAUT DE LA PAGE D'EXERCICE
 * ========================================================
 * 
 * Ce script analyse les 6 éléments qui doivent être dans #topExo :
 * 1. btn_fermeSeq arrow btnDel cliclic
 * 2. cadreSolfege_div
 * 3. affAccordJoue_sec
 * 4. affGrosseNotejouee_sec
 * 5. scoreJoueur noteRepeate2_fnd
 * 6. btnJoueExo playStop
 */

function analyzeTopExoLayout() {
    console.log('🔍 ANALYSE DE LA MISE EN PAGE DU HAUT D\'EXERCICE');
    console.log('================================================');
    
    const elements = [
        { selector: '.btn_fermeSeq.arrow.btnDel.cliclic', name: 'Bouton fermeture' },
        { selector: '#cadreSolfege_div', name: 'Cadre solfège' },
        { selector: '#affAccordJoue_sec', name: 'Affichage accord joué' },
        { selector: '#affGrosseNotejouee_sec', name: 'Affichage note jouée' },
        { selector: '.scoreJoueur.noteRepeate2_fnd', name: 'Score joueur' },
        { selector: '.btnJoueExo.playStop', name: 'Bouton play/stop' }
    ];
    
    console.log('\n1️⃣ VÉRIFICATION DE L\'EXISTENCE DES ÉLÉMENTS');
    console.log('=============================================');
    
    const existingElements = [];
    const missingElements = [];
    
    elements.forEach(({ selector, name }) => {
        const element = document.querySelector(selector);
        if (element) {
            existingElements.push({ element, selector, name });
            console.log(`✅ ${name}: ${selector}`);
        } else {
            missingElements.push({ selector, name });
            console.log(`❌ ${name}: ${selector} (NON TROUVÉ)`);
        }
    });
    
    console.log(`\n📊 Résumé: ${existingElements.length}/${elements.length} éléments trouvés`);
    
    if (missingElements.length > 0) {
        console.log('\n⚠️ ÉLÉMENTS MANQUANTS:');
        missingElements.forEach(({ name, selector }) => {
            console.log(`   - ${name}: ${selector}`);
        });
    }
    
    console.log('\n2️⃣ ANALYSE DES POSITIONS ACTUELLES');
    console.log('===================================');
    
    existingElements.forEach(({ element, name }) => {
        const rect = element.getBoundingClientRect();
        const computedStyle = getComputedStyle(element);
        
        console.log(`\n📍 ${name}:`);
        console.log(`   - Position: top=${rect.top}px, left=${rect.left}px`);
        console.log(`   - Taille: ${rect.width}x${rect.height}px`);
        console.log(`   - Position CSS: ${computedStyle.position}`);
        console.log(`   - Z-index: ${computedStyle.zIndex}`);
        console.log(`   - Display: ${computedStyle.display}`);
        
        // Vérifier si l'élément est dans le haut de page
        if (rect.top < 100) {
            console.log(`   ✅ En haut de page (top < 100px)`);
        } else {
            console.log(`   ⚠️ Pas en haut de page (top = ${rect.top}px)`);
        }
    });
    
    console.log('\n3️⃣ ANALYSE DES STYLES CSS');
    console.log('==========================');
    
    existingElements.forEach(({ element, name }) => {
        const computedStyle = getComputedStyle(element);
        
        console.log(`\n🎨 ${name}:`);
        console.log(`   - Position: ${computedStyle.position}`);
        console.log(`   - Top: ${computedStyle.top}`);
        console.log(`   - Left: ${computedStyle.left}`);
        console.log(`   - Right: ${computedStyle.right}`);
        console.log(`   - Z-index: ${computedStyle.zIndex}`);
        console.log(`   - Display: ${computedStyle.display}`);
        console.log(`   - Width: ${computedStyle.width}`);
        console.log(`   - Height: ${computedStyle.height}`);
        
        // Vérifier les styles inline
        if (element.style.cssText.length > 0) {
            console.log(`   ⚠️ Styles inline: ${element.style.cssText}`);
        } else {
            console.log(`   ✅ Aucun style inline`);
        }
    });
    
    console.log('\n4️⃣ ANALYSE DES ÉVÉNEMENTS ET SÉLECTEURS JS');
    console.log('===========================================');
    
    // Vérifier les sélecteurs utilisés dans le JS
    const jsSelectors = [
        '.btn_fermeSeq.arrow',
        '.btnJoueExo.playStop',
        '#affGrosseNotejouee_sec',
        '#affAccordJoue_sec',
        '#cadreSolfege_div',
        '.scoreJoueur'
    ];
    
    jsSelectors.forEach(selector => {
        const element = document.querySelector(selector);
        if (element) {
            console.log(`✅ Sélecteur JS "${selector}" → Élément trouvé`);
        } else {
            console.log(`❌ Sélecteur JS "${selector}" → Élément NON trouvé`);
        }
    });
    
    console.log('\n5️⃣ PROPOSITION DE SOLUTION');
    console.log('===========================');
    
    console.log('🔧 Pour organiser ces éléments dans #topExo:');
    console.log('1. Créer une div #topExo en haut de #main');
    console.log('2. Déplacer les éléments existants dans #topExo');
    console.log('3. Modifier les styles CSS pour un positionnement horizontal');
    console.log('4. Vérifier que tous les sélecteurs JS fonctionnent encore');
    console.log('5. Tester la responsivité');
    
    return {
        existingElements,
        missingElements,
        elements
    };
}

function checkElementAccessibility() {
    console.log('\n🔍 VÉRIFICATION DE L\'ACCESSIBILITÉ DES ÉLÉMENTS');
    console.log('===============================================');
    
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
            console.log(`\n✅ ${selector}:`);
            console.log(`   - Visible: ${element.offsetParent !== null}`);
            console.log(`   - Cliquable: ${element.onclick !== null || element.querySelector('a, button') !== null}`);
            console.log(`   - Contenu: ${element.textContent.trim().substring(0, 50)}...`);
        } else {
            console.log(`\n❌ ${selector}: Élément non trouvé`);
        }
    });
}

function simulateTopExoLayout() {
    console.log('\n🎨 SIMULATION DE LA MISE EN PAGE #topExo');
    console.log('=======================================');
    
    // Créer un conteneur temporaire pour visualiser
    const topExo = document.createElement('div');
    topExo.id = 'topExo-simulation';
    topExo.style.cssText = `
        position: fixed;
        top: 10px;
        left: 10px;
        right: 10px;
        height: 60px;
        background: rgba(0,0,0,0.8);
        border: 2px solid #fff;
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 10px;
    `;
    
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
            clone.style.cssText = `
                position: relative !important;
                top: auto !important;
                left: auto !important;
                right: auto !important;
                margin: 0 5px;
            `;
            topExo.appendChild(clone);
        }
    });
    
    document.body.appendChild(topExo);
    
    console.log('✅ Simulation #topExo créée (en haut à gauche)');
    console.log('   Pour supprimer: document.getElementById("topExo-simulation").remove()');
    
    return topExo;
}

// Exposer les fonctions globalement
window.analyzeTopExoLayout = analyzeTopExoLayout;
window.checkElementAccessibility = checkElementAccessibility;
window.simulateTopExoLayout = simulateTopExoLayout;

console.log('🔍 Script d\'analyse de la mise en page du haut d\'exercice chargé');
console.log('Commandes disponibles:');
console.log('  - analyzeTopExoLayout() : Analyse complète');
console.log('  - checkElementAccessibility() : Vérifier l\'accessibilité');
console.log('  - simulateTopExoLayout() : Simuler la mise en page #topExo'); 