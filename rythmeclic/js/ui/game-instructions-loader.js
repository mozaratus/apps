/**
 * Chargeur d'instructions du jeu via le système d'internationalisation
 * Utilise le TextManager pour charger les textes depuis textes.json
 */

(function() {
    'use strict';
    
    console.log('📝 Game Instructions Loader - Initialisation');
    
    const GameInstructionsLoader = {
        element: null,
        
        init: function() {
            this.element = document.getElementById('instructionGeneral');
            if (!this.element) {
                console.warn('⚠️ Élément instructionGeneral non trouvé');
                return;
            }
            
            console.log('✅ Game Instructions Loader initialisé');
        },
        
        loadInstructions: function() {
            if (!this.element || !window.textManager || !window.textManager.loaded) {
                console.warn('⚠️ TextManager non disponible ou non chargé');
                return;
            }
            
            try {
                // Charger le texte via le système d'internationalisation
                const instructionText = window.getText('game.instructions.general');
                
                if (instructionText && instructionText !== 'game.instructions.general') {
                    this.element.textContent = instructionText;
                    console.log('✅ Instructions chargées:', instructionText);
                } else {
                    console.warn('⚠️ Texte d\'instructions non trouvé dans textes.json');
                    // Fallback
                    this.element.textContent = '';
                }
            } catch (error) {
                console.error('❌ Erreur lors du chargement des instructions:', error);
                // Fallback
                this.element.textContent = '';
            }
        },
        
        // Recharger les instructions quand la langue change
        reloadOnLanguageChange: function() {
            if (window.textManager) {
                // Observer les changements de langue
                const originalSetLanguage = window.textManager.setLanguage;
                window.textManager.setLanguage = function(lang) {
                    originalSetLanguage.call(this, lang);
                    GameInstructionsLoader.loadInstructions();
                };
                console.log('✅ Observer de changement de langue configuré');
            }
        }
    };
    
    // Initialiser quand le DOM est prêt
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            GameInstructionsLoader.init();
            // Attendre que le TextManager soit chargé
            setTimeout(() => {
                GameInstructionsLoader.loadInstructions();
                GameInstructionsLoader.reloadOnLanguageChange();
            }, 500);
        });
    } else {
        GameInstructionsLoader.init();
        setTimeout(() => {
            GameInstructionsLoader.loadInstructions();
            GameInstructionsLoader.reloadOnLanguageChange();
        }, 500);
    }
    
    // Exposer l'objet globalement
    window.GameInstructionsLoader = GameInstructionsLoader;
    
    // Recharger les instructions quand le TextManager est prêt
    if (window.textManager) {
        window.textManager.load().then(() => {
            GameInstructionsLoader.loadInstructions();
            GameInstructionsLoader.reloadOnLanguageChange();
        });
    }
    
})(); 