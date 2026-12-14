/**
 * Navigation Manager
 * Gestion de la navigation et des retours à l'accueil
 */

class NavigationManager {
    constructor() {
        this.initializeEventListeners();
    }

    /**
     * Initialise les écouteurs d'événements
     */
    initializeEventListeners() {
        document.addEventListener('DOMContentLoaded', () => {
            this.setupNavigationButtons();
        });
    }

    /**
     * Configure les boutons de navigation
     */
    setupNavigationButtons() {
        // Bouton de retour à l'accueil
        const backButton = document.querySelector('[onclick="backToAccueil()"]');
        if (backButton) {
            backButton.onclick = () => this.backToAccueil();
        }
    }

    /**
     * Retourne à l'accueil
     */
    backToAccueil() {
        console.log('🏠 Retour à l\'accueil');

        const exerciseTitle = document.getElementById('activeExerciseTitle');
        if (exerciseTitle) {
            exerciseTitle.textContent = '';
            exerciseTitle.classList.remove('is-visible');
        }
        
        // CORRECTION : Arrêter le décompte automatique
        if (typeof Ihm_glob !== 'undefined') {
            // Marquer l'exercice comme en cours de finition pour éviter le relancement
            Ihm_glob.exerciseFinishing = true;
            
            // Arrêter le décompte automatique s'il est en cours
            if (Ihm_glob.autoReplayTimeoutId) {
                clearTimeout(Ihm_glob.autoReplayTimeoutId);
                Ihm_glob.autoReplayTimeoutId = null;
                console.log('🛑 Décompte automatique arrêté lors du retour à l\'accueil');
            }
            
            // Arrêter le flag de relancement
            Ihm_glob.isAutoReplaying = false;
            console.log('🛑 Flag isAutoReplaying remis à false');
        }
        
        // Masquer les sections d'exercice
        const seqSec = document.getElementById('seq_sec');
        if (seqSec) {
            seqSec.style.display = 'none';
        }
        
        // Afficher la liste des exercices
        if (typeof Ihm_listeExo !== 'undefined' && typeof Ihm_listeExo.affDiv === 'function') {
            Ihm_listeExo.affDiv();
        }
        
        // CORRECTION : Réinitialiser le flag après un délai
        setTimeout(() => {
            if (typeof Ihm_glob !== 'undefined') {
                Ihm_glob.exerciseFinishing = false;
                console.log('✅ Flag exerciseFinishing réinitialisé après retour à l\'accueil');
            }
        }, 1000);
    }
}

// Initialisation globale
window.NavigationManager = new NavigationManager();

// Fonction globale pour compatibilité
window.backToAccueil = () => window.NavigationManager.backToAccueil();
