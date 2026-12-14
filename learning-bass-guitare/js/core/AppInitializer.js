/**
 * AppInitializer - Système d'initialisation centralisé
 * Gère l'ordre de chargement et l'initialisation de tous les composants
 */

class AppInitializer {
    constructor() {
        this.initializationStatus = {
            audio: false,
            ui: false,
            exercises: false,
            microphone: false
        };
        
        // Suivi de progression pour la splash
        this.totalSteps = 4; // audio, microphone, ui, exercises
        this.completedSteps = 0;
        
        // Progression RÉELLE (init) vs progression AFFICHÉE (lissée dans le temps).
        // La barre avance lentement pendant la durée minimale du splash et ne
        // dit "Prêt" qu'en arrivant au bout.
        this.realPercent = 0;
        this.displayedPercent = 0;
        this.pendingStatus = [];      // messages {text, gate} libérés quand la barre atteint gate
        this.progressTimer = null;
        this.barFinished = false;
        this.barFinishedResolvers = [];
        
        this.dependencies = {
            audio: ['AudioIN', 'AMP'],
            ui: ['Ihm_listeExo', 'Ihm_Manche', 'Ihm_exo', 'Ihm_glob'],
            exercises: ['JoueExo', 'Manche'],
            microphone: []
        };
        
        this.initializationOrder = [
            'ui',
            'exercises',
            'audio',
            'microphone'
        ];
    }
    
    /**
     * Retourne un message i18n pour l'init du composant
     */
    getComponentInitMessage(componentName) {
        if (!window.t) return `Initialisation ${componentName}...`;
        switch (componentName) {
            case 'audio': return t('initialization.initializingAudio');
            case 'microphone': return t('initialization.initializingMicrophone');
            case 'ui': return t('initialization.initializingUI');
            case 'exercises': return t('initialization.initializingExercises');
            default: return t('initialization.inProgress');
        }
    }

    /**
     * Retourne un message i18n pour la fin d'init du composant (avec un petit jeu de mots pour UI)
     */
    getComponentDoneMessage(componentName) {
        if (!window.t) return `${componentName} initialisé`;
        switch (componentName) {
            case 'audio': return t('initialization.audioInitialized');
            case 'microphone': return t('initialization.microphoneInitialized');
            case 'ui': {
                // Jeu de mots: "Interface en place, plus d'UI-dées: on joue !"
                const base = t('initialization.uiInitialized');
                return `${base} — Interface en place, on s'y met !`;
            }
            case 'exercises': return t('initialization.exercisesInitialized');
            default: return t('initialization.inProgress');
        }
    }
    
    /**
     * Initialisation principale de l'application
     */
    async initialize() {
        console.log('🚀 Démarrage initialisation application...');
        
        try {
            // 1. Attendre que le DOM soit prêt
            await this.waitForDOM();
            
            // Initialiser la progression visuelle (texte centralisé)
            this.updateLoadingStatus((window.t ? window.t('initialization.inProgress') : 'Initialisation en cours...'));
            this.updateProgress(5);

            // 2. Initialiser les composants dans l'ordre
            for (const component of this.initializationOrder) {
                await this.initializeComponent(component);
            }
            
            // 3. Finaliser l'initialisation
            await this.finalizeInitialization();
            
            console.log('✅ Application initialisée avec succès');
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation:', error);
            this.handleInitializationError(error);
        }
    }
    
