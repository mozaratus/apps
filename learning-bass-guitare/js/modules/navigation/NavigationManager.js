class NavigationManager {
    constructor() {
        this.currentPage = 'accueil';
        this.previousPage = null;
        this.pageHistory = [];
        this.maxHistory = 10;
        this.isNavigating = false;
        this.debugMode = false;
        
        // Configuration des pages
        this.pages = {
            accueil: {
                id: 'accueil',
                title: 'Accueil',
                element: null,
                onEnter: null,
                onLeave: null
            },
            exercices: {
                id: 'exercices',
                title: 'Exercices',
                element: null,
                onEnter: null,
                onLeave: null
            },
            manche: {
                id: 'manche',
                title: 'Manche',
                element: null,
                onEnter: null,
                onLeave: null
            },
            settings: {
                id: 'settings',
                title: 'Paramètres',
                element: null,
                onEnter: null,
                onLeave: null
            }
        };
        
        // Configuration des exercices
        this.exercises = [];
        this.currentExercise = null;
        this.exerciseCategories = [];
        
        console.log('🧭 NavigationManager créé');
    }

    async initialize() {
        try {
            console.log('🧭 Initialisation de NavigationManager...');
            
            // Attendre que le DOM soit prêt
            await this.waitForDOM();
            
            // Initialiser les éléments de page
            this.initializePageElements();
            
            // Charger les exercices depuis l'ancien système
            this.loadExercisesFromLegacy();
            
            // Configurer les événements
            this.setupEventListeners();
            
            // Configurer la navigation initiale
            this.setupInitialNavigation();
            
            // Émettre l'événement d'initialisation
            if (window.EventManager) {
                window.EventManager.emit('navigationManager:initialized', {
                    pageCount: Object.keys(this.pages).length,
                    exerciseCount: this.exercises.length
                });
            }
            
            console.log('✅ NavigationManager initialisé');
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation de NavigationManager:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'NavigationManager.initialize' });
            }
        }
    }

    async waitForDOM() {
        if (document.readyState === 'loading') {
            await new Promise(resolve => {
                document.addEventListener('DOMContentLoaded', resolve);
            });
        }
        // Attendre un peu plus pour s'assurer que tous les scripts sont chargés
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    initializePageElements() {
        try {
            // Rechercher les éléments de page dans le DOM
            Object.keys(this.pages).forEach(pageId => {
                const element = document.getElementById(pageId) || 
                               document.querySelector(`[data-page="${pageId}"]`) ||
                               document.querySelector(`.${pageId}-page`);
                
                if (element) {
                    this.pages[pageId].element = element;
                    console.log(`✅ Élément de page trouvé: ${pageId}`);
                } else {
                    console.warn(`⚠️ Élément de page non trouvé: ${pageId}`);
                }
            });
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation des éléments de page:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'NavigationManager.initializePageElements' });
            }
        }
    }

    loadExercisesFromLegacy() {
        try {
            // Charger depuis Ihm_listeExo si disponible
            if (window.Ihm_listeExo && window.Ihm_listeExo.niveauEtPb_arr) {
                this.exercises = window.Ihm_listeExo.niveauEtPb_arr.map((exercise, index) => ({
                    id: index + 1,
                    name: exercise.name || `Exercice ${index + 1}`,
                    difficulty: exercise.niveau || 'beginner',
                    category: exercise.categorie || 'general',
                    description: exercise.description || '',
                    data: exercise
                }));
            }
            
            // Charger depuis JoueExo si disponible
            if (window.JoueExo && window.JoueExo.exercices) {
                window.JoueExo.exercices.forEach((exercise, index) => {
                    const existingExercise = this.exercises.find(ex => ex.id === index + 1);
                    if (existingExercise) {
                        // Fusionner les données
                        existingExercise.data = { ...existingExercise.data, ...exercise };
                    } else {
                        // Ajouter un nouvel exercice
                        this.exercises.push({
                            id: index + 1,
                            name: exercise.name || `Exercice ${index + 1}`,
                            difficulty: exercise.difficulty || 'beginner',
                            category: exercise.category || 'general',
                            description: exercise.description || '',
                            data: exercise
                        });
                    }
                });
            }
            
            // Organiser par catégories
            this.organizeExercisesByCategory();
            
            console.log(`✅ ${this.exercises.length} exercices chargés`);
        } catch (error) {
            console.error('❌ Erreur lors du chargement des exercices:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'NavigationManager.loadExercisesFromLegacy' });
            }
        }
    }

    organizeExercisesByCategory() {
        this.exerciseCategories = {};
        
        this.exercises.forEach(exercise => {
            const category = exercise.category || 'general';
            if (!this.exerciseCategories[category]) {
                this.exerciseCategories[category] = [];
            }
            this.exerciseCategories[category].push(exercise);
        });
    }

    setupEventListeners() {
        try {
            // Écouter les clics sur les liens de navigation
            document.addEventListener('click', (event) => {
                const link = event.target.closest('[data-nav]');
                if (link) {
                    event.preventDefault();
                    const targetPage = link.getAttribute('data-nav');
                    this.navigateTo(targetPage);
                }
            });

            // Écouter les clics sur les exercices
            document.addEventListener('click', (event) => {
                const exerciseLink = event.target.closest('[data-exercise]');
                if (exerciseLink) {
                    event.preventDefault();
                    const exerciseId = parseInt(exerciseLink.getAttribute('data-exercise'));
                    this.selectExercise(exerciseId);
                }
            });

            // Écouter les événements de navigation
            if (window.EventManager) {
                window.EventManager.on('navigation:request', (data) => {
                    this.navigateTo(data.page, data.params);
                });

                window.EventManager.on('exercise:selected', (data) => {
                    this.selectExercise(data.exerciseId);
                });
            }

            // Gérer l'historique du navigateur
            window.addEventListener('popstate', (event) => {
                if (event.state && event.state.page) {
                    this.navigateTo(event.state.page, event.state.params, false);
                }
            });

        } catch (error) {
            console.error('❌ Erreur lors de la configuration des événements:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'NavigationManager.setupEventListeners' });
            }
        }
    }

    setupInitialNavigation() {
        try {
            // Déterminer la page initiale
            const urlParams = new URLSearchParams(window.location.search);
            const initialPage = urlParams.get('page') || 'accueil';
            
            // Naviguer vers la page initiale
            this.navigateTo(initialPage, null, false);
            
        } catch (error) {
            console.error('❌ Erreur lors de la configuration de la navigation initiale:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'NavigationManager.setupInitialNavigation' });
            }
        }
    }

    async navigateTo(pageId, params = null, updateHistory = true) {
        if (this.isNavigating) {
            console.warn('⚠️ Navigation déjà en cours');
            return false;
        }

        if (!this.pages[pageId]) {
            console.warn(`⚠️ Page ${pageId} non trouvée`);
            return false;
        }

        try {
            this.isNavigating = true;
            
            // Sauvegarder la page précédente
            this.previousPage = this.currentPage;
            
            // Quitter la page actuelle
            await this.leaveCurrentPage();
            
            // Mettre à jour l'historique
            if (updateHistory) {
                this.addToHistory(this.currentPage);
                this.updateBrowserHistory(pageId, params);
            }
            
            // Changer de page
            this.currentPage = pageId;
            
            // Entrer dans la nouvelle page
            await this.enterNewPage(pageId, params);
            
            // Mettre à jour l'état global
            if (window.StateManager) {
                window.StateManager.set('navigation.currentPage', pageId);
                window.StateManager.set('navigation.previousPage', this.previousPage);
            }
            
            // Émettre l'événement
            if (window.EventManager) {
                window.EventManager.emit('navigation:changed', {
                    from: this.previousPage,
                    to: pageId,
                    params
                });
            }
            
            console.log(`🧭 Navigation vers: ${pageId}`);
            return true;
            
        } catch (error) {
            console.error(`❌ Erreur lors de la navigation vers ${pageId}:`, error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { 
                    context: 'NavigationManager.navigateTo',
                    targetPage: pageId 
                });
            }
            return false;
        } finally {
            this.isNavigating = false;
        }
    }

    async leaveCurrentPage() {
        const currentPage = this.pages[this.currentPage];
        if (!currentPage || !currentPage.element) {
            return;
        }

        try {
            // Masquer l'élément actuel
            currentPage.element.style.display = 'none';
            
            // Appeler le callback de sortie
            if (currentPage.onLeave && typeof currentPage.onLeave === 'function') {
                await currentPage.onLeave();
            }
            
            // Émettre l'événement
            if (window.EventManager) {
                window.EventManager.emit('page:left', { page: this.currentPage });
            }
            
        } catch (error) {
            console.error('❌ Erreur lors de la sortie de page:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { 
                    context: 'NavigationManager.leaveCurrentPage',
                    page: this.currentPage 
                });
            }
        }
    }

    async enterNewPage(pageId, params = null) {
        const newPage = this.pages[pageId];
        if (!newPage || !newPage.element) {
            return;
        }

        try {
            // Afficher le nouvel élément
            newPage.element.style.display = 'block';
            
            // Appeler le callback d'entrée
            if (newPage.onEnter && typeof newPage.onEnter === 'function') {
                await newPage.onEnter(params);
            }
            
            // Émettre l'événement
            if (window.EventManager) {
                window.EventManager.emit('page:entered', { page: pageId, params });
            }
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'entrée en page:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { 
                    context: 'NavigationManager.enterNewPage',
                    page: pageId 
                });
            }
        }
    }

    selectExercise(exerciseId) {
        try {
            const exercise = this.exercises.find(ex => ex.id === exerciseId);
            if (!exercise) {
                console.warn(`⚠️ Exercice ${exerciseId} non trouvé`);
                return false;
            }

            this.currentExercise = exercise;
            
            // Mettre à jour l'état global
            if (window.StateManager) {
                window.StateManager.set('exercise.current', exercise);
            }
            
            // Émettre l'événement
            if (window.EventManager) {
                window.EventManager.emit('exercise:selected', { exercise });
            }
            
            // Naviguer vers la page de l'exercice
            this.navigateTo('exercices', { exerciseId });
            
            console.log(`🎵 Exercice sélectionné: ${exercise.name}`);
            return true;
            
        } catch (error) {
            console.error(`❌ Erreur lors de la sélection de l'exercice ${exerciseId}:`, error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { 
                    context: 'NavigationManager.selectExercise',
                    exerciseId 
                });
            }
            return false;
        }
    }

    addToHistory(page) {
        this.pageHistory.push(page);
        if (this.pageHistory.length > this.maxHistory) {
            this.pageHistory.shift();
        }
    }

    updateBrowserHistory(page, params) {
        const url = new URL(window.location);
        url.searchParams.set('page', page);
        
        if (params) {
            Object.keys(params).forEach(key => {
                url.searchParams.set(key, params[key]);
            });
        }
        
        window.history.pushState({ page, params }, '', url);
    }

    goBack() {
        if (this.pageHistory.length > 0) {
            const previousPage = this.pageHistory.pop();
            this.navigateTo(previousPage, null, false);
        } else if (this.previousPage) {
            this.navigateTo(this.previousPage);
        }
    }

    getCurrentPage() {
        return this.currentPage;
    }

    getPreviousPage() {
        return this.previousPage;
    }

    getExerciseList() {
        return this.exercises;
    }

    getExerciseById(id) {
        return this.exercises.find(ex => ex.id === id);
    }

    getExercisesByCategory(category) {
        return this.exerciseCategories[category] || [];
    }

    getExerciseCategories() {
        return Object.keys(this.exerciseCategories);
    }

    getCurrentExercise() {
        return this.currentExercise;
    }

    getStats() {
        return {
            currentPage: this.currentPage,
            previousPage: this.previousPage,
            totalPages: Object.keys(this.pages).length,
            totalExercises: this.exercises.length,
            exerciseCategories: this.getExerciseCategories().length,
            currentExercise: this.currentExercise ? this.currentExercise.id : null,
            historyLength: this.pageHistory.length,
            isNavigating: this.isNavigating
        };
    }

    setDebugMode(enabled) {
        this.debugMode = enabled;
        console.log(`🧭 Mode debug NavigationManager: ${enabled ? 'activé' : 'désactivé'}`);
    }

    cleanup() {
        this.pageHistory = [];
        this.currentPage = 'accueil';
        this.previousPage = null;
        this.currentExercise = null;
        console.log('🧹 NavigationManager nettoyé');
    }
}

// Installation globale
window.NavigationManager = new NavigationManager();
window.initNavigation = () => NavigationManager.initialize();
window.getNavigationStats = () => NavigationManager.getStats();
window.setNavigationDebugMode = (enabled) => NavigationManager.setDebugMode(enabled);

// Méthodes de compatibilité avec l'ancien code
window.simpleNavigation = {
    navigateTo: (page) => NavigationManager.navigateTo(page),
    goBack: () => NavigationManager.goBack(),
    getCurrentPage: () => NavigationManager.getCurrentPage()
};

window.Ihm_listeExo = {
    ...window.Ihm_listeExo, // Préserver les méthodes existantes
    selectExercise: (id) => NavigationManager.selectExercise(id),
    getExerciseList: () => NavigationManager.getExerciseList(),
    getCurrentExercise: () => NavigationManager.getCurrentExercise()
};

console.log('✅ NavigationManager installé globalement'); 