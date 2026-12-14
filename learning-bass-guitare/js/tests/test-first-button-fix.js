/**
 * Test des corrections du premier bouton et suppression des styles inline
 */

console.log('🧪 Test des corrections du premier bouton...');

// Fonction de test
function testFirstButtonFix() {
    console.log('🔍 Vérification des corrections...');
    
    // 1. Vérifier que le premier bouton existe
    const firstButton = document.querySelector('.numExDiff_1_0');
    if (!firstButton) {
        console.error('❌ Premier bouton non trouvé');
        return false;
    }
    
    // 2. Vérifier que le premier bouton est actif
    const isActive = firstButton.classList.contains('actifBtn');
    const isClickable = firstButton.classList.contains('cliclic');
    const isInactive = firstButton.classList.contains('inActifBtn');
    
    console.log('📊 État du premier bouton:');
    console.log('  - actifBtn:', isActive);
    console.log('  - cliclic:', isClickable);
    console.log('  - inActifBtn:', isInactive);
    
    if (!isActive || !isClickable || isInactive) {
        console.error('❌ Premier bouton pas correctement configuré');
        return false;
    }
    
    // 3. Vérifier qu'il n'y a pas de styles inline
    const hasInlineStyle = firstButton.hasAttribute('style');
    if (hasInlineStyle) {
        console.error('❌ Premier bouton a encore des styles inline');
        return false;
    }
    
    // 4. Vérifier que tous les boutons n'ont pas de styles inline
    const allButtons = document.querySelectorAll('.exo_todo');
    let buttonsWithInlineStyles = 0;
    
    allButtons.forEach((button, index) => {
        if (button.hasAttribute('style')) {
            buttonsWithInlineStyles++;
            console.log(`⚠️ Bouton ${index + 1} a encore des styles inline`);
        }
    });
    
    if (buttonsWithInlineStyles > 0) {
        console.error(`❌ ${buttonsWithInlineStyles} boutons ont encore des styles inline`);
        return false;
    }
    
    // 5. Vérifier l'état dans niveauEtPb_arr
    if (window.Ihm_listeExo && window.Ihm_listeExo.niveauEtPb_arr && window.Ihm_listeExo.niveauEtPb_arr[0]) {
        const firstExercise = window.Ihm_listeExo.niveauEtPb_arr[0];
        console.log('📊 État du premier exercice dans niveauEtPb_arr:');
        console.log('  - prct:', firstExercise.prct);
        console.log('  - niv:', firstExercise.niv);
        
        if (firstExercise.prct !== 1) {
            console.error('❌ Premier exercice pas correctement activé (prct != 1)');
            return false;
        }
    }
    
    console.log('✅ Toutes les vérifications passées !');
    return true;
}

// Attendre que la page soit chargée
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(testFirstButtonFix, 2000);
    });
} else {
    setTimeout(testFirstButtonFix, 2000);
}

// Test aussi au chargement complet
window.addEventListener('load', () => {
    setTimeout(testFirstButtonFix, 3000);
});

console.log('🧪 Test des corrections programmé'); 