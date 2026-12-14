/**
 * MancheManager - Gestionnaire du manche de l'instrument
 * Remplace Ihm_Manche.js avec une architecture moderne
 * 
 * @author Learning Strings Team
 * @version 1.0.0
 */

class MancheManager {
    constructor() {
        this.isInitialized = false;
        this.debugMode = false;
        
        // Éléments DOM
        this.divCercle = null;
        this.divCordeFretDiams = null;
        this.divNotes = null;
        this.divFreq = null;
        this.divAccNotes = null;
        
        // État du manche
        this.width = 0;
        this.height = 0;
        this.nbFrettes = 0;
        this.nbCordes = 0;
        this.sens = 'left';
        this.grosseCordeEnHaut = true;
        
        // Données des frettes
        this.frette_arr = [];
        this.largeurDoigt = 0;
        
        // Configuration des couleurs
        this.modeNoteCouleur = 0;
        this.posNotePourFl_arr = [];
        
        // Images des accords
        this.imgAcc_arr = [
            "0",
            "radial-gradient(ellipse at center, #000 0%, #800 20%, #F00 69%)",
            "linear-gradient(to bottom, hsl(0,0%,60%) 0%,hsl(0,0%,0%) 100%)",
            "url(img/noteGeom/_tierce.png)",
            "linear-gradient(to top, hsl(0,0%,60%) 0%,hsl(0,0%,0%) 100%)",
            "url(img/noteGeom/_quinte.png)",
            "linear-gradient(45deg, hsl(0,0%,60%) 0%,hsl(0,0%,0%) 100%)",
            "radial-gradient(ellipse at center, #000 0%, #000 50%, hsl(64, 90%,67%) 61%)",
            "linear-gradient(180deg, hsla(0,0%,50%,1) 0%,hsla(0,0%,50%,1) 10%,hsla(0,0%,20%,1) 21%,hsla(10,60%,60%,1) 70%, hsla(0,0%,20%,1) 100%)"
        ];
        
        // Couleurs des bordures
        this.borderForDegradeFdtal_arr = [
            "#fff", "#000", "#000", "#000", "#000", "#000", "#000", "#000", "#000", "#000"
        ];
        
        // Couleurs des ressorts
        this.colorRessortFdtal_arr = [
            "#C00", "#FFF", "#FFF", "#FFF", "#FFF", "#FFF", "#FFF", "#FFF", "#FFF", "#FFF"
        ];
        
        console.log('🎸 MancheManager initialisé');
    }
    
