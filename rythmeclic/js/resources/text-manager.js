/**
 * Gestionnaire de ressources textuelles pour la traduction
 */
class TextManager {
    constructor() {
        this.textes = null;
        this.currentLanguage = 'fr';
        this.loaded = false;
        this.loadPromise = null;
    }

    /**
     * Applique la langue et la direction (RTL pour l'arabe, LTR sinon) sur <html>
     */
    applyDocumentLanguage(lang) {
        if (typeof document !== 'undefined' && document.documentElement) {
            document.documentElement.lang = lang;
            document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
        }
    }

    /**
     * Détecte la langue initiale depuis localStorage ou le navigateur
     */
    detectInitialLanguage() {
        if (!this.textes) return 'fr';

        try {
            if (typeof localStorage !== 'undefined') {
                const saved = localStorage.getItem('rythmeClicLanguage');
                if (saved && this.textes[saved]) {
                    return saved;
                }
            }
        } catch (e) {
            // Ignorer les erreurs d'accès au localStorage
        }

        if (typeof navigator !== 'undefined') {
            const navLang = (navigator.language || navigator.userLanguage || '').split('-')[0].toLowerCase();
            if (navLang && this.textes[navLang]) {
                return navLang;
            }
        }

        return this.textes.fr ? 'fr' : Object.keys(this.textes)[0] || 'fr';
    }

    /**
     * Charge les ressources textuelles
     */
    async load() {
        if (this.loaded) {
            return;
        }
        if (this.loadPromise) {
            return this.loadPromise;
        }

        this.loadPromise = (async () => {
            try {
                const response = await fetch('js/resources/textes.json?v=20261221f');
                this.textes = await response.json();
                this.loaded = true;
            } catch (error) {
                console.log('❌ Erreur lors du chargement des ressources: ' + error, 'error', 'system');
                // Fallback avec des textes par défaut
                this.textes = this.getDefaultTextes();
                this.loaded = true;
            }

            this.currentLanguage = this.detectInitialLanguage();
            this.applyDocumentLanguage(this.currentLanguage);
        })();

        return this.loadPromise;
    }

    /**
     * Recherche une clé imbriquée dans un dictionnaire de langue
     */
    resolveKey(langObj, keys) {
        let value = langObj;
        for (const k of keys) {
            if (value !== null && value !== undefined && typeof value === 'object' && Object.prototype.hasOwnProperty.call(value, k)) {
                value = value[k];
            } else {
                return undefined;
            }
        }
        return value;
    }

    /**
     * Obtient un texte par sa clé
     */
    get(key, params = {}) {
        if (!this.loaded || !this.textes) {
            return key; // Fallback
        }

        const keys = key.split('.');
        let value = this.resolveKey(this.textes[this.currentLanguage], keys);

        // Fallback vers le français si la clé est absente dans la langue courante
        if (value === undefined && this.currentLanguage !== 'fr' && this.textes.fr) {
            value = this.resolveKey(this.textes.fr, keys);
        }

        if (value === undefined) {
            return key; // Fallback
        }

        // Remplacer les paramètres dans le texte
        if (typeof value === 'string') {
            Object.keys(params).forEach(param => {
                value = value.split(`{${param}}`).join(params[param]);
            });
        }

        return value;
    }

    /**
     * Retourne la langue courante
     */
    getLanguage() {
        return this.currentLanguage;
    }

    /**
     * Retourne la liste des langues supportées
     */
    getSupportedLanguages() {
        return this.textes ? Object.keys(this.textes) : ['fr'];
    }

