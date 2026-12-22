// --- Gestionnaire de rythmes prédéfinis ---
import { horloge } from './game-engine.js';

// Rythmes prédéfinis
const RYTHMES_PREDEFINIS = {
    'rock': {
        nom: 'Rock',
        temps: 4,
        pattern: [1, 0, 1, 0 ]
    },
    'bossa-nova': {
        nom: 'Bossa-nova',
        temps: 16,
        pattern: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
    },
    'rumba': {
        nom: 'Rumba',
        temps: 16,
        pattern: [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0]
    },
    'samba': {
        nom: 'Samba',
        temps: 16,
        pattern: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0]
    }
};

export const RythmesManager = {
    rythmes: {
        'rock': {
            nom: 'Rock',
            temps: 140,
            pattern: [1, 0, 1, 0]
        },
        'bossa-nova': {
            nom: 'Bossa-nova',
            temps: 120,
            pattern: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
        },
        'rumba': {
            nom: 'Rumba',
            temps: 100,
            pattern: [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
        },
        'samba': {
            nom: 'Samba',
            temps: 110,
            pattern: [1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0]
        },
        // --- Nouveaux rythmes (1 case = 1 tic au tempo choisi, 1 = coup à taper) ---
        'valse': {            // 3 temps : on tape le « 1 » de chaque mesure
            nom: 'Valse',
            temps: 12,
            pattern: [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0]
        },
        'shuffle': {          // ternaire : long-court, long-court
            nom: 'Shuffle',
            temps: 12,
            pattern: [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1]
        },
        'tresillo': {         // 3 + 3 + 2
            nom: 'Tresillo',
            temps: 8,
            pattern: [1, 0, 0, 1, 0, 0, 1, 0]
        },
        'charleston': {       // coup sur le 1, puis juste avant le 2
            nom: 'Charleston',
            temps: 8,
            pattern: [1, 0, 0, 1, 0, 0, 0, 0]
        },
        'tango': {            // habanera : 3 + 1 + 2 + 2
            nom: 'Tango',
            temps: 8,
            pattern: [1, 0, 0, 1, 1, 0, 1, 0]
        },
        'cha-cha': {          // un, deux, cha-cha-cha
            nom: 'Cha-cha-cha',
            temps: 8,
            pattern: [1, 0, 1, 0, 1, 1, 1, 0]
        },
        'clave-son': {        // clave son 3-2
            nom: 'Clave son',
            temps: 16,
            pattern: [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0]
        },
        'clave-rumba': {      // clave rumba 3-2 (3e coup retardé)
            nom: 'Clave rumba',
            temps: 16,
            pattern: [1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0]
        },
        'funk': {             // syncopes funk
            nom: 'Funk',
            temps: 16,
            pattern: [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0]
        },
        'afro-68': {          // cloche « bembé » en 12 temps
            nom: 'Afro 6/8',
            temps: 12,
            pattern: [1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1]
        },
        'cinq-temps': {       // 5/4 : 3 + 3 + 2 + 2
            nom: 'Cinq temps',
            temps: 10,
            pattern: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0]
        },
        'balkan': {           // 7/8 : 2 + 2 + 3
            nom: 'Balkan',
            temps: 7,
            pattern: [1, 0, 1, 0, 1, 0, 0]
        }
    },
    rythmeActuel: 'rock',

    /**
     * Batterie de chaque rythme (sons : audio/batterie/, Virtuosity Drums, CC0).
     * a = élément qui joue le motif du rythme (le grand cercle, celui qu'on tape toujours) ;
     * b = deuxième voix (le petit cercle), tapée seulement en mode « 2 voix » et jouée doucement sinon.
     * motifB donne les cases de la deuxième voix : jamais en même temps qu'un coup du motif,
     * pour qu'un seul doigt suffise à jouer les deux voix.
     * Le charleston joue doucement sur chaque case pour tenir le tempo.
     */
    batteries: {
        'rock':        { a: 'kick',    b: 'snare', motifB: [1, 3] },
        'bossa-nova':  { a: 'kick',    b: 'cross', motifB: [3, 6, 10, 13] },
        'rumba':       { a: 'cross',   b: 'kick',  motifB: [6, 14] },
        'samba':       { a: 'snare',   b: 'kick',  motifB: [6, 12] },
        'valse':       { a: 'kick',    b: 'cross', motifB: [1, 2, 4, 5, 7, 8, 10, 11] },
        'shuffle':     { a: 'ride',    b: 'snare', motifB: [4, 10] },
        'tresillo':    { a: 'cowbell', b: 'kick',  motifB: [4] },
        'charleston':  { a: 'snare',   b: 'kick',  motifB: [4, 6] },
        'tango':       { a: 'cross',   b: 'kick',  motifB: [2] },
        'cha-cha':     { a: 'cowbell', b: 'kick',  motifB: [7] },
        'clave-son':   { a: 'claves',  b: 'kick',  motifB: [8, 14] },
        'clave-rumba': { a: 'claves',  b: 'kick',  motifB: [5, 14] },
        'funk':        { a: 'kick',    b: 'snare', motifB: [4, 12] },
        'afro-68':     { a: 'cowbell', b: 'kick',  motifB: [6] },
        'cinq-temps':  { a: 'cross',   b: 'kick',  motifB: [4, 9] },
        'balkan':      { a: 'kick',    b: 'snare', motifB: [5] }
    },

    // Mode « 2 voix » : la deuxième voix s'affiche sur le petit cercle et se tape aussi
    duo: false,

    setDuo(actif) {
        this.duo = !!actif;
    },

    /** Batterie du rythme actuel (ou d'un rythme donné) */
    getBatterie(key = this.rythmeActuel) {
        return this.batteries[key] || { a: 'cross', b: 'kick', motifB: [] };
    },

    /** Cases de la deuxième voix à afficher et à taper (vide hors mode « 2 voix ») */
    getVoixB() {
        if (!this.duo) return [];
        const rythme = this.getCurrentRythme();
        return this.getBatterie().motifB.filter(i => rythme && i < rythme.pattern.length && rythme.pattern[i] !== 1);
    },

    /**
     * Initialise le gestionnaire de rythmes
     */
    init() {
        console.log('🎵 Initialisation du RythmesManager');
        
        // Afficher les rythmes dans l'interface
        this.afficherRythmes();
        
        // Charger le rythme actuel (rock par défaut)
        this.chargerRythmeActuel();
        
        // Appliquer le rythme au jeu
        this.applyRythme();
    },

    /**
     * Affiche la liste des rythmes dans l'interface
     */
    afficherRythmes() {
        const container = document.getElementById('rythmes-list');
        if (!container) {
            // Container absent (normal en mode niveaux simplifié)
            return;
        }

        container.innerHTML = '';

        Object.keys(this.rythmes).forEach(key => {
            const rythme = this.rythmes[key];
            const div = document.createElement('div');
            div.className = `rythme-item ${key === this.rythmeActuel ? 'active' : ''}`;

            // Créer la représentation visuelle du pattern avec des icônes
            const patternVisual = this.creerPatternVisual(rythme.pattern);

            div.innerHTML = `
                <div class="rythme-content">
                    <div class="rythme-name">${rythme.nom}</div>
                    <div class="rythme-pattern">
                        ${patternVisual}
                    </div>
                </div>
            `;

            // Ajouter l'événement de clic
            div.addEventListener('click', () => this.selectRythme(key));
            container.appendChild(div);
        });

        console.log('✅ Rythmes affichés');
    },

    /**
     * Crée une représentation visuelle du pattern avec des icônes
     */
    creerPatternVisual(pattern) {
        return pattern.map((beat, index) => {
            const isStrong = beat === 1;
            const isFirst = index === 0;
            const className = `pattern-beat ${isStrong ? 'strong' : 'weak'}`;
            const icon = isStrong ? '<img class="ui-icon" src="img/ui-icons/drum.png" alt="">' : '<img class="ui-icon" src="img/ui-icons/mute.png" alt="">';
            return `<span class="${className}" title="Temps ${index + 1}">${icon}</span>`;
        }).join('');
    },

    /**
     * Sélectionne un rythme
     */
    selectRythme(key) {
        if (!this.rythmes[key]) {
            console.error(`❌ Rythme "${key}" non trouvé`);
            return;
        }

        this.rythmeActuel = key;
        this.chargerRythmeActuel();
        this.applyRythme();
        
        // Mettre à jour l'affichage de la liste des rythmes
        this.afficherRythmes();
        
        // Sauvegarder les réglages
        if (window.saveSettings) {
            window.saveSettings();
        }
        
        console.log(`✅ Rythme "${key}" sélectionné`);
    },

    /**
     * Charge le rythme actuel dans l'interface
     */
    chargerRythmeActuel() {
        const rythme = this.rythmes[this.rythmeActuel];
        if (!rythme) return;

        // Mettre à jour le nombre de temps
        const nbTempsInput = document.getElementById('nb_temps');
        if (nbTempsInput) {
            nbTempsInput.value = rythme.temps;
        }

        // Mettre à jour le pattern
        this.afficherPattern(rythme.pattern);

        console.log(`✅ Rythme ${this.rythmeActuel} chargé`);
    },

    /**
     * Affiche le pattern du rythme
     */
    afficherPattern(pattern) {
        const container = document.getElementById('lesCb');
        if (!container) return;

        container.innerHTML = '';

        pattern.forEach((beat, index) => {
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = beat === 1;
            checkbox.disabled = true;
            checkbox.className = 'rhythm-checkbox';
            checkbox.style.display = 'none'; // Cacher les checkboxes

            const label = document.createElement('label');
            label.className = 'rhythm-label';

            // Utiliser des icônes au lieu de texte
            const icon = beat === 1 ? '<img class="ui-icon" src="img/ui-icons/drum.png" alt="">' : '<img class="ui-icon" src="img/ui-icons/mute.png" alt="">';
            label.innerHTML = icon;
            label.title = window.tr ? window.tr('ui.common.beat', { n: index + 1 }) : String(index + 1);

            const div = document.createElement('div');
            div.className = 'rhythm-beat';
            div.appendChild(checkbox);
            div.appendChild(label);

            container.appendChild(div);
        });
    },

    /**
     * Applique le rythme actuel au jeu
     */
    applyRythme() {
        const rythme = this.rythmes[this.rythmeActuel];
        if (!rythme) return;

        console.log(`🎵 Application du rythme ${this.rythmeActuel}:`, rythme);

        // Mettre à jour le nom du rythme dans l'interface
        this.updateRhythmTitle();

        // Mettre à jour le nombre de temps avec la longueur du pattern
        const nbPastilles = rythme.pattern.length;
        if (window.nbPastilles) {
            window.nbPastilles(nbPastilles);
        }

        // S'assurer que l'horloge existe, sinon l'initialiser
        if (!horloge) {
            console.log('⏰ Horloge non initialisée, création...');
            if (window.initHorloge) {
                window.initHorloge();
            }
        }

        // Mettre à jour la cadence de l'horloge avec le pattern du rythme
        if (horloge) {
            // Convertir le pattern en indices des temps forts
            const cadence = [];
            rythme.pattern.forEach((beat, index) => {
                if (beat === 1) {
                    cadence.push(index);
                }
            });
            
            // Mode « 2 voix » : les coups de la grosse caisse (petit cercle) s'ajoutent aux coups à taper
            const voixB = this.getVoixB();
            horloge.voixB = voixB;
            voixB.forEach(i => { if (!cadence.includes(i)) cadence.push(i); });
            cadence.sort((x, y) => x - y);

            // Mettre à jour l'horloge avec le bon nombre de pastilles
            horloge.cadence = cadence;
            horloge.nbPastille = nbPastilles;
            horloge.recalculerDimensions();
            horloge.dessine();
            
            console.log(`✅ Cadence mise à jour: ${cadence} pour ${nbPastilles} pastilles`);
            console.log(`🎨 Canvas redessiné immédiatement`);
        }

        // Mettre à jour la progression
        if (window.ProgressionManager) {
            window.ProgressionManager.updateLevelDisplay();
        }
    },

    /**
     * Met à jour le titre du rythme avec les informations actuelles
     */
    updateRhythmTitle() {
        const rythme = this.getCurrentRythme();
        if (!rythme) return;

        const rhythmNameElement = document.getElementById('current-rhythm-name');
        if (rhythmNameElement) {
            const rhythmLabel = '';
            const currentSpeed = window.getCurrentSpeedValue ? window.getCurrentSpeedValue() : 60;
            const currentShots = window.getCurrentShotsValue ? window.getCurrentShotsValue() : 10;
            rhythmNameElement.textContent = `${rhythmLabel} ${rythme.nom} / ${window.tr ? window.tr('ui.common.shots', { n: currentShots }) : currentShots} / ${currentSpeed} BPM`;
            console.log(`✅ Titre du rythme mis à jour: ${rythme.nom} / ${currentShots} coups / ${currentSpeed} BPM`);
        }
    },

    /**
     * Obtient le rythme actuel
     */
    getCurrentRythme() {
        return this.rythmes[this.rythmeActuel];
    },

    /**
     * Obtient la clé du rythme actuel
     */
    getCurrentRythmeKey() {
        return this.rythmeActuel;
    }
};

// Exposer globalement pour compatibilité
window.RythmesManager = RythmesManager;