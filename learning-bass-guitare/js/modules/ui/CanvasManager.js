/**
 * CanvasManager - Gestionnaire des canvas d'exercices
 * Remplace Ihm_exos.js avec une architecture moderne
 * 
 * @author Learning Strings Team
 * @version 1.0.0
 */

class CanvasManager {
    constructor() {
        this.canvases = new Map();
        this.exerciseData = new Map();
        this.miniCadres = {};
        this.isInitialized = false;
        this.debugMode = false;
        this.resizeObserver = null;
        console.log('🎨 CanvasManager créé');
    }

    async initialize() {
        try {
            console.log('🎨 Initialisation de CanvasManager...');
            await this.waitForDOM();
            this.initializeExistingCanvases();
            this.setupEventListeners();
            
            // Créer les miniCadres après l'initialisation
            setTimeout(() => {
                this.createMiniCadres();
            }, 500);
            
            // Écouter les événements de changement de données d'exercices
            if (window.EventManager) {
                window.EventManager.on('exercises:dataReady', () => {
                    console.log('🎨 CanvasManager: Données d\'exercices prêtes, création des miniCadres...');
                    this.createMiniCadres();
                });
            }
            
            // Appel direct si les données sont déjà disponibles
            if (window.Ihm_listeExo && window.Ihm_listeExo.niveauEtPb_arr && window.Ihm_listeExo.niveauEtPb_arr.length > 0) {
                console.log('🎨 CanvasManager: Données déjà disponibles, création immédiate des miniCadres...');
                setTimeout(() => {
                    this.createMiniCadres();
                }, 100);
            }
            
            this.isInitialized = true;
            console.log('✅ CanvasManager initialisé');
            
            // Émettre un événement pour notifier les autres modules
            if (window.EventManager) {
                window.EventManager.emit('canvasManager:initialized');
            }
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation de CanvasManager:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'CanvasManager.initialize' });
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

    initializeExistingCanvases() {
        console.log('🎨 Recherche des canvas existants...');
        
        // Rechercher tous les canvas existants
        const existingCanvases = document.querySelectorAll('canvas[id*="exo"], canvas[id*="miniCadre"]');
        
        existingCanvases.forEach(canvas => {
            this.registerCanvas(canvas);
        });

        // Initialiser les miniCadres si les données d'exercices sont disponibles
        if (window.Ihm_listeExo && window.Ihm_listeExo.niveauEtPb_arr && window.Ihm_listeExo.niveauEtPb_arr.length > 0) {
            console.log('🎨 Données d\'exercices trouvées dans Ihm_listeExo, création des miniCadres...');
            this.createMiniCadres();
        } else if (window.JoueExo && window.JoueExo.exercices) {
            console.log('🎨 Données d\'exercices trouvées dans JoueExo, mise à jour des miniCadres...');
            this.updateMiniCadres(window.JoueExo.exercices);
        } else {
            console.log('⚠️ Aucune donnée d\'exercice disponible pour les miniCadres');
        }
    }

