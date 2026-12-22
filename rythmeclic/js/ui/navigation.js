// --- Gestionnaire de navigation ---
import { LevelIntegration } from './level-integration.js?v=20261221f';

export function showTab(tabName) {
    console.log('📑 Changement vers l\'onglet:', tabName);
    
    // Masquer tous les onglets
    const tabPanels = document.querySelectorAll('.tab-panel');
    tabPanels.forEach(panel => {
        panel.classList.remove('active');
    });
    
    // Désactiver tous les boutons
    const tabButtons = document.querySelectorAll('.nav-tab');
    tabButtons.forEach(button => {
        button.classList.remove('active');
    });
    
    // Activer l'onglet sélectionné
    const targetPanel = document.getElementById(`tab-${tabName}`);
    const targetButton = document.querySelector(`[data-tab="${tabName}"]`);
    
    if (targetPanel) {
        targetPanel.classList.add('active');
    }
    
    if (targetButton) {
        targetButton.classList.add('active');
    }
    
    console.log('📋 Changement d\'onglet effectué');
    
    // Actions spécifiques selon l'onglet
    switch(tabName) {
        case 'game':
            console.log('🎮 Onglet Jeu activé');
            break;
        case 'settings':
            console.log('⚙️ Onglet Réglages activé');
            break;
        case 'history':
            console.log('📊 Onglet Historique activé');
            break;
    }
}

export function showPage(pageId) {
    console.log('📄 Changement de page vers:', pageId);
    
    // Masquer toutes les pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
        page.classList.remove('active');
    });
    
    // Afficher la page demandée
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // Actions spécifiques selon la page
    switch(pageId) {
        case 'page-main':
            showTab('game'); // Par défaut, afficher l'onglet jeu
            break;
    }
}

// --- Fonctions pour compatibilité avec l'ancien code ---
export function restartGame() {
    console.log('🔄 Restart game appelé');
    // Logique de redémarrage du jeu
}

export function startNewGame() {
    console.log('🔄 Recommencer une nouvelle partie (Mode Niveaux)');
    
    // Initialiser le système de niveaux si nécessaire
    if (!window.levelSystemInitialized) {
        LevelIntegration.init();
        window.levelSystemInitialized = true;
    }

    // Masquer la vue des résultats
    const resultsView = document.getElementById('results-view');
    if (resultsView) {
        resultsView.style.display = 'none';
    }
    
    // Afficher la vue de jeu
    const gameView = document.getElementById('game-view');
    if (gameView) {
        gameView.style.display = 'block';
    }
    
    // Réinitialiser l'interface de jeu
    if (window.hideGameInterface) {
        window.hideGameInterface();
    }
    
    // Réinitialiser les variables de jeu
    if (window.nbClick !== undefined) window.nbClick = 0;
    if (Array.isArray(window.lesDelais)) {
        window.lesDelais.length = 0;
    } else if (window.lesDelais !== undefined) {
        window.lesDelais = [];
    }
    if (window.start_b !== undefined) window.start_b = false;
    if (window.lastClickTime !== undefined) window.lastClickTime = 0;
    
    // Redessiner le canvas
    if (window.horloge) {
        window.horloge.dessine();
    }
    
    // Lancer le niveau actuel via le nouveau système
    LevelIntegration.startCurrentLevel();
}

export function changeTheme(themeName) {
    console.log('🎨 Changement de thème vers:', themeName);
    
    // Supprimer toutes les classes de thème
    document.documentElement.classList.remove('theme-dark', 'theme-default', 'theme-monochrome');
    
    // Ajouter la classe du thème sélectionné
    document.documentElement.classList.add(`theme-${themeName}`);
    
    // Sauvegarder le thème dans localStorage
    localStorage.setItem('rythmeClicTheme', themeName);
    
    console.log(`✅ Thème ${themeName} appliqué`);
}

// --- Exposer les fonctions globalement pour compatibilité ---
window.showTab = showTab;
window.showPage = showPage;
window.restartGame = restartGame;
window.startNewGame = startNewGame;
window.changeTheme = changeTheme;