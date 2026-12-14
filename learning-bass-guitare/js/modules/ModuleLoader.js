/**
 * Chargeur de modules
 * Gère le chargement et l'initialisation des modules dans l'ordre correct
 */
class ModuleLoader {
    constructor() {
        this.modules = new Map();
        this.loadedModules = new Set();
        this.dependencies = new Map();
        this.eventEmitter = new EventEmitter();
        
        // Configuration des modules et leurs dépendances
        this.moduleConfig = {
            EventEmitter: {
                dependencies: [],
                path: 'js/modules/EventEmitter.js'
            },
            AudioManager: {
                dependencies: ['EventEmitter'],
                path: 'js/modules/AudioManager.js'
            },
            ExerciseManager: {
                dependencies: ['EventEmitter'],
                path: 'js/modules/ExerciseManager.js'
            },
            UIManager: {
                dependencies: ['EventEmitter'],
                path: 'js/modules/UIManager.js'
            },
            BassGame: {
                dependencies: ['EventEmitter', 'AudioManager', 'ExerciseManager', 'UIManager'],
                path: 'js/modules/BassGame.js'
            }
        };
    }

    /**
     * Charge tous les modules nécessaires
     */
    async loadAllModules() {
        try {
            console.log('📦 Chargement des modules...');
            
            // Charger les modules dans l'ordre des dépendances
            await this.loadModulesInOrder();
            
            console.log('✅ Tous les modules chargés avec succès');
            
        } catch (error) {
            console.error('❌ Erreur lors du chargement des modules:', error);
            throw error;
        }
    }

    /**
     * Charge les modules dans l'ordre des dépendances
     */
    async loadModulesInOrder() {
        const moduleNames = Object.keys(this.moduleConfig);
        const loadedModules = new Set();
        
        while (loadedModules.size < moduleNames.length) {
            let loadedThisRound = false;
            
            for (const moduleName of moduleNames) {
                if (loadedModules.has(moduleName)) {
                    continue;
                }
                
                const config = this.moduleConfig[moduleName];
                const dependencies = config.dependencies || [];
                
                // Vérifier si toutes les dépendances sont chargées
                const allDependenciesLoaded = dependencies.every(dep => 
                    loadedModules.has(dep) || window[dep]
                );
                
                if (allDependenciesLoaded) {
                    await this.loadModule(moduleName);
                    loadedModules.add(moduleName);
                    loadedThisRound = true;
                }
            }
            
            if (!loadedThisRound) {
                throw new Error('Dépendances circulaires détectées dans les modules');
            }
        }
    }

    /**
     * Charge un module spécifique
     */
    async loadModule(moduleName) {
        try {
            const config = this.moduleConfig[moduleName];
            
            // Vérifier si le module est déjà chargé
            if (window[moduleName]) {
                console.log(`✅ Module ${moduleName} déjà chargé`);
                return;
            }
            
            // Charger le script
            await this.loadScript(config.path);
            
            // Attendre que le module soit disponible
            await this.waitForModule(moduleName);
            
            console.log(`✅ Module ${moduleName} chargé avec succès`);
            
        } catch (error) {
            console.error(`❌ Erreur lors du chargement du module ${moduleName}:`, error);
            throw error;
        }
    }

    /**
     * Charge un script JavaScript
     */
    loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.type = 'text/javascript';
            
            script.onload = () => resolve();
            script.onerror = () => reject(new Error(`Impossible de charger le script: ${src}`));
            
            document.head.appendChild(script);
        });
    }

    /**
     * Attend qu'un module soit disponible
     */
    waitForModule(moduleName, maxAttempts = 50) {
        return new Promise((resolve, reject) => {
            let attempts = 0;
            
            const checkModule = () => {
                attempts++;
                
                if (window[moduleName]) {
                    resolve();
                } else if (attempts >= maxAttempts) {
                    reject(new Error(`Module ${moduleName} non disponible après ${maxAttempts} tentatives`));
                } else {
                    setTimeout(checkModule, 100);
                }
            };
            
            checkModule();
        });
    }

    /**
     * Obtient une instance d'un module
     */
    getModule(moduleName) {
        if (!window[moduleName]) {
            throw new Error(`Module ${moduleName} non disponible`);
        }
        
        return window[moduleName];
    }

    /**
     * Crée une instance d'un module
     */
    createInstance(moduleName, ...args) {
        const ModuleClass = this.getModule(moduleName);
        return new ModuleClass(...args);
    }

    /**
     * Vérifie si tous les modules sont chargés
     */
    areAllModulesLoaded() {
        const requiredModules = Object.keys(this.moduleConfig);
        return requiredModules.every(moduleName => window[moduleName]);
    }

    /**
     * Obtient la liste des modules chargés
     */
    getLoadedModules() {
        return Object.keys(this.moduleConfig).filter(moduleName => window[moduleName]);
    }

    /**
     * Obtient la liste des modules manquants
     */
    getMissingModules() {
        return Object.keys(this.moduleConfig).filter(moduleName => !window[moduleName]);
    }

    /**
     * Nettoie les modules chargés
     */
    cleanup() {
        // Appeler destroy() sur les instances si disponible
        this.modules.forEach((instance, moduleName) => {
            if (instance && typeof instance.destroy === 'function') {
                try {
                    instance.destroy();
                } catch (error) {
                    console.warn(`Erreur lors du nettoyage du module ${moduleName}:`, error);
                }
            }
        });
        
        this.modules.clear();
        this.loadedModules.clear();
        this.eventEmitter.removeAllListeners();
    }
}

// Export pour utilisation dans d'autres modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ModuleLoader;
} else {
    window.ModuleLoader = ModuleLoader;
} 