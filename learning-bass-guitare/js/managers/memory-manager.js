/**
 * MemoryManager - Gestionnaire complet de la mémoire
 * Résout les problèmes de timers, event listeners, DOM queries et AudioContext
 */

class MemoryManager {
    constructor() {
        this.timers = new Map();
        this.eventListeners = new Map();
        this.domCache = new Map();
        this.audioContexts = new Set();
        this.observers = new Map();
        
        this.stats = {
            timersCreated: 0,
            timersCleared: 0,
            listenersAdded: 0,
            listenersRemoved: 0,
            domQueries: 0,
            domCacheHits: 0,
            audioContextsCreated: 0,
            audioContextsClosed: 0
        };
        
        this.config = {
            maxCacheSize: 100,
            autoCleanupInterval: 30000, // 30 secondes
            maxTimerAge: 5 * 60 * 1000, // 5 minutes
            enableLogging: true
        };
        
        this.init();
    }
    
    /**
     * Initialise le gestionnaire de mémoire
     */
    init() {
        // Intercepter les fonctions globales
        this.interceptGlobalFunctions();
        
        // Démarrer le nettoyage automatique
        this.startAutoCleanup();
        
        // Surveiller les fuites mémoire
        this.monitorMemoryLeaks();
        
        console.log('🧠 MemoryManager initialisé');
    }
    
    /**
     * Intercepte les fonctions globales pour le tracking
     */
    interceptGlobalFunctions() {
        // Intercepter setTimeout/setInterval
        const originalSetTimeout = window.setTimeout;
        const originalSetInterval = window.setInterval;
        const originalClearTimeout = window.clearTimeout;
        const originalClearInterval = window.clearInterval;
        
        window.setTimeout = (callback, delay, ...args) => {
            const id = originalSetTimeout.call(window, callback, delay, ...args);
            this.trackTimer(id, 'timeout', callback, delay, args);
            return id;
        };
        
        window.setInterval = (callback, delay, ...args) => {
            const id = originalSetInterval.call(window, callback, delay, ...args);
            this.trackTimer(id, 'interval', callback, delay, args);
            return id;
        };
        
        window.clearTimeout = (id) => {
            this.untrackTimer(id, 'timeout');
            return originalClearTimeout.call(window, id);
        };
        
        window.clearInterval = (id) => {
            this.untrackTimer(id, 'interval');
            return originalClearInterval.call(window, id);
        };
        
        // Intercepter addEventListener/removeEventListener
        const originalAddEventListener = EventTarget.prototype.addEventListener;
        const originalRemoveEventListener = EventTarget.prototype.removeEventListener;
        
        EventTarget.prototype.addEventListener = function(type, listener, options) {
            const id = this.memoryManager ? this.memoryManager.trackEventListener(this, type, listener, options) : null;
            return originalAddEventListener.call(this, type, listener, options);
        };
        
        EventTarget.prototype.removeEventListener = function(type, listener, options) {
            if (this.memoryManager) {
                this.memoryManager.untrackEventListener(this, type, listener);
            }
            return originalRemoveEventListener.call(this, type, listener, options);
        };
        
        // Intercepter document.querySelector
        const originalQuerySelector = document.querySelector;
        const originalQuerySelectorAll = document.querySelectorAll;
        
        document.querySelector = (selector) => {
            this.stats.domQueries++;
            return this.getCachedElement(selector) || originalQuerySelector.call(document, selector);
        };
        
        document.querySelectorAll = (selector) => {
            this.stats.domQueries++;
            return this.getCachedElements(selector) || originalQuerySelectorAll.call(document, selector);
        };
    }
    
    /**
     * Track un timer
     */
    trackTimer(id, type, callback, delay, args) {
        this.timers.set(id, {
            type,
            callback: callback.toString(),
            delay,
            args,
            createdAt: Date.now(),
            stack: new Error().stack
        });
        
        this.stats.timersCreated++;
        
        if (this.config.enableLogging) {
            console.log(`⏰ Timer créé [${type}]:`, { id, delay, callback: callback.toString().substring(0, 50) });
        }
    }
    
    /**
     * Untrack un timer
     */
    untrackTimer(id, type) {
        if (this.timers.has(id)) {
            this.timers.delete(id);
            this.stats.timersCleared++;
            
            if (this.config.enableLogging) {
                console.log(`⏰ Timer nettoyé [${type}]:`, id);
            }
        }
    }
    
    /**
     * Track un event listener
     */
    trackEventListener(element, type, listener, options) {
        const key = `${element.tagName || 'unknown'}_${type}_${listener.toString().hashCode()}`;
        
        this.eventListeners.set(key, {
            element: element.tagName || 'unknown',
            type,
            listener: listener.toString().substring(0, 50),
            addedAt: Date.now(),
            stack: new Error().stack
        });
        
        this.stats.listenersAdded++;
        
        if (this.config.enableLogging) {
            console.log(`👂 Event listener ajouté:`, { element: element.tagName, type, listener: listener.toString().substring(0, 50) });
        }
        
        return key;
    }
    
