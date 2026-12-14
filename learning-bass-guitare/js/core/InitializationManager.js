/**
 * InitializationManager - Gestionnaire d'initialisation centralisé
 * Contrôle l'ordre de chargement et l'initialisation des modules
 * 
 * @author Learning Strings Team
 * @version 1.0.0
 */

class InitializationManager {
    constructor() {
        this.modules = new Map();
        this.dependencies = new Map();
        this.initializationOrder = [];
        this.initializedModules = new Set();
        this.failedModules = new Set();
        this.debugMode = false;
        
        // Ordre d'initialisation par défaut
        this.defaultOrder = [
            'core',           // Systèmes de base (EventManager, StateManager, ErrorHandler)
            'utils',          // Utilitaires (TimerManager, ImageManager)
            'data',           // Données (exercices, notes, configuration)
            'audio',          // Système audio
            'ui',             // Interface utilisateur
            'navigation',     // Navigation
            'app'             // Application principale
        ];
        
        console.log('✅ InitializationManager initialisé');
    }
    
    /**
     * Enregistrer un module
     * @param {string} name - Nom du module
     * @param {Object} module - Instance du module
     * @param {Array} dependencies - Dépendances du module
     */
    registerModule(name, module, dependencies = []) {
        this.modules.set(name, module);
        this.dependencies.set(name, dependencies);
        
        if (this.debugMode) {
            console.log(`📦 Module enregistré: ${name} (dépendances: ${dependencies.join(', ')})`);
        }
    }
    