    /**
     * Attendre que le DOM soit prêt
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
     * Initialiser un composant spécifique
     */
    async initializeComponent(componentName) {
        console.log(`🔧 Initialisation ${componentName}...`);
        
        // Mettre à jour l'indicateur de progression (texte centralisé + libellés compréhensibles)
        this.updateLoadingStatus(this.getComponentInitMessage(componentName));
        
        // Vérifier les dépendances
        await this.waitForDependencies(componentName);
        
        // Initialiser selon le composant
        switch (componentName) {
            case 'audio':
                await this.initializeAudio();
                break;
            case 'microphone':
                await this.initializeMicrophone();
                break;
            case 'ui':
                await this.initializeUI();
                break;
            case 'exercises':
                await this.initializeExercises();
                break;
        }
        
        this.initializationStatus[componentName] = true;
        console.log(`✅ ${componentName} initialisé`);
        
        // Mettre à jour l'indicateur de progression avec message terminé
        this.completedSteps = Math.min(this.totalSteps, this.completedSteps + 1);
        // 100 % est réservé à la fin de l'initialisation ("Prêt")
        const percent = Math.min(95, Math.round((this.completedSteps / this.totalSteps) * 100));
        this.updateProgress(percent);
        this.updateLoadingStatus(this.getComponentDoneMessage(componentName));
    }
    
    /**
     * Mettre à jour l'indicateur de progression.
     * Le message n'est affiché que lorsque la barre (lissée) a atteint le
     * pourcentage réel au moment de l'appel : texte et barre restent synchrones.
     */
    updateLoadingStatus(message) {
        this.pendingStatus.push({ text: message, gate: this.realPercent });
        this.startProgressTimer();
    }
    
    /**
     * Durée (ms) que met la barre à aller de 0 à 100 %.
     * = durée minimale du splash moins 500 ms (délai entre "Prêt" et la fermeture).
     */
    getBarDuration() {
        const min = (typeof window.SPLASH_MIN_DURATION_MS === 'number') ? window.SPLASH_MIN_DURATION_MS : 5000;
        // Durée nulle : la barre suit directement l'avancement réel
        if (min <= 0) return 0;
        return Math.max(500, min - 500);
    }
    
    /**
     * Enregistre la progression réelle ; l'affichage la rattrape progressivement.
     */
    updateProgress(percent) {
        this.realPercent = Math.max(this.realPercent, Math.max(0, Math.min(100, percent)));
        this.startProgressTimer();
    }
    
    startProgressTimer() {
        if (this.progressTimer || this.barFinished) return;
        this.progressTimer = setInterval(() => this.tickProgress(), 50);
        this.tickProgress();
    }
    
    tickProgress() {
        const start = window.__splashStart || (this.__fallbackStart = this.__fallbackStart || Date.now());
        const elapsed = Date.now() - start;
        const barDuration = this.getBarDuration();
        const timePercent = barDuration > 0 ? Math.min(100, (elapsed / barDuration) * 100) : 100;
        // La barre ne dépasse ni le temps écoulé, ni l'avancement réel
        const target = Math.min(timePercent, this.realPercent);
        if (target > this.displayedPercent) {
            this.displayedPercent = target;
            this.renderProgress(this.displayedPercent);
        }
        
        // Libérer les messages dont la barre a atteint le seuil (on garde le dernier)
        let toShow = null;
        while (this.pendingStatus.length && this.pendingStatus[0].gate <= this.displayedPercent + 0.01) {
            toShow = this.pendingStatus.shift();
        }
        if (toShow) {
            const loadingStatus = document.getElementById('loadingStatus');
            if (loadingStatus) loadingStatus.textContent = toShow.text;
        }
        
        if (this.displayedPercent >= 100 && !this.pendingStatus.length) {
            this.barFinished = true;
            clearInterval(this.progressTimer);
            this.progressTimer = null;
            const resolvers = this.barFinishedResolvers;
            this.barFinishedResolvers = [];
            resolvers.forEach(r => r());
        }
    }
    
    /** Résolue quand la barre affichée est arrivée à 100 %. */
    waitForBarFinished() {
        if (this.barFinished) return Promise.resolve();
        return new Promise(resolve => {
            this.barFinishedResolvers.push(resolve);
            this.startProgressTimer();
        });
    }
    
