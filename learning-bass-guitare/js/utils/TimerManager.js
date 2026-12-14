/**
 * 🕐 TimerManager - Gestionnaire Centralisé des Timers
 * 
 * Problème résolu : Fuites mémoire causées par setInterval/setTimeout non nettoyés
 * Solution : Gestion centralisée avec nettoyage automatique
 * 
 * @author Learning Strings Team
 * @version 1.0.0
 */

class TimerManager {
    constructor() {
        this.timers = new Map();
        this.intervals = new Map();
        this.nextId = 1;
        this.isEnabled = true;
        
        // Gestion spéciale des timers critiques
        this.criticalTimers = new Set();
        this.criticalIntervals = new Set();
        
        // Configuration des timers critiques
        this.criticalPatterns = [
            'metronome', 'metro', 'rythm', 'rythme', 'pointeur', 'partoche',
            'delayBPMCroche', 'delayBPM', 'timerMetroId', 'pointeurTimerId'
        ];
        
        // Nettoyage automatique lors de la fermeture de la page
        window.addEventListener('beforeunload', () => {
            this.cleanupAll();
        });
        
        console.log('🕐 TimerManager initialisé avec gestion des timers critiques');
    }
    
    /**
     * Vérifie si un timer est critique (métronome, rythme)
     * @param {Function} callback - Fonction du timer
     * @param {string} name - Nom du timer
     * @returns {boolean} True si critique
     */
    isCriticalTimer(callback, name) {
        const callbackStr = callback.toString().toLowerCase();
        const nameStr = name.toLowerCase();
        
        return this.criticalPatterns.some(pattern => 
            callbackStr.includes(pattern) || nameStr.includes(pattern)
        );
    }
    
    /**
     * Crée un timer avec gestion automatique
     * @param {Function} callback - Fonction à exécuter
     * @param {number} delay - Délai en millisecondes
     * @param {string} name - Nom du timer pour le debug
     * @returns {number} ID du timer
     */
    setTimeout(callback, delay, name = 'unnamed') {
        if (!this.isEnabled) return null;
        
        const id = this.nextId++;
        const isCritical = this.isCriticalTimer(callback, name);
        
        // Utiliser la fonction originale pour éviter la récursion infinie
        const timerId = originalSetTimeout(() => {
            try {
                callback();
            } catch (error) {
                console.error(`❌ Erreur dans timer "${name}":`, error);
            } finally {
                this.timers.delete(id);
                if (isCritical) {
                    this.criticalTimers.delete(id);
                }
            }
        }, delay);
        
        this.timers.set(id, {
            timerId,
            name,
            type: 'timeout',
            createdAt: Date.now(),
            delay,
            isCritical
        });
        
        if (isCritical) {
            this.criticalTimers.add(id);
            console.log(`🎵 Timer CRITIQUE créé: "${name}" (ID: ${id}, délai: ${delay}ms)`);
        } else {
            console.log(`🕐 Timer créé: "${name}" (ID: ${id}, délai: ${delay}ms)`);
        }
        
        return id;
    }
    
    /**
     * Crée un interval avec gestion automatique
     * @param {Function} callback - Fonction à exécuter
     * @param {number} delay - Délai en millisecondes
     * @param {string} name - Nom de l'interval pour le debug
     * @returns {number} ID de l'interval
     */
    setInterval(callback, delay, name = 'unnamed') {
        if (!this.isEnabled) return null;
        
        const id = this.nextId++;
        const isCritical = this.isCriticalTimer(callback, name);
        
        // Utiliser la fonction originale pour éviter la récursion infinie
        const intervalId = originalSetInterval(() => {
            try {
                callback();
            } catch (error) {
                console.error(`❌ Erreur dans interval "${name}":`, error);
                // Ne pas arrêter automatiquement les timers critiques en cas d'erreur
                if (!isCritical) {
                    this.clearInterval(id);
                }
            }
        }, delay);
        
        this.intervals.set(id, {
            intervalId,
            name,
            type: 'interval',
            createdAt: Date.now(),
            delay,
            executionCount: 0,
            isCritical
        });
        
        if (isCritical) {
            this.criticalIntervals.add(id);
            console.log(`🎵 Interval CRITIQUE créé: "${name}" (ID: ${id}, délai: ${delay}ms)`);
        } else {
            console.log(`🕐 Interval créé: "${name}" (ID: ${id}, délai: ${delay}ms)`);
        }
        
        return id;
    }
    
