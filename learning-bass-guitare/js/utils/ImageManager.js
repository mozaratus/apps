/**
 * GESTIONNAIRE D'IMAGES - CLASSE CENTRALISÉE
 * =========================================
 * 
 * Centralise toutes les images de l'application pour éviter les problèmes de chemins
 * et simplifier la maintenance
 */

class ImageManager {
    constructor() {
        this.images = {
            // Images d'accueil - Instruments
            instruments: {
                bass4: {
                    path: 'img/accueil/Basse4Cordes.png',
                    alt: 'Basse 4 Cordes',
                    title: 'Basse 4 Cordes'
                },
                bass5: {
                    path: 'img/accueil/Basse5Cordes.png',
                    alt: 'Basse 5 Cordes',
                    title: 'Basse 5 Cordes'
                },
                bass6: {
                    path: 'img/accueil/basse6Cordes.png',
                    alt: 'Basse 6 Cordes',
                    title: 'Basse 6 Cordes'
                },
                banjo: {
                    path: 'img/accueil/banjo.png',
                    alt: 'Banjo',
                    title: 'Banjo'
                },
                guitar: {
                    path: 'img/accueil/guitare.png',
                    alt: 'Guitare',
                    title: 'Guitare'
                },
                violin: {
                    path: 'img/accueil/violon.png',
                    alt: 'Violon',
                    title: 'Violon'
                }
            },
            
            // Icônes principales
            icons: {
                settings: {
                    path: 'img/ui-icons/gear.png',
                    alt: window.LanguageManager ? window.LanguageManager.get('modal.title', 'settings') : 'Settings',
                    title: window.LanguageManager ? window.LanguageManager.get('modal.title', 'settings') : 'Settings'
                },
                guitar: {
                    path: 'img/ui-icons/guitar.png',
                    alt: 'Guitare',
                    title: 'Guitare'
                },
                speaker: {
                    path: 'img/ui-icons/speaker.png',
                    alt: window.LanguageManager ? window.LanguageManager.get('modal.audio', 'settings') : 'Audio',
                    title: window.LanguageManager ? window.LanguageManager.get('modal.audio', 'settings') : 'Audio'
                },
                diapa: {
                    path: 'img/ui-icons/diapasonBlanc.png',
                    alt: window.LanguageManager ? window.LanguageManager.get('modal.diapason', 'settings') : 'Diapason',
                    title: window.LanguageManager ? window.LanguageManager.get('modal.diapason', 'settings') : 'Diapason'
                },
                oreille: {
                    path: 'img/ui-icons/micBlanc.png',
                    alt: 'Microphone',
                    title: 'Microphone'
                },
                backArrow: {
                    path: 'img/icone/backArrow.svg',
                    alt: 'Retour',
                    title: 'Retour'
                },
                play: {
                    path: 'img/icone/play.svg',
                    alt: 'Jouer',
                    title: 'Jouer'
                },
                stop: {
                    path: 'img/icone/stop.svg',
                    alt: 'Arrêter',
                    title: 'Arrêter'
                }
            },
            
            // Icônes de navigation
            navigation: {
                rightHand: {
                    path: 'img/icone/droitierBassisteIco.svg',
                    alt: 'Droitier',
                    title: 'Main droite'
                },
                leftHand: {
                    path: 'img/icone/gaucherBassisteIco.svg',
                    alt: 'Gaucher',
                    title: 'Main gauche'
                },
                positionUp: {
                    path: 'img/icone/choix_Haut.svg',
                    alt: 'Position haute',
                    title: 'Position haute'
                },
                positionDown: {
                    path: 'img/icone/choix_Bas.svg',
                    alt: 'Position basse',
                    title: 'Position basse'
                }
            },
            
            // Images de fond et décoratives
            backgrounds: {
                wood: {
                    path: 'img/fd_bois.jpg',
                    alt: 'Fond bois',
                    title: 'Fond bois'
                },
                cuirRouge: {
                    path: 'img/cuirRouge.png',
                    alt: 'Cuir rouge',
                    title: 'Cuir rouge'
                }
            },
            
            // Images de l'interface
            interface: {
                favicon: {
                    path: 'img/icon.png',
                    alt: 'Icône',
                    title: 'Icône'
                },
                splash: {
                    path: 'img/bass_LS.gif',
                    alt: 'Splash screen',
                    title: 'Splash screen'
                }
            },
            
            // Images des onglets de paramètres
            settings: {
                settings: {
                    src: 'img/ui-icons/gear.png',
                    alt: window.LanguageManager ? window.LanguageManager.get('modal.title', 'settings') : 'Settings',
                    title: window.LanguageManager ? window.LanguageManager.get('modal.title', 'settings') : 'Settings'
                },
                audio: {
                    src: 'img/ui-icons/speaker.png',
                    alt: window.LanguageManager ? window.LanguageManager.get('modal.audio', 'settings') : 'Audio',
                    title: window.LanguageManager ? window.LanguageManager.get('modal.audio', 'settings') : 'Audio'
                },
                diapason: {
                    src: 'img/ui-icons/diapasonBlanc.png',
                    alt: window.LanguageManager ? window.LanguageManager.get('modal.diapason', 'settings') : 'Diapason',
                    title: window.LanguageManager ? window.LanguageManager.get('modal.diapason', 'settings') : 'Diapason'
                }
            }
        };
        
        this.fallbackImage = {
            path: 'img/ui-icons/guitar.png',
            alt: 'Image non trouvée',
            title: 'Image non trouvée'
        };
        
        console.log('🖼️ ImageManager initialisé');
    }
    
