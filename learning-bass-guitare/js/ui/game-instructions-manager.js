/**
 * Gestionnaire des instructions du jeu
 * Affiche/masque les instructions selon le contexte de l'exercice
 */

(function() {
    'use strict';
    
    console.log('📝 Game Instructions Manager - Initialisation');
    
    const GameInstructions = {
        element: null,
        isVisible: false,
        autoHideTimer: null,
        
        init: function() {
            this.element = document.getElementById('gameInstructions');
            if (!this.element) {
                console.warn('⚠️ Élément gameInstructions non trouvé');
                return;
            }
            
            console.log('✅ Game Instructions Manager initialisé');
        },
        
        show: function() {
            if (!this.element) return;
            
            // Masquer l'élément s'il était en train de disparaître
            this.element.classList.remove('fade-out');
            
            // Afficher l'élément
            this.element.style.display = 'block';
            this.element.style.opacity = '1';
            this.isVisible = true;
            
            console.log('📝 Instructions affichées');
        },
        
        hide: function() {
            if (!this.element) return;
            
            // Animation de disparition
            this.element.classList.add('fade-out');
            
            // Masquer complètement après l'animation
            setTimeout(() => {
                if (this.element) {
                    this.element.style.display = 'none';
                    this.element.classList.remove('fade-out');
                }
            }, 500);
            
            this.isVisible = false;
            console.log('📝 Instructions masquées');
        },
        
        // Masquer automatiquement après un délai
        autoHide: function(delay = 5000) {
            if (this.autoHideTimer) {
                clearTimeout(this.autoHideTimer);
            }
            
            this.autoHideTimer = setTimeout(() => {
                this.hide();
            }, delay);
        },
        
        // Afficher seulement si l'utilisateur est nouveau ou si demandé
        showIfNeeded: function() {
            // Vérifier si l'utilisateur a déjà vu les instructions
            const hasSeenInstructions = localStorage.getItem('hasSeenGameInstructions');
            
            if (!hasSeenInstructions) {
                this.show();
                this.autoHide(8000); // Masquer après 8 secondes pour les nouveaux utilisateurs
                
                // Marquer comme vu
                localStorage.setItem('hasSeenGameInstructions', 'true');
            } else {
                // Pour les utilisateurs expérimentés, afficher brièvement
                this.show();
                this.autoHide(3000); // Masquer après 3 secondes
            }
        }
    };
    
    // Initialiser quand le DOM est prêt
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => GameInstructions.init());
    } else {
        GameInstructions.init();
    }
    
    // Exposer l'objet globalement
    window.GameInstructions = GameInstructions;
    
    // Intercepter le démarrage des exercices pour afficher les instructions
    const originalPlayClick = Ihm_glob.playClick;
    if (originalPlayClick) {
        Ihm_glob.playClick = function() {
            // Appeler la fonction originale
            const result = originalPlayClick.apply(this, arguments);
            
            // Afficher les instructions après un court délai
            setTimeout(() => {
                GameInstructions.showIfNeeded();
            }, 1000);
            
            return result;
        };
        console.log('✅ Interception playClick pour affichage instructions');
    }
    
    // Intercepter aussi le bouton relancer
    const originalRelancerClick = document.querySelector('.btnJoueExo.modal')?.onclick;
    if (originalRelancerClick) {
        document.querySelector('.btnJoueExo.modal').onclick = function(event) {
            // Appeler la fonction originale
            originalRelancerClick.call(this, event);
            
            // Afficher les instructions
            setTimeout(() => {
                GameInstructions.showIfNeeded();
            }, 1000);
        };
    }
    
    // Masquer les instructions quand l'exercice se termine
    const originalResultShow = Ihm_glob.result_Show;
    if (originalResultShow) {
        Ihm_glob.result_Show = function() {
            // Masquer les instructions
            GameInstructions.hide();
            
            // Appeler la fonction originale
            return originalResultShow.apply(this, arguments);
        };
        console.log('✅ Interception result_Show pour masquage instructions');
    }
    
})(); 