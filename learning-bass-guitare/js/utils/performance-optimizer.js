/**
 * 🚀 Performance Optimizer - LearningStrings
 * Optimisations pour améliorer les performances de l'application
 */

class PerformanceOptimizer {
    constructor() {
        this.isActive = false;
        this.optimizations = new Map();
        this.memoryUsage = {
            start: 0,
            current: 0,
            peak: 0
        };
    }

    /**
     * Initialise l'optimiseur de performances
     */
    init() {
        if (this.isActive) return;
        
        this.isActive = true;
        this.startMemoryTracking();
        this.applyOptimizations();
        
        LogManager.debug('🚀 Performance Optimizer initialisé');
    }

    /**
     * Applique les optimisations principales
     */
    applyOptimizations() {
        // 1. Optimisation des animations
        this.optimizeAnimations();
        
        // 2. Optimisation des événements
        this.optimizeEventHandlers();
        
        // 3. Optimisation du canvas
        this.optimizeCanvas();
        
        // 4. Optimisation de la mémoire
        this.optimizeMemory();
        
        // 5. Optimisation audio
        this.optimizeAudio();
    }

    /**
     * Optimise les animations pour de meilleures performances
     */
    optimizeAnimations() {
        // Utiliser requestAnimationFrame pour les animations
        if (typeof window.requestAnimationFrame !== 'undefined') {
            this.optimizations.set('animations', 'requestAnimationFrame');
        }

        // Réduire les animations sur les appareils lents
        if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) {
            document.body.classList.add('reduced-motion');
        }
    }

    /**
     * Optimise les gestionnaires d'événements
     */
    optimizeEventHandlers() {
        // Debouncing pour les événements fréquents
        this.debounce = this.createDebounce(100);
        
        // Throttling pour les événements de scroll/resize
        this.throttle = this.createThrottle(16); // ~60fps
    }

    /**
     * Optimise le rendu canvas
     */
    optimizeCanvas() {
        const canvases = document.querySelectorAll('canvas');
        canvases.forEach(canvas => {
            // Optimiser la résolution du canvas
            const ctx = canvas.getContext('2d');
            if (ctx) {
                const dpr = window.devicePixelRatio || 1;
                const rect = canvas.getBoundingClientRect();
                
                canvas.width = rect.width * dpr;
                canvas.height = rect.height * dpr;
                ctx.scale(dpr, dpr);
            }
        });
    }

    /**
     * Optimise l'utilisation mémoire
     */
    optimizeMemory() {
        // Nettoyage périodique de la mémoire
        setInterval(() => {
            this.cleanupMemory();
        }, 30000); // Toutes les 30 secondes
    }

    /**
     * Optimise les performances audio
     */
    optimizeAudio() {
        // Réduire la taille du buffer audio sur les appareils lents
        if (typeof AudioIN !== 'undefined' && navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) {
            AudioIN.BUFF_SIZE_Hz = 8192; // Réduire de 16384 à 8192
            LogManager.debug('🎵 Buffer audio optimisé pour appareil lent');
        }
    }

    /**
     * Crée une fonction debounce
     */
    createDebounce(delay) {
        let timeoutId;
        return function(func) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(func, delay);
        };
    }

    /**
     * Crée une fonction throttle
     */
    createThrottle(delay) {
        let lastCall = 0;
        return function(func) {
            const now = Date.now();
            if (now - lastCall >= delay) {
                lastCall = now;
                func();
            }
        };
    }

    /**
     * Nettoie la mémoire
     */
    cleanupMemory() {
        // Forcer le garbage collection si disponible
        if (window.gc) {
            window.gc();
        }

        // Nettoyer les timers inutilisés
        this.cleanupTimers();

        // Vérifier l'utilisation mémoire
        this.checkMemoryUsage();
    }

    /**
     * Nettoie les timers inutilisés
     */
    cleanupTimers() {
        // Cette fonction peut être étendue pour nettoyer les timers spécifiques
        LogManager.debug('🧹 Nettoyage des timers effectué');
    }

    /**
     * Vérifie l'utilisation mémoire
     */
    checkMemoryUsage() {
        if (performance.memory) {
            const memory = performance.memory;
            this.memoryUsage.current = memory.usedJSHeapSize;
            this.memoryUsage.peak = Math.max(this.memoryUsage.peak, memory.usedJSHeapSize);
            
            // Alerte si utilisation mémoire élevée
            if (memory.usedJSHeapSize > memory.jsHeapSizeLimit * 0.8) {
                LogManager.warn('⚠️ Utilisation mémoire élevée détectée');
                this.forceCleanup();
            }
        }
    }

    /**
     * Force un nettoyage complet
     */
    forceCleanup() {
        // Nettoyer les caches
        if ('caches' in window) {
            caches.keys().then(names => {
                names.forEach(name => {
                    caches.delete(name);
                });
            });
        }

        // Vider les logs si trop nombreux
        if (typeof LogManager !== 'undefined' && LogManager.getLogCount() > 1000) {
            LogManager.clear();
        }
    }

    /**
     * Démarre le suivi mémoire
     */
    startMemoryTracking() {
        if (performance.memory) {
            this.memoryUsage.start = performance.memory.usedJSHeapSize;
            
            // Suivi périodique
            setInterval(() => {
                this.checkMemoryUsage();
            }, 10000); // Toutes les 10 secondes
        }
    }

    /**
     * Retourne les statistiques de performance
     */
    getStats() {
        return {
            isActive: this.isActive,
            optimizations: Array.from(this.optimizations.entries()),
            memoryUsage: this.memoryUsage,
            deviceInfo: {
                cores: navigator.hardwareConcurrency || 'unknown',
                memory: performance.memory ? {
                    used: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024) + 'MB',
                    total: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024) + 'MB',
                    limit: Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024) + 'MB'
                } : 'unavailable'
            }
        };
    }

    /**
     * Désactive l'optimiseur
     */
    disable() {
        this.isActive = false;
        LogManager.debug('🚀 Performance Optimizer désactivé');
    }
}

// Instance globale
window.PerformanceOptimizer = new PerformanceOptimizer();

// Initialisation automatique
document.addEventListener('DOMContentLoaded', () => {
    window.PerformanceOptimizer.init();
});

// Fonction globale pour accéder aux stats
window.getPerformanceStats = () => {
    return window.PerformanceOptimizer.getStats();
}; 