    /**
     * Applique visuellement la progression sur la splash
     */
    renderProgress(percent) {
        const fill = document.getElementById('splash-progress-fill');
        const border = document.getElementById('splash-border');
        const imgWrap = document.querySelector('.splash-img-wrap');
        if (fill) {
            const clamped = Math.max(0, Math.min(100, percent));
            fill.style.width = clamped + '%';
            // Synchroniser aussi une "avance" visuelle sur la bordure via clip-path (désactivée si masquée)
            if (border) {
                border.style.clipPath = `inset(0 ${100 - clamped}% 0 0 round 14px)`;
            }
            // Piloter l'anneau de progression autour de l'image via la variable CSS --p
            if (imgWrap) {
                imgWrap.style.setProperty('--p', clamped + '%');
            }
        }
    }
    
    /**
     * Attendre que les dépendances soient disponibles
     */
    async waitForDependencies(componentName) {
        const deps = this.dependencies[componentName] || [];
        const maxAttempts = 20; // Réduit de 50 à 20
        let attempts = 0;
        
        while (attempts < maxAttempts) {
            const missingDeps = deps.filter(dep => typeof window[dep] === 'undefined');
            
            if (missingDeps.length === 0) {
                return; // Toutes les dépendances sont disponibles
            }
            
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
            
            if (attempts % 5 === 0) {
                console.log(`⏳ Attente dépendances ${componentName}... (${attempts}/${maxAttempts})`);
            }
        }
        
        // Au lieu de faire une erreur, on continue avec les dépendances disponibles
        console.warn(`⚠️ Certaines dépendances manquantes pour ${componentName}: ${deps.filter(dep => typeof window[dep] === 'undefined').join(', ')}`);
        console.log(`ℹ️ Continuation avec les dépendances disponibles`);
    }
    
    /**
     * Initialiser le système audio
     */
    async initializeAudio() {
        console.log('🔧 Initialisation audio...');
        
        // Initialiser AMP (audioMidiPlay)
        if (typeof AMP !== 'undefined') {
            console.log('✅ AMP disponible');
            // Charger les instruments
            if (typeof AMP.loadInstruments === 'function') {
                AMP.loadInstruments();
            }
        } else {
            console.warn('⚠️ AMP non disponible');
        }
        
        // Initialiser AudioIN
        if (typeof AudioIN !== 'undefined' && typeof AudioIN.init === 'function') {
            console.log('✅ AudioIN disponible');
            AudioIN.init();
        } else {
            console.warn('⚠️ AudioIN non disponible');
        }
    }
    
    /**
     * Initialiser le microphone (système unifié)
     */
    async initializeMicrophone() {
        console.log('🎤 Initialisation du microphone...');
        
        // Utiliser le système microphone-initialization-fix qui fonctionne
        if (typeof initializeMicrophoneFix === 'function') {
            initializeMicrophoneFix();
        }
        
        // Initialiser AudioIN pour la compatibilité
        if (typeof AudioIN !== 'undefined') {
            AudioIN.audioActif_b = false;
            AudioIN.ok_b = false;
            
            // CORRECTION : Ne pas activer automatiquement le microphone
            // L'activation se fera lors de la première interaction utilisateur
            console.log('ℹ️ Microphone prêt - activation lors de la première interaction');
        }
    }
    
