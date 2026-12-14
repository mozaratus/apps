/**
 * Test des boutons d'exercice
 * Diagnostique pourquoi les boutons ne sont pas cliquables
 */

console.log('🔍 Test des boutons d\'exercice...');

// Fonction pour tester les boutons d'exercice
function testExerciseButtons() {
    console.log('🔍 Vérification des boutons d\'exercice...');
    
    // Vérifier le premier bouton
    const firstButton = document.querySelector('.numExDiff_1_0');
    if (firstButton) {
        console.log('✅ Premier bouton trouvé:', firstButton);
        console.log('- Classes:', firstButton.className);
        console.log('- Style pointer-events:', firstButton.style.pointerEvents);
        console.log('- Style cursor:', firstButton.style.cursor);
        console.log('- Visible:', firstButton.offsetParent !== null);
        console.log('- Dimensions:', firstButton.offsetWidth + 'x' + firstButton.offsetHeight);
        
        // Vérifier les classes importantes
        const hasCliclic = firstButton.classList.contains('cliclic');
        const hasActifBtn = firstButton.classList.contains('actifBtn');
        const hasInActifBtn = firstButton.classList.contains('inActifBtn');
        
        console.log('- cliclic:', hasCliclic);
        console.log('- actifBtn:', hasActifBtn);
        console.log('- inActifBtn:', hasInActifBtn);
        
        // Tester le clic
        console.log('🖱️ Test de clic sur le premier bouton...');
        try {
            const clickEvent = new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
                view: window
            });
            firstButton.dispatchEvent(clickEvent);
            console.log('✅ Événement de clic envoyé');
        } catch (error) {
            console.log('❌ Erreur lors du test de clic:', error.message);
        }
        
    } else {
        console.log('❌ Premier bouton non trouvé');
    }
    
    // Vérifier tous les boutons d'exercice
    const allButtons = document.querySelectorAll('.exo_todo');
    console.log(`📊 Nombre total de boutons d'exercice: ${allButtons.length}`);
    
    allButtons.forEach((button, index) => {
        const classes = button.className;
        const hasCliclic = button.classList.contains('cliclic');
        const hasActifBtn = button.classList.contains('actifBtn');
        const hasInActifBtn = button.classList.contains('inActifBtn');
        
        console.log(`Bouton ${index + 1}: cliclic=${hasCliclic}, actifBtn=${hasActifBtn}, inActifBtn=${hasInActifBtn}`);
    });
    
    // Vérifier les événements attachés
    console.log('🔍 Vérification des événements attachés...');
    if (firstButton) {
        const eventListeners = getEventListeners(firstButton);
        console.log('- Événements attachés:', eventListeners);
    }
}

// Fonction pour forcer l'activation du premier bouton
function forceActivateFirstButton() {
    console.log('🔧 Forçage de l\'activation du premier bouton...');
    
    const firstButton = document.querySelector('.numExDiff_1_0');
    if (firstButton) {
        // Ajouter les classes nécessaires
        firstButton.classList.add('cliclic');
        firstButton.classList.add('actifBtn');
        firstButton.classList.remove('inActifBtn');
        
        // Forcer les styles
        firstButton.style.pointerEvents = 'auto';
        firstButton.style.cursor = 'pointer';
        
        // Ajouter un événement de clic direct
        firstButton.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('🎯 Clic direct sur le premier bouton');
            if (typeof Ihm_listeExo !== 'undefined' && typeof Ihm_listeExo.prepareExo === 'function') {
                Ihm_listeExo.prepareExo(1, 0);
            } else {
                console.log('❌ Ihm_listeExo.prepareExo non disponible');
            }
        };
        
        console.log('✅ Premier bouton forcé activé');
    } else {
        console.log('❌ Premier bouton non trouvé pour activation forcée');
    }
}

// Fonction pour obtenir les événements attachés (approximation)
function getEventListeners(element) {
    const events = [];
    
    // Vérifier onclick
    if (element.onclick) {
        events.push('onclick');
    }
    
    // Vérifier addEventListener (approximation)
    if (element._clickHandler) {
        events.push('addEventListener(click)');
    }
    
    return events;
}

// Exposer les fonctions globalement
window.testExerciseButtons = testExerciseButtons;
window.forceActivateFirstButton = forceActivateFirstButton;

// Test automatique après un délai
setTimeout(() => {
    testExerciseButtons();
    
    // Forcer l'activation si nécessaire
    const firstButton = document.querySelector('.numExDiff_1_0');
    if (firstButton && !firstButton.classList.contains('cliclic')) {
        console.log('⚠️ Premier bouton non cliquable, activation forcée...');
        forceActivateFirstButton();
    }
}, 2000);

console.log('✅ Script de test des boutons d\'exercice chargé'); 