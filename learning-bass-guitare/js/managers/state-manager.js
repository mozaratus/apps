/**
 * StateManager - Gestionnaire d'état centralisé
 * Résout les problèmes d'état dispersé et de synchronisation complexe
 */

class StateManager {
    constructor() {
        this.state = {
            // État de l'application
            app: {
                currentPage: 'listeExos_sec',
                isLoading: false,
                error: null
            },
            
            // État audio
            audio: {
                isActive: false,
                volume: 0.5,
                isMuted: false,
                currentNote: null,
                frequency: 0
            },
            
            // État des exercices
            exercise: {
                currentExercise: null,
                isPlaying: false,
                progress: 0,
                score: {
                    correct: 0,
                    incorrect: 0,
                    total: 0
                },
                currentStep: 0,
                totalSteps: 0
            },
            
            // État du manche
            manche: {
                selectedNote: null,
                highlightedNotes: [],
                opacity: 1,
                isVisible: true
            },
            
            // État de l'interface
            ui: {
                theme: 'default',
                language: 'fr',
                animations: true,
                soundEnabled: true
            }
        };
        
        this.subscribers = new Map();
        this.history = [];
        this.maxHistorySize = 50;
        
        console.log('🏗️ StateManager initialisé');
    }
    
    /**
     * Obtient une valeur d'état
     */
    get(path) {
        return this.getNestedValue(this.state, path);
    }
    
    /**
     * Définit une valeur d'état
     */
    set(path, value) {
        const oldValue = this.get(path);
        this.setNestedValue(this.state, path, value);
        
        // Sauvegarder dans l'historique
        this.saveToHistory(path, oldValue, value);
        
        // Notifier les subscribers
        this.notifySubscribers(path, oldValue, value);
        
        return value;
    }
    
    /**
     * Met à jour plusieurs valeurs d'état
     */
    update(updates) {
        const changes = [];
        
        Object.entries(updates).forEach(([path, value]) => {
            const oldValue = this.get(path);
            this.set(path, value);
            changes.push({ path, oldValue, newValue: value });
        });
        
        // Notifier les changements en lot
        this.notifyBatchChanges(changes);
        
        return changes;
    }
    
    /**
     * S'abonne aux changements d'état
     */
    subscribe(path, callback) {
        if (!this.subscribers.has(path)) {
            this.subscribers.set(path, new Set());
        }
        
        this.subscribers.get(path).add(callback);
        
        // Retourner une fonction pour se désabonner
        return () => {
            const callbacks = this.subscribers.get(path);
            if (callbacks) {
                callbacks.delete(callback);
            }
        };
    }
    
    /**
     * Se désabonne des changements d'état
     */
    unsubscribe(path, callback) {
        const callbacks = this.subscribers.get(path);
        if (callbacks) {
            callbacks.delete(callback);
        }
    }
    
    /**
     * Obtient une valeur imbriquée
     */
    getNestedValue(obj, path) {
        return path.split('.').reduce((current, key) => {
            return current && current[key] !== undefined ? current[key] : undefined;
        }, obj);
    }
    
    /**
     * Définit une valeur imbriquée
     */
    setNestedValue(obj, path, value) {
        const keys = path.split('.');
        const lastKey = keys.pop();
        const target = keys.reduce((current, key) => {
            if (!current[key]) {
                current[key] = {};
            }
            return current[key];
        }, obj);
        
        target[lastKey] = value;
    }
    
    /**
     * Sauvegarde dans l'historique
     */
    saveToHistory(path, oldValue, newValue) {
        this.history.push({
            timestamp: Date.now(),
            path,
            oldValue,
            newValue
        });
        
        // Limiter la taille de l'historique
        if (this.history.length > this.maxHistorySize) {
            this.history.shift();
        }
    }
    
    /**
     * Notifie les subscribers
     */
    notifySubscribers(path, oldValue, newValue) {
        const callbacks = this.subscribers.get(path);
        if (callbacks) {
            callbacks.forEach(callback => {
                try {
                    callback(newValue, oldValue, path);
                } catch (error) {
                    console.error('❌ Erreur dans subscriber:', error);
                }
            });
        }
    }
    
    /**
     * Notifie les changements en lot
     */
    notifyBatchChanges(changes) {
        changes.forEach(({ path, oldValue, newValue }) => {
            this.notifySubscribers(path, oldValue, newValue);
        });
    }
    
    /**
     * Annule la dernière action
     */
    undo() {
        if (this.history.length > 0) {
            const lastAction = this.history.pop();
            this.setNestedValue(this.state, lastAction.path, lastAction.oldValue);
            console.log(`↩️ Annulé: ${lastAction.path}`);
        }
    }
    
    /**
     * Obtient l'état complet
     */
    getState() {
        return JSON.parse(JSON.stringify(this.state));
    }
    
    /**
     * Définit l'état complet
     */
    setState(newState) {
        const oldState = this.getState();
        this.state = JSON.parse(JSON.stringify(newState));
        
        // Notifier tous les changements
        this.notifyStateChange(oldState, this.state);
    }
    
