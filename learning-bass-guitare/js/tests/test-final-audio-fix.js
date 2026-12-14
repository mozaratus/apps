/**
 * Test final pour vérifier que l'audio et les boutons fonctionnent
 * Ce script s'exécute après le chargement de la page
 */

console.log('🧪 Test final - Vérification audio et boutons');

// Attendre que tout soit chargé
setTimeout(() => {
    console.log('🔍 Début des tests...');
    
    // Test 1: Vérifier l'initialisation audio
    console.log('🎵 Test 1: Vérification audio');
    if (typeof AMP !== 'undefined') {
        console.log('✅ AMP disponible');
        console.log('   - AMP.instruMonof:', typeof AMP.instruMonof);
        console.log('   - AMP.instruMonof.then:', typeof AMP.instruMonof.then);
        
        if (typeof AMP.instruMonof.then === 'function') {
            console.log('✅ AMP.instruMonof est une Promise - audio prêt');
        } else {
            console.log('ℹ️ AMP.instruMonof n\'est pas encore une Promise - sera initialisé au premier clic');
        }
    } else {
        console.error('❌ AMP non disponible');
    }
    
    // Test 2: Vérifier les boutons
    console.log('🔘 Test 2: Vérification boutons');
    const buttons = document.querySelectorAll("div[class*='numExDiff_']");
    console.log(`📊 ${buttons.length} boutons trouvés`);
    
    let activeButtons = 0;
    let clickableButtons = 0;
    
    buttons.forEach((button, index) => {
        const isActive = button.classList.contains('cliclic') && button.classList.contains('actifBtn');
        const hasEvents = button.hasAttribute('data-events-attached');
        
        if (isActive) {
            activeButtons++;
            console.log(`   Bouton ${index}: ACTIF`);
        }
        if (hasEvents) {
            clickableButtons++;
            console.log(`   Bouton ${index}: CLIQUABLE`);
        }
    });
    
    console.log(`📊 Résumé: ${activeButtons} actifs, ${clickableButtons} cliquables`);
    
    if (activeButtons > 0 && clickableButtons === 0) {
        console.warn('⚠️ Boutons actifs non cliquables - correction automatique...');
        if (window.simpleNavigation && typeof window.simpleNavigation.forceRestoreAllEvents === 'function') {
            window.simpleNavigation.forceRestoreAllEvents();
        }
    }
    
    // Test 3: Vérifier la progression
    console.log('📈 Test 3: Vérification progression');
    if (typeof Ihm_listeExo !== 'undefined' && Ihm_listeExo.niveauEtPb_arr) {
        const total = Ihm_listeExo.niveauEtPb_arr.length;
        const completed = Ihm_listeExo.niveauEtPb_arr.filter(exo => exo.prct > 0).length;
        console.log(`📊 Progression: ${completed}/${total} exercices terminés`);
    } else {
        console.warn('⚠️ Progression non disponible');
    }
    
    // Test 4: Test de clic sur un bouton actif
    console.log('🖱️ Test 4: Test de clic');
    const firstActiveButton = Array.from(buttons).find(btn => 
        btn.classList.contains('cliclic') && btn.classList.contains('actifBtn')
    );
    
    if (firstActiveButton) {
        console.log('✅ Bouton actif trouvé pour test de clic');
        console.log('   - Classes:', firstActiveButton.className);
        console.log('   - Événements attachés:', firstActiveButton.hasAttribute('data-events-attached'));
        
        // Ne pas faire de vrai clic, juste vérifier que l'événement est attaché
        const hasClickHandler = firstActiveButton.onclick || 
                               firstActiveButton._clickHandler || 
                               firstActiveButton.hasAttribute('data-events-attached');
        
        if (hasClickHandler) {
            console.log('✅ Bouton prêt pour les clics');
        } else {
            console.warn('⚠️ Bouton sans gestionnaire de clic');
        }
    } else {
        console.warn('⚠️ Aucun bouton actif trouvé');
    }
    
    console.log('✅ Tests terminés');
    
}, 3000);

// Fonction de diagnostic rapide accessible depuis la console
window.testAudioAndButtons = function() {
    console.log('🔍 Diagnostic rapide...');
    
    // Test audio
    if (typeof AMP !== 'undefined') {
        if (typeof AMP.instruMonof.then === 'function') {
            console.log('✅ Audio OK - instruments chargés');
        } else {
            console.log('ℹ️ Audio prêt - instruments à charger au premier clic');
        }
    } else {
        console.log('❌ Audio KO - AMP non disponible');
    }
    
    // Test boutons
    const buttons = document.querySelectorAll("div[class*='numExDiff_']");
    const activeButtons = Array.from(buttons).filter(btn => 
        btn.classList.contains('cliclic') && btn.classList.contains('actifBtn')
    );
    const clickableButtons = Array.from(buttons).filter(btn => 
        btn.hasAttribute('data-events-attached')
    );
    
    console.log(`📊 Boutons: ${activeButtons.length} actifs, ${clickableButtons.length} cliquables`);
    
    if (activeButtons.length > 0 && clickableButtons.length === 0) {
        console.log('⚠️ Problème détecté: boutons actifs non cliquables');
        if (window.simpleNavigation) {
            window.simpleNavigation.forceRestoreAllEvents();
            console.log('🔄 Correction appliquée');
        }
    } else {
        console.log('✅ Boutons OK');
    }
};

console.log('💡 Tapez testAudioAndButtons() dans la console pour un diagnostic rapide'); 