    /**
     * Initialiser l'application
     */
    async initialize() {
        console.log('🚀 Démarrage de l\'initialisation de l\'application...');
        
        try {
            // 1. Attendre que le DOM soit prêt
            await this.waitForDOM();
            console.log('✅ DOM prêt');
            
            // 2. Calculer l'ordre d'initialisation
            this.calculateInitializationOrder();
            
            // 3. Initialiser les modules dans l'ordre
            await this.initializeModules();
            
            // 4. Marquer l'application comme initialisée
            this.markAppAsInitialized();
            
            console.log('🎉 Initialisation de l\'application terminée avec succès');
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, {
                    type: 'initialization',
                    phase: 'main'
                });
            }
            throw error;
        }
    }
    
    /**
     * Attendre que le DOM soit prêt
     * @returns {Promise} Promise résolue quand le DOM est prêt
     */
    async waitForDOM() {
        return new Promise((resolve) => {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', resolve);
            } else {
                resolve();
            }
        });
    }
    
    /**
     * Calculer l'ordre d'initialisation basé sur les dépendances
     */
    calculateInitializationOrder() {
        this.initializationOrder = [];
        const visited = new Set();
        const temp = new Set();
        
        // Fonction de tri topologique
        const visit = (moduleName) => {
            if (temp.has(moduleName)) {
                throw new Error(`Dépendance circulaire détectée: ${moduleName}`);
            }
            
            if (visited.has(moduleName)) {
                return;
            }
            
            temp.add(moduleName);
            
            const dependencies = this.dependencies.get(moduleName) || [];
            for (const dep of dependencies) {
                if (this.modules.has(dep)) {
                    visit(dep);
                }
            }
            
            temp.delete(moduleName);
            visited.add(moduleName);
            this.initializationOrder.push(moduleName);
        };
        
        // Visiter tous les modules
        for (const moduleName of this.modules.keys()) {
            if (!visited.has(moduleName)) {
                visit(moduleName);
            }
        }
        
        if (this.debugMode) {
            console.log('📋 Ordre d\'initialisation:', this.initializationOrder);
        }
    }
    
    /**
     * Initialiser tous les modules dans l'ordre calculé
     */
    async initializeModules() {
        for (const moduleName of this.initializationOrder) {
            await this.initializeModule(moduleName);
        }
    }
    
    /**
     * Initialiser un module spécifique
     * @param {string} moduleName - Nom du module
     */
    async initializeModule(moduleName) {
        const module = this.modules.get(moduleName);
        
        if (!module) {
            console.warn(`⚠️ Module non trouvé: ${moduleName}`);
            return;
        }
        
        if (this.initializedModules.has(moduleName)) {
            if (this.debugMode) {
                console.log(`⏭️ Module déjà initialisé: ${moduleName}`);
            }
            return;
        }
        
        try {
            console.log(`🔄 Initialisation du module: ${moduleName}`);
            
            // Vérifier les dépendances
            const dependencies = this.dependencies.get(moduleName) || [];
            for (const dep of dependencies) {
                if (!this.initializedModules.has(dep)) {
                    throw new Error(`Dépendance non initialisée: ${dep} pour ${moduleName}`);
                }
            }
            
            // Initialiser le module
            if (typeof module.initialize === 'function') {
                await module.initialize();
            } else if (typeof module.init === 'function') {
                await module.init();
            } else {
                console.warn(`⚠️ Module ${moduleName} n'a pas de méthode d'initialisation`);
            }
            
            this.initializedModules.add(moduleName);
            console.log(`✅ Module initialisé: ${moduleName}`);
            
            // Émettre un événement
            if (window.EventManager) {
                window.EventManager.emit(`module:initialized`, {
                    module: moduleName,
                    timestamp: new Date().toISOString()
                });
            }
            
        } catch (error) {
            console.error(`❌ Erreur lors de l'initialisation du module ${moduleName}:`, error);
            this.failedModules.add(moduleName);
            
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, {
                    type: 'module_initialization',
                    module: moduleName
                });
            }
            
            // Continuer avec les autres modules
            throw error;
        }
    }
    
    /**
     * Marquer l'application comme initialisée
     */
    markAppAsInitialized() {
        if (window.StateManager) {
            window.StateManager.set('app.initialized', true);
        }
        
        if (window.EventManager) {
            window.EventManager.emit('app:initialized', {
                timestamp: new Date().toISOString(),
                initializedModules: Array.from(this.initializedModules),
                failedModules: Array.from(this.failedModules)
            });
        }
    }
    
    /**
     * Vérifier si un module est initialisé
     * @param {string} moduleName - Nom du module
     * @returns {boolean} True si le module est initialisé
     */
    isModuleInitialized(moduleName) {
        return this.initializedModules.has(moduleName);
    }
    
    /**
     * Vérifier si tous les modules sont initialisés
     * @returns {boolean} True si tous les modules sont initialisés
     */
    areAllModulesInitialized() {
        return this.failedModules.size === 0 && 
               this.initializedModules.size === this.modules.size;
    }
    
    /**
     * Obtenir le statut d'initialisation
     * @returns {Object} Statut d'initialisation
     */
    getInitializationStatus() {
        return {
            totalModules: this.modules.size,
            initializedModules: Array.from(this.initializedModules),
            failedModules: Array.from(this.failedModules),
            pendingModules: this.initializationOrder.filter(
                module => !this.initializedModules.has(module) && !this.failedModules.has(module)
            ),
            allInitialized: this.areAllModulesInitialized()
        };
    }
    
    /**
     * Réinitialiser un module
     * @param {string} moduleName - Nom du module
     */
    async reinitializeModule(moduleName) {
        if (this.initializedModules.has(moduleName)) {
            this.initializedModules.delete(moduleName);
        }
        
        if (this.failedModules.has(moduleName)) {
            this.failedModules.delete(moduleName);
        }
        
        await this.initializeModule(moduleName);
    }
    
    /**
     * Activer le mode debug
     * @param {boolean} enabled - Activer ou désactiver le debug
     */
    setDebugMode(enabled) {
        this.debugMode = enabled;
        console.log(`🔧 Mode debug InitializationManager: ${enabled ? 'activé' : 'désactivé'}`);
    }
    
    /**
     * Obtenir des statistiques sur l'initialisation
     * @returns {Object} Statistiques d'initialisation
     */
    getStats() {
        return {
            totalModules: this.modules.size,
            initializedModules: this.initializedModules.size,
            failedModules: this.failedModules.size,
            successRate: this.modules.size > 0 ? 
                (this.initializedModules.size / this.modules.size) * 100 : 0,
            initializationOrder: this.initializationOrder,
            debugMode: this.debugMode
        };
    }
    
    /**
     * Nettoyer l'état d'initialisation
     */
    reset() {
        this.initializedModules.clear();
        this.failedModules.clear();
        console.log('🔄 État d\'initialisation réinitialisé');
    }
}

// Créer l'instance globale
window.InitializationManager = new InitializationManager();

// Fonction utilitaire pour enregistrer un module
window.registerModule = (name, module, dependencies) => {
    InitializationManager.registerModule(name, module, dependencies);
};

// Fonction utilitaire pour initialiser l'application
window.initializeApp = () => InitializationManager.initialize();

console.log('✅ InitializationManager installé globalement'); 