    /**
     * Untrack un event listener
     */
    untrackEventListener(element, type, listener) {
        const key = `${element.tagName || 'unknown'}_${type}_${listener.toString().hashCode()}`;
        
        if (this.eventListeners.has(key)) {
            this.eventListeners.delete(key);
            this.stats.listenersRemoved++;
            
            if (this.config.enableLogging) {
                console.log(`👂 Event listener supprimé:`, { element: element.tagName, type });
            }
        }
    }
    
    /**
     * Cache un élément DOM
     */
    getCachedElement(selector) {
        if (this.domCache.has(selector)) {
            this.stats.domCacheHits++;
            return this.domCache.get(selector);
        }
        
        const element = document.querySelector(selector);
        if (element) {
            this.domCache.set(selector, element);
            
            // Limiter la taille du cache
            if (this.domCache.size > this.config.maxCacheSize) {
                const firstKey = this.domCache.keys().next().value;
                this.domCache.delete(firstKey);
            }
        }
        
        return element;
    }
    
    /**
     * Cache plusieurs éléments DOM
     */
    getCachedElements(selector) {
        const cacheKey = `all:${selector}`;
        
        if (this.domCache.has(cacheKey)) {
            this.stats.domCacheHits++;
            return this.domCache.get(cacheKey);
        }
        
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
            this.domCache.set(cacheKey, elements);
        }
        