    registerCanvas(canvas) {
        if (!canvas || !canvas.id) {
            console.warn('⚠️ Tentative d\'enregistrement d\'un canvas invalide');
            return false;
        }

        try {
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                console.warn(`⚠️ Impossible d'obtenir le contexte 2D pour ${canvas.id}`);
                return false;
            }

            this.canvases.set(canvas.id, {
                element: canvas,
                context: ctx,
                registered: true
            });

            console.log(`✅ Canvas enregistré: ${canvas.id}`);
            return true;
        } catch (error) {
            console.error(`❌ Erreur lors de l'enregistrement du canvas ${canvas.id}:`, error);
            return false;
        }
    }

    createCanvas(numExo, config = {}) {
        const canvasId = `exo${numExo}`;
        
        // Vérifier si le canvas existe déjà
        let canvas = document.getElementById(canvasId);
        
        if (!canvas) {
            console.log(`🎨 Création du canvas ${canvasId}...`);
            canvas = document.createElement('canvas');
            canvas.id = canvasId;
            canvas.width = config.width || 800;
            canvas.height = config.height || 600;
            
            // Ajouter le canvas au DOM
            const container = document.getElementById('container-exo') || document.body;
            container.appendChild(canvas);
        }

        return this.registerCanvas(canvas) ? canvas : null;
    }

    creeCanvas(numExo) {
        // Méthode de compatibilité avec l'ancien code
        // Si c'est un appel pour les miniCadres, utiliser la fonction originale
        if (typeof window.Ihm_exo !== 'undefined' && window.Ihm_exo._originalCreeCanvas) {
            return window.Ihm_exo._originalCreeCanvas.call(window.Ihm_exo);
        }
        // Sinon, créer un nouveau canvas
        return this.createCanvas(numExo);
    }

    drawExercise(numExo, exerciseData) {
        const canvas = this.getCanvas(`exo${numExo}`);
        if (!canvas) {
            console.warn(`⚠️ Canvas exo${numExo} non trouvé pour le dessin`);
            return false;
        }

        try {
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                console.warn(`⚠️ Contexte 2D non disponible pour exo${numExo}`);
                return false;
            }

            this.drawExerciseContent(ctx, canvas, exerciseData);
            return true;
        } catch (error) {
            console.error(`❌ Erreur lors du dessin de l'exercice ${numExo}:`, error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { 
                    context: 'CanvasManager.drawExercise',
                    exerciseNum: numExo 
                });
            }
            return false;
        }
    }

    drawExerciseContent(ctx, canvas, exerciseData) {
        // Effacer le canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Dessiner les frettes et cordes
        this.drawFrettesAndStrings(ctx, canvas, exerciseData);
        
        // Dessiner les accords si présents
        if (exerciseData.accords && Array.isArray(exerciseData.accords)) {
            exerciseData.accords.forEach(accord => {
                this.drawAccord(ctx, canvas, accord);
            });
        }
    }

    drawFrettesAndStrings(ctx, canvas, exerciseData) {
        // Configuration par défaut
        const config = {
            fretCount: exerciseData.fretCount || 12,
            stringCount: exerciseData.stringCount || 4,
            canvasWidth: canvas.width,
            canvasHeight: canvas.height,
            ...exerciseData
        };

        // Dessiner les frettes verticales
        for (let i = 0; i <= config.fretCount; i++) {
            const x = (config.canvasWidth / config.fretCount) * i;
            ctx.beginPath();
            ctx.strokeStyle = '#333';
            ctx.lineWidth = i === 0 ? 3 : 1;
            ctx.moveTo(x, 0);
            ctx.lineTo(x, config.canvasHeight);
            ctx.stroke();
        }

        // Dessiner les cordes horizontales
        for (let i = 0; i <= config.stringCount; i++) {
            const y = (config.canvasHeight / config.stringCount) * i;
            ctx.beginPath();
            ctx.strokeStyle = '#666';
            ctx.lineWidth = 1;
            ctx.moveTo(0, y);
            ctx.lineTo(config.canvasWidth, y);
            ctx.stroke();
        }
    }

    drawAccord(ctx, canvas, accord) {
        if (!accord.positions || !Array.isArray(accord.positions)) {
            return;
        }

        accord.positions.forEach(position => {
            if (position.fret !== undefined && position.string !== undefined) {
                const x = (canvas.width / 12) * position.fret + (canvas.width / 12) / 2;
                const y = (canvas.height / 4) * position.string + (canvas.height / 4) / 2;
                
                // Dessiner le cercle de la note
                ctx.beginPath();
                ctx.fillStyle = position.color || '#ff6b6b';
                ctx.arc(x, y, 15, 0, 2 * Math.PI);
                ctx.fill();
                
                // Dessiner le texte de la note
                if (position.note) {
                    ctx.fillStyle = '#fff';
                    ctx.font = '12px Arial';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(position.note, x, y);
                }
            }
        });
    }

    getCanvas(numExo) {
        const canvasId = typeof numExo === 'string' ? numExo : `exo${numExo}`;
        const canvasInfo = this.canvases.get(canvasId);
        return canvasInfo ? canvasInfo.element : null;
    }

    updateMiniCadres(exercises) {
        if (!exercises || !Array.isArray(exercises)) {
            console.warn('⚠️ Données d\'exercices invalides pour updateMiniCadres');
            return;
        }

        exercises.forEach((exercise, index) => {
            const miniCadreId = `miniCadre${index + 1}`;
            let miniCadre = document.getElementById(miniCadreId);
            
            if (!miniCadre) {
                console.log(`🎨 Création du miniCadre ${miniCadreId}...`);
                miniCadre = document.createElement('canvas');
                miniCadre.id = miniCadreId;
                miniCadre.width = 150;
                miniCadre.height = 100;
                miniCadre.style.border = '1px solid #ccc';
                
                // Ajouter au conteneur approprié
                const container = document.getElementById('miniCadres-container') || document.body;
                container.appendChild(miniCadre);
            }

            this.registerCanvas(miniCadre);
            this.drawExercise(index + 1, exercise);
        });
    }

    setupEventListeners() {
        // Gestion du redimensionnement
        this.resizeObserver = new ResizeObserver(entries => {
            entries.forEach(entry => {
                const canvas = entry.target;
                const canvasInfo = this.canvases.get(canvas.id);
                if (canvasInfo) {
                    this.handleResize(canvas);
                }
            });
        });

        // Observer tous les canvas existants
        this.canvases.forEach((canvasInfo, canvasId) => {
            this.resizeObserver.observe(canvasInfo.element);
        });

        // Écouter les événements de redimensionnement de la fenêtre
        window.addEventListener('resize', this.debounce(() => {
            this.handleResize();
        }, 250));
    }

    // Méthode pour créer les miniCadres
    createMiniCadres() {
        try {
            console.log('🎨 CanvasManager: Création des miniCadres...');
            
            // Vérifier que les canvas existent avant de dessiner
            const canvasExists = document.querySelector('canvas[class*="visuAcc_"]');
            if (!canvasExists) {
                console.warn('⚠️ CanvasManager: Canvas visuAcc_ non trouvés, création ignorée');
                return false;
            }
            
            // Utiliser le système original d'Ihm_exo.creeCanvas()
            if (window.Ihm_exo && window.Ihm_exo._originalCreeCanvas) {
                console.log('🎨 CanvasManager: Utilisation de la fonction originale Ihm_exo._originalCreeCanvas()');
                window.Ihm_exo._originalCreeCanvas.call(window.Ihm_exo);
                
                // Émettre un événement pour notifier les autres modules
                if (window.EventManager) {
                    window.EventManager.emit('minicadres:created', { 
                        count: document.querySelectorAll('canvas[class*="visuAcc_"]').length,
                        method: 'Ihm_exo.creeCanvas'
                    });
                }
                
                return true;
            } else {
                console.warn('⚠️ CanvasManager: Ihm_exo.creeCanvas non disponible');
                return false;
            }

        } catch (error) {
            console.error('❌ CanvasManager: Erreur lors de la création des miniCadres:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, { context: 'CanvasManager.createMiniCadres' });
            }
            return false;
        }
    }

    // Méthode pour dessiner un miniCadre (délégation vers Ihm_exo.creeCanvas)
    drawMiniCadre(canvas, exerciseNumber) {
        console.log(`🎨 CanvasManager: Délégation du dessin du miniCadre ${exerciseNumber} vers la fonction originale`);
        if (window.Ihm_exo && window.Ihm_exo._originalCreeCanvas) {
            window.Ihm_exo._originalCreeCanvas.call(window.Ihm_exo);
        }
    }

    // Méthode pour forcer la régénération des miniCadres
    forceRegenerateMiniCadres() {
        console.log('🎨 CanvasManager: Régénération forcée des miniCadres...');
        return this.createMiniCadres();
    }

    // Méthode pour obtenir le statut des miniCadres
    getMiniCadresStatus() {
        const miniCadres = document.querySelectorAll('canvas[class*="visuAcc_"]');
        return {
            count: miniCadres.length,
            exerciseDataAvailable: !!(window.Ihm_listeExo && window.Ihm_listeExo.niveauEtPb_arr && window.Ihm_listeExo.niveauEtPb_arr.length > 0),
            containerExists: !!document.getElementById('listeExos_div'),
            miniCadresFound: Array.from(miniCadres).map(canvas => canvas.className)
        };
    }

    handleResize(canvas = null) {
        if (canvas) {
            // Redimensionner un canvas spécifique
            const canvasInfo = this.canvases.get(canvas.id);
            if (canvasInfo) {
                // Redessiner le contenu si nécessaire
                const exerciseData = this.exerciseData.get(canvas.id);
                if (exerciseData) {
                    this.drawExerciseContent(canvasInfo.context, canvas, exerciseData);
                }
            }
        } else {
            // Redimensionner tous les canvas
            this.canvases.forEach((canvasInfo, canvasId) => {
                const exerciseData = this.exerciseData.get(canvasId);
                if (exerciseData) {
                    this.drawExerciseContent(canvasInfo.context, canvasInfo.element, exerciseData);
                }
            });
        }
    }

    setDebugMode(enabled) {
        this.debugMode = enabled;
        console.log(`🎨 Mode debug CanvasManager: ${enabled ? 'activé' : 'désactivé'}`);
    }

    getStats() {
        return {
            totalCanvases: this.canvases.size,
            initialized: this.isInitialized,
            debugMode: this.debugMode,
            canvasIds: Array.from(this.canvases.keys())
        };
    }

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

    cleanup() {
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
        }
        
        this.canvases.clear();
        this.exerciseData.clear();
        this.isInitialized = false;
        
        console.log('🧹 CanvasManager nettoyé');
    }
}

