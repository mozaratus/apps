class Horloge {
 
    canvas = null;
    ctx = null;
    posCentre = {};
    posPastille = [];
    images = []; // une image prête par temps
    nbPastille = 0;
    numPastilleActive = 0;
    cadence = [];
    voixB = []; // mode « 2 voix » : cases de la deuxième voix (petit cercle), comprises aussi dans cadence
    timingCadence = [];
    originalCadence = [];
    sonExo = null;
    sonTic = null;
    lastTickTime = 0; // Timer pour mesurer l'intervalle entre les tics
    beatDuration = 1000;
    subdivisionsPerBeat = 1;
    currentTimingIndex = 0;

    // Gestion du timing précis des bips (temps forts)
    lastBipTime = 0;
    lastBipPastille = -1;
    nextBipTime = 0;
    nextBipPastille = -1;
    bipAnswered = false;
    answeredBips = new Set();
    bipCount = 0;

    // Dimensions dynamiques calculées automatiquement
    rGcercle = 0; // taille du grand cercle (calculée)
    rGcercleAiguille = 0; // rayon pour l'aiguille (calculé)
    rpastille = 0; // taille des pastilles (calculée)
    rPetitCercle = 0; // mode « 2 voix » : rayon du petit cercle
    rpastilleB = 0;   // mode « 2 voix » : taille des pastilles du petit cercle
    
    constructor(canv, props, sonExo, sonTic) {
        // clog.horloge('⏰ ' + getText('logs.horloge.constructor') + ' ' + JSON.stringify({ canvas: canv, props, sonExo: !!sonExo, sonTic: !!sonTic }));
        
        this.sonTic = sonTic;
        this.sonExo = sonExo;
        this.canvas = document.getElementById(canv);
        
        if (!this.canvas) {
            console.log('❌ ' + getText('logs.horloge.canvasNotFound') + ' ' + canv, 'error', 'horloge');
            return;
        }
        
        // clog.horloge('✅ ' + getText('logs.horloge.canvasFound') + ' ' + this.canvas.width + 'x' + this.canvas.height);
        
        this.ctx = this.canvas.getContext('2d');
        this.ctx.font = "10px Arial";
        this.posCentre.x = this.canvas.width / 2;
        this.posCentre.y = this.canvas.height / 2;

        this.cadence = Array.isArray(props.cadence) ? props.cadence.slice() : [];
        this.timingCadence = this.cadence.slice();
        this.originalCadence = this.cadence.slice();
        this.nbPastille = props.nbPastille;
        
        // clog.horloge('📊 ' + getText('logs.horloge.proprietesInitialisees') + ' ' + JSON.stringify({ cadence: this.cadence, nbPastille: this.nbPastille }));
        
        // Calculer les dimensions dynamiques
        this.calculeDimensions();
        
        this.genereInfos();
        
        // clog.horloge('✅ ' + getText('logs.horloge.horlogeConstruite'));
    }

    /**
     * Calcule les dimensions dynamiques en fonction du nombre de pastilles et de la taille du canvas
     */
    calculeDimensions() {
        // Taille du canvas
        const canvasWidth = this.canvas.width;
        const canvasHeight = this.canvas.height;
        
        // Garder une marge suffisante pour les pastilles et leur halo lumineux (1.8 * rpastille + ombre)
        const demiCote = Math.min(canvasWidth, canvasHeight) / 2;
        const margeBase = 28;
        const rayonBase = Math.max(20, demiCote - margeBase);
        
        // Calculer la taille des pastilles en fonction du nombre et du rayon
        // Plus il y a de pastilles, plus elles doivent être petites
        let facteurTaillePastille = 1;
        if (this.nbPastille <= 4) {
            facteurTaillePastille = 1.3; // Pastilles plus grandes pour peu de temps
        } else if (this.nbPastille <= 8) {
            facteurTaillePastille = 1.0; // Taille normale pour 4-8 temps
        } else if (this.nbPastille <= 12) {
            facteurTaillePastille = 0.8; // Pastilles plus petites pour 8-12 temps
        } else {
            facteurTaillePastille = 0.6; // Pastilles très petites pour beaucoup de temps
        }
        
        // Taille de base des pastilles proportionnelle au rayon du cercle
        const tailleBasePastille = rayonBase * 0.15; // 15% du rayon du cercle
        this.rpastille = Math.max(8, Math.min(25, tailleBasePastille * facteurTaillePastille));

        // Ajuster le rayon du grand cercle pour que le halo (1.8 * rpastille) + ombre ne soit jamais rogné
        const margeHalo = Math.ceil(this.rpastille * 1.8 + 12);
        this.rGcercle = Math.max(20, demiCote - margeHalo);
        
        // Calculer le rayon pour l'aiguille (la pointe s'arrête avant les pastilles, sans les toucher)
        const gapAiguille = 12;
        this.rGcercleAiguille = Math.max(20, this.rGcercle - this.rpastille - gapAiguille);

        // Mode « 2 voix » : un petit cercle à l'intérieur porte la deuxième voix.
        // Les pastilles sont un peu plus petites et la flèche s'arrête avant le petit cercle.
        if (this.estDuo()) {
            this.rpastille = Math.max(7, this.rpastille * 0.82);
            this.rGcercle = Math.max(20, demiCote - Math.ceil(this.rpastille * 1.8 + 12));
            this.rPetitCercle = this.rGcercle * 0.6;
            this.rpastilleB = Math.max(6, this.rpastille * 0.8);
            this.rGcercleAiguille = Math.max(16, this.rPetitCercle - this.rpastilleB - 9);
        }
        
        // Ajuster la taille de la police en fonction de la taille des pastilles
        const taillePolice = Math.max(8, Math.min(14, this.rpastille * 0.6));
        this.ctx.font = `${taillePolice}px Arial`;
        

    }

    /** Mode « 2 voix » : une deuxième voix est affichée sur le petit cercle */
    estDuo() {
        return Array.isArray(this.voixB) && this.voixB.length > 0;
    }

    /** Temps de la voix principale (grand cercle) */
    estVoixA(num) {
        return this.cadence.includes(num) && !(this.voixB || []).includes(num);
    }

    /** Temps de la deuxième voix (petit cercle) */
    estVoixB(num) {
        return (this.voixB || []).includes(num);
    }

    /**
     * pour mettre en évidence les pastilles indiquant le rythme.
     */
    genereInfos() {
        // clog.horloge('📐 ' + getText('logs.horloge.genereInfos') + ' ' + this.nbPastille + ' pastilles');
        // Vider le tableau des positions avant de le remplir
        this.posPastille = [];
        
        for (let i = 0; i < this.nbPastille; i++) {
            let angle = ((2 * Math.PI / this.nbPastille) * i) - Math.PI /2;

            this.posPastille[i] = {};
            this.posPastille[i].x = Math.cos(angle) * this.rGcercle;
            this.posPastille[i].y = Math.sin(angle) * this.rGcercle;

            this.posPastille[i].xB = Math.cos(angle) * this.rPetitCercle;
            this.posPastille[i].yB = Math.sin(angle) * this.rPetitCercle;

            this.posPastille[i].xAiguille = Math.cos(angle) * this.rGcercleAiguille;
            this.posPastille[i].yAiguille = Math.sin(angle) * this.rGcercleAiguille;

            this.posPastille[i].color = "#07f"; 
            
            // clog.horloge(`📍 Pastille ${i + 1}: angle=${angle.toFixed(2)}, x=${this.posPastille[i].x.toFixed(1)}, y=${this.posPastille[i].y.toFixed(1)}`);
        }
        
        // clog.horloge('✅ ' + getText('logs.horloge.positionsGenerees') + ' ' + this.posPastille.length);
    }

    /**
     * Mesures de l'aiguille, partagées par le canvas et l'arrivée en SVG.
     * L'aiguille est un trait qui porte un anneau par voix : à chaque temps, l'anneau 2 entoure
     * la case du grand cercle (voix 1) et, en mode 2 voix, l'anneau 1 la case du petit cercle (voix 2).
     */
    mesuresAiguille() {
        const duo = this.estDuo();
        const n = Math.max(1, this.nbPastille);
        // Taille d'un anneau : autour de la pastille allumée et de son halo (bord intérieur à ~5 px de la pastille),
        // sans toucher les cases voisines
        const anneau = (rCercle, rPastille) => {
            const ecartCases = 2 * rCercle * Math.sin(Math.PI / n);
            return Math.max(rPastille + 4, Math.min(rPastille * 1.7, ecartCases - rPastille - 4));
        };
        const r2 = this.rGcercle;
        return {
            duo,
            r1: duo ? this.rPetitCercle : 0,           // anneau 1 : petit cercle (mode 2 voix)
            a1: duo ? anneau(this.rPetitCercle, this.rpastilleB) : 0,
            r2,                                          // anneau 2 : grand cercle
            a2: anneau(r2, this.rpastille),
            epaisseurAnneau: 3,
            epaisseurTrait: duo ? 3 : 4,
            rCentre: duo ? 6 : 8
        };
    }

    traceTraitAiguille() {
        if (!this.posPastille[this.numPastilleActive]) return;
        const angle = ((2 * Math.PI / this.nbPastille) * this.numPastilleActive) - Math.PI / 2;
        const m = this.mesuresAiguille();
        const { x, y } = this.posCentre;
        const point = (r) => [x + Math.cos(angle) * r, y + Math.sin(angle) * r];
        const c = this.ctx;
        const demi = m.epaisseurAnneau / 2;

        // Trait : du centre au bord de l'anneau 1, puis jusqu'au bord de l'anneau 2 (jamais sur une pastille)
        const segments = m.duo
            ? [[0, m.r1 - m.a1 - demi], [m.r1 + m.a1 + demi, m.r2 - m.a2 - demi]]
            : [[0, m.r2 - m.a2 - demi]];
        c.strokeStyle = 'rgba(255, 255, 255, 0.9)';
        c.lineWidth = m.epaisseurTrait;
        c.lineCap = 'butt';
        segments.forEach(([de, a]) => {
            if (a <= de) return;
            c.beginPath();
            c.moveTo(...point(de));
            c.lineTo(...point(a));
            c.stroke();
        });

        // Rond central
        c.fillStyle = '#ffff00';
        c.strokeStyle = '#ffffff';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(x, y, m.rCentre, 0, 2 * Math.PI);
        c.fill();
        c.stroke();
    }

    /** Anneaux de l'aiguille, dessinés par-dessus les pastilles (intérieur vide : la couleur reste visible) */
    traceAnneauxAiguille() {
        if (!this.posPastille[this.numPastilleActive]) return;
        const angle = ((2 * Math.PI / this.nbPastille) * this.numPastilleActive) - Math.PI / 2;
        const m = this.mesuresAiguille();
        const anneaux = m.duo ? [[m.r1, m.a1], [m.r2, m.a2]] : [[m.r2, m.a2]];
        const c = this.ctx;
        anneaux.forEach(([r, a]) => {
            const cx = this.posCentre.x + Math.cos(angle) * r;
            const cy = this.posCentre.y + Math.sin(angle) * r;
            // Liseré sombre de chaque côté, puis l'anneau blanc : net sur le fond comme sur les pastilles
            c.strokeStyle = 'rgba(0, 0, 0, 0.7)';
            c.lineWidth = m.epaisseurAnneau + 3;
            c.beginPath();
            c.arc(cx, cy, a, 0, 2 * Math.PI);
            c.stroke();
            c.strokeStyle = '#ffffff';
            c.lineWidth = m.epaisseurAnneau;
            c.beginPath();
            c.arc(cx, cy, a, 0, 2 * Math.PI);
            c.stroke();
        });
    }

    /**
     * Affiche le temps suivant. Le son est joué par MoteurRythme.
     * @param {number} heure - moment exact où le temps est entendu (comme Date.now())
     */
    animSuivant(heure) {
        const now = typeof heure === 'number' ? heure : Date.now();
        this.lastTickTime = now;

        this.afficheTemps(this.numPastilleActive);

        const isCadenceBeat = this.cadence.includes(this.numPastilleActive);
        const tickDuration = window.delaiParTemps || this.beatDuration || 250;

        // Calculer précisément le moment et l'indice du prochain bip de cadence
        let stepsToNext = 1;
        while (stepsToNext <= this.nbPastille) {
            const nextIdx = (this.numPastilleActive + stepsToNext) % this.nbPastille;
            if (this.cadence.includes(nextIdx)) {
                this.nextBipPastille = nextIdx;
                this.nextBipTime = now + stepsToNext * tickDuration;
                break;
            }
            stepsToNext++;
        }

        if (isCadenceBeat) {
            // Si le bip précédent n'a pas été joué par l'utilisateur, c'est un temps fort manqué
            if (this.bipCount > 0 && !this.isBipAnswered(this.bipCount) && typeof window.onMissedBip === 'function') {
                window.onMissedBip(this.bipCount);
            }

            this.lastBipTime = now;
            this.lastBipPastille = this.numPastilleActive;
            this.bipCount++;
            this.bipAnswered = this.isBipAnswered(this.bipCount);

            if (typeof window.flashZoneClic === 'function') {
                window.flashZoneClic();
            }
            if (typeof window.onCadenceBip === 'function') {
                window.onCadenceBip(now, this.numPastilleActive, this.bipCount);
            }
        } else {
            if (typeof window.onWeakTick === 'function') {
                window.onWeakTick(now, this.numPastilleActive);
            }
        }

        this.currentTimingIndex = this.numPastilleActive;
        this.numPastilleActive++;
        if (this.numPastilleActive >= this.nbPastille) {
            this.numPastilleActive = 0;
        }

        return Date.now();
    }

    /** Réinitialise le suivi des temps forts répondus en début de partie */
    resetBipAnswers() {
        this.answeredBips = new Set();
        this.bipAnswered = false;
    }

    /** Indique si le temps fort d'index donné (1-based) a déjà reçu une réponse */
    isBipAnswered(bipIndex = this.bipCount) {
        return this.answeredBips instanceof Set ? this.answeredBips.has(bipIndex) : !!this.bipAnswered;
    }

    /** Marque le temps fort d'index donné (1-based) comme répondu */
    markBipAnswered(bipIndex = this.bipCount) {
        if (!(this.answeredBips instanceof Set)) {
            this.answeredBips = new Set();
        }
        this.answeredBips.add(bipIndex);
        if (bipIndex === this.bipCount) {
            this.bipAnswered = true;
        }
    }

    /**
     * Image complète d'un temps (cercle, aiguille, pastille allumée), dessinée une seule fois.
     * Pendant le jeu, il ne reste qu'une image à recopier par temps.
     */
    imageTemps(num) {
        if (!this.fond || this.cleDuFond !== this.cleFond()) this.dessineFond();
        if (!this.images[num]) {
            const image = document.createElement('canvas');
            image.width = this.canvas.width;
            image.height = this.canvas.height;
            const ecran = this.ctx;
            const actif = this.numPastilleActive;
            this.ctx = image.getContext('2d');
            this.numPastilleActive = num;
            this.ctx.drawImage(this.fond, 0, 0);
            this.traceTraitAiguille();
            if (this.estVoixA(num)) this.allumePastille(num);
            if (this.estVoixB(num)) this.allumePastille(num, true);
            this.traceAnneauxAiguille();
            this.ctx = ecran;
            this.numPastilleActive = actif;
            this.images[num] = image;
        }
        return this.images[num];
    }

    /**
     * Image de l'aiguille seule, tournée vers la case num, sans pastille allumée :
     * c'est l'aiguille du décompte (4, 3, 2, 1), la même que celle du premier temps.
     */
    imageAiguille(num) {
        if (!this.fond || this.cleDuFond !== this.cleFond()) this.dessineFond();
        if (!this.imagesAiguille) this.imagesAiguille = {};
        if (!this.imagesAiguille[num]) {
            const image = document.createElement('canvas');
            image.width = this.canvas.width;
            image.height = this.canvas.height;
            const ecran = this.ctx;
            const actif = this.numPastilleActive;
            this.ctx = image.getContext('2d');
            this.numPastilleActive = num;
            this.ctx.drawImage(this.fond, 0, 0);
            this.traceTraitAiguille();
            this.traceAnneauxAiguille();
            this.ctx = ecran;
            this.numPastilleActive = actif;
            this.imagesAiguille[num] = image;
        }
        return this.imagesAiguille[num];
    }

    afficheAiguille(num) {
        const image = this.imageAiguille(num);
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.drawImage(image, 0, 0);
    }

    prepareAiguille(num) {
        const image = this.imageAiguille(num);
        this.ctx.globalAlpha = 0.004;
        this.ctx.drawImage(image, 0, 0);
        this.ctx.globalAlpha = 1;
    }

    /**
     * Géométrie de l'arrivée de l'aiguille (dessinée en SVG pendant le décompte), dans les
     * coordonnées du canvas : centre, angle de la case num, et les mesures de l'aiguille de jeu.
     */
    geometrieArrivee(num) {
        if (!this.fond || this.cleDuFond !== this.cleFond()) this.dessineFond();
        return {
            ...this.mesuresAiguille(),
            largeur: this.canvas.width,
            hauteur: this.canvas.height,
            cx: this.posCentre.x,
            cy: this.posCentre.y,
            angle: (360 / this.nbPastille) * num - 90
        };
    }

    afficheTemps(num) {
        const image = this.imageTemps(num);
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.drawImage(image, 0, 0);
    }

    /**
     * Dessine l'image d'un temps à l'avance et la passe une fois à l'écran, quasi transparente,
     * pour que la carte graphique l'ait déjà en mémoire au moment du jeu.
     */
    prepareTemps(num) {
        const image = this.imageTemps(num);
        this.ctx.globalAlpha = 0.004;
        this.ctx.drawImage(image, 0, 0);
        this.ctx.globalAlpha = 1;
    }

    /**
     * Allume la pastille de référence par rapport au rythme.
     */
    allumePastille(num, petitCercle = false) {
        const p = this.posPastille[num];
        if (!p) return;
        // Même dessin sur le grand ou le petit cercle, seules la position et la taille changent
        const pastille = petitCercle ? { x: p.xB, y: p.yB } : p;
        const rayon = petitCercle ? this.rpastilleB : this.rpastille;
        
        const activeColor = this.couleurActive || '#ffff00';
        
        // 💫 Effet de glow/halo autour de la pastille active
        this.ctx.fillStyle = activeColor;
        this.ctx.globalAlpha = 0.3;
        this.ctx.shadowColor = activeColor;
        this.ctx.shadowBlur = 20;
        
        this.ctx.beginPath();
        this.ctx.arc(this.posCentre.x + pastille.x, this.posCentre.y + pastille.y, rayon * 1.8, 0, 2 * Math.PI);
        this.ctx.fill();
        
        // Restaurer l'alpha et les ombres
        this.ctx.globalAlpha = 1.0;
        this.ctx.shadowBlur = 0;
        this.ctx.shadowColor = "transparent";
        
        // Pastille active avec relief
        this.ctx.fillStyle = activeColor;
        this.ctx.strokeStyle = "#ffffff";
        this.ctx.lineWidth = 3;
        this.ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
        this.ctx.shadowBlur = 8;
        this.ctx.shadowOffsetX = 2;
        this.ctx.shadowOffsetY = 2;

        this.ctx.beginPath();
        this.ctx.arc(this.posCentre.x + pastille.x, this.posCentre.y + pastille.y, rayon, 0, 2 * Math.PI);
        this.ctx.fill();
        this.ctx.stroke();
        
        // Réinitialiser les effets
        this.ctx.shadowColor = "transparent";
        this.ctx.shadowBlur = 0;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
    }

    /**
     * Recalcule les dimensions si le canvas change de taille (responsive)
     * ou si le nombre de pastilles change
     */
    recalculerDimensions() {
        // Mettre à jour le centre du canvas
        this.posCentre.x = this.canvas.width / 2;
        this.posCentre.y = this.canvas.height / 2;
        
        // Recalculer les dimensions
        this.calculeDimensions();
        
        // Régénérer les positions des pastilles
        this.genereInfos();
        
        // clog.horloge(`Dimensions recalculées pour ${this.nbPastille} pastilles (canvas: ${this.canvas.width}x${this.canvas.height})`);
    }

    /**
     * Met à jour le nombre de pastilles et recalcule tout
     */
    updateNbPastilles(nb) {
        this.nbPastille = nb;
        this.recalculerDimensions();
        // clog.horloge(`Nombre de pastilles mis à jour: ${nb}`);
    }

    /**
     * Redessine tout (cercle et pastilles). Le résultat est gardé en image :
     * pendant le jeu, chaque temps ne fait que recopier cette image.
     */
    dessine() {
        this.dessineFond();
        this.afficheFond();
    }

    cleFond() {
        return [this.canvas.width, this.canvas.height, this.nbPastille, this.cadence.join(), (this.voixB || []).join()].join('|');
    }

    afficheFond() {
        if (!this.fond || this.cleDuFond !== this.cleFond()) this.dessineFond();
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.drawImage(this.fond, 0, 0);
    }

    dessineFond() {
        this.images = [];
        this.imagesAiguille = {};
        const style = getComputedStyle(document.documentElement);
        const couleur = (nom, defaut) => style.getPropertyValue(nom).trim() || defaut;
        const couleurCadence = couleur('--theme-pastille-cadence', '#00ff00');
        const couleurNormale = couleur('--theme-pastille-normal', '#ffffff');
        this.couleurActive = couleur('--theme-pastille-active', '#ffff00');
        const couleurVoixB = couleur('--theme-pastille-voix-b', '#ff4fb3');
        // Les dimensions dépendent du mode (1 ou 2 voix) : recalculées si le mode a changé
        if (this.duoCalcule !== this.estDuo()) {
            this.duoCalcule = this.estDuo();
            this.calculeDimensions();
            this.genereInfos();
        }

        if (!this.fond) this.fond = document.createElement('canvas');
        this.fond.width = this.canvas.width;
        this.fond.height = this.canvas.height;
        this.cleDuFond = this.cleFond();
        const c = this.fond.getContext('2d');
        const { x, y } = this.posCentre;

        // Grand cercle et cercle intérieur
        c.strokeStyle = '#666666';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(x, y, this.rGcercle, 0, 2 * Math.PI);
        c.stroke();
        c.strokeStyle = 'rgba(100, 100, 100, 0.3)';
        c.lineWidth = 1;
        c.beginPath();
        c.arc(x, y, this.rGcercle * 0.95, 0, 2 * Math.PI);
        c.stroke();

        // Mode « 2 voix » : petit cercle, ses coups en magenta, les autres cases en simples points
        if (this.estDuo()) {
            c.strokeStyle = 'rgba(150, 150, 150, 0.55)';
            c.lineWidth = 2;
            c.beginPath();
            c.arc(x, y, this.rPetitCercle, 0, 2 * Math.PI);
            c.stroke();
            this.posPastille.forEach((pastille, index) => {
                const coup = this.estVoixB(index);
                c.shadowColor = coup ? 'rgba(0, 0, 0, 0.4)' : 'transparent';
                c.shadowBlur = coup ? 5 : 0;
                c.shadowOffsetX = c.shadowOffsetY = coup ? 1 : 0;
                c.fillStyle = coup ? couleurVoixB : 'rgba(200, 200, 200, 0.55)';
                c.strokeStyle = coup ? '#ffffff' : 'transparent';
                c.lineWidth = 2;
                c.beginPath();
                c.arc(x + pastille.xB, y + pastille.yB, coup ? this.rpastilleB : Math.max(2.5, this.rpastilleB * 0.32), 0, 2 * Math.PI);
                c.fill();
                if (coup) c.stroke();
            });
            c.shadowColor = 'transparent';
            c.shadowBlur = 0;
            c.shadowOffsetX = c.shadowOffsetY = 0;
        }

        this.posPastille.forEach((pastille, index) => {
            const tempsFort = this.estVoixA(index);
            // Mode « 2 voix » : sur le grand cercle, les cases sans coup deviennent de simples points
            if (this.estDuo() && !tempsFort) {
                c.shadowColor = 'transparent';
                c.shadowBlur = 0;
                c.shadowOffsetX = c.shadowOffsetY = 0;
                c.fillStyle = 'rgba(200, 200, 200, 0.55)';
                c.beginPath();
                c.arc(x + pastille.x, y + pastille.y, Math.max(3, this.rpastille * 0.3), 0, 2 * Math.PI);
                c.fill();
                return;
            }
            c.shadowColor = tempsFort ? 'rgba(0, 0, 0, 0.4)' : 'rgba(0, 0, 0, 0.2)';
            c.shadowBlur = tempsFort ? 6 : 3;
            c.shadowOffsetX = c.shadowOffsetY = tempsFort ? 1 : 0.5;
            c.fillStyle = tempsFort ? couleurCadence : couleurNormale;
            c.strokeStyle = tempsFort ? '#ffffff' : 'rgba(0, 0, 0, 0.3)';
            c.lineWidth = tempsFort ? 2 : 1.5;
            c.beginPath();
            c.arc(x + pastille.x, y + pastille.y, this.rpastille, 0, 2 * Math.PI);
            c.fill();
            c.stroke();
        });
    }
}