    /**
     * Arrête un timer spécifique
     * @param {number} id - ID du timer
     */
    clearTimeout(id) {
        const timer = this.timers.get(id);
        if (timer) {
            originalClearTimeout(timer.timerId);
            this.timers.delete(id);
            if (timer.isCritical) {
                this.criticalTimers.delete(id);
                console.log(`🎵 Timer CRITIQUE arrêté: "${timer.name}" (ID: ${id})`);
            } else {
                console.log(`🕐 Timer arrêté: "${timer.name}" (ID: ${id})`);
            }
        }
    }
    
    /**
     * Arrête un interval spécifique
     * @param {number} id - ID de l'interval
     */
    clearInterval(id) {
        const interval = this.intervals.get(id);
        if (interval) {
            originalClearInterval(interval.intervalId);
            this.intervals.delete(id);
            if (interval.isCritical) {
                this.criticalIntervals.delete(id);
                console.log(`🎵 Interval CRITIQUE arrêté: "${interval.name}" (ID: ${id})`);
            } else {
                console.log(`🕐 Interval arrêté: "${interval.name}" (ID: ${id})`);
            }
        }
    }
    
    /**
     * Arrête tous les timers et intervals
     */
    cleanupAll() {
        console.log('🧹 Nettoyage de tous les timers...');
        
        // Nettoyer les timers
        this.timers.forEach((timer, id) => {
            originalClearTimeout(timer.timerId);
            console.log(`🕐 Timer nettoyé: "${timer.name}" (ID: ${id})`);
        });
        this.timers.clear();
        
        // Nettoyer les intervals
        this.intervals.forEach((interval, id) => {
            originalClearInterval(interval.intervalId);
            console.log(`🕐 Interval nettoyé: "${interval.name}" (ID: ${id})`);
        });
        this.intervals.clear();

        this.criticalTimers.clear();
        this.criticalIntervals.clear();
        
        console.log('✅ Nettoyage terminé');
    }
    
    /**
     * Arrête tous les timers/intervals par nom
     * @param {string} name - Nom des timers à arrêter
     */
    clearByName(name) {
        let count = 0;
        
        // Nettoyer les timers par nom
        this.timers.forEach((timer, id) => {
            if (timer.name === name) {
                originalClearTimeout(timer.timerId);
                this.timers.delete(id);
                if (timer.isCritical) {
                    this.criticalTimers.delete(id);
                }
                count++;
            }
        });
        
        // Nettoyer les intervals par nom
        this.intervals.forEach((interval, id) => {
            if (interval.name === name) {
                originalClearInterval(interval.intervalId);
                this.intervals.delete(id);
                if (interval.isCritical) {
                    this.criticalIntervals.delete(id);
                }
                count++;
            }
        });
        
        if (count > 0) {
            console.log(`🕐 ${count} timer(s) arrêté(s) avec le nom "${name}"`);
        }
    }
    
    /**
     * Obtient les statistiques des timers
     * @returns {Object} Statistiques
     */
    getStats() {
        const now = Date.now();
        
        const timerStats = Array.from(this.timers.values()).map(timer => ({
            name: timer.name,
            type: timer.type,
            age: now - timer.createdAt,
            delay: timer.delay,
            isCritical: timer.isCritical
        }));
        
        const intervalStats = Array.from(this.intervals.values()).map(interval => ({
            name: interval.name,
            type: interval.type,
            age: now - interval.createdAt,
            delay: interval.delay,
            executionCount: interval.executionCount,
            isCritical: interval.isCritical
        }));
        
        return {
            timers: {
                count: this.timers.size,
                critical: this.criticalTimers.size,
                items: timerStats
            },
            intervals: {
                count: this.intervals.size,
                critical: this.criticalIntervals.size,
                items: intervalStats
            },
            total: this.timers.size + this.intervals.size,
            criticalTotal: this.criticalTimers.size + this.criticalIntervals.size
        };
    }
    