// Installation globale
window.CanvasManager = new CanvasManager();
window.initCanvas = () => CanvasManager.initialize();
window.getCanvasStats = () => CanvasManager.getStats();
window.setCanvasDebugMode = (enabled) => CanvasManager.setDebugMode(enabled);

// Initialisation automatique après un délai
setTimeout(() => {
    if (window.CanvasManager && !window.CanvasManager.isInitialized) {
        console.log('🎨 Initialisation automatique de CanvasManager...');
        window.CanvasManager.initialize();
    }
}, 1000);

// Méthodes de compatibilité avec l'ancien code
// Préserver l'objet Ihm_exo existant et ajouter nos méthodes
if (!window.Ihm_exo) {
    window.Ihm_exo = {};
}

// 🎯 MODIFICATION : Ne plus intercepter creeCanvas pour permettre les miniCadres
// Sauvegarder la fonction originale si elle existe
if (window.Ihm_exo.creeCanvas && !window.Ihm_exo._originalCreeCanvas) {
    window.Ihm_exo._originalCreeCanvas = window.Ihm_exo.creeCanvas;
}

// 🎯 DÉSACTIVER l'interception pour permettre aux miniCadres de fonctionner
// window.Ihm_exo.creeCanvas = function(numExo) { 
//     // Si c'est un appel pour les miniCadres, utiliser la fonction originale
//     if (window.Ihm_exo._originalCreeCanvas) {
//         return window.Ihm_exo._originalCreeCanvas.call(window.Ihm_exo);
//     }
//     // Sinon, utiliser CanvasManager
//     return window.CanvasManager.creeCanvas(numExo); 
// };

// 🎯 Utiliser directement la fonction originale pour les miniCadres
if (window.Ihm_exo._originalCreeCanvas) {
    window.Ihm_exo.creeCanvas = window.Ihm_exo._originalCreeCanvas;
}
window.Ihm_exo.drawExercise = function(numExo, data) { return window.CanvasManager.drawExercise(numExo, data); };

// Exposer directement sur CanvasManager pour compatibilité
window.CanvasManager.creeCanvas = window.CanvasManager.creeCanvas.bind(window.CanvasManager);

console.log('✅ CanvasManager installé globalement'); 