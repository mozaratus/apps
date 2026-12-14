/**
 * Gestionnaire d'événements simple pour la communication entre modules
 */
class EventEmitter {
    constructor() {
        this.events = new Map();
    }

    /**
     * Ajoute un écouteur d'événement
     */
    on(event, callback) {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }
        this.events.get(event).push(callback);
    }

    /**
     * Supprime un écouteur d'événement
     */
    off(event, callback) {
        if (!this.events.has(event)) {
            return;
        }
        
        const callbacks = this.events.get(event);
        const index = callbacks.indexOf(callback);
        if (index > -1) {
            callbacks.splice(index, 1);
        }
    }

    /**
     * Émet un événement
     */
    emit(event, data) {
        if (!this.events.has(event)) {
            return;
        }
        
        const callbacks = this.events.get(event);
        callbacks.forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`Erreur dans l'écouteur d'événement ${event}:`, error);
            }
        });
    }

    /**
     * Supprime tous les écouteurs d'un événement
     */
    removeAllListeners(event) {
        if (event) {
            this.events.delete(event);
        } else {
            this.events.clear();
        }
    }

    /**
     * Retourne le nombre d'écouteurs pour un événement
     */
    listenerCount(event) {
        if (!this.events.has(event)) {
            return 0;
        }
        return this.events.get(event).length;
    }
}

// Export pour utilisation dans d'autres modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EventEmitter;
} else {
    window.EventEmitter = EventEmitter;
} 