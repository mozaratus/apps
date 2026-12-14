/**
 * Point d'entrée principal de l'application 8455-BASS
 * Organise le chargement et l'initialisation des modules
 */

// Configuration globale
window.APP_CONFIG = {
    version: '1.0.0',
    debug: false,
    mobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
    audio: {
        sampleRate: 44100,
        bufferSize: 2048,
        latency: 100
    }
};

// Gestionnaire d'erreurs global
window.addEventListener('error', (event) => {
    console.error('Erreur globale:', event.error);
    if (window.LogManager) {
        LogManager.error('Erreur globale:', event.error);
    }
});

// Gestionnaire pour les promesses non gérées
window.addEventListener('unhandledrejection', (event) => {
    console.error('Promesse rejetée non gérée:', event.reason);
    if (window.LogManager) {
        LogManager.error('Promesse rejetée:', event.reason);
    }
});

/**
 * Classe principale de l'application
 */
class BassLearningApp {
    constructor() {
        this.modules = new Map();
        this.isInitialized = false;
        this.init();
    }

    /**
     * Initialise l'application
     */
    async init() {
        try {
            console.log('🚀 Initialisation de l\'application 8455-BASS...');
            
            // Attendre que le DOM soit prêt
            if (document.readyState === 'loading') {
                await new Promise(resolve => {
                    document.addEventListener('DOMContentLoaded', resolve);
                });
            }

            // Initialiser les modules dans l'ordre
            await this.initializeModules();
            
            // Démarrer l'application
            this.start();
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation:', error);
            this.handleInitializationError(error);
        }
    }

    /**
     * Initialise tous les modules
     */
    async initializeModules() {
        const moduleOrder = [
            'LogManager',
            'StateManager',
            'TimerManager',
            'DOMOptimizer',
            'PerformanceMonitor',
            'AudioManager',
            'Manche',
            'Partoche',
            'Ihm_globale',
            'Ihm_Manche',
            'Ihm_exos',
            'JoueExo'
        ];

        for (const moduleName of moduleOrder) {
            await this.initializeModule(moduleName);
        }
    }

    /**
     * Initialise un module spécifique
     */
    async initializeModule(moduleName) {
        try {
            if (window[moduleName]) {
                console.log(`✅ Module ${moduleName} déjà chargé`);
                this.modules.set(moduleName, window[moduleName]);
                return;
            }

            // Attendre que le module soit disponible
            let attempts = 0;
            const maxAttempts = 50; // 5 secondes max
            
            while (!window[moduleName] && attempts < maxAttempts) {
                await new Promise(resolve => setTimeout(resolve, 100));
                attempts++;
            }

            if (window[moduleName]) {
                console.log(`✅ Module ${moduleName} initialisé`);
                this.modules.set(moduleName, window[moduleName]);
                
                // Initialiser le module s'il a une méthode init
                if (window[moduleName].init && typeof window[moduleName].init === 'function') {
                    await window[moduleName].init();
                }
            } else {
                console.warn(`⚠️ Module ${moduleName} non trouvé après ${maxAttempts} tentatives`);
            }
            
        } catch (error) {
            console.error(`❌ Erreur lors de l'initialisation du module ${moduleName}:`, error);
        }
    }

    /**
     * Démarre l'application
     */
    start() {
        try {
            console.log('🎸 Démarrage de l\'application...');
            
            // Masquer l'écran de chargement
            this.hideSplashScreen();
            
            // Initialiser l'interface utilisateur
            this.initializeUI();
            
            // Démarrer les services
            this.startServices();
            
            this.isInitialized = true;
            console.log('✅ Application démarrée avec succès');
            
            // Émettre un événement de démarrage
            window.dispatchEvent(new CustomEvent('app:started'));
            
        } catch (error) {
            console.error('❌ Erreur lors du démarrage:', error);
            this.handleStartupError(error);
        }
    }