    /**
     * Initialiser l'interface utilisateur
     */
    async initializeUI() {
        if (typeof Ihm_glob !== 'undefined' && typeof Ihm_glob.init === 'function') {
            Ihm_glob.init();
        } else {
            console.warn('⚠️ Ihm_glob.init non disponible');
        }

        // CORRECTION : Initialiser Ihm_listeExo (charge la progression depuis localStorage)
        if (typeof Ihm_listeExo !== 'undefined' && typeof Ihm_listeExo.init === 'function') {
            console.log('📂 Initialisation de Ihm_listeExo (chargement progression localStorage)...');
            Ihm_listeExo.init();
        } else {
            console.warn('⚠️ Ihm_listeExo.init non disponible');
        }
        
        // Initialiser la liste des exercices
        if (typeof Ihm_listeExo !== 'undefined' && typeof Ihm_listeExo.genereHTML === 'function') {
            // Attendre que JoueExo.exoS soit prêt
            if (typeof JoueExo !== 'undefined' && JoueExo.exoS && JoueExo.exoS.length > 0) {
                Ihm_listeExo.genereHTML();
                
                // S'assurer que la page d'accueil s'affiche
                setTimeout(() => {
                    if (typeof Ihm_listeExo !== 'undefined' && typeof Ihm_listeExo.affDiv === 'function') {
                        console.log('🏠 Affichage de la page d\'accueil...');
                        Ihm_listeExo.affDiv();
                    }
                }, 100);
            } else {
                console.log('⏳ JoueExo.exoS pas encore prêt, reporté...');
                // Retenter après un délai
                setTimeout(() => {
                    if (typeof Ihm_listeExo !== 'undefined' && typeof Ihm_listeExo.genereHTML === 'function') {
                        Ihm_listeExo.genereHTML();
                        
                        // S'assurer que la page d'accueil s'affiche
                        setTimeout(() => {
                            if (typeof Ihm_listeExo !== 'undefined' && typeof Ihm_listeExo.affDiv === 'function') {
                                console.log('🏠 Affichage de la page d\'accueil...');
                                Ihm_listeExo.affDiv();
                            }
                        }, 100);
                    }
                }, 500);
            }
        }
        
        // Initialiser le manche
        if (typeof dessineManche === 'function') {
            dessineManche();
        }
        
        // Générer les notes du manche après l'initialisation (chemin stable)
        const currentInstrument = localStorage.getItem('choixInstrument') || 'choixIns_B4';
        if (typeof Ihm_ChIC !== 'undefined' && typeof Ihm_ChIC.swap4_5C === 'function') {
            Ihm_ChIC.swap4_5C(currentInstrument);
            console.log('✅ Ihm_ChIC.swap4_5C() appelé lors de l\'initialisation');
            
            // Attendre que les notes soient vraiment générées avant de mettre à jour les miniCadres
            const waitForNotes = () => {
                if (Manche.frette_corde_notes_arr && Manche.frette_corde_notes_arr[0] && Manche.frette_corde_notes_arr[0][0]) {
                    console.log('✅ Notes du manche prêtes, mise à jour des miniCadres...');
                    if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.updateMiniCadres === 'function') {
                        Ihm_exo.updateMiniCadres();
                    }
                } else {
                    console.log('⏳ Attente des notes du manche...');
                    setTimeout(waitForNotes, 100);
                }
            };
            
            // Commencer à attendre après un court délai
            setTimeout(waitForNotes, 100);
        } else if (typeof Ihm_ChoixInstruCordes !== 'undefined' && typeof Ihm_ChoixInstruCordes.generateNotes === 'function') {
            Ihm_ChoixInstruCordes.generateNotes(currentInstrument);
            console.log('✅ Ihm_ChoixInstruCordes.generateNotes() appelé lors de l\'initialisation');
            
            // Attendre que les notes soient générées, puis mettre à jour les miniCadres
            setTimeout(() => {
                if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.updateMiniCadres === 'function') {
                    console.log('🖼️ Mise à jour des miniCadres après initialisation de l\'instrument...');
                    Ihm_exo.updateMiniCadres();
                }
            }, 300);
        } else {
            console.warn('⚠️ Aucun générateur de notes disponible au démarrage');
        }
        // Ne pas appeler generationArray ici; il sera déclenché lors de la préparation d'un exercice
        
        // Initialiser les scores
        if (typeof Ihm_score !== 'undefined' && typeof Ihm_score.cadreCreeHTML === 'function') {
            const cadreAffScore_div = document.getElementById('cadreAffScore_div');
            if (cadreAffScore_div) {
                Ihm_score.cadreCreeHTML(cadreAffScore_div);
            }
        }
    }
    
    /**
     * Initialiser les exercices
     */
    async initializeExercises() {
        // S'assurer que les données d'exercices sont prêtes
        if (typeof JoueExo !== 'undefined' && typeof JoueExo.exoS !== 'undefined') {
            console.log('✅ Données d\'exercices disponibles');
            
            // Générer les données d'exercices
            if (typeof JoueExo.generationArray === 'function') {
                console.log('🔄 Génération des données d\'exercices...');
                JoueExo.generationArray();
                console.log('✅ Données d\'exercices générées');
            } else {
                console.warn('⚠️ JoueExo.generationArray non disponible');
            }
        }
        
        // Initialiser le manche pour les exercices
        if (typeof Manche !== 'undefined') {
            // Initialisations spécifiques au manche
        }
    }
    
    /**
     * Finaliser l'initialisation
     */
    async finalizeInitialization() {
        console.log('🎉 Finalisation de l\'initialisation...');
        
        // Masquer la splash screen seulement à la fin
        const splashScreen = document.getElementById('splashScreen_div');
        if (splashScreen) {
            // L'init réelle est terminée : la barre peut aller jusqu'à 100 %,
            // mais à son rythme (lent). "Prêt" n'apparaît qu'une fois la barre au bout.
            this.updateProgress(100);
            this.updateLoadingStatus((window.t ? window.t('common.ready') : 'Prêt'));
            await this.waitForBarFinished();
            
            console.log('🖼️ Masquage de la splash screen');
            setTimeout(() => {
                splashScreen.style.opacity = '0';
                splashScreen.style.display = 'none';
                splashScreen.style.pointerEvents = 'none';
            }, window.getSplashRemainingMs ? window.getSplashRemainingMs(500) : 500);
        }
        else {
            // Pas de splash présente: nettoyer quand même pour offrir une console propre
            console.clear();
            console.log('🧹 Console nettoyée — application prête');
        }
        
        // Activer les interactions utilisateur
        document.body.classList.add('app-ready');
        
        console.log('🎉 Application prête à l\'utilisation');
    }
    
    /**
     * Gérer les erreurs d'initialisation
     */
    handleInitializationError(error) {
        console.warn('⚠️ Erreur d\'initialisation (non critique):', error);
        
        // Au lieu d'afficher une erreur bloquante, on continue
        console.log('ℹ️ Application continue avec les composants disponibles');
        
        // Arrêter l'animation de la barre (mode dégradé)
        if (this.progressTimer) { clearInterval(this.progressTimer); this.progressTimer = null; }
        
        // Masquer la splash screen même en cas d'erreur
        const splashScreen = document.getElementById('splashScreen_div');
        if (splashScreen) {
            setTimeout(() => {
                splashScreen.style.opacity = '0';
                splashScreen.style.display = 'none';
                splashScreen.style.pointerEvents = 'none';
                // Nettoyer la console même en cas d'erreur
                //console.clear();
                console.log('🧹 Console nettoyée — application prête (mode dégradé)');
            }, window.getSplashRemainingMs ? window.getSplashRemainingMs(500) : 500);
        } else {
            console.clear();
            console.log('🧹 Console nettoyée — application prête (mode dégradé)');
        }
        
        // Activer les interactions utilisateur
        document.body.classList.add('app-ready');
    }
    
    /**
     * Vérifier si l'application est prête
     */
    isReady() {
        return Object.values(this.initializationStatus).every(status => status === true);
    }
    
    /**
     * Obtenir le statut d'initialisation
     */
    getStatus() {
        return { ...this.initializationStatus };
    }
}

// Instance globale
window.appInitializer = new AppInitializer();
window.AppInitializer = AppInitializer; // Exposer la classe aussi

// Fonction d'initialisation globale
window.initializeApp = async function() {
    await window.appInitializer.initialize();
};

// Auto-initialisation quand le DOM est prêt
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.initializeApp();
    });
} else {
    window.initializeApp();
}
