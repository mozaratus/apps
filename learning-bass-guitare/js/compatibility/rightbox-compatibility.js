/**
 * Compatibilité rightBox
 */
(function() {
    'use strict';
    
    console.log('🔧 Rightbox compatibility chargé');
    
    // Créer un objet RightBox vide pour la compatibilité
    window.RightBox = {
        show: function() {
            console.log('🔧 RightBox.show() appelé (compatibilité)');
        },
        hide: function() {
            console.log('🔧 RightBox.hide() appelé (compatibilité)');
        },
        hideBox: function() {
            console.log('🔧 RightBox.hideBox() appelé (compatibilité)');
        }
    };
    
    console.log('✅ RightBox compatibility configuré');
    
})(); 