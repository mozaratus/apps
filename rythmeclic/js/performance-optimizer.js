/**
 * Optimisations de performance pour mobile
 */

const SEUIL_LENT_MS = 12;

class PerformanceOptimizer {
    constructor() {
        this.isMobile = this.detectMobile();
        this.isLowEnd = this.detectLowEndDevice();
        this.init();
    }

    detectMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
               window.innerWidth <= 768;
    }

    detectLowEndDevice() {
        // Détection basique des appareils bas de gamme
        const memory = navigator.deviceMemory || 4; // GB
        const cores = navigator.hardwareConcurrency || 4;
        return memory < 2 || cores < 4;
    }

    init() {
        if (this.isMobile) {
            this.optimizeForMobile();
        }
        if (this.isLowEnd) {
            this.optimizeForLowEnd();
        }
        this.setupPerformanceMonitoring();
        this.mesurerVitesse();
    }

    optimizeForMobile() {
        // Réduire les animations CSS
        this.addMobileStyles();
        
        // Optimiser les timers
        this.optimizeTimers();
        
        // Réduire la fréquence des logs
        this.reduceLogging();
        
        // Optimiser les canvas
        this.optimizeCanvas();
    }

    optimizeForLowEnd() {
        // Désactiver les effets visuels complexes
        this.disableComplexEffects();
        
        // Réduire la qualité des animations
        this.reduceAnimationQuality();
        
        // Optimiser la mémoire
        this.optimizeMemory();
    }

    /**
     * Petit test de vitesse, une fois la page chargée : le téléphone dessine des ronds ombrés
     * pendant 60 ms au plus, deux fois (on garde le meilleur passage). Référence : environ 1 ms
     * par série sur un téléphone récent.
     */
    async mesurerVitesse() {
        if (document.readyState !== 'complete') {
            await new Promise((ok) => window.addEventListener('load', ok, { once: true }));
        }
        const pause = () => new Promise((ok) => setTimeout(ok, 300));
        const passage = () => {
            const toile = document.createElement('canvas');
            toile.width = toile.height = 200;
            const c = toile.getContext('2d', { willReadFrequently: true }); // calcul par le processeur
            const debut = performance.now();
            let series = 0;
            while (series < 10 && performance.now() - debut < 60) {
                c.shadowBlur = 15;
                c.shadowColor = '#000';
                for (let i = 0; i < 8; i++) {
                    c.beginPath();
                    c.arc(100, 100, 20 + i * 8, 0, 2 * Math.PI);
                    c.fill();
                }
                c.getImageData(0, 0, 1, 1); // oblige à terminer le dessin
                series++;
            }
            return (performance.now() - debut) / series;
        };
        await pause();
        const premier = passage();
        await pause();
        const ms = Math.min(premier, passage());
        const lent = ms > SEUIL_LENT_MS || this.isLowEnd;
        window.vitesseTelephone = { ms: Math.round(ms * 10) / 10, lent };
        document.documentElement.classList.toggle('telephone-lent', lent);
    }

    addMobileStyles() {
        const style = document.createElement('style');
        style.textContent = `
            /* Optimisations mobile */
            @media (max-width: 768px) {
                canvas {
                    image-rendering: -webkit-optimize-contrast;
                    image-rendering: crisp-edges;
                }
                
                /* Réduire les animations */
                .animated {
                    animation-duration: 0.3s !important;
                }
                
                /* Optimiser les transitions */
                * {
                    transition-duration: 0.2s !important;
                }
            }
        `;
        document.head.appendChild(style);
    }

    optimizeTimers() {
        // Optimiser setInterval pour mobile
        const originalSetInterval = window.setInterval;
        window.setInterval = (callback, delay, ...args) => {
            // Réduire la fréquence sur mobile pour économiser la batterie
            if (this.isMobile && delay < 100) {
                delay = Math.max(delay, 50);
            }
            return originalSetInterval(callback, delay, ...args);
        };
    }

    // L'APK tourne aussi sur « localhost », mais sans numéro de port
    isDevServer() {
        return window.location.port !== '';
    }

    reduceLogging() {
        // Réduire les logs en production sur mobile
        if (this.isMobile && !this.isDevServer()) {
            console.log = () => {};
            console.debug = () => {};
        }
    }

    optimizeCanvas() {
        // Optimiser les canvas pour mobile
        const canvases = document.querySelectorAll('canvas');
        canvases.forEach(canvas => {
            if (this.isMobile) {
                // Réduire la résolution sur mobile
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.imageSmoothingEnabled = false;
                }
            }
        });
    }

    disableComplexEffects() {
        const style = document.createElement('style');
        style.textContent = `
            /* Désactiver les effets complexes sur appareils bas de gamme */
            * {
                box-shadow: none !important;
                text-shadow: none !important;
                filter: none !important;
            }
            
            .leaderboard-item:hover {
                transform: none !important;
            }
        `;
        document.head.appendChild(style);
    }

    reduceAnimationQuality() {
        // Réduire la qualité des animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes editingPulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.8; }
            }
        `;
        document.head.appendChild(style);
    }

    optimizeMemory() {
        // Nettoyer la mémoire périodiquement
        setInterval(() => {
            if (window.gc) {
                window.gc();
            }
        }, 30000); // Toutes les 30 secondes
    }

    setupPerformanceMonitoring() {
        // Surveiller les performances
        if ('performance' in window) {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    const perfData = performance.getEntriesByType('navigation')[0];
                    if (perfData && perfData.loadEventEnd > 3000) {
                        console.warn('⚠️ Temps de chargement lent:', perfData.loadEventEnd + 'ms');
                    }
                }, 1000);
            });
        }
    }

    // Méthode pour nettoyer les ressources
    cleanup() {
        // Nettoyer les timers
        const highestTimeoutId = setTimeout(";");
        for (let i = 0; i < highestTimeoutId; i++) {
            clearTimeout(i);
        }
        
        const highestIntervalId = setInterval(";");
        for (let i = 0; i < highestIntervalId; i++) {
            clearInterval(i);
        }
    }
}

// Initialiser l'optimiseur
window.performanceOptimizer = new PerformanceOptimizer(); 