    /**
     * Initialiser le gestionnaire de manche
     */
    async initialize() {
        try {
            console.log('🔄 Initialisation du MancheManager...');
            
            // 1. Attendre que le DOM soit prêt
            await this.waitForDOM();
            
            // 2. Initialiser les éléments DOM
            this.initializeDOMElements();
            
            // 3. Charger la configuration du manche
            this.loadMancheConfiguration();
            
            // 4. Dessiner les frettes
            this.dessinFrettes();
            
            // 5. Configurer les événements
            this.setupEventListeners();
            
            // 6. Marquer comme initialisé
            this.isInitialized = true;
            
            // 7. Émettre l'événement d'initialisation
            if (window.EventManager) {
                window.EventManager.emit('manche:initialized', {
                    width: this.width,
                    height: this.height,
                    nbFrettes: this.nbFrettes,
                    nbCordes: this.nbCordes
                });
            }
            
            console.log('✅ MancheManager initialisé avec succès');
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'initialisation du MancheManager:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, {
                    type: 'manche_initialization',
                    component: 'MancheManager'
                });
            }
            throw error;
        }
    }
    
    /**
     * Attendre que le DOM soit prêt
     */
    async waitForDOM() {
        if (document.readyState === 'loading') {
            await new Promise(resolve => {
                document.addEventListener('DOMContentLoaded', resolve);
            });
        }
    }
    
    /**
     * Initialiser les éléments DOM
     */
    initializeDOMElements() {
        // Initialiser divCercle avec vérification de sécurité
        this.divCercle = document.querySelector(".flecheCercleCan");
        if (!this.divCercle) {
            console.warn('⚠️ Élément .flecheCercleCan non trouvé');
            // Créer un élément de secours si nécessaire
            this.createFallbackCercle();
        }
        
        // Initialiser les autres éléments
        this.divCordeFretDiams = document.querySelector("#manche_sec .cordeFretDiams_div");
        this.divNotes = document.querySelector("#manche_sec .notes_div");
        this.divFreq = document.querySelector("#manche_sec .freq_div");
        this.divAccNotes = document.querySelector("#manche_sec .notesAcc_div");
        
        if (this.debugMode) {
            console.log('🔧 Éléments DOM initialisés:', {
                divCercle: !!this.divCercle,
                divCordeFretDiams: !!this.divCordeFretDiams,
                divNotes: !!this.divNotes,
                divFreq: !!this.divFreq,
                divAccNotes: !!this.divAccNotes
            });
        }
    }
    
    /**
     * Créer un élément de secours pour divCercle
     */
    createFallbackCercle() {
        const fallbackCercle = document.createElement('div');
        fallbackCercle.className = 'flecheCercleCan';
        fallbackCercle.style.cssText = 'position: absolute; width: 50px; height: 50px; background: transparent;';
        
        // Ajouter au DOM si possible
        const mancheSec = document.querySelector('#manche_sec');
        if (mancheSec) {
            mancheSec.appendChild(fallbackCercle);
            this.divCercle = fallbackCercle;
            console.log('🔧 Élément de secours créé pour divCercle');
        }
    }
    
    /**
     * Charger la configuration du manche
     */
    loadMancheConfiguration() {
        // Charger depuis l'état global si disponible
        if (window.StateManager) {
            this.width = window.StateManager.get('manche.width', 800);
            this.height = window.StateManager.get('manche.height', 200);
            this.nbFrettes = window.StateManager.get('manche.nbFrettes', 12);
            this.nbCordes = window.StateManager.get('manche.nbCordes', 4);
            this.sens = window.StateManager.get('manche.sens', 'left');
            this.grosseCordeEnHaut = window.StateManager.get('manche.grosseCordeEnHaut', true);
        } else {
            // Configuration par défaut
            this.width = 800;
            this.height = 200;
            this.nbFrettes = 12;
            this.nbCordes = 4;
            this.sens = 'left';
            this.grosseCordeEnHaut = true;
        }
        
        if (this.debugMode) {
            console.log('📋 Configuration du manche chargée:', {
                width: this.width,
                height: this.height,
                nbFrettes: this.nbFrettes,
                nbCordes: this.nbCordes,
                sens: this.sens,
                grosseCordeEnHaut: this.grosseCordeEnHaut
            });
        }
    }
    
    /**
     * Dessiner les frettes sur le manche
     */
    dessinFrettes() {
        if (!this.divCordeFretDiams) {
            console.warn('⚠️ divCordeFretDiams non disponible pour dessiner les frettes');
            return;
        }
        
        try {
            let html = "";
            const largeurMoyFret = Math.round(this.width / this.nbFrettes);
            this.largeurDoigt = (this.width / this.nbFrettes) / 2;
            
            // Création des frettes
            for (let f = 0; f < this.nbFrettes; f++) {
                const max = 1.4;
                const min = max - 1.05;
                const k = max - min * (f + 1) / this.nbFrettes;
                
                this.frette_arr[f] = {};
                this.frette_arr[f].posX = Math.ceil((f + 0) * largeurMoyFret * k);
                
                // Pour ne pas afficher de fret en dehors du manche
                if (this.frette_arr[f].posX < this.width) {
                    html += `<div id='frette_${f}' style='height:${this.height}px; `;
                    
                    if (!f) {
                        html += `width:5px; ${this.sens}:0px; `;
                    } else {
                        html += `${this.sens}:${this.frette_arr[f].posX}px; `;
                    }
                    
                    html += `top:0px;'></div>`;
                }
                
                // Numéros des frettes
                if (f) {
                    const posNumF_X = (this.frette_arr[f].posX - this.frette_arr[f - 1].posX) / 2 + this.frette_arr[f - 1].posX;
                    const posY = this.height + 10;
                    
                    html += `<div id='numFret_${f}' style='${this.sens}:${posNumF_X}px; top:${posY}px;'`;
                    
                    let t = "";
                    if (f === 3 || f === 5 || f === 7 || f === 9 || f === 12) {
                        t = f.toString();
                    }
                    
                    html += `>${t}</div>`;
                }
            }
            
            this.divCordeFretDiams.innerHTML = html;
            
            if (this.debugMode) {
                console.log('🎸 Frettes dessinées:', this.nbFrettes, 'frettes');
            }
            
        } catch (error) {
            console.error('❌ Erreur lors du dessin des frettes:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, {
                    type: 'frettes_drawing',
                    component: 'MancheManager'
                });
            }
        }
    }
    
    /**
     * Configurer les écouteurs d'événements
     */
    setupEventListeners() {
        // Écouter les changements de configuration
        if (window.StateManager) {
            window.StateManager.subscribe('manche.config', (newConfig) => {
                this.updateConfiguration(newConfig);
            });
        }
        
        // Écouter les événements de redimensionnement
        window.addEventListener('resize', this.debounce(() => {
            this.handleResize();
        }, 250));
        
        if (this.debugMode) {
            console.log('📡 Écouteurs d\'événements configurés');
        }
    }
    
    /**
     * Mettre à jour la configuration
     */
    updateConfiguration(newConfig) {
        if (newConfig.width !== undefined) this.width = newConfig.width;
        if (newConfig.height !== undefined) this.height = newConfig.height;
        if (newConfig.nbFrettes !== undefined) this.nbFrettes = newConfig.nbFrettes;
        if (newConfig.nbCordes !== undefined) this.nbCordes = newConfig.nbCordes;
        if (newConfig.sens !== undefined) this.sens = newConfig.sens;
        if (newConfig.grosseCordeEnHaut !== undefined) this.grosseCordeEnHaut = newConfig.grosseCordeEnHaut;
        
        // Redessiner les frettes
        this.dessinFrettes();
        
        if (this.debugMode) {
            console.log('🔄 Configuration mise à jour:', newConfig);
        }
    }
    
    /**
     * Gérer le redimensionnement
     */
    handleResize() {
        // Recalculer les dimensions si nécessaire
        this.dessinFrettes();
        
        if (this.debugMode) {
            console.log('📏 Redimensionnement géré');
        }
    }
    
    /**
     * Afficher les cercles et flèches
     */
    cercles_arrowShow() {
        try {
            if (!this.divCercle) {
                console.warn('⚠️ divCercle non disponible pour cercles_arrowShow');
                return;
            }
            
            this.divCercle.classList.add('tourneCerclesFleches');
            
            if (this.debugMode) {
                console.log('👁️ Cercles et flèches affichés');
            }
            
        } catch (error) {
            console.error('❌ Erreur dans cercles_arrowShow:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, {
                    type: 'cercles_show',
                    component: 'MancheManager'
                });
            }
        }
    }
    
    /**
     * Masquer les cercles et flèches
     */
    cercles_arrowHide() {
        try {
            if (!this.divCercle) {
                console.warn('⚠️ divCercle non disponible pour cercles_arrowHide');
                return;
            }
            
            this.divCercle.classList.remove('tourneCerclesFleches');
            
            // Ne cacher le cercle que si l'exercice n'est pas en cours
            if (window.StateManager && !window.StateManager.get('exercise.isPlaying', false)) {
                this.divCercle.style.top = "-1000px";
            }
            
            if (this.debugMode) {
                console.log('👁️ Cercles et flèches masqués');
            }
            
        } catch (error) {
            console.error('❌ Erreur dans cercles_arrowHide:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, {
                    type: 'cercles_hide',
                    component: 'MancheManager'
                });
            }
        }
    }
    
    /**
     * Positionner les cercles et flèches
     */
    cerclesPos_arrow() {
        try {
            if (!this.divCercle) {
                console.warn('⚠️ divCercle non disponible pour cerclesPos_arrow');
                return;
            }
            
            // Logique de positionnement (à adapter selon les besoins)
            const cote = 50;
            const haut = 100;
            
            this.divCercle.classList.add('tourneCerclesFleches');
            
            if (this.sens !== "left") {
                this.divCercle.style.right = "auto";
                this.divCercle.style.left = cote + "px";
                this.divCercle.style.top = haut + "px";
            } else {
                this.divCercle.style.left = "auto";
                this.divCercle.style.right = cote + "px";
                this.divCercle.style.top = haut + "px";
            }
            
            if (this.debugMode) {
                console.log('📍 Cercles et flèches positionnés');
            }
            
        } catch (error) {
            console.error('❌ Erreur dans cerclesPos_arrow:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, {
                    type: 'cercles_position',
                    component: 'MancheManager'
                });
            }
        }
    }
    
    /**
     * Arrêter l'attente d'écoute
     */
    stopAttenteEcoute() {
        try {
            this.cercles_arrowHide();
            
            // Arrêter les timers associés
            if (window.TimerManager) {
                window.TimerManager.clearByName('cercleStart');
                window.TimerManager.clearByName('cercleFl');
                window.TimerManager.clearByName('ecoute5s');
            }
            
            if (this.debugMode) {
                console.log('🛑 Attente d\'écoute arrêtée');
            }
            
        } catch (error) {
            console.error('❌ Erreur dans stopAttenteEcoute:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, {
                    type: 'stop_attente_ecoute',
                    component: 'MancheManager'
                });
            }
        }
    }
    
    /**
     * Dessiner une flèche sur un canvas
     */
    canvas_arrow(ctx, fromx, fromy, tox, toy) {
        try {
            // Les coordonnées sont déjà relatives au manche, pas besoin de recalculer
            console.log('🎯 Coordonnées reçues:', fromx, fromy, '→', tox, toy);
            
            // Calculer la distance et l'angle
            const distance = Math.sqrt(Math.pow(tox - fromx, 2) + Math.pow(toy - fromy, 2));
            const angle = Math.atan2(toy - fromy, tox - fromx);
            
            // Rayon des cercles de notes (valeur fixe car coordonnées relatives)
            const noteRadius = 12.5;
            
            // CORRECTION : Calculer le point de départ à 1px du bord du cercle source
            const startDistance = noteRadius + 1; // 1px du bord
            let startX = fromx;
            let startY = fromy;
            
            if (distance > startDistance) {
                startX = fromx + Math.cos(angle) * startDistance;
                startY = fromy + Math.sin(angle) * startDistance;
            }
            
            // CORRECTION : Calculer le point d'arrivée à 1px du bord du cercle cible
            const stopDistance = noteRadius + 1; // 1px du bord
            let endX = tox;
            let endY = toy;
            
            if (distance > stopDistance) {
                endX = tox - Math.cos(angle) * stopDistance;
                endY = toy - Math.sin(angle) * stopDistance;
            }
            
            // Vérifier si les notes sont sur la même corde (même Y)
            const sameString = Math.abs(fromy - toy) < 5; // Tolérance de 5px
            
            if (sameString) {
                // Pour les notes sur la même corde, centrer la flèche en Y
                const centerY = (startY + endY) / 2;
                startY = centerY;
                endY = centerY;
                
                console.log('🎯 Même corde détectée, centrage en Y:', centerY);
            }
            
            // Dessiner la ligne principale
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(endX, endY);
            ctx.stroke();
            
            // Dessiner la pointe de la flèche
            const headlen = 12;
            const ac1 = headlen * Math.cos(angle - Math.PI / 6);
            const as1 = headlen * Math.sin(angle - Math.PI / 6);
            const ac2 = headlen * Math.cos(angle + Math.PI / 6);
            const as2 = headlen * Math.sin(angle + Math.PI / 6);
            
            ctx.beginPath();
            ctx.moveTo(endX, endY);
            ctx.lineTo(endX - ac1, endY - as1);
            ctx.moveTo(endX, endY);
            ctx.lineTo(endX - ac2, endY - as2);
            ctx.stroke();
            
            console.log('🎯 Flèche dessinée: départ=(' + startX + ',' + startY + ') arrivée=(' + endX + ',' + endY + ')');
            
        } catch (error) {
            console.error('❌ Erreur dans canvas_arrow:', error);
            if (window.ErrorHandler) {
                window.ErrorHandler.handle(error, {
                    type: 'canvas_arrow',
                    component: 'MancheManager'
                });
            }
        }
    }
    
    /**
     * Activer le mode debug
     */
    setDebugMode(enabled) {
        this.debugMode = enabled;
        console.log(`🔧 Mode debug MancheManager: ${enabled ? 'activé' : 'désactivé'}`);
    }
    
    /**
     * Obtenir des statistiques
     */
    getStats() {
        return {
            isInitialized: this.isInitialized,
            debugMode: this.debugMode,
            width: this.width,
            height: this.height,
            nbFrettes: this.nbFrettes,
            nbCordes: this.nbCordes,
            elements: {
                divCercle: !!this.divCercle,
                divCordeFretDiams: !!this.divCordeFretDiams,
                divNotes: !!this.divNotes,
                divFreq: !!this.divFreq,
                divAccNotes: !!this.divAccNotes
            }
        };
    }
    
    /**
     * Fonction utilitaire pour debounce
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
     * Nettoyer les ressources
     */
    cleanup() {
        // Supprimer les écouteurs d'événements
        if (window.StateManager) {
            window.StateManager.unsubscribe('manche.config');
        }
        
        // Arrêter les timers
        if (window.TimerManager) {
            window.TimerManager.clearByName('manche');
        }
        
        console.log('🧹 MancheManager nettoyé');
    }
}

// Créer l'instance globale
window.MancheManager = new MancheManager();

// Exposer des fonctions utilitaires globales
window.initManche = () => MancheManager.initialize();
window.getMancheStats = () => MancheManager.getStats();
window.setMancheDebugMode = (enabled) => MancheManager.setDebugMode(enabled);

console.log('✅ MancheManager installé globalement'); 