        return elements;
    }
    
    /**
     * Track un AudioContext
     */
    trackAudioContext(context) {
        this.audioContexts.add(context);
        this.stats.audioContextsCreated++;
        
        if (this.config.enableLogging) {
            console.log(`🎵 AudioContext créé:`, context);
        }
    }
    
    /**
     * Untrack un AudioContext
     */
    untrackAudioContext(context) {
        if (this.audioContexts.has(context)) {
            this.audioContexts.delete(context);
            this.stats.audioContextsClosed++;
            
            if (this.config.enableLogging) {
                console.log(`🎵 AudioContext fermé:`, context);
            }
        }
    }
    
    /**
     * Nettoie automatiquement les ressources
     */
    startAutoCleanup() {
        setInterval(() => {
            this.cleanup();
        }, this.config.autoCleanupInterval);
    }
    
    /**
     * Nettoie les ressources
     */
    cleanup() {
        const now = Date.now();
        let cleanedTimers = 0;
        let cleanedListeners = 0;
        
        // Nettoyer les timers anciens
        this.timers.forEach((timer, id) => {
            if (now - timer.createdAt > this.config.maxTimerAge) {
                if (timer.type === 'timeout') {
                    clearTimeout(id);
                } else {
                    clearInterval(id);
                }
                this.timers.delete(id);
                cleanedTimers++;
            }
        });
        
        // Nettoyer les event listeners suspects
        this.eventListeners.forEach((listener, key) => {
            if (now - listener.addedAt > this.config.maxTimerAge) {
                this.eventListeners.delete(key);
                cleanedListeners++;
            }
        });
        
        // Nettoyer le cache DOM
        this.cleanupDOMCache();
        
        if (cleanedTimers > 0 || cleanedListeners > 0) {
            console.log(`🧹 Nettoyage automatique: ${cleanedTimers} timers, ${cleanedListeners} listeners`);
        }
    }
    
    /**
     * Nettoie le cache DOM
     */
    cleanupDOMCache() {
        const now = Date.now();
        const maxCacheAge = 5 * 60 * 1000; // 5 minutes
        
        this.domCache.forEach((element, selector) => {
            // Vérifier si l'élément existe encore dans le DOM
            if (!document.contains(element)) {
                this.domCache.delete(selector);
            }
        });
    }
    
    /**
     * Surveille les fuites mémoire
     */
    monitorMemoryLeaks() {
        if (performance.memory) {
            setInterval(() => {
                const memory = performance.memory;
                const usage = (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100;
                
                if (usage > 80) {
                    console.warn(`⚠️ Utilisation mémoire élevée: ${usage.toFixed(1)}%`);
                    this.emergencyCleanup();
                }
            }, 10000); // Vérification toutes les 10 secondes
        }
    }
    
    /**
     * Nettoyage d'urgence
     */
    emergencyCleanup() {
        console.log('🚨 Nettoyage d\'urgence activé');
        
        // Nettoyer tous les timers
        this.timers.forEach((timer, id) => {
            if (timer.type === 'timeout') {
                clearTimeout(id);
            } else {
                clearInterval(id);
            }
        });
        this.timers.clear();
        
        // Fermer tous les AudioContext
        this.audioContexts.forEach(context => {
            try {
                context.close();
            } catch (error) {
                console.warn('Erreur lors de la fermeture AudioContext:', error);
            }
        });
        this.audioContexts.clear();
        
        // Vider le cache DOM
        this.domCache.clear();
        
        console.log('✅ Nettoyage d\'urgence terminé');
    }
    
    /**
     * Nettoie par contexte
     */
    cleanupByContext(context) {
        let cleaned = 0;
        
        // Nettoyer les timers par contexte
        this.timers.forEach((timer, id) => {
            if (timer.context === context) {
                if (timer.type === 'timeout') {
                    clearTimeout(id);
                } else {
                    clearInterval(id);
                }
                this.timers.delete(id);
                cleaned++;
            }
        });
        
        // Nettoyer les event listeners par contexte
        this.eventListeners.forEach((listener, key) => {
            if (listener.context === context) {
                this.eventListeners.delete(key);
                cleaned++;
            }
        });
        
        return cleaned;
    }
    
    /**
     * Obtient les statistiques
     */
    getStats() {
        return {
            ...this.stats,
            activeTimers: this.timers.size,
            activeListeners: this.eventListeners.size,
            cachedElements: this.domCache.size,
            activeAudioContexts: this.audioContexts.size,
            memoryUsage: performance.memory ? {
                used: this.formatBytes(performance.memory.usedJSHeapSize),
                total: this.formatBytes(performance.memory.totalJSHeapSize),
                limit: this.formatBytes(performance.memory.jsHeapSizeLimit),
                percentage: ((performance.memory.usedJSHeapSize / performance.memory.jsHeapSizeLimit) * 100).toFixed(1)
            } : null
        };
    }
    
    /**
     * Génère un rapport détaillé
     */
    generateReport() {
        const stats = this.getStats();
        
        console.log('\n📊 RAPPORT MEMORY MANAGER');
        console.log('========================');
        console.log(`⏰ Timers actifs: ${stats.activeTimers}`);
        console.log(`👂 Event listeners actifs: ${stats.activeListeners}`);
        console.log(`🏗️ Éléments en cache: ${stats.cachedElements}`);
        console.log(`🎵 AudioContexts actifs: ${stats.activeAudioContexts}`);
        
        if (stats.memoryUsage) {
            console.log(`🧠 Mémoire: ${stats.memoryUsage.used} / ${stats.memoryUsage.limit} (${stats.memoryUsage.percentage}%)`);
        }
        
        console.log(`📈 Requêtes DOM: ${stats.domQueries} (cache hits: ${stats.domCacheHits})`);
        console.log(`🔄 Timers créés/nettoyés: ${stats.timersCreated}/${stats.timersCleared}`);
        console.log(`👂 Listeners ajoutés/supprimés: ${stats.listenersAdded}/${stats.listenersRemoved}`);
        
        // Détails des timers actifs
        if (this.timers.size > 0) {
            console.log('\n⏰ Timers actifs:');
            this.timers.forEach((timer, id) => {
                console.log(`  - ${id}: ${timer.type} (${timer.delay}ms) - ${timer.callback.substring(0, 50)}...`);
            });
        }
        
        // Détails des event listeners actifs
        if (this.eventListeners.size > 0) {
            console.log('\n👂 Event listeners actifs:');
            this.eventListeners.forEach((listener, key) => {
                console.log(`  - ${listener.element}: ${listener.type} - ${listener.listener}...`);
            });
        }
    }
    
    /**
     * Formatage des bytes
     */
    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    /**
     * Nettoie toutes les ressources
     */
    destroy() {
        // Nettoyer tous les timers
        this.timers.forEach((timer, id) => {
            if (timer.type === 'timeout') {
                clearTimeout(id);
            } else {
                clearInterval(id);
            }
        });
        this.timers.clear();
        
        // Fermer tous les AudioContext
        this.audioContexts.forEach(context => {
            try {
                context.close();
            } catch (error) {
                console.warn('Erreur lors de la fermeture AudioContext:', error);
            }
        });
        this.audioContexts.clear();
        
        // Vider les caches
        this.eventListeners.clear();
        this.domCache.clear();
        this.observers.clear();
        
        console.log('🧠 MemoryManager détruit');
    }
}

// Extension pour calculer le hash d'une string
String.prototype.hashCode = function() {
    let hash = 0;
    if (this.length === 0) return hash;
    for (let i = 0; i < this.length; i++) {
        const char = this.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return hash;
};

// Instance globale
window.MemoryManager = new MemoryManager();

// Exposer les fonctions utilitaires
window.memoryManager = {
    getStats: () => window.MemoryManager.getStats(),
    generateReport: () => window.MemoryManager.generateReport(),
    cleanup: () => window.MemoryManager.cleanup(),
    emergencyCleanup: () => window.MemoryManager.emergencyCleanup(),
    destroy: () => window.MemoryManager.destroy()
}; 