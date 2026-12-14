/**
 * MIGRATION VERS L'INTERNATIONALISATION
 * =====================================
 * 
 * Script pour remplacer progressivement les textes en dur
 * par des appels au système d'internationalisation
 */

class InternationalizationMigration {
    constructor() {
        this.migrationMap = {
            // Textes de l'interface
            'Chargement...': 'common.loading',
            'Erreur': 'common.error',
            'Succès': 'common.success',
            'Attention': 'common.warning',
            'Annuler': 'common.cancel',
            'Confirmer': 'common.confirm',
            'Sauvegarder': 'common.save',
            'Fermer': 'common.close',
            'Retour': 'common.back',
            'Suivant': 'common.next',
            'Précédent': 'common.previous',
            'Jouer': 'common.play',
            'Arrêter': 'common.stop',
            'Pause': 'common.pause',
            'Paramètres': 'common.settings',
            'Aide': 'common.help',
            
            // Textes du microphone
            'Microphone connecté': 'microphone.connected',
            'Microphone déconnecté': 'microphone.disconnected',
            'Microphone actif': 'microphone.active',
            'Microphone inactif': 'microphone.inactive',
            'Microphone non trouvé': 'microphone.notFound',
            'Autorisation accordée': 'microphone.authorized',
            'Microphone autorisé': 'microphone.authorized',
            'Microphone refusé': 'microphone.denied',
            'Demande d\'autorisation nécessaire': 'microphone.permissionRequired',
            'Cliquez sur "Tester" pour vérifier l\'accès': 'microphone.clickToTest',
            
            // Textes de fréquence
            'Fréquence détectée': 'frequency.detected',
            'Fréquence détectée (fallback)': 'frequency.detectedFallback',
            'Test terminé': 'test.completed',
            
            // Textes d'exercices
            'Exercice terminé': 'exercise.completed',
            'Exercice réussi': 'exercise.success',
            'Exercice échoué': 'exercise.failed',
            'Note correcte': 'exercise.noteCorrect',
            'Note incorrecte': 'exercise.noteIncorrect',
            'Score': 'exercise.score',
            'Temps': 'exercise.time',
            'Vitesse': 'exercise.speed',
            
            // Textes de navigation
            'Accueil': 'navigation.home',
            'Exercices': 'navigation.exercises',
            'Manche': 'navigation.fretboard',
            'Partoche': 'navigation.sheet',
            'Solfège': 'navigation.solfeggio',
            'Rythme': 'navigation.rhythm'
        };
    }
    
    /**
     * Initialiser la migration
     */
    init() {
        console.log('🌍 Initialisation de la migration vers l\'internationalisation...');
        
        // Vérifier que LanguageManager est disponible
        if (!window.LanguageManager) {
            console.warn('⚠️ LanguageManager non disponible - migration impossible');
            return;
        }
        
        // Ajouter les textes manquants au LanguageManager
        this.addMissingTexts();
        
        // Remplacer les textes en dur dans l'interface
        this.replaceHardcodedTexts();
        
        console.log('✅ Migration vers l\'internationalisation terminée');
    }
    
