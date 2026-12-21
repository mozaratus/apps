/**
 * APPLICATEUR DE TRADUCTIONS - Learning Strings
 * =============================================
 * 
 * Applique automatiquement les traductions à tous les éléments
 * avec l'attribut data-translate
 */

class TranslationApplier {
    constructor() {
        this.observer = null;
        this.isInitialized = false;
    }

    /**
     * Initialiser l'applicateur de traductions
     */
    init() {
        if (this.isInitialized) return;
        
        console.log('🌍 Initialisation de l\'applicateur de traductions...');
        
        // Appliquer les traductions existantes
        this.applyAllTranslations();
        
        // Observer les changements dans le DOM pour appliquer les traductions aux nouveaux éléments
        this.setupObserver();

        // Langue changée dans les paramètres : on retraduit tout de suite
        window.addEventListener('languageChanged', () => this.applyAllTranslations());
        
        this.isInitialized = true;
        console.log('✅ Applicateur de traductions initialisé');
    }

    /**
     * Appliquer toutes les traductions
     */
    applyAllTranslations() {
        const elements = document.querySelectorAll('[data-translate]');
        console.log(`🌍 Application des traductions à ${elements.length} éléments`);
        
        elements.forEach(element => {
            this.translateElement(element);
        });
    }

    /**
     * Traduire un élément spécifique
     */
    translateElement(element) {
        const key = element.getAttribute('data-translate');
        if (key) {
            // Extraire la catégorie et la clé
            const parts = key.split('.');
            const category = parts[0];
            const subKey = parts.slice(1).join('.');

            // Obtenir la traduction
            const translation = this.getTranslation(category, subKey);
            if (translation) {
                // Appliquer la traduction selon le type d'élément
                this.applyTranslation(element, translation);
            } else {
                console.warn(`⚠️ Traduction manquante pour: ${key}`);
            }
        }

        // Attributs aria/label/title/placeholder traduits
        const attrMap = [
            ['data-translate-aria', 'aria-label'],
            ['data-translate-title', 'title'],
            ['data-translate-placeholder', 'placeholder']
        ];
        attrMap.forEach(([dataAttr, attr]) => {
            const k = element.getAttribute(dataAttr);
            if (!k) return;
            const parts = k.split('.');
            const category = parts[0];
            const subKey = parts.slice(1).join('.');
            const tr = this.getTranslation(category, subKey);
            if (tr) element.setAttribute(attr, tr);
        });
    }

    /**
     * Obtenir une traduction
     */
    getTranslation(category, key) {
        if (!window.LanguageManager) {
            console.warn('⚠️ LanguageManager non disponible');
            return null;
        }

        try {
            return window.LanguageManager.get(key, category);
        } catch (error) {
            console.warn(`⚠️ Erreur lors de la récupération de la traduction: ${category}.${key}`, error);
            return null;
        }
    }

    /**
     * Appliquer une traduction à un élément
     */
    applyTranslation(element, translation) {
        const tagName = element.tagName.toLowerCase();
        
        switch (tagName) {
            case 'input':
                if (element.type === 'placeholder') {
                    element.placeholder = translation;
                } else {
                    element.value = translation;
                }
                break;
                
            case 'img':
                element.alt = translation;
                element.title = translation;
                break;
                
            case 'button':
            case 'a':
            case 'label':
            case 'span':
            case 'div':
            case 'h1':
            case 'h2':
            case 'h3':
            case 'h4':
            case 'h5':
            case 'h6':
            case 'p':
            default:
                this.setTextPreservingIcons(element, translation);
                break;
        }
    }

    /**
     * Remplace le texte sans supprimer les icônes (img/svg/picture/canvas)
     * déjà présentes dans l'élément. Évite que la traduction efface
     * l'image d'un bouton comme « Connecter le microphone ».
     */
    setTextPreservingIcons(element, translation) {
        const hasVisual = element.querySelector &&
            element.querySelector('img, svg, picture, canvas');
        if (!hasVisual) {
            element.textContent = translation;
            return;
        }
        // Retirer uniquement les nœuds texte, conserver les éléments visuels
        Array.from(element.childNodes).forEach(node => {
            if (node.nodeType === Node.TEXT_NODE) {
                element.removeChild(node);
            }
        });
        element.appendChild(document.createTextNode(' ' + translation));
    }

    /**
     * Configurer l'observateur pour les nouveaux éléments
     */
    setupObserver() {
        if (!window.MutationObserver) {
            console.warn('⚠️ MutationObserver non supporté');
            return;
        }

        this.observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            // Vérifier si le nouveau nœud a des attributs data-translate
                            if (node.hasAttribute && node.hasAttribute('data-translate')) {
                                this.translateElement(node);
                            }
                            
                            // Vérifier les enfants du nouveau nœud
                            const children = node.querySelectorAll('[data-translate]');
                            children.forEach(child => this.translateElement(child));
                        }
                    });
                }
            });
        });

        this.observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        console.log('✅ Observateur de traductions configuré');
    }

    /**
     * Arrêter l'observateur
     */
    stop() {
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
            console.log('🛑 Observateur de traductions arrêté');
        }
    }

    /**
     * Forcer la mise à jour de toutes les traductions
     */
    refresh() {
        console.log('🔄 Actualisation des traductions...');
        this.applyAllTranslations();
    }

    /**
     * Traduire un élément spécifique par ID
     */
    translateById(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            this.translateElement(element);
        } else {
            console.warn(`⚠️ Élément non trouvé: ${elementId}`);
        }
    }

    /**
     * Traduire tous les éléments d'une classe spécifique
     */
    translateByClass(className) {
        const elements = document.querySelectorAll(`.${className}[data-translate]`);
        elements.forEach(element => this.translateElement(element));
    }
}

// Instance globale
const translationApplier = new TranslationApplier();

// Fonctions globales
window.translationApplier = translationApplier;

/**
 * Initialiser l'applicateur de traductions
 */
function initTranslationApplier() {
    translationApplier.init();
}

/**
 * Actualiser toutes les traductions
 */
function refreshTranslations() {
    translationApplier.refresh();
}

/**
 * Traduire un élément par ID
 */
function translateElementById(elementId) {
    translationApplier.translateById(elementId);
}

// Initialisation automatique quand le DOM est prêt
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        // Attendre que LanguageManager soit disponible
        if (window.LanguageManager) {
            initTranslationApplier();
        } else {
            // Attendre un peu et réessayer
            setTimeout(() => {
                if (window.LanguageManager) {
                    initTranslationApplier();
                } else {
                    console.warn('⚠️ LanguageManager non disponible, initialisation différée');
                    // Réessayer après 1 seconde
                    setTimeout(() => {
                        if (window.LanguageManager) {
                            initTranslationApplier();
                        } else {
                            console.error('❌ LanguageManager toujours non disponible après délai');
                        }
                    }, 1000);
                }
            }, 100);
        }
    });
} else {
    // DOM déjà chargé
    if (window.LanguageManager) {
        initTranslationApplier();
    } else {
        // Attendre un peu et réessayer
        setTimeout(() => {
            if (window.LanguageManager) {
                initTranslationApplier();
            } else {
                console.warn('⚠️ LanguageManager non disponible, initialisation différée');
                // Réessayer après 1 seconde
                setTimeout(() => {
                    if (window.LanguageManager) {
                        initTranslationApplier();
                    } else {
                        console.error('❌ LanguageManager toujours non disponible après délai');
                    }
                }, 1000);
            }
        }, 100);
    }
}

console.log('🌍 TranslationApplier chargé - Utilisez initTranslationApplier() pour démarrer');
