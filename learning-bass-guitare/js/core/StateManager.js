/**
 * StateManager - Gestionnaire d'état centralisé
 * Remplace les variables globales dispersées par un système unifié
 * 
 * @author Learning Strings Team
 * @version 1.0.0
 */

class StateManager {
    constructor() {
        this.state = new Map();
        this.subscribers = new Map();
        this.debugMode = false;
        this.history = [];
        this.maxHistory = 50;
        
        // Initialiser l'état par défaut
        this.initializeDefaultState();
        
        console.log('✅ StateManager initialisé');
    }
    
    /**
     * Initialiser l'état par défaut de l'application
     */
    initializeDefaultState() {
        // État de l'application
        this.set('app.initialized', false);
        this.set('app.currentPage', 'accueil');
        this.set('app.debugMode', false);
        
        // État des exercices
        this.set('exercise.current', null);
        this.set('exercise.isPlaying', false);
        this.set('exercise.currentNote', 0);
        this.set('exercise.currentRepeat', 0);
        this.set('exercise.totalNotes', 0);
        this.set('exercise.totalRepeats', 0);
        
        // État de l'audio
        this.set('audio.initialized', false);
        this.set('audio.isRecording', false);
        this.set('audio.volume', 0.5);
        this.set('audio.metronomeVolume', 0.3);
        
        // État de l'interface
        this.set('ui.canvasReady', false);
        this.set('ui.mancheReady', false);
        this.set('ui.elementsVisible', true);
        
        // État des données
        this.set('data.exercisesLoaded', false);
        this.set('data.notesLoaded', false);
        this.set('data.configLoaded', false);
        
        console.log('✅ État par défaut initialisé');
    }
    
    /**
     * Définir une valeur dans l'état
     * @param {string} path - Chemin de la propriété (ex: 'exercise.current')
     * @param {*} value - Valeur à définir
     * @param {boolean} silent - Ne pas notifier les abonnés
     */
    set(path, value, silent = false) {
        const keys = path.split('.');
        let current = this.state;
        
        // Créer la structure si elle n'existe pas
        for (let i = 0; i < keys.length - 1; i++) {
            if (!current.has(keys[i])) {
                current.set(keys[i], new Map());
            }
            current = current.get(keys[i]);
        }
        
        // Sauvegarder l'ancienne valeur pour l'historique
        const oldValue = current.get(keys[keys.length - 1]);
        
        // Définir la nouvelle valeur
        current.set(keys[keys.length - 1], value);
        
        // Ajouter à l'historique
        this.addToHistory(path, oldValue, value);
        
        // Logger le changement
        if (this.debugMode) {
            console.log(`🔄 État modifié: ${path} =`, value, `(était: ${oldValue})`);
        }
        
        // Notifier les abonnés
        if (!silent) {
            this.notify(path, value, oldValue);
        }
    }
    
    /**
     * Obtenir une valeur de l'état
     * @param {string} path - Chemin de la propriété
     * @param {*} defaultValue - Valeur par défaut si non trouvée
     * @returns {*} Valeur de la propriété
     */
    get(path, defaultValue = undefined) {
        const keys = path.split('.');
        let current = this.state;
        
        for (const key of keys) {
            if (!current.has(key)) {
                return defaultValue;
            }
            current = current.get(key);
        }
        
        return current;
    }
    
    /**
     * Vérifier si une propriété existe
     * @param {string} path - Chemin de la propriété
     * @returns {boolean} True si la propriété existe
     */
    has(path) {
        const keys = path.split('.');
        let current = this.state;
        
        for (const key of keys) {
            if (!current.has(key)) {
                return false;
            }
            current = current.get(key);
        }
        
        return true;
    }
    
    /**
     * Supprimer une propriété
     * @param {string} path - Chemin de la propriété
     * @returns {boolean} True si supprimée
     */
    delete(path) {
        const keys = path.split('.');
        let current = this.state;
        
        for (let i = 0; i < keys.length - 1; i++) {
            if (!current.has(keys[i])) {
                return false;
            }
            current = current.get(keys[i]);
        }
        
        const deleted = current.delete(keys[keys.length - 1]);
        
        if (deleted && this.debugMode) {
            console.log(`🗑️ Propriété supprimée: ${path}`);
        }
        
        return deleted;
    }
    
    /**
     * S'abonner aux changements d'une propriété
     * @param {string} path - Chemin de la propriété
     * @param {Function} callback - Fonction à appeler
     * @returns {Function} Fonction pour se désabonner
     */
    subscribe(path, callback) {
        if (!this.subscribers.has(path)) {
            this.subscribers.set(path, []);
        }
        this.subscribers.get(path).push(callback);
        
        if (this.debugMode) {
            console.log(`📡 Abonnement ajouté pour: ${path}`);
        }
        
        // Retourner une fonction pour se désabonner
        return () => this.unsubscribe(path, callback);
    }
    