    /**
     * Ajouter les textes manquants au LanguageManager
     */
    addMissingTexts() {
        const missingTexts = {
            fr: {
                microphone: {
                    connected: 'Microphone connecté',
                    disconnected: 'Microphone déconnecté',
                    active: 'Microphone actif',
                    inactive: 'Microphone inactif (pas de données)',
                    notFound: 'Microphone non trouvé',
                    authorized: 'Microphone autorisé',
                    denied: 'Microphone refusé - Autorisez dans les paramètres',
                    permissionRequired: 'Demande d\'autorisation nécessaire',
                    clickToTest: 'Cliquez sur "Tester" pour vérifier l\'accès'
                },
                frequency: {
                    detected: 'Fréquence détectée',
                    detectedFallback: 'Fréquence détectée (fallback)'
                },
                test: {
                    completed: 'Test terminé'
                },
                exercise: {
                    completed: 'Exercice terminé',
                    success: 'Exercice réussi',
                    failed: 'Exercice échoué',
                    noteCorrect: 'Note correcte',
                    noteIncorrect: 'Note incorrecte',
                    score: 'Score',
                    time: 'Temps',
                    speed: 'Vitesse'
                },
                navigation: {
                    home: 'Accueil',
                    exercises: 'Exercices',
                    fretboard: 'Manche',
                    sheet: 'Partoche',
                    solfeggio: 'Solfège',
                    rhythm: 'Rythme'
                }
            },
            en: {
                microphone: {
                    connected: 'Microphone connected',
                    disconnected: 'Microphone disconnected',
                    active: 'Microphone active',
                    inactive: 'Microphone inactive (no data)',
                    notFound: 'Microphone not found',
                    authorized: 'Microphone authorized',
                    denied: 'Microphone denied - Allow in settings',
                    permissionRequired: 'Permission request required',
                    clickToTest: 'Click "Test" to verify access'
                },
                frequency: {
                    detected: 'Frequency detected',
                    detectedFallback: 'Frequency detected (fallback)'
                },
                test: {
                    completed: 'Test completed'
                },
                exercise: {
                    completed: 'Exercise completed',
                    success: 'Exercise successful',
                    failed: 'Exercise failed',
                    noteCorrect: 'Correct note',
                    noteIncorrect: 'Incorrect note',
                    score: 'Score',
                    time: 'Time',
                    speed: 'Speed'
                },
                navigation: {
                    home: 'Home',
                    exercises: 'Exercises',
                    fretboard: 'Fretboard',
                    sheet: 'Sheet',
                    solfeggio: 'Solfeggio',
                    rhythm: 'Rhythm'
                }
            }
        };
        
        // Ajouter les textes manquants
        Object.keys(missingTexts).forEach(lang => {
            if (!window.LanguageManager.texts[lang]) {
                window.LanguageManager.texts[lang] = {};
            }
            
            Object.keys(missingTexts[lang]).forEach(category => {
                if (!window.LanguageManager.texts[lang][category]) {
                    window.LanguageManager.texts[lang][category] = {};
                }
                
                Object.assign(window.LanguageManager.texts[lang][category], missingTexts[lang][category]);
            });
        });
        
        console.log('✅ Textes manquants ajoutés au LanguageManager');
    }
    
    /**
     * Remplacer les textes en dur dans l'interface
     */
    replaceHardcodedTexts() {
        // Remplacer les textes dans les éléments existants
        this.replaceTextInElements();
        
        // Observer les nouveaux éléments ajoutés
        this.observeNewElements();
    }
    
    /**
     * Remplacer les textes dans les éléments existants
     */
    replaceTextInElements() {
        const elements = document.querySelectorAll('[data-i18n]');
        elements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (key) {
                const translation = window.LanguageManager.get(key);
                if (translation) {
                    if (element.tagName === 'INPUT' && element.type === 'placeholder') {
                        element.placeholder = translation;
                    } else {
                        element.textContent = translation;
                    }
                }
            }
        });
    }
    
    /**
     * Observer les nouveaux éléments ajoutés
     */
    observeNewElements() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        this.processNewElement(node);
                    }
                });
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }
    
    /**
     * Traiter un nouvel élément
     */
    processNewElement(element) {
        // Vérifier si l'élément a un attribut data-i18n
        if (element.hasAttribute('data-i18n')) {
            const key = element.getAttribute('data-i18n');
            const translation = window.LanguageManager.get(key);
            if (translation) {
                element.textContent = translation;
            }
        }
        
        // Vérifier les enfants
        const children = element.querySelectorAll('[data-i18n]');
        children.forEach(child => {
            const key = child.getAttribute('data-i18n');
            const translation = window.LanguageManager.get(key);
            if (translation) {
                child.textContent = translation;
            }
        });
    }
    
    /**
     * Remplacer un texte en dur par un appel à getText
     */
    replaceText(text) {
        const key = this.migrationMap[text];
        if (key) {
            return window.LanguageManager.get(key);
        }
        return text;
    }
    
    /**
     * Obtenir la clé de traduction pour un texte
     */
    getTranslationKey(text) {
        return this.migrationMap[text] || null;
    }
}

// Initialiser la migration
const i18nMigration = new InternationalizationMigration();

// Exposer globalement
window.i18nMigration = i18nMigration;

// Auto-initialisation si LanguageManager est disponible
if (window.LanguageManager) {
    i18nMigration.init();
} else {
    // Attendre que LanguageManager soit chargé
    document.addEventListener('DOMContentLoaded', () => {
        if (window.LanguageManager) {
            i18nMigration.init();
        }
    });
}

console.log('🌍 Script de migration vers l\'internationalisation chargé');