    /**
     * Affiche les statistiques dans la console
     */
    logStats() {
        const stats = this.getStats();
        console.log('📊 Statistiques des timers:', stats);
        
        // Afficher spécifiquement les timers critiques
        if (stats.criticalTotal > 0) {
            console.log('🎵 Timers critiques actifs:');
            stats.timers.items.filter(t => t.isCritical).forEach(t => {
                console.log(`  - ${t.name} (${t.delay}ms)`);
            });
            stats.intervals.items.filter(i => i.isCritical).forEach(i => {
                console.log(`  - ${i.name} (${i.delay}ms)`);
            });
        }
    }
    
    /**
     * Active/désactive le TimerManager
     * @param {boolean} enabled - État d'activation
     */
    setEnabled(enabled) {
        this.isEnabled = enabled;
        console.log(`🕐 TimerManager ${enabled ? 'activé' : 'désactivé'}`);
    }
    
    /**
     * Obtient les timers critiques actifs
     * @returns {Array} Liste des timers critiques
     */
    getCriticalTimers() {
        const critical = [];
        
        this.timers.forEach((timer, id) => {
            if (timer.isCritical) {
                critical.push({
                    id,
                    name: timer.name,
                    type: 'timeout',
                    delay: timer.delay
                });
            }
        });
        
        this.intervals.forEach((interval, id) => {
            if (interval.isCritical) {
                critical.push({
                    id,
                    name: interval.name,
                    type: 'interval',
                    delay: interval.delay
                });
            }
        });
        
        return critical;
    }
}

// Instance globale du TimerManager
window.TimerManager = new TimerManager();

// Remplacer les fonctions globales pour intercepter les appels directs
const originalSetTimeout = window.setTimeout;
const originalSetInterval = window.setInterval;
const originalClearTimeout = window.clearTimeout;
const originalClearInterval = window.clearInterval;

// Intercepter setTimeout
window.setTimeout = function(callback, delay, ...args) {
    if (window.TimerManager && window.TimerManager.isEnabled) {
        // Essayer de détecter le nom de la fonction appelante
        const callerName = new Error().stack?.split('\n')[2]?.trim() || 'unknown';
        return window.TimerManager.setTimeout(callback, delay, callerName);
    }
    return originalSetTimeout(callback, delay, ...args);
};

// Intercepter setInterval
window.setInterval = function(callback, delay, ...args) {
    if (window.TimerManager && window.TimerManager.isEnabled) {
        const callerName = new Error().stack?.split('\n')[2]?.trim() || 'unknown';
        return window.TimerManager.setInterval(callback, delay, callerName);
    }
    return originalSetInterval(callback, delay, ...args);
};

// Intercepter clearTimeout
window.clearTimeout = function(id) {
    if (window.TimerManager && window.TimerManager.isEnabled) {
        window.TimerManager.clearTimeout(id);
        return;
    }
    originalClearTimeout(id);
};

// Intercepter clearInterval
window.clearInterval = function(id) {
    if (window.TimerManager && window.TimerManager.isEnabled) {
        window.TimerManager.clearInterval(id);
        return;
    }
    originalClearInterval(id);
};

// Fonctions utilitaires pour la migration
window.TimerUtils = {
    /**
     * Migre un timer existant vers le TimerManager
     * @param {number} oldId - Ancien ID du timer
     * @param {string} name - Nom du timer
     */
    migrateTimer: function(oldId, name) {
        if (window.TimerManager) {
            console.log(`🔄 Migration du timer "${name}" vers TimerManager`);
            // Le TimerManager gère automatiquement les nouveaux timers
        }
    },
    
    /**
     * Vérifie s'il y a des fuites de timers
     */
    checkForLeaks: function() {
        if (window.TimerManager) {
            const stats = window.TimerManager.getStats();
            if (stats.total > 20) {
                console.warn('⚠️ Nombre élevé de timers actifs:', stats.total);
                window.TimerManager.logStats();
            }
        }
    }
};

// Nettoyage automatique toutes les 30 secondes
window.TimerManager.setInterval(() => {
    window.TimerUtils.checkForLeaks();
}, 30000, 'leak-checker');

console.log('✅ TimerManager installé avec interception globale'); 