    /**
     * Obtenir les informations d'une image
     * @param {string} category - Catégorie de l'image (instruments, icons, etc.)
     * @param {string} name - Nom de l'image
     * @returns {Object} Informations de l'image
     */
    getImage(category, name) {
        if (this.images[category] && this.images[category][name]) {
            return this.images[category][name];
        }
        
        console.warn(`⚠️ Image non trouvée: ${category}.${name}`);
        return this.fallbackImage;
    }
    
    /**
     * Obtenir le chemin d'une image
     * @param {string} category - Catégorie de l'image
     * @param {string} name - Nom de l'image
     * @returns {string} Chemin de l'image
     */
    getImagePath(category, name) {
        return this.getImage(category, name).path;
    }
    
    /**
     * Créer un élément img avec les bonnes propriétés
     * @param {string} category - Catégorie de l'image
     * @param {string} name - Nom de l'image
     * @param {Object} options - Options supplémentaires (width, height, className, etc.)
     * @returns {HTMLImageElement} Élément img
     */
    createImageElement(category, name, options = {}) {
        const imageInfo = this.getImage(category, name);
        const img = document.createElement('img');
        
        img.src = imageInfo.path;
        img.alt = imageInfo.alt;
        img.title = imageInfo.title;
        
        // Appliquer les options
        if (options.width) img.width = options.width;
        if (options.height) img.height = options.height;
        if (options.className) img.className = options.className;
        if (options.id) img.id = options.id;
        if (options.style) Object.assign(img.style, options.style);
        
        return img;
    }
    
    /**
     * Créer le HTML d'une image
     * @param {string} category - Catégorie de l'image
     * @param {string} name - Nom de l'image
     * @param {Object} options - Options supplémentaires
     * @returns {string} HTML de l'image
     */
    createImageHTML(category, name, options = {}) {
        const imageInfo = this.getImage(category, name);
        let html = `<img src="${imageInfo.path}" alt="${imageInfo.alt}" title="${imageInfo.title}"`;
        
        // Ajouter les attributs optionnels
        if (options.width) html += ` width="${options.width}"`;
        if (options.height) html += ` height="${options.height}"`;
        if (options.className) html += ` class="${options.className}"`;
        if (options.id) html += ` id="${options.id}"`;
        if (options.style) {
            const styleStr = Object.entries(options.style)
                .map(([key, value]) => `${key}: ${value}`)
                .join('; ');
            html += ` style="${styleStr}"`;
        }
        
        html += '>';
        return html;
    }
    
    /**
     * Vérifier si une image existe
     * @param {string} category - Catégorie de l'image
     * @param {string} name - Nom de l'image
     * @returns {boolean} True si l'image existe
     */
    hasImage(category, name) {
        return !!(this.images[category] && this.images[category][name]);
    }
    
    /**
     * Obtenir toutes les images d'une catégorie
     * @param {string} category - Catégorie des images
     * @returns {Object} Toutes les images de la catégorie
     */
    getCategoryImages(category) {
        return this.images[category] || {};
    }
    
    /**
     * Ajouter une nouvelle image
     * @param {string} category - Catégorie de l'image
     * @param {string} name - Nom de l'image
     * @param {Object} imageInfo - Informations de l'image
     */
    addImage(category, name, imageInfo) {
        if (!this.images[category]) {
            this.images[category] = {};
        }
        this.images[category][name] = imageInfo;
        console.log(`🖼️ Image ajoutée: ${category}.${name}`);
    }
    
    /**
     * Supprimer une image
     * @param {string} category - Catégorie de l'image
     * @param {string} name - Nom de l'image
     */
    removeImage(category, name) {
        if (this.images[category] && this.images[category][name]) {
            delete this.images[category][name];
            console.log(`🖼️ Image supprimée: ${category}.${name}`);
        }
    }
    
    /**
     * Lister toutes les images disponibles
     * @returns {Object} Toutes les images organisées par catégorie
     */
    listAllImages() {
        return this.images;
    }
    
    /**
     * Précharger toutes les images
     * @returns {Promise} Promise résolue quand toutes les images sont chargées
     */
    preloadAllImages() {
        const promises = [];
        
        Object.entries(this.images).forEach(([category, categoryImages]) => {
            Object.entries(categoryImages).forEach(([name, imageInfo]) => {
                const promise = new Promise((resolve, reject) => {
                    const img = new Image();
                    img.onload = () => resolve({ category, name, success: true });
                    img.onerror = () => {
                        console.warn(`⚠️ Échec du préchargement: ${category}.${name}`);
                        reject({ category, name, success: false });
                    };
                    img.src = imageInfo.path;
                });
                promises.push(promise);
            });
        });
        
        return Promise.allSettled(promises);
    }
    
    /**
     * Précharger les images d'une catégorie
     * @param {string} category - Catégorie des images à précharger
     * @returns {Promise} Promise résolue quand les images sont chargées
     */
    preloadCategory(category) {
        const categoryImages = this.getCategoryImages(category);
        const promises = [];
        
        Object.entries(categoryImages).forEach(([name, imageInfo]) => {
            const promise = new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => resolve({ category, name, success: true });
                img.onerror = () => {
                    console.warn(`⚠️ Échec du préchargement: ${category}.${name}`);
                    reject({ category, name, success: false });
                };
                img.src = imageInfo.path;
            });
            promises.push(promise);
        });
        
        return Promise.allSettled(promises);
    }
}

// Créer l'instance globale
window.ImageManager = new ImageManager();

console.log('🖼️ ImageManager prêt à l\'utilisation'); 