    /**
     * Change la langue
     */
    setLanguage(lang) {
        const normalized = typeof lang === 'string' ? lang.trim().toLowerCase() : '';
        if (this.textes && this.textes[normalized]) {
            this.currentLanguage = normalized;
            try {
                if (typeof localStorage !== 'undefined') {
                    localStorage.setItem('rythmeClicLanguage', normalized);
                }
            } catch (e) {
                // Ignorer les erreurs d'accès au localStorage
            }
            this.applyDocumentLanguage(normalized);
            if (typeof document !== 'undefined') {
                document.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang: normalized } }));
            }
            return true;
        }
        return false;
    }

    /**
     * Textes par défaut en cas d'erreur de chargement
     */
    getDefaultTextes() {
        return {
            fr: {
                navigation: {
                    welcome: {
                        title: "RythmeClic",
                        message1: "Bienvenue dans RythmeClic !",
                        message2: "Cliquez sur \"Activer le son\" pour commencer.",
                        activateButton: "<img class='ui-icon' src='img/ui-icons/speaker.png' alt=''> Activer le son"
                    },
                    menu: {
                        title: "RythmeClic",
                        startButton: "<img class='ui-icon' src='img/ui-icons/play-game.png' alt=''> Commencer",
                        settingsButton: "<img class='ui-icon' src='img/ui-icons/gear.png' alt=''> Réglages",
                        historyButton: "<img class='ui-icon' src='img/ui-icons/chart.png' alt=''> Historique"
                    },
                    game: {
                        title: "<img class='ui-icon' src='img/ui-icons/play-game.png' alt=''> Jeu en cours",
                        backButton: "<img class='ui-icon' src='img/ui-icons/arrow-left.png' alt=''> Retour",
                        restartButton: "<img class='ui-icon' src='img/ui-icons/retry.png' alt=''> Rejouer",
                        menuButton: "<img class='ui-icon' src='img/ui-icons/home.png' alt=''> Menu"
                    },
                    settings: {
                        title: "<img class='ui-icon' src='img/ui-icons/gear.png' alt=''> Réglages",
                        closeButton: "<img class='ui-icon' src='img/ui-icons/close.png' alt=''>"
                    },
                    history: {
                        title: "<img class='ui-icon' src='img/ui-icons/chart.png' alt=''> Historique des scores",
                        closeButton: "<img class='ui-icon' src='img/ui-icons/close.png' alt=''>"
                    }
                },
                game: {
                    instructions: {
                        pc: "Appuyez sur <b>la barre d'espace</b> en même temps<br>que le curseur passe sur la pastille bleue.",
                        mobile: "Appuyez sur <b>le bouton ci-dessous</b> en même temps<br>que le curseur passe sur la pastille bleue.",
                        tapButton: "TAP"
                    },
                    feedback: {
                        waiting: "Attendez le prochain temps...",
                        expert: "Expert !",
                        veryGood: "Très bien !",
                        average: "Moyen",
                        error: "Erreur"
                    },
                    counter: {
                        remaining: "Coups restants :"
                    }
                },
                settings: {
                    rhythms: {
                        label: "Rythmes prédéfinis :",
                        placeholder: "-- Choisir un rythme --",
                        saveButton: "<img class='ui-icon' src='img/ui-icons/save.png' alt=''> Sauvegarder",
                        deleteButton: "<img class='ui-icon' src='img/ui-icons/trash.png' alt=''> Supprimer"
                    },
                    game: {
                        nbTempsLabel: "Nombre de temps :",
                        nbCoupsLabel: "Nombre de coups :"
                    },
                    audio: {
                        speedLabel: "Rapidité",
                        vol1Label: "Volume Tchhh",
                        vol2Label: "Volume Poom"
                    }
                },
                results: {
                    legend: {
                        expert: "Expert",
                        veryGood: "Très Bien",
                        average: "Moyen",
                        error: "Erreur"
                    },
                    actions: {
                        restart: "<img class='ui-icon' src='img/ui-icons/retry.png' alt=''> Rejouer",
                        menu: "<img class='ui-icon' src='img/ui-icons/home.png' alt=''> Menu"
                    }
                },
                history: {
                    clearButton: "Effacer l'historique"
                },
                rhythms: {
                    "bossa-nova": "Bossa-nova",
                    "rumba": "Rumba",
                    "samba": "Samba",
                    "custom1": "Rythme personnalisé 1",
                    "custom2": "Rythme personnalisé 2",
                    "custom3": "Rythme personnalisé 3"
                }
            }
        };
    }
}

// Instance globale
window.textManager = new TextManager();

// Fonction utilitaire pour obtenir un texte
window.getText = (key, params) => window.textManager.get(key, params);

// Variante qui renvoie une chaîne vide (jamais la clé brute) si le texte est absent
window.tr = (key, params) => {
    const value = window.textManager.get(key, params);
    return value === key ? '' : value;
};

/**
 * Applique les traductions déclarées dans le HTML :
 * data-i18n (texte), data-i18n-html (HTML), data-i18n-aria, data-i18n-placeholder, data-i18n-title
 */
window.applyI18nAttributes = (root = document) => {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = window.tr(el.getAttribute('data-i18n')); });
    root.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = window.tr(el.getAttribute('data-i18n-html')); });
    [['data-i18n-aria', 'aria-label'], ['data-i18n-placeholder', 'placeholder'], ['data-i18n-title', 'title']].forEach(([dataAttr, attr]) => {
        root.querySelectorAll('[' + dataAttr + ']').forEach(el => { el.setAttribute(attr, window.tr(el.getAttribute(dataAttr))); });
    });
};
document.addEventListener('languageChanged', () => window.applyI18nAttributes());

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', async () => {
    await window.textManager.load();
    window.applyI18nAttributes();
}); 