    /**
     * Se désabonner des changements d'une propriété
     * @param {string} path - Chemin de la propriété
     * @param {Function} callback - Fonction à retirer
     */
    unsubscribe(path, callback) {
        if (this.subscribers.has(path)) {
            const callbacks = this.subscribers.get(path);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
                
                if (this.debugMode) {
                    console.log(`📡 Abonnement retiré pour: ${path}`);
                }
            }
        }
    }
    
    /**
     * Notifier les abonnés d'un changement
     * @param {string} path - Chemin de la propriété
     * @param {*} newValue - Nouvelle valeur
     * @param {*} oldValue - Ancienne valeur
     */
    notify(path, newValue, oldValue) {
        if (this.subscribers.has(path)) {
            this.subscribers.get(path).forEach(callback => {
                try {
                    callback(newValue, oldValue, path);
                } catch (error) {
                    console.error(`❌ Erreur dans l'abonné ${path}:`, error);
                    if (window.ErrorHandler) {
                        window.ErrorHandler.handle(error, {
                            type: 'state_subscriber',
                            path: path,
                            callback: callback.toString().substring(0, 100) + '...'
                        });
                    }
                }
            });
        }
        
        // Émettre un événement global
        if (window.EventManager) {
            window.EventManager.emit(`state:${path}`, {
                newValue: newValue,
                oldValue: oldValue,
                path: path
            });
        }
    }
    
    /**
     * Ajouter un changement à l'historique
     * @param {string} path - Chemin de la propriété
     * @param {*} oldValue - Ancienne valeur
     * @param {*} newValue - Nouvelle valeur
     */
    addToHistory(path, oldValue, newValue) {
        this.history.push({
            path: path,
            oldValue: oldValue,
            newValue: newValue,
            timestamp: new Date().toISOString()
        });
        
        // Limiter la taille de l'historique
        if (this.history.length > this.maxHistory) {
            this.history.shift();
        }
    }
    
    /**
     * Obtenir l'historique des changements
     * @param {number} limit - Nombre maximum d'entrées
     * @returns {Array} Historique des changements
     */
    getHistory(limit = 10) {
        return this.history.slice(-limit);
    }
    
    /**
     * Activer le mode debug
     * @param {boolean} enabled - Activer ou désactiver le debug
     */
    setDebugMode(enabled) {
        this.debugMode = enabled;
        this.set('app.debugMode', enabled, true);
        console.log(`🔧 Mode debug StateManager: ${enabled ? 'activé' : 'désactivé'}`);
    }
    
    /**
     * Obtenir des statistiques sur l'état
     * @returns {Object} Statistiques de l'état
     */
    getStats() {
        const stats = {
            totalProperties: this.countProperties(this.state),
            totalSubscribers: 0,
            historySize: this.history.length,
            debugMode: this.debugMode
        };
        
        this.subscribers.forEach(callbacks => {
            stats.totalSubscribers += callbacks.length;
        });
        
        return stats;
    }
    
    /**
     * Compter le nombre de propriétés dans un Map
     * @param {Map} map - Map à compter
     * @returns {number} Nombre de propriétés
     */
    countProperties(map) {
        let count = 0;
        map.forEach(value => {
            if (value instanceof Map) {
                count += this.countProperties(value);
            } else {
                count++;
            }
        });
        return count;
    }
    
    /**
     * Exporter tout l'état (utile pour debug)
     * @returns {Object} État complet
     */
    export() {
        return this.mapToObject(this.state);
    }
    
    /**
     * Convertir un Map en objet
     * @param {Map} map - Map à convertir
     * @returns {Object} Objet résultant
     */
    mapToObject(map) {
        const obj = {};
        map.forEach((value, key) => {
            if (value instanceof Map) {
                obj[key] = this.mapToObject(value);
            } else {
                obj[key] = value;
            }
        });
        return obj;
    }
    
    /**
     * Réinitialiser l'état
     */
    reset() {
        this.state.clear();
        this.subscribers.clear();
        this.history = [];
        this.initializeDefaultState();
        console.log('🔄 État réinitialisé');
    }
}

// Créer l'instance globale
window.StateManager = new StateManager();

// Exposer des fonctions utilitaires globales
window.setState = (path, value) => StateManager.set(path, value);
window.getState = (path, defaultValue) => StateManager.get(path, defaultValue);
window.hasState = (path) => StateManager.has(path);
window.deleteState = (path) => StateManager.delete(path);
window.subscribeState = (path, callback) => StateManager.subscribe(path, callback);

console.log('✅ StateManager installé globalement'); 