    /**
     * Masque l'écran de chargement
     */
    hideSplashScreen() {
        const splashScreen = document.getElementById('splashScreen_div');
        if (splashScreen) {
            const wait = window.getSplashRemainingMs ? window.getSplashRemainingMs(0) : 0;
            setTimeout(() => {
                splashScreen.style.opacity = '0';
                splashScreen.style.transition = 'opacity 0.5s ease';
                setTimeout(() => {
                    splashScreen.style.display = 'none';
                }, 500);
            }, wait);
        }
    }

    /**
     * Initialise l'interface utilisateur
     */
    initializeUI() {
        // Initialiser les gestionnaires d'événements
        this.setupEventListeners();
        
        // Initialiser les composants UI
        this.initializeComponents();
        
        // Appliquer les optimisations mobile si nécessaire
        if (window.APP_CONFIG.mobile) {
            this.initializeMobileOptimizations();
        }
    }

    /**
     * Configure les écouteurs d'événements
     */
    setupEventListeners() {
        // Gestionnaire pour les boutons de jeu
        document.addEventListener('click', (event) => {
            if (event.target.closest('.btnJoueExo')) {
                this.handlePlayButton(event);
            }
        });

        // Gestionnaire pour les boutons de fermeture
        document.addEventListener('click', (event) => {
            if (event.target.closest('.btn_fermeSeq')) {
                this.handleCloseButton(event);
            }
        });

        // Gestionnaire pour les changements de fenêtre
        window.addEventListener('resize', this.debounce(() => {
            this.handleResize();
        }, 250));

        // Gestionnaire pour la visibilité de la page
        document.addEventListener('visibilitychange', () => {
            this.handleVisibilityChange();
        });
    }

    /**
     * Initialise les composants
     */
    initializeComponents() {
        // Initialiser le manche si disponible
        if (this.modules.has('Ihm_Manche') && this.modules.get('Ihm_Manche').init) {
            this.modules.get('Ihm_Manche').init();
        }

        // Initialiser les exercices si disponible
        if (this.modules.has('Ihm_exos') && this.modules.get('Ihm_exos').init) {
            this.modules.get('Ihm_exos').init();
        }
        
        // Initialiser le microphone fix si disponible
        if (typeof initializeMicrophoneFix === 'function') {
            try {
                initializeMicrophoneFix();
                console.log('🎤 Microphone fix initialisé');
            } catch (error) {
                console.warn('⚠️ Erreur initialisation microphone fix:', error);
            }
        }
    }

    /**
     * Initialise les optimisations mobile
     */
    initializeMobileOptimizations() {
        console.log('📱 Initialisation des optimisations mobile...');
        
        // Ajouter les métadonnées PWA
        this.addPWAMetadata();
        
        // Optimiser les performances
        this.optimizeForMobile();
    }

    /**
     * Démarre les services
     */
    startServices() {
        // Démarrer le moniteur de performance
        if (this.modules.has('PerformanceMonitor')) {
            this.modules.get('PerformanceMonitor').start();
        }

        // Initialiser l'audio si nécessaire
        if (this.modules.has('AudioManager')) {
            this.modules.get('AudioManager').init();
        }
    }

    /**
     * Gère les erreurs d'initialisation
     */
    handleInitializationError(error) {
        console.error('Erreur critique lors de l\'initialisation:', error);
        
        // Afficher un message d'erreur à l'utilisateur
        this.showErrorMessage('Erreur lors du chargement de l\'application. Veuillez recharger la page.');
    }

    /**
     * Gère les erreurs de démarrage
     */
    handleStartupError(error) {
        console.error('Erreur lors du démarrage:', error);
        
        // Afficher un message d'erreur à l'utilisateur
        this.showErrorMessage('Erreur lors du démarrage de l\'application.');
    }

