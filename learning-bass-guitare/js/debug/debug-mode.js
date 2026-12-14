/**
 * Mode Debug - Réinitialisation automatique de la progression
 * Active automatiquement le mode debug en développement
 */

class DebugMode {
    constructor() {
        this.isActive = false;
        this.init();
    }

    /**
     * Initialise le mode debug
     */
    init() {
        // Vérifier si on est en mode debug
        if (this.shouldActivateDebugMode()) {
            this.activate();
        }
    }

    /**
     * Détermine si le mode debug doit être activé
     */
    shouldActivateDebugMode() {
        return (
            window.location.hostname === 'localhost' ||
            window.location.hostname === '127.0.0.1' ||
            window.location.search.includes('debug=true') ||
            window.location.search.includes('reset=true') ||
            localStorage.getItem('debugMode') === 'true'
        );
    }

    /**
     * Active le mode debug
     */
    activate() {
        this.isActive = true;
        localStorage.setItem('debugMode', 'true');
        
        LogManager.debug('🐛 Mode debug activé');
        
        // Réinitialiser la progression
        this.resetProgress();
        
        // Ajouter des commandes de debug
        this.addDebugCommands();
    }

    /**
     * Réinitialise la progression
     */
    resetProgress() {
        LogManager.debug('🔄 Réinitialisation de la progression en mode debug...');
        
        // Supprimer les données de progression
        localStorage.removeItem('studentProgress');
        localStorage.removeItem('studentProgressSimulation');
        
        // Réinitialiser Ihm_listeExo si disponible
        if (typeof Ihm_listeExo !== 'undefined' && Ihm_listeExo.init) {
            Ihm_listeExo.init();
            LogManager.debug('✅ Ihm_listeExo réinitialisé');
        }
        
        // Réinitialiser le simulateur si disponible
        if (window.studentProgressSimulator && window.studentProgressSimulator.resetProgress) {
            window.studentProgressSimulator.resetProgress();
            LogManager.debug('✅ Simulateur réinitialisé');
        }
        
        LogManager.debug('✅ Progression réinitialisée');
    }

    /**
     * Ajoute des commandes de debug
     */
    addDebugCommands() {
        window.debugMode = {
            reset: () => this.resetProgress(),
            toggle: () => this.toggle(),
            status: () => this.getStatus(),
            help: () => this.showHelp()
        };
        
        LogManager.debug('🔧 Commandes de debug disponibles:');
        LogManager.debug('- debugMode.reset() : Réinitialiser la progression');
        LogManager.debug('- debugMode.toggle() : Activer/désactiver le mode debug');
        LogManager.debug('- debugMode.status() : Voir le statut du mode debug');
        LogManager.debug('- debugMode.help() : Afficher l\'aide');
    }

    /**
     * Active/désactive le mode debug
     */
    toggle() {
        if (this.isActive) {
            this.deactivate();
        } else {
            this.activate();
        }
    }

    /**
     * Désactive le mode debug
     */
    deactivate() {
        this.isActive = false;
        localStorage.removeItem('debugMode');
        
        LogManager.debug('🐛 Mode debug désactivé');
    }

    /**
     * Obtient le statut du mode debug
     */
    getStatus() {
        return {
            isActive: this.isActive,
            hostname: window.location.hostname,
            hasDebugParam: window.location.search.includes('debug=true'),
            hasResetParam: window.location.search.includes('reset=true'),
            localStorageDebug: localStorage.getItem('debugMode') === 'true'
        };
    }

    /**
     * Affiche l'aide
     */
    showHelp() {
        LogManager.debug(`
🐛 MODE DEBUG - AIDE

Le mode debug est automatiquement activé en développement local.
Il réinitialise automatiquement la progression pour faciliter les tests.

Commandes disponibles:
- debugMode.reset() : Réinitialiser la progression
- debugMode.toggle() : Activer/désactiver le mode debug
- debugMode.status() : Voir le statut du mode debug
- debugMode.help() : Afficher cette aide

Pour désactiver le mode debug:
- Ajouter ?debug=false à l'URL
- Ou utiliser debugMode.toggle()

Pour forcer l'activation:
- Ajouter ?debug=true à l'URL
- Ou ajouter ?reset=true à l'URL
        `);
    }
}

// Initialiser le mode debug
const debugMode = new DebugMode();

// Exporter pour utilisation globale
window.DebugMode = DebugMode; 