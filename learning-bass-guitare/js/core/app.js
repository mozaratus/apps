/**
 * App - Point d'entrée principal de l'application
 * Utilise la nouvelle architecture modulaire
 * 
 * @author Learning Strings Team
 * @version 1.0.0
 */

class App {
    constructor() {
        this.isInitialized = false;
        this.debugMode = false;
        
        console.log('🎵 Learning Strings - Nouvelle Architecture');
        console.log('📋 Version: 1.0.0');
        console.log('🏗️ Architecture: Modulaire avec EventManager, StateManager, ErrorHandler');
        
        // Attendre que tous les scripts soient chargés avant d'initialiser
        this.waitForScriptsAndInit();
    }
    
    /**
     * Attendre que tous les scripts soient chargés puis initialiser
     */
    async waitForScriptsAndInit() {
        // Attendre que le DOM soit prêt
        if (document.readyState === 'loading') {
            await new Promise(resolve => {
                document.addEventListener('DOMContentLoaded', resolve);
            });
        }
        
        // Attendre un peu pour que tous les scripts soient chargés
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Vérifier que les modules de base sont disponibles
        if (!window.EventManager || !window.ErrorHandler || !window.StateManager || !window.InitializationManager) {
            console.warn('⚠️ Modules de base non encore disponibles, attente...');
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        // Initialiser l'application
        await this.init();
    }
    
    /**
     * Initialiser l'application
     */
    async init() {
        try {
            console.log('🚀 Initialisation de l\'application...');
            
            // 1. Configurer le mode debug
            this.setupDebugMode();
            
            // 2. Enregistrer les modules existants
            this.registerExistingModules();
            
            // 3. Initialiser l'application via InitializationManager
            if (window.InitializationManager) {
                await window.InitializationManager.initialize();
            } else {
                console.warn('⚠️ InitializationManager non disponible, initialisation simplifiée');
            }
            
            // 4. Marquer comme initialisé
            this.isInitialized = true;
            
            // 5. Émettre l'événement de démarrage
            if (window.EventManager) {
                window.EventManager.emit('app:started', {
                    timestamp: new Date().toISOString(),
                    version: '1.0.0'
                });
            }
            
            console.log('🎉 Application initialisée avec succès');
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation de l\'application:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, {
                    type: 'app_initialization',
                    phase: 'main'
                });
            }
        }
    }
    
    /**
     * Configurer le mode debug
     */
    setupDebugMode() {
        // Activer le debug si demandé via URL ou localStorage
        const urlParams = new URLSearchParams(window.location.search);
        const debugFromUrl = urlParams.get('debug');
        const debugFromStorage = localStorage.getItem('learningStrings_debug');
        
        this.debugMode = debugFromUrl === 'true' || debugFromStorage === 'true';
        
        if (this.debugMode) {
            console.log('🔧 Mode debug activé');
            
            // Activer le debug dans tous les gestionnaires
            if (window.EventManager) {
                window.EventManager.setDebugMode(true);
            }
            if (window.ErrorHandler) {
                window.ErrorHandler.setDebugMode(true);
            }
            if (window.StateManager) {
                window.StateManager.setDebugMode(true);
            }
            if (window.InitializationManager) {
                window.InitializationManager.setDebugMode(true);
            }
            
            // Sauvegarder la préférence
            localStorage.setItem('learningStrings_debug', 'true');
        }
    }
    
    /**
     * Enregistrer les modules existants dans le nouveau système
     */
    registerExistingModules() {
        console.log('📦 Enregistrement des modules existants...');
        
        // Vérifier que InitializationManager est disponible
        if (!window.InitializationManager || typeof window.InitializationManager.registerModule !== 'function') {
            console.error('❌ InitializationManager non disponible ou non initialisé');
            return;
        }
        
        // Module Core (déjà chargé)
        if (window.EventManager && window.ErrorHandler && window.StateManager) {
            window.InitializationManager.registerModule('core', {
                name: 'core',
                initialize: async () => {
                    console.log('✅ Module core déjà initialisé');
                }
            }, []);
        }
        
        // Module Utils
        if (window.TimerManager) {
            window.InitializationManager.registerModule('utils', {
                name: 'utils',
                initialize: async () => {
                    console.log('✅ Module utils initialisé');
                    // TimerManager est déjà initialisé
                }
            }, ['core']);
        }
        
        // Module Audio (existant)
        if (window.AudioManager) {
            window.InitializationManager.registerModule('audio', {
                name: 'audio',
                initialize: async () => {
                    console.log('🔄 Initialisation du module audio...');
                    // L'audio sera initialisé plus tard
                }
            }, ['core', 'utils']);
        }
        
        // Module UI (existant)
        if (window.Ihm_Manche || window.Ihm_exo || window.CanvasManager) {
            window.InitializationManager.registerModule('ui', {
                name: 'ui',
                initialize: async () => {
                    console.log('🔄 Initialisation du module UI...');
                    // Initialiser CanvasManager si disponible
                    if (window.CanvasManager && typeof window.CanvasManager.initialize === 'function') {
                        console.log('🎨 Initialisation de CanvasManager...');
                        await window.CanvasManager.initialize();
                    }
                    // L'UI sera initialisée plus tard
                }
            }, ['core', 'utils']);
        }
        
        // Module Navigation (existant)
        if (window.simpleNavigation || window.SimpleNavigation) {
            window.InitializationManager.registerModule('navigation', {
                name: 'navigation',
                initialize: async () => {
                    console.log('🔄 Initialisation du module navigation...');
                    // La navigation sera initialisée plus tard
                }
            }, ['core', 'utils']);
        }
        
        // Module App principal
        window.InitializationManager.registerModule('app', {
            name: 'app',
            initialize: async () => {
                console.log('🔄 Initialisation du module app principal...');
                // L'application principale sera initialisée en dernier
            }
        }, ['core', 'utils', 'audio', 'ui', 'navigation']);
        
        console.log('✅ Modules enregistrés');
    }
    
    /**
     * Obtenir le statut de l'application
     * @returns {Object} Statut de l'application
     */
    getStatus() {
        return {
            isInitialized: this.isInitialized,
            debugMode: this.debugMode,
            version: '1.0.0',
            architecture: 'modular',
            modules: window.InitializationManager ? window.InitializationManager.getInitializationStatus() : null,
            state: window.StateManager ? window.StateManager.getStats() : null,
            events: window.EventManager ? window.EventManager.getStats() : null,
            errors: window.ErrorHandler ? window.ErrorHandler.getStats() : null
        };
    }
    
    /**
     * Activer/désactiver le mode debug
     * @param {boolean} enabled - Activer ou désactiver
     */
    setDebugMode(enabled) {
        this.debugMode = enabled;
        
        if (enabled) {
            localStorage.setItem('learningStrings_debug', 'true');
        } else {
            localStorage.removeItem('learningStrings_debug');
        }
        
        // Propager aux gestionnaires
        if (window.EventManager) {
            window.EventManager.setDebugMode(enabled);
        }
        if (window.ErrorHandler) {
            window.ErrorHandler.setDebugMode(enabled);
        }
        if (window.StateManager) {
            window.StateManager.setDebugMode(enabled);
        }
        if (window.InitializationManager) {
            window.InitializationManager.setDebugMode(enabled);
        }
        
        console.log(`🔧 Mode debug ${enabled ? 'activé' : 'désactivé'}`);
    }
    
    /**
     * Redémarrer l'application
     */
    async restart() {
        console.log('🔄 Redémarrage de l\'application...');
        
        // Réinitialiser les gestionnaires
        if (window.InitializationManager) {
            window.InitializationManager.reset();
        }
        if (window.StateManager) {
            window.StateManager.reset();
        }
        if (window.EventManager) {
            window.EventManager.clear();
        }
        if (window.ErrorHandler) {
            window.ErrorHandler.clear();
        }
        
        // Réinitialiser l'application
        this.isInitialized = false;
        
        // Redémarrer
        await this.init();
    }
    
    /**
     * Obtenir des informations de debug
     * @returns {Object} Informations de debug
     */
    getDebugInfo() {
        return {
            app: this.getStatus(),
            dom: {
                readyState: document.readyState,
                elements: {
                    canvas: document.querySelectorAll('canvas').length,
                    audio: document.querySelectorAll('audio').length,
                    images: document.querySelectorAll('img').length
                }
            },
            performance: {
                loadTime: performance.now(),
                memory: performance.memory ? {
                    used: performance.memory.usedJSHeapSize,
                    total: performance.memory.totalJSHeapSize,
                    limit: performance.memory.jsHeapSizeLimit
                } : null
            },
            modules: {
                EventManager: !!window.EventManager,
                ErrorHandler: !!window.ErrorHandler,
                StateManager: !!window.StateManager,
                InitializationManager: !!window.InitializationManager,
                TimerManager: !!window.TimerManager,
                AudioManager: !!window.AudioManager,
                Ihm_Manche: !!window.Ihm_Manche,
                Ihm_exo: !!window.Ihm_exo,
                SimpleNavigation: !!window.SimpleNavigation
            }
        };
    }
}

// Créer l'instance globale
window.App = new App();

// Exposer des fonctions utilitaires globales
window.getAppStatus = () => App.getStatus();
window.setAppDebugMode = (enabled) => App.setDebugMode(enabled);
window.restartApp = () => App.restart();
window.getDebugInfo = () => App.getDebugInfo();

console.log('✅ App installé globalement'); 