    /**
     * Affiche un message d'erreur
     */
    showErrorMessage(message) {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #f44336;
            color: white;
            padding: 20px;
            border-radius: 8px;
            z-index: 10000001;
            text-align: center;
            max-width: 80%;
        `;
        errorDiv.innerHTML = `
            <h3>Erreur</h3>
            <p>${message}</p>
            <button onclick="location.reload()" style="margin-top: 10px; padding: 8px 16px; border: none; border-radius: 4px; background: white; color: #f44336; cursor: pointer;">
                Recharger
            </button>
        `;
        document.body.appendChild(errorDiv);
    }

    /**
     * Gère les clics sur les boutons de jeu
     */
    handlePlayButton(event) {
        event.preventDefault();
        console.log('🎵 Bouton de jeu cliqué');
        
        // Logique de gestion du bouton de jeu
        if (window.Ihm_glob && window.Ihm_glob.playClick) {
            window.Ihm_glob.playClick();
        }
    }

    /**
     * Gère les clics sur les boutons de fermeture
     */
    handleCloseButton(event) {
        event.preventDefault();
        console.log('❌ Bouton de fermeture cliqué');
        
        // Logique de fermeture
        const target = event.target.closest('.btn_fermeSeq');
        if (target) {
            const parent = target.closest('.modalCadre3Btn_div');
            if (parent) {
                parent.style.display = 'none';
            }
        }
    }

    /**
     * Gère le redimensionnement de la fenêtre
     */
    handleResize() {
        console.log('📐 Redimensionnement de la fenêtre');
        
        // Mettre à jour l'affichage du manche
        if (this.modules.has('Ihm_Manche') && this.modules.get('Ihm_Manche').updateDisplay) {
            this.modules.get('Ihm_Manche').updateDisplay();
        }
    }

    /**
     * Gère les changements de visibilité
     */
    handleVisibilityChange() {
        if (document.hidden) {
            console.log('📱 Application en arrière-plan');
            this.pauseAudio();
        } else {
            console.log('📱 Application en premier plan');
            this.resumeAudio();
        }
    }

    /**
     * Met en pause l'audio
     */
    pauseAudio() {
        if (this.modules.has('AudioManager')) {
            this.modules.get('AudioManager').pause();
        }
    }

    /**
     * Reprend l'audio
     */
    resumeAudio() {
        if (this.modules.has('AudioManager')) {
            this.modules.get('AudioManager').resume();
        }
    }

    /**
     * Ajoute les métadonnées PWA
     */
    addPWAMetadata() {
        const metaTags = [
            { name: 'mobile-web-app-capable', content: 'yes' },
            { name: 'apple-mobile-web-app-capable', content: 'yes' },
            { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
            { name: 'apple-mobile-web-app-title', content: '8455-BASS' },
            { name: 'theme-color', content: '#000000' }
        ];

        metaTags.forEach(tag => {
            if (!document.querySelector(`meta[name="${tag.name}"]`)) {
                const meta = document.createElement('meta');
                meta.name = tag.name;
                meta.content = tag.content;
                document.head.appendChild(meta);
            }
        });
    }

    /**
     * Optimise pour mobile
     */
    optimizeForMobile() {
        // Désactiver le zoom sur les inputs
        const inputs = document.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.style.fontSize = '16px';
        });

        // Optimiser le scroll
        document.body.style.webkitOverflowScrolling = 'touch';
    }

    /**
     * Fonction utilitaire pour debouncer
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Obtient un module par nom
     */
    getModule(name) {
        return this.modules.get(name);
    }

    /**
     * Vérifie si l'application est initialisée
     */
    isReady() {
        return this.isInitialized;
    }
}

// Initialiser l'application quand le script est chargé
const app = new BassLearningApp();

// Correction : Initialisation explicite des boutons IHM après le DOM prêt
if (window.Ihm_glob && typeof window.Ihm_glob.init === 'function') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.Ihm_glob.init();
        });
    } else {
        window.Ihm_glob.init();
    }
}

// Exposer l'application globalement
window.BassLearningApp = app;

// Événement de démarrage de l'application
window.addEventListener('app:started', () => {
    console.log('🎉 Application 8455-BASS prête !');
}); 