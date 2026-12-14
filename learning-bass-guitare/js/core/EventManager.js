/**
 * EventManager - Système d'événements centralisé
 * Gère la communication entre les modules de l'application
 * 
 * @author Learning Strings Team
 * @version 1.0.0
 */

class EventManager {
    constructor() {
        this.events = new Map();
        this.onceEvents = new Map();
        this.debugMode = false;
        
        console.log('✅ EventManager initialisé');
    }
    
    /**
     * Enregistrer un écouteur d'événement
     * @param {string} event - Nom de l'événement
     * @param {Function} callback - Fonction à exécuter
     */
    on(event, callback) {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }
        this.events.get(event).push(callback);
        
        if (this.debugMode) {
            console.log(`📡 Écouteur enregistré pour: ${event}`);
        }
    }
    
    /**
     * Enregistrer un écouteur d'événement qui ne s'exécute qu'une fois
     * @param {string} event - Nom de l'événement
     * @param {Function} callback - Fonction à exécuter
     */
    once(event, callback) {
        if (!this.onceEvents.has(event)) {
            this.onceEvents.set(event, []);
        }
        this.onceEvents.get(event).push(callback);
        
        if (this.debugMode) {
            console.log(`📡 Écouteur one-time enregistré pour: ${event}`);
        }
    }
    
    /**
     * Émettre un événement
     * @param {string} event - Nom de l'événement
     * @param {*} data - Données à passer aux écouteurs
     */
    emit(event, data) {
        if (this.debugMode) {
            console.log(`📤 Événement émis: ${event}`, data);
        }
        
        // Événements normaux
        if (this.events.has(event)) {
            this.events.get(event).forEach((callback, index) => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`❌ Erreur dans l'écouteur ${event}[${index}]:`, error);
                    this.handleError(error, event, callback);
                }
            });
        }
        
        // Événements one-time
        if (this.onceEvents.has(event)) {
            this.onceEvents.get(event).forEach((callback, index) => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`❌ Erreur dans l'écouteur one-time ${event}[${index}]:`, error);
                    this.handleError(error, event, callback);
                }
            });
            // Supprimer les événements one-time après exécution
            this.onceEvents.delete(event);
        }
    }
    
    /**
     * Supprimer un écouteur d'événement
     * @param {string} event - Nom de l'événement
     * @param {Function} callback - Fonction à supprimer
     */
    off(event, callback) {
        if (this.events.has(event)) {
            const callbacks = this.events.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
                if (this.debugMode) {
                    console.log(`📡 Écouteur supprimé pour: ${event}`);
                }
            }
        }
    }
    
    /**
     * Supprimer tous les écouteurs d'un événement
     * @param {string} event - Nom de l'événement
     */
    offAll(event) {
        if (this.events.has(event)) {
            this.events.delete(event);
            if (this.debugMode) {
                console.log(`📡 Tous les écouteurs supprimés pour: ${event}`);
            }
        }
        if (this.onceEvents.has(event)) {
            this.onceEvents.delete(event);
        }
    }
    
    /**
     * Activer le mode debug
     * @param {boolean} enabled - Activer ou désactiver le debug
     */
    setDebugMode(enabled) {
        this.debugMode = enabled;
        console.log(`🔧 Mode debug EventManager: ${enabled ? 'activé' : 'désactivé'}`);
    }
    
    /**
     * Gérer les erreurs dans les callbacks
     * @param {Error} error - Erreur à gérer
     * @param {string} event - Nom de l'événement
     * @param {Function} callback - Callback qui a causé l'erreur
     */
    handleError(error, event, callback) {
        // Émettre un événement d'erreur pour permettre la gestion globale
        this.emit('error:callback', {
            error: error,
            event: event,
            callback: callback.toString().substring(0, 100) + '...'
        });
    }
    
    /**
     * Obtenir des statistiques sur les événements
     * @returns {Object} Statistiques des événements
     */
    getStats() {
        const stats = {
            totalEvents: this.events.size,
            totalOnceEvents: this.onceEvents.size,
            totalListeners: 0,
            totalOnceListeners: 0
        };
        
        this.events.forEach(callbacks => {
            stats.totalListeners += callbacks.length;
        });
        
        this.onceEvents.forEach(callbacks => {
            stats.totalOnceListeners += callbacks.length;
        });
        
        return stats;
    }
    
    /**
     * Nettoyer tous les événements (utile pour les tests)
     */
    clear() {
        this.events.clear();
        this.onceEvents.clear();
        console.log('🧹 Tous les événements nettoyés');
    }
}

// Créer l'instance globale
window.EventManager = new EventManager();

// Exposer des fonctions utilitaires globales
window.on = (event, callback) => EventManager.on(event, callback);
window.once = (event, callback) => EventManager.once(event, callback);
window.emit = (event, data) => EventManager.emit(event, data);
window.off = (event, callback) => EventManager.off(event, callback);

console.log('✅ EventManager installé globalement'); 