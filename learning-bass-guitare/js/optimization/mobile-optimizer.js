/**
 * Mobile Optimizer - Amélioration de l'expérience mobile
 * Optimise l'interface pour les appareils tactiles
 */

class MobileOptimizer {
    constructor() {
        this.isMobile = this.detectMobile();
        this.isTouch = this.detectTouch();
        this.init();
    }

    /**
     * Détecte si l'appareil est mobile
     */
    detectMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
               window.innerWidth <= 768;
    }

    /**
     * Détecte si l'appareil supporte le touch
     */
    detectTouch() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }

    /**
     * Initialise les optimisations
     */
    init() {
        if (this.isMobile) {
            this.optimizeTouchTargets();
            this.optimizeViewport();
            this.addTouchGestures();
            this.optimizeAudioForMobile();
            this.addMobileSpecificStyles();
            this.optimizePerformance();
        }
    }

    /**
     * Optimise les zones de touch pour mobile
     */
    optimizeTouchTargets() {
        const touchTargets = document.querySelectorAll('.btnJoueExo, .btn_fermeSeq, .cliclic, button, a');
        
        touchTargets.forEach(target => {
            // Assure une taille minimum de 44px pour les touch targets
            const rect = target.getBoundingClientRect();
            if (rect.width < 44 || rect.height < 44) {
                target.style.minWidth = '44px';
                target.style.minHeight = '44px';
                target.style.padding = '12px';
            }
            
            // Ajoute un effet de feedback tactile
            target.addEventListener('touchstart', this.handleTouchStart.bind(this));
            target.addEventListener('touchend', this.handleTouchEnd.bind(this));
        });
    }

    /**
     * Gère le début du touch
     */
    handleTouchStart(event) {
        const target = event.currentTarget;
        target.style.transform = 'scale(0.95)';
        target.style.transition = 'transform 0.1s ease';
    }

    /**
     * Gère la fin du touch
     */
    handleTouchEnd(event) {
        const target = event.currentTarget;
        target.style.transform = 'scale(1)';
        
        // Petit délai pour éviter les clics accidentels
        setTimeout(() => {
            target.style.transition = '';
        }, 100);
    }

    /**
     * Optimise le viewport pour mobile
     */
    optimizeViewport() {
        // Empêche le zoom sur les inputs
        const inputs = document.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.style.fontSize = '16px'; // Évite le zoom sur iOS
        });

        // Optimise le scroll
        document.body.style.webkitOverflowScrolling = 'touch';
    }

    /**
     * Ajoute des gestes tactiles
     */
    addTouchGestures() {
        let startX = 0;
        let startY = 0;
        let isSwiping = false;

        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            isSwiping = false;
        });

        document.addEventListener('touchmove', (e) => {
            if (!startX || !startY) return;

            const diffX = startX - e.touches[0].clientX;
            const diffY = startY - e.touches[0].clientY;

            // Détecte si c'est un swipe horizontal
            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
                isSwiping = true;
                e.preventDefault();
            }
        });

        document.addEventListener('touchend', (e) => {
            if (!isSwiping) return;

            const diffX = startX - e.changedTouches[0].clientX;
            
            if (Math.abs(diffX) > 100) {
                // Swipe gauche ou droite
                if (diffX > 0) {
                    this.handleSwipeLeft();
                } else {
                    this.handleSwipeRight();
                }
            }

            startX = 0;
            startY = 0;
            isSwiping = false;
        });
    }

    /**
     * Gère le swipe vers la gauche
     */
    handleSwipeLeft() {
        // Navigation vers l'exercice suivant
        console.log('Swipe gauche - Exercice suivant');
        // Ici vous pouvez ajouter la logique pour passer à l'exercice suivant
    }

    /**
     * Gère le swipe vers la droite
     */
    handleSwipeRight() {
        // Navigation vers l'exercice précédent
        console.log('Swipe droite - Exercice précédent');
        // Ici vous pouvez ajouter la logique pour passer à l'exercice précédent
    }

    /**
     * Optimise l'audio pour mobile
     */
    optimizeAudioForMobile() {
        // Réduit la latence audio sur mobile
        if (window.AudioContext || window.webkitAudioContext) {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Optimise la configuration pour mobile
            if (audioContext.state === 'suspended') {
                // Active l'audio context au premier touch
                document.addEventListener('touchstart', () => {
                    audioContext.resume();
                }, { once: true });
            }
        }
    }

    /**
     * Ajoute des styles spécifiques au mobile
     */
    addMobileSpecificStyles() {
        const style = document.createElement('style');
        style.textContent = `
            /* Optimisations mobile */
            @media (max-width: 768px) {
                /* Améliore la lisibilité */
                body {
                    font-size: 16px;
                    line-height: 1.4;
                }
                
                /* Optimise les boutons */
                .btnJoueExo {
                    min-height: 44px;
                    min-width: 44px;
                    padding: 12px;
                    margin: 8px;
                    border-radius: 8px;
                }
                
                /* Améliore les modales */
                .modalCadre3Btn_div .modalWin_div {
                    margin: 20px;
                    padding: 20px;
                    border-radius: 12px;
                }
                
                /* Optimise le manche */
                #manche_sec {
                    margin: 10px;
                    padding: 15px;
                }
                
                /* Améliore la navigation */
                #topPage {
                    padding: 10px;
                }
                
                /* Optimise les listes d'exercices */
                #listeExos_div {
                    padding: 10px;
                }
                
                .exo_todo {
                    margin: 8px 0;
                    padding: 12px;
                    border-radius: 8px;
                }
                
                /* Améliore les contrôles audio */
                #cadreSpeedPlay_div {
                    bottom: 10px;
                    right: 10px;
                    padding: 15px;
                }
                
                /* Optimise les scores */
                #cadreAffScore_div {
                    top: 10px;
                    right: 10px;
                    padding: 12px;
                    font-size: 14px;
                }
            }
            
            /* Très petits écrans */
            @media (max-width: 480px) {
                #manche_sec {
                    transform: scale(0.8);
                    transform-origin: top center;
                }
                
                .btnJoueExo {
                    min-height: 48px;
                    min-width: 48px;
                    padding: 14px;
                }
                
                #totale_div {
                    padding: 5px;
                }
            }
            
            /* Orientation paysage sur mobile */
            @media (max-width: 768px) and (orientation: landscape) {
                #manche_sec {
                    transform: scale(0.7);
                    transform-origin: top center;
                }
                
                #topPage {
                    padding: 5px;
                }
                
                #totale_div {
                    top: 10px;
                }
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Optimise les performances pour mobile
     */
    optimizePerformance() {
        // Réduit les animations sur mobile pour économiser la batterie
        if (this.isMobile) {
            const style = document.createElement('style');
            style.textContent = `
                @media (max-width: 768px) {
                    * {
                        animation-duration: 0.3s !important;
                        transition-duration: 0.2s !important;
                    }
                    
                    /* Désactive les animations complexes */
                    .flecheCan canvas {
                        animation: none;
                    }
                    
                    /* Optimise les transitions */
                    .btnJoueExo {
                        transition: background-color 0.2s ease;
                    }
                }
            `;
            document.head.appendChild(style);
        }

        // Optimise le scroll
        document.addEventListener('scroll', this.throttle(this.handleScroll.bind(this), 16), { passive: true });
    }

    /**
     * Gère le scroll avec throttling
     */
    handleScroll() {
        // Optimisations de scroll si nécessaire
    }

    /**
     * Fonction utilitaire pour throttler
     */
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        }
    }

    /**
     * Ajoute des métadonnées pour PWA
     */
    addPWAMetadata() {
        // Ajoute les meta tags pour PWA
        const metaTags = [
            { name: 'mobile-web-app-capable', content: 'yes' },
            { name: 'apple-mobile-web-app-capable', content: 'yes' },
            { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
            { name: 'apple-mobile-web-app-title', content: '8455-BASS' },
            { name: 'theme-color', content: '#000000' }
        ];

        metaTags.forEach(tag => {
            const meta = document.createElement('meta');
            meta.name = tag.name;
            meta.content = tag.content;
            document.head.appendChild(meta);
        });
    }

    /**
     * Gère les changements d'orientation
     */
    handleOrientationChange() {
        // Recalcule les dimensions après changement d'orientation
        setTimeout(() => {
            if (window.Ihm_Manche && window.Ihm_Manche.updateDisplay) {
                window.Ihm_Manche.updateDisplay();
            }
        }, 300);
    }
}

// Initialise l'optimiseur mobile
const mobileOptimizer = new MobileOptimizer();

// Gère les changements d'orientation
window.addEventListener('orientationchange', () => {
    mobileOptimizer.handleOrientationChange();
});

// Export pour utilisation dans d'autres modules
window.MobileOptimizer = MobileOptimizer; 