    /**
     * Notifie un changement d'état complet
     */
    notifyStateChange(oldState, newState) {
        const changes = this.getStateChanges(oldState, newState);
        changes.forEach(({ path, oldValue, newValue }) => {
            this.notifySubscribers(path, oldValue, newValue);
        });
    }
    
    /**
     * Obtient les changements entre deux états
     */
    getStateChanges(oldState, newState) {
        const changes = [];
        
        const compareObjects = (obj1, obj2, path = '') => {
            for (const key in obj1) {
                const currentPath = path ? `${path}.${key}` : key;
                
                if (!(key in obj2)) {
                    changes.push({ path: currentPath, oldValue: obj1[key], newValue: undefined });
                } else if (typeof obj1[key] === 'object' && obj1[key] !== null) {
                    compareObjects(obj1[key], obj2[key], currentPath);
                } else if (obj1[key] !== obj2[key]) {
                    changes.push({ path: currentPath, oldValue: obj1[key], newValue: obj2[key] });
                }
            }
            
            for (const key in obj2) {
                if (!(key in obj1)) {
                    const currentPath = path ? `${path}.${key}` : key;
                    changes.push({ path: currentPath, oldValue: undefined, newValue: obj2[key] });
                }
            }
        };
        
        compareObjects(oldState, newState);
        return changes;
    }
    
    /**
     * Sauvegarde l'état dans le localStorage
     */
    saveToStorage() {
        try {
            localStorage.setItem('bassGameState', JSON.stringify(this.state));
            console.log('💾 État sauvegardé dans le localStorage');
        } catch (error) {
            console.error('❌ Erreur lors de la sauvegarde:', error);
        }
    }
    
    /**
     * Charge l'état depuis le localStorage
     */
    loadFromStorage() {
        try {
            const savedState = localStorage.getItem('bassGameState');
            if (savedState) {
                this.setState(JSON.parse(savedState));
                console.log('📂 État chargé depuis le localStorage');
            }
        } catch (error) {
            console.error('❌ Erreur lors du chargement:', error);
        }
    }
    
    /**
     * Obtient les statistiques
     */
    getStats() {
        return {
            subscribers: this.subscribers.size,
            historySize: this.history.length,
            stateSize: JSON.stringify(this.state).length
        };
    }
    
    /**
     * Génère un rapport
     */
    generateReport() {
        const stats = this.getStats();
        
        console.log('\n📊 RAPPORT STATE MANAGER');
        console.log('========================');
        console.log(`📡 Subscribers actifs: ${stats.subscribers}`);
        console.log(`📜 Taille de l'historique: ${stats.historySize}`);
        console.log(`💾 Taille de l'état: ${stats.stateSize} bytes`);
        
        // État actuel
        console.log('\n🏗️ État actuel:');
        console.log(`   - Page courante: ${this.get('app.currentPage')}`);
        console.log(`   - Audio actif: ${this.get('audio.isActive')}`);
        console.log(`   - Exercice en cours: ${this.get('exercise.isPlaying')}`);
        console.log(`   - Note sélectionnée: ${this.get('manche.selectedNote')}`);
        
        // Subscribers
        if (this.subscribers.size > 0) {
            console.log('\n📡 Subscribers:');
            for (const [path, callbacks] of this.subscribers.entries()) {
                console.log(`   - ${path}: ${callbacks.size} callbacks`);
            }
        }
        
        console.log('\n💡 Commandes utiles:');
        console.log('- stateManager.get("audio.volume") : Obtenir le volume');
        console.log('- stateManager.set("audio.volume", 0.8) : Définir le volume');
        console.log('- stateManager.saveToStorage() : Sauvegarder l\'état');
        console.log('- stateManager.loadFromStorage() : Charger l\'état');
    }
}

// Instance globale
window.StateManager = new StateManager();

// Charger l'état depuis le localStorage au démarrage
window.StateManager.loadFromStorage();

// Sauvegarder automatiquement les changements
const originalSet = window.StateManager.set.bind(window.StateManager);
window.StateManager.set = function(path, value) {
    const result = originalSet(path, value);
    
    // Sauvegarder après un délai pour éviter trop de sauvegardes
    clearTimeout(window.StateManager.saveTimeout);
    window.StateManager.saveTimeout = setTimeout(() => {
        window.StateManager.saveToStorage();
    }, 1000);
    
    return result;
};

// Exposer les fonctions utilitaires
window.stateManager = {
    get: (path) => window.StateManager.get(path),
    set: (path, value) => window.StateManager.set(path, value),
    update: (updates) => window.StateManager.update(updates),
    subscribe: (path, callback) => window.StateManager.subscribe(path, callback),
    unsubscribe: (path, callback) => window.StateManager.unsubscribe(path, callback),
    getState: () => window.StateManager.getState(),
    setState: (state) => window.StateManager.setState(state),
    undo: () => window.StateManager.undo(),
    saveToStorage: () => window.StateManager.saveToStorage(),
    loadFromStorage: () => window.StateManager.loadFromStorage(),
    getStats: () => window.StateManager.getStats(),
    generateReport: () => window.StateManager.generateReport()
};

console.log('💡 Utilisez stateManager.generateReport() pour voir les statistiques');
console.log('💡 Utilisez stateManager.get("audio.volume") pour obtenir le volume'); 