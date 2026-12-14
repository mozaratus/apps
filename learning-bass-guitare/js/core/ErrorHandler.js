/**
 * CORRECTION POINT 4 : Gestionnaire d'erreurs centralisé
 * Améliore la gestion des erreurs dans l'application
 */

class ErrorHandler {
    constructor() {
        this.errors = [];
        this.maxErrors = 100; // Limite pour éviter la surcharge mémoire
        this.isInitialized = false;
    }

    /**
     * Initialiser le gestionnaire d'erreurs
     */
    init() {
        if (this.isInitialized) return;
        
        // Intercepter les erreurs globales
        window.addEventListener('error', (event) => {
            this.handleError(event.error || new Error(event.message), {
                type: 'global',
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno
            });
        });

        // Intercepter les promesses rejetées
        window.addEventListener('unhandledrejection', (event) => {
            this.handleError(event.reason, {
                type: 'promise',
                promise: event.promise
            });
        });

        this.isInitialized = true;
        console.log('✅ ErrorHandler initialisé');
    }

    /**
     * Gérer une erreur
     */
    handleError(error, context = {}) {
        const errorInfo = {
            message: error.message || 'Erreur inconnue',
            stack: error.stack,
            timestamp: new Date().toISOString(),
            context: context,
            type: error.name || 'Error'
        };

        // Ajouter à la liste des erreurs
        this.errors.push(errorInfo);
        
        // Limiter le nombre d'erreurs stockées
        if (this.errors.length > this.maxErrors) {
            this.errors.shift();
        }

        // Log de l'erreur
        console.error('❌ Erreur détectée:', errorInfo);

        // Actions spécifiques selon le type d'erreur
        this.handleSpecificError(errorInfo);
    }

    /**
     * Gérer des erreurs spécifiques
     */
    handleSpecificError(errorInfo) {
        const message = errorInfo.message.toLowerCase();
        
        // Erreurs liées aux exercices
        if (message.includes('exercice') || message.includes('joueexo')) {
            this.handleExerciseError(errorInfo);
        }
        
        // Erreurs liées au manche
        else if (message.includes('manche') || message.includes('frette')) {
            this.handleMancheError(errorInfo);
        }
        
        // Erreurs liées à l'audio
        else if (message.includes('audio') || message.includes('freq')) {
            this.handleAudioError(errorInfo);
        }
        
        // Erreurs liées aux notes
        else if (message.includes('note') || message.includes('octave')) {
            this.handleNoteError(errorInfo);
        }
    }

    /**
     * Gérer les erreurs d'exercices
     */
    handleExerciseError(errorInfo) {
        console.warn('⚠️ Erreur d\'exercice détectée, tentative de récupération...');
        
        // Réinitialiser l'exercice si nécessaire
        if (typeof JoueExo !== 'undefined') {
            try {
                JoueExo.play_b = false;
                if (typeof JoueExo.stop === 'function') {
                    JoueExo.stop();
                }
                console.log('✅ Exercice arrêté suite à l\'erreur');
            } catch (e) {
                console.error('❌ Impossible d\'arrêter l\'exercice:', e);
            }
        }
    }

    /**
     * Gérer les erreurs de manche
     */
    handleMancheError(errorInfo) {
        console.warn('⚠️ Erreur de manche détectée, tentative de récupération...');
        
        // Régénérer les notes si nécessaire
        if (typeof Ihm_ChoixInstruCordes !== 'undefined' && typeof Ihm_ChoixInstruCordes.swap4_5C === 'function') {
            try {
                const currentInstrument = Manche.nomInstrument || 'choixIns_B4';
                Ihm_ChoixInstruCordes.swap4_5C(currentInstrument);
                console.log('✅ Notes du manche régénérées');
            } catch (e) {
                console.error('❌ Impossible de régénérer les notes:', e);
            }
        }
    }

    /**
     * Gérer les erreurs audio
     */
    handleAudioError(errorInfo) {
        console.warn('⚠️ Erreur audio détectée:', errorInfo?.message || errorInfo);
        // Ne pas toggler/couper le micro automatiquement ici :
        // sur mobile cela peut désactiver l'entrée micro en plein exercice/diapason.
        // La reconnexion se fait via le bouton "Connecter le microphone".
    }

    /**
     * Gérer les erreurs de notes
     */
    handleNoteError(errorInfo) {
        console.warn('⚠️ Erreur de notes détectée, tentative de récupération...');
        
        // Vérifier et régénérer les notes si nécessaire
        if (typeof Manche !== 'undefined' && (!Manche.frette_corde_notes_arr || Manche.frette_corde_notes_arr.length === 0)) {
            try {
                if (typeof Ihm_ChoixInstruCordes !== 'undefined' && typeof Ihm_ChoixInstruCordes.swap4_5C === 'function') {
                    const currentInstrument = Manche.nomInstrument || 'choixIns_B4';
                    Ihm_ChoixInstruCordes.swap4_5C(currentInstrument);
                    console.log('✅ Notes régénérées suite à l\'erreur');
                }
            } catch (e) {
                console.error('❌ Impossible de régénérer les notes:', e);
            }
        }
    }

    /**
     * Obtenir les erreurs récentes
     */
    getRecentErrors(limit = 10) {
        return this.errors.slice(-limit);
    }

    /**
     * Vider la liste des erreurs
     */
    clearErrors() {
        this.errors = [];
        console.log('✅ Liste des erreurs vidée');
    }

    /**
     * Vérifier s'il y a des erreurs critiques
     */
    hasCriticalErrors() {
        return this.errors.some(error => 
            error.message.includes('Cannot read property') ||
            error.message.includes('is not a function') ||
            error.message.includes('Cannot set property')
        );
    }

    /**
     * Générer un rapport d'erreurs
     */
    generateErrorReport() {
        const report = {
            timestamp: new Date().toISOString(),
            totalErrors: this.errors.length,
            criticalErrors: this.errors.filter(e => this.hasCriticalErrors()).length,
            recentErrors: this.getRecentErrors(5),
            hasCriticalErrors: this.hasCriticalErrors()
        };
        
        return report;
    }
}

// Instance globale
window.ErrorHandler = new ErrorHandler();

// Initialiser automatiquement
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.ErrorHandler.init();
    });
} else {
    window.ErrorHandler.init();
}

// Export pour utilisation
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ErrorHandler;
} 