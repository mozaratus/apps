// --- Point d'entrée principal de l'application ---
import { configureStatusBar, detectStatusBarHeight } from './core/status-bar.js';
import { 
    nbCoupsUser, 
    lesDelais, 
    horloge, 
    start, 
    configurerCadence, 
    genereCadence, 
    delaiParTemps,
    setSpeedLevel,
    setShotsLevel,
    getCurrentSpeedValue,
    getCurrentShotsValue,
    nbPastilles,
    initHorloge,
    setNbCoups
} from './core/game-engine.js';
import { scoreManager } from './data/score-manager.js';
import { ProgressionManager } from './core/progression-manager.js';
import { RythmesManager } from './core/rythmes-manager.js?v=20261217b';
import { showTab, showPage, restartGame, startNewGame, changeTheme } from './ui/navigation.js?v=1.0.2-20261221f'; // même numéro que dans index.html : un seul exemplaire du module
import { showZoneClic, hideZoneClic, initUI } from './ui/event-handlers.js?v=20261215e';
import { LevelIntegration } from './ui/level-integration.js?v=20261221f';
import { levelProgression } from './core/level-progression.js?v=20261221c';
import { getThemeClasses, applyThemeClasses, BPM_BADGE_CLASSES, TEMPO_TIER_CLASSES } from './ui/theme-utils.js?v=20261214r';


// --- Initialisation de l'application ---
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Initialisation de l\'application...');
    
    // Configuration de la barre de statut
    configureStatusBar();
    detectStatusBarHeight();
    
    // Initialisation des modules
    ProgressionManager.init();
    RythmesManager.init();
    LevelIntegration.init();
    
    // Initialisation de l'horloge avec le rythme Rock par défaut
    initHorloge();
    
    // Charger les réglages sauvegardés AVANT d'appliquer le rythme
    loadSettings();
    
    // IMPORTANT: Forcer les paramètres du niveau 1 au démarrage
    // Cela écrase les réglages sauvegardés pour commencer toujours au niveau 1
    const levelInfo = LevelIntegration.getLevelInfo();
    if (levelInfo) {
        setSpeedLevel(levelInfo.speed);
        setNbCoups(levelInfo.shots);
        RythmesManager.selectRythme(levelInfo.rhythm);
        console.log(`🎮 Paramètres du niveau 1 appliqués: ${levelInfo.rhythm}, ${levelInfo.speed} BPM, ${levelInfo.shots} coups`);
    }
    
    // Initialiser les niveaux avec les premières options sélectionnées APRÈS le chargement des réglages
    initializeDefaultLevels();
    
    // Les scores restent sur l'appareil : on efface l'ancien pseudo et la file d'envoi
    // vers le serveur laissés par les versions précédentes.
    ['rythmeClic_currentUser', 'rythmeClic_usernameSkipped', 'rythmeclic_offline_scores']
        .forEach(cle => localStorage.removeItem(cle));
    
    // Appliquer le rythme APRÈS le chargement des réglages
    RythmesManager.applyRythme();
    
    // Forcer le redessinage du canvas avec le bon rythme
    if (horloge) {
        horloge.dessine();
    }
    
    // Initialisation de l'interface (attendre TextManager)
    await initializeInterfaceTexts();
    
    // Initialiser l'interface utilisateur (événements tactiles)
    initUI();
    
    // Configuration des événements
    setupEventListeners();
    
    console.log('✅ Application initialisée');
});

// Variable globale pour l'animation
let gameCountdownTimer = null;
const OUT_MARKER = 'OUT';
let expectedBeatSchedule = [];
let expectedBeatCursor = 0;
let lastAcceptedBeatIndex = -1;
let premierTempsPrevu = 0;   // heure attendue du premier temps, connue pendant le décompte
let ecartPremierTemps = null; // coup donné juste avant le premier temps
// Voix de chaque écart enregistré, dans le même ordre que lesDelais : 'a' (grand cercle) ou 'b' (petit cercle)
const lesVoix = [];
window.lesVoix = lesVoix;

// Son et volume de chaque élément de batterie (audio/batterie/)
const SONS_BATTERIE = {
    kick:    ['kick_fort', 1.0],
    snare:   ['snare_fort', 0.85],
    cross:   ['crossstick', 2.4],
    cowbell: ['cowbell', 2.6],
    claves:  ['claves', 2.6],
    ride:    ['ride', 3.2]
};
const CHARLESTON = ['hh_ferme_doux', 2.0];   // tient le tempo sur chaque case
const DECOMPTE = ['hh_ferme_fort', 1.3];     // décompte 4, 3, 2, 1
const CRASH = ['crash', 0.55];               // marque le premier temps de l'exercice
const VOLUME_VOIX_B_SEULE = 0.45;            // deuxième voix en accompagnement (mode 1 voix)

/** Voix d'une case : 'b' si elle est sur le petit cercle (mode 2 voix), 'a' sinon */
function voixDe(pastille, clock = window.horloge || horloge) {
    return clock && Array.isArray(clock.voixB) && clock.voixB.includes(pastille) ? 'b' : 'a';
}

/**
 * Coups de batterie d'une case du rythme : le charleston, l'élément du motif sur ses coups,
 * la deuxième voix (fort en mode 2 voix, doucement sinon), un crash au premier temps.
 */
function coupsBatterie(pastille, premierTemps) {
    const rythme = RythmesManager.getCurrentRythme();
    const batterie = RythmesManager.getBatterie();
    const coups = [CHARLESTON];
    const motifA = rythme && rythme.pattern[pastille] === 1;
    const motifB = batterie.motifB.includes(pastille) && !motifA;
    if (motifA) coups.push(SONS_BATTERIE[batterie.a] || SONS_BATTERIE.cross);
    if (motifB) {
        const [son, volume] = SONS_BATTERIE[batterie.b] || SONS_BATTERIE.kick;
        coups.push([son, RythmesManager.duo ? volume : volume * VOLUME_VOIX_B_SEULE]);
    }
    if (premierTemps) coups.push(CRASH);
    const tape = motifA || (motifB && RythmesManager.duo);
    return { coups, repli: tape ? 'fort' : 'faible' };
}

/**
 * Construit le planning des bips attendus (uniquement les temps forts / cadence).
 * Le joueur doit taper exclusivement sur les bips (pastilles vertes).
 */
function buildExpectedBeatSchedule(targetCount) {
    const expectedCount = typeof targetCount === 'number' && targetCount > 0 ? targetCount : (nbCoupsUser || 10);
    const beatInterval = window.delaiParTemps || delaiParTemps || 250;
    const startTime = window.gameStartTime || Date.now();
    const clock = window.horloge || horloge;

    if (!clock || !beatInterval) {
        return [];
    }

    const nbPastilles = clock.nbPastille || 16;
    const cadenceArray = Array.isArray(clock.cadence) ? clock.cadence.slice() : [];
    if (!cadenceArray.length) {
        return [];
    }

    const schedule = [];
    let tick = 0;
    const maxTicks = Math.max(expectedCount * nbPastilles * 4, 1000);

    // La première pastille (0) est animée au premier appel d'animSuivant, après beatInterval
    while (schedule.length < expectedCount && tick < maxTicks) {
        const pastilleIndex = tick % nbPastilles;
        if (cadenceArray.includes(pastilleIndex)) {
            schedule.push({
                order: schedule.length,
                tickIndex: tick,
                pastilleIndex: pastilleIndex,
                scheduledTime: startTime + (tick + 1) * beatInterval,
                actualTime: null,
                answered: false,
                delay: null,
                status: 'pending' // 'pending', 'hit', 'missed'
            });
        }
        tick++;
    }

    return schedule;
}

function ensureExpectedBeatScheduleCapacity(minRemaining = 5) {
    return expectedBeatSchedule;
}

// --- Fonctions de gestion du volume ---
function getVolume1() {
    const vol1Range = document.getElementById('vol1_range');
    return vol1Range ? parseInt(vol1Range.value) : 50;
}

function getVolume2() {
    const vol2Range = document.getElementById('vol2_range');
    return vol2Range ? parseInt(vol2Range.value) : 50;
}

function setVolume1(value) {
    const vol1Range = document.getElementById('vol1_range');
    const vol1Value = document.getElementById('vol1_value');
    if (vol1Range) {
        vol1Range.value = value;
        if (vol1Value) vol1Value.textContent = value;
    }
}

function setVolume2(value) {
    const vol2Range = document.getElementById('vol2_range');
    const vol2Value = document.getElementById('vol2_value');
    if (vol2Range) {
        vol2Range.value = value;
        if (vol2Value) vol2Value.textContent = value;
    }
}

// --- Fonctions de gestion du thème ---
function getCurrentTheme() {
    const themeSelector = document.getElementById('theme-selector');
    return themeSelector ? themeSelector.value : 'monochrome';
}

function setTheme(themeName) {
    const themeSelector = document.getElementById('theme-selector');
    if (themeSelector) {
        themeSelector.value = themeName;
        // Appliquer le thème
        if (window.changeTheme) {
            window.changeTheme(themeName);
        }
    }
}

// --- Fonctions de sauvegarde des réglages ---
function saveSettings() {
    const settings = {
        speed: getCurrentSpeedValue(),
        shots: getCurrentShotsValue(),
        rhythm: RythmesManager.getCurrentRythmeKey(),
        volume1: getVolume1(),
        volume2: getVolume2(),
        theme: getCurrentTheme()
    };
    localStorage.setItem('rythmeClicSettings', JSON.stringify(settings));
    console.log('💾 Réglages sauvegardés:', settings);
}

function loadSettings() {
    const saved = localStorage.getItem('rythmeClicSettings');
    if (saved) {
        try {
            const settings = JSON.parse(saved);
            console.log('📂 Réglages chargés:', settings);
            
            // Appliquer les réglages
            if (settings.speed) {
                setSpeedLevel(settings.speed);
                // Mettre à jour l'interface
                const speedRadio = document.querySelector(`input[name="speed_level"][value="${settings.speed}"]`);
                if (speedRadio) speedRadio.checked = true;
            }
            
            if (settings.shots) {
                setShotsLevel(settings.shots);
                // Mettre à jour l'interface
                const shotsRadio = document.querySelector(`input[name="shots_level"][value="${settings.shots}"]`);
                if (shotsRadio) shotsRadio.checked = true;
            }
            
            if (settings.rhythm) {
                RythmesManager.selectRythme(settings.rhythm);
                // Forcer le redessinage du canvas avec le rythme sélectionné
                if (horloge) {
                    horloge.dessine();
                    console.log('🎨 Canvas redessiné avec le rythme sauvegardé');
                }
            }
            
            // Appliquer les réglages de volume
            if (settings.volume1 !== undefined) {
                setVolume1(settings.volume1);
            }
            if (settings.volume2 !== undefined) {
                setVolume2(settings.volume2);
            }
            
            // Appliquer le thème
            if (settings.theme) {
                setTheme(settings.theme);
            }
            
            console.log('✅ Réglages appliqués');
        } catch (e) {
            console.error('❌ Erreur lors du chargement des réglages:', e);
        }
    }
}

// --- Fonction pour initialiser les niveaux par défaut ---
function initializeDefaultLevels() {
    console.log('🎯 Initialisation des niveaux par défaut...');
    
    // Vérifier s'il y a des réglages sauvegardés
    const saved = localStorage.getItem('rythmeClicSettings');
    if (saved) {
        try {
            const settings = JSON.parse(saved);
            console.log('📂 Réglages sauvegardés trouvés, mais on force le premier niveau');
            // On continue pour forcer le premier niveau même avec des réglages sauvegardés
        } catch (e) {
            console.error('❌ Erreur lors de la vérification des réglages:', e);
        }
    }
    
    console.log('📂 Application des valeurs par défaut (premier niveau)');
    
    // Sélectionner le premier niveau de vitesse (60 BPM)
    const firstSpeedRadio = document.querySelector('input[name="speed_level"][value="60"]');
    if (firstSpeedRadio) {
        firstSpeedRadio.checked = true;
        setSpeedLevel('60');
        console.log('⚡ Premier niveau de vitesse sélectionné (60 BPM)');
    }
    
    // Sélectionner le premier niveau de coups (10)
    const firstShotsRadio = document.querySelector('input[name="shots_level"][value="10"]');
    if (firstShotsRadio) {
        firstShotsRadio.checked = true;
        setShotsLevel('10');
        console.log('🎯 Premier niveau de coups sélectionné (10)');
    }
    
    // Mettre à jour l'affichage des niveaux
    if (window.ProgressionManager) {
        window.ProgressionManager.updateLevelDisplay();
    }
    
    // Mettre à jour le nom du rythme dans l'interface
    if (window.RythmesManager) {
        const rythmeActuel = window.RythmesManager.getCurrentRythme();
        if (rythmeActuel) {
            const rhythmNameElement = document.getElementById('current-rhythm-name');
            if (rhythmNameElement) {
                const rhythmLabel = window.tr('game.rhythmLabel');
                const currentSpeed = window.getCurrentSpeedValue ? window.getCurrentSpeedValue() : 60;
                const currentShots = window.getCurrentShotsValue ? window.getCurrentShotsValue() : 10;
                rhythmNameElement.textContent = `${rhythmLabel} ${rythmeActuel.nom} / ${window.tr('ui.common.shots', { n: currentShots })} / ${currentSpeed} BPM`;
                console.log(`✅ Nom du rythme affiché au démarrage: ${rythmeActuel.nom} / ${currentShots} coups / ${currentSpeed} BPM`);
            }
        }
    }
}

// --- Arrivée de l'aiguille pendant les deux premiers temps du décompte (« 6 » et « 5 ») ---
// Dessinée en SVG par-dessus le canvas avec les mêmes mesures que l'aiguille de jeu (Horloge.mesuresAiguille),
// puis rendue au canvas sur le « 4 » : les anneaux sont alors exactement à leur place, sans saut.
const SVG_NS = 'http://www.w3.org/2000/svg';
const ArriveeAiguille = {
    svg: null,
    geo: null,

    /** Crée le SVG à l'avance (étape de préparation), invisible, anneaux au centre */
    prepare(clock, num) {
        this.retire();
        const canvas = clock.canvas;
        const hote = canvas?.parentElement;
        if (!canvas || !hote) return;
        const g = this.geo = clock.geometrieArrivee(num);
        const demi = g.epaisseurAnneau / 2;
        // Le trait A suit le bord intérieur de l'anneau 1 (mode 1 voix : de l'unique anneau)
        g.rA = g.duo ? g.r1 : g.r2;
        g.oA = (g.duo ? g.a1 : g.a2) + demi;
        g.oB = g.a2 + demi;
        const loin = g.r2 + g.a2 + 20;
        const anneau = (classe, rayon) => `
                <g class="${classe}">
                    <circle r="${rayon}" fill="none" stroke="rgba(0, 0, 0, 0.7)" stroke-width="${g.epaisseurAnneau + 3}"/>
                    <circle r="${rayon}" fill="none" stroke="#ffffff" stroke-width="${g.epaisseurAnneau}"/>
                </g>`;
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('class', 'aiguille-arrivee');
        svg.setAttribute('viewBox', `0 0 ${g.largeur} ${g.hauteur}`);
        svg.setAttribute('aria-hidden', 'true');
        // Transformations en style : mobile-optimizations.css impose translateZ(0) à tous les éléments.
        // Chaque trait est un peu plus long que nécessaire, décalé vers l'arrière, et coupé (clipPath)
        // là où commence le trait de l'aiguille : son bout suit ainsi exactement le bord de l'anneau.
        svg.innerHTML = `
            <defs>
                <clipPath id="aiguille-arrivee-clip-a"><rect x="0" y="-20" width="${loin}" height="40"/></clipPath>
                <clipPath id="aiguille-arrivee-clip-b"><rect x="${g.r1 + g.a1 + demi}" y="-20" width="${loin}" height="40"/></clipPath>
            </defs>
            <g style="transform: translate(${g.cx}px, ${g.cy}px) rotate(${g.angle}deg)">
                <g clip-path="url(#aiguille-arrivee-clip-a)">
                    <g style="transform: translateX(${-g.oA}px)">
                        <line class="aiguille-arrivee-trait-a" x1="0" y1="0" x2="${g.rA}" y2="0"
                            stroke="rgba(255, 255, 255, 0.9)" stroke-width="${g.epaisseurTrait}"/>
                    </g>
                </g>
                ${g.duo ? `<g clip-path="url(#aiguille-arrivee-clip-b)">
                    <g style="transform: translateX(${g.r1 - g.oB}px)">
                        <line class="aiguille-arrivee-trait-b" x1="0" y1="0" x2="${g.r2 - g.r1}" y2="0"
                            stroke="rgba(255, 255, 255, 0.9)" stroke-width="${g.epaisseurTrait}"/>
                    </g>
                </g>` : ''}
                ${anneau('aiguille-arrivee-anneau2', g.a2)}
                ${g.duo ? anneau('aiguille-arrivee-anneau1', g.a1) : ''}
                <circle class="aiguille-arrivee-centre" r="${g.rCentre}"/>
            </g>`;
        this.traitA = svg.querySelector('.aiguille-arrivee-trait-a');
        this.traitB = svg.querySelector('.aiguille-arrivee-trait-b');
        this.anneau1 = svg.querySelector('.aiguille-arrivee-anneau1');
        this.anneau2 = svg.querySelector('.aiguille-arrivee-anneau2');
        this.mets(this.anneau1, 'translateX', 0, 'px');
        this.mets(this.anneau2, 'translateX', 0, 'px');
        this.mets(this.traitA, 'scaleX', 0, '');
        this.mets(this.traitB, 'scaleX', 0, '');
        hote.appendChild(svg);
        this.svg = svg;
        this.canvas = canvas;
        this.cale();
    },

    /** Superpose le SVG exactement à la surface de dessin du canvas (bordure exclue) */
    cale() {
        const svg = this.svg;
        const canvas = this.canvas;
        if (!svg || !canvas) return;
        svg.style.left = '0px';
        svg.style.top = '0px';
        svg.style.width = `${canvas.clientWidth}px`;
        svg.style.height = `${canvas.clientHeight}px`;
        const c = canvas.getBoundingClientRect();
        const s = svg.getBoundingClientRect();
        svg.style.left = `${c.left + canvas.clientLeft - s.left}px`;
        svg.style.top = `${c.top + canvas.clientTop - s.top}px`;
    },

    mets(element, fonction, valeur, unite) {
        if (element) element.style.transform = `${fonction}(${valeur}${unite})`;
    },

    sansMouvement() {
        return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    },

    /**
     * Un mouvement d'un temps, calé sur le son : il commence à l'heure où le temps est entendu.
     * En retard, l'animation démarre déjà avancée d'autant (délai négatif) : jamais décalée du son.
     * Anneaux et traits ont la même courbe et la même durée : le bout du trait reste collé à l'anneau.
     */
    bouge(element, fonction, de, a, heure, duree, unite) {
        if (!element) return;
        this.mets(element, fonction, a, unite);
        if (this.sansMouvement() || typeof element.animate !== 'function') return;
        element.animate([
            { transform: `${fonction}(${de}${unite})` },
            { transform: `${fonction}(${a}${unite})` }
        ], {
            duration: duree,
            delay: heure - Date.now(),
            easing: 'cubic-bezier(0.45, 0, 0.25, 1)',
            fill: 'backwards'
        });
    },

    /** Petite pulsation de l'anneau 1 qui vient d'arriver sur le petit cercle, sur le temps */
    pulse(element, base, heure, duree) {
        if (!element || this.sansMouvement() || typeof element.animate !== 'function') return;
        element.animate([
            { transform: `translateX(${base}px) scale(1.3)` },
            { transform: `translateX(${base}px) scale(1)` }
        ], { duration: duree, delay: heure - Date.now(), easing: 'ease-out' });
    },

    /** n = 0 (« 6 ») : 2 voix, les deux anneaux vont ensemble sur le petit cercle ; 1 voix, l'anneau va d'un seul trait au grand cercle, en 2 temps */
    temps6(heure, duree) {
        if (!this.svg) return;
        const g = this.geo;
        this.cale(); // le cercle a pu bouger d'un cheveu depuis la préparation
        this.svg.classList.add('visible');
        if (!g.duo) {
            this.bouge(this.anneau2, 'translateX', 0, g.r2, heure, duree * 2, 'px');
            this.bouge(this.traitA, 'scaleX', 0, 1, heure, duree * 2, '');
            return;
        }
        const arrivee = g.r1;
        this.bouge(this.anneau1, 'translateX', 0, arrivee, heure, duree, 'px');
        this.bouge(this.anneau2, 'translateX', 0, arrivee, heure, duree, 'px');
        this.bouge(this.traitA, 'scaleX', 0, arrivee / g.rA, heure, duree, '');
    },

    /** n = 1 (« 5 ») : 2 voix, l'anneau 2 continue jusqu'au grand cercle ; 1 voix, le mouvement du « 6 » se poursuit */
    temps5(heure, duree) {
        if (!this.svg) return;
        const g = this.geo;
        if (!g.duo) return;
        this.pulse(this.anneau1, g.r1, heure, Math.min(300, duree * 0.6));
        this.bouge(this.anneau2, 'translateX', g.r1, g.r2, heure, duree, 'px');
        this.bouge(this.traitB, 'scaleX', 0, 1, heure, duree, '');
    },

    retire() {
        this.svg?.remove();
        this.svg = null;
    }
};

// --- Fonction de démarrage du jeu ---
function startGame() {
    console.log('🎮 startGame() appelé');

    if (gameCountdownTimer) return;

    // Configurer la cadence
    configurerCadence();
    const cadence = genereCadence();
    if (!cadence || !horloge) {
        console.error('❌ Impossible de démarrer le jeu');
        return;
    }

    // Les chiffres du décompte sont créés d'avance : au bon moment, il ne reste qu'à en montrer un
    document.getElementById('game-countdown')?.remove();
    const countdown = document.createElement('div');
    countdown.id = 'game-countdown';
    countdown.className = 'game-countdown game-countdown--attente';
    countdown.setAttribute('aria-live', 'assertive');
    const chiffres = [4, 3, 2, 1].map((value) => {
        const chiffre = document.createElement('div');
        chiffre.className = 'game-countdown-chiffre';
        chiffre.innerHTML = `<span class="game-countdown-num">${value}</span>`;
        countdown.appendChild(chiffre);
        return chiffre;
    });
    const countdownHost = document.querySelector('.game-canvas-container') || document.getElementById('game-view');
    countdownHost?.appendChild(countdown);

    const showCountdownNumber = (value) => {
        chiffres.forEach((chiffre, i) => chiffre.classList.toggle('visible', i === 4 - value));
    };

    const beatDuration = window.delaiParTemps || horloge.beatDuration || 1000;
    // Six temps de décompte : l'aiguille arrive sur les deux premiers (sans chiffre), puis 4, 3, 2, 1
    const TEMPS_DECOMPTE = 6;
    const premier = cadence[0] ?? 0;
    // Arrivée de l'aiguille : un seul son mécanique, continu, qui dure les deux premiers temps du décompte
    const { SonAiguille } = window;
    const duoEnCours = !!RythmesManager.duo;
    const sonArrivee = `aiguille-${Math.round(beatDuration)}-${duoEnCours ? 2 : 1}`;
    const bipsVoulus = nbCoupsUser || 10;
    let bipsProgrammes = 0;
    gameCountdownTimer = true; // décompte en cours
    document.body.classList.add('en-partie'); // « Stop » remplace les paramètres
    premierTempsPrevu = 0;
    ecartPremierTemps = null;

    window.MoteurRythme.demarrer({
        intervalle: beatDuration,
        // Tout ce qui demande du travail au téléphone se fait ici, avant le décompte, une étape à la fois
        etapes: [
            () => { window.nbClick = 0; showGameInterface(); },
            () => showZoneClic(),
            ...Array.from({ length: horloge.nbPastille }, (_, i) => () => horloge.prepareTemps(i)),
            () => horloge.prepareAiguille(premier), // aiguille du décompte (4, 3, 2, 1)
            () => horloge.afficheFond(),
            () => ArriveeAiguille.prepare(horloge, premier), // arrivée de l'aiguille (6, 5)
            () => window.MoteurRythme.ajouteSon(sonArrivee,
                (taux) => SonAiguille.calcule(taux, beatDuration * 2 / 1000, duoEnCours, SonAiguille.VARIANTE)),
            // Les chiffres passent une fois à l'écran sans être vus, pour être prêts
            () => countdown.classList.add('game-countdown--repetition'),
            ...[4, 3, 2, 1].map((value) => () => showCountdownNumber(value)),
            () => showCountdownNumber(-1), // aucun chiffre
            () => {}, // deux images pour que la répétition soit bien effacée
            () => {},
            () => countdown.classList.remove('game-countdown--repetition')
        ],
        // Six temps de décompte, puis la cadence jusqu'au dernier temps fort demandé
        // La batterie joue chaque case ; « fort » / « faible » restent le son de secours
        son: (n) => {
            if (n === 0) return { coups: [[sonArrivee, SonAiguille.VOLUMES[SonAiguille.VARIANTE]]] };
            if (n === 1) return { coups: [] }; // le son du premier temps continue
            if (n < TEMPS_DECOMPTE) return { coups: [DECOMPTE], repli: 'faible' };
            if (bipsProgrammes >= bipsVoulus) return null;
            const pastille = (premier + n - TEMPS_DECOMPTE) % horloge.nbPastille;
            if (cadence.includes(pastille)) bipsProgrammes++;
            return coupsBatterie(pastille, n === TEMPS_DECOMPTE);
        },
        surTemps: (n, heure) => {
            if (n < TEMPS_DECOMPTE) {
                if (n === 0) countdown.classList.remove('game-countdown--attente');
                showCountdownNumber(TEMPS_DECOMPTE - n); // 6 et 5 : aucun chiffre
                premierTempsPrevu = heure + (TEMPS_DECOMPTE - n) * beatDuration;
                if (n === 0) ArriveeAiguille.temps6(heure, beatDuration);
                else if (n === 1) ArriveeAiguille.temps5(heure, beatDuration);
                else if (n === 2) {
                    // « 4 » : les anneaux sont à leur place, l'aiguille du canvas prend le relais sans saut
                    horloge.afficheAiguille(premier);
                    ArriveeAiguille.retire();
                }
            } else if (n === TEMPS_DECOMPTE) {
                // Premier temps : le chiffre s'efface, la flèche prend sa place
                ArriveeAiguille.retire();
                countdown.remove();
                gameCountdownTimer = null;
                beginGame(cadence, heure);
            } else {
                afficheTemps(heure);
            }
        }
    });
}

function beginGame(cadence, heure) {
    // Réinitialiser les variables au top départ, après le compte à rebours.
    start();
    
    // Initialiser les variables de temps pour le calcul des délais
    window.gameStartTime = heure;
    window.delaiParTemps = delaiParTemps;
    window.tickInterval = typeof window.tickInterval === 'number' ? window.tickInterval : delaiParTemps;
    window.nbClick = 0;
    lesVoix.length = 0;
    expectedBeatSchedule = [];
    expectedBeatCursor = 0;
    lastAcceptedBeatIndex = -1; // Reset du beat accepté
    window.expectedBeatSchedule = expectedBeatSchedule;
    window.expectedBeatCursor = expectedBeatCursor;
    
    console.log('⏱️ Variables de temps initialisées:');
    console.log('   - gameStartTime:', window.gameStartTime);
    console.log('   - delaiParTemps:', window.delaiParTemps);
    
    if (cadence && horloge) {
        const firstBeatIndex = cadence[0] ?? 0;
        horloge.numPastilleActive = firstBeatIndex;
        horloge.currentTimingIndex = firstBeatIndex;
        horloge.lastTickTime = window.gameStartTime;
        expectedBeatSchedule = buildExpectedBeatSchedule(nbCoupsUser);
        window.expectedBeatSchedule = expectedBeatSchedule;
        expectedBeatCursor = 0;
        window.expectedBeatCursor = expectedBeatCursor;
        window.tickInterval = horloge && typeof horloge.beatDuration === 'number' ? horloge.beatDuration : window.delaiParTemps;
        console.log('📅 Planning des temps attendus:', expectedBeatSchedule);
        console.log('✅ Jeu démarré avec succès');
        
        // L'interface et la zone de clic sont déjà en place (voir les étapes de startGame)
        startHorlogeAnimation(firstBeatIndex, heure);

        // Un bon coup donné juste avant le premier temps est compté
        if (ecartPremierTemps !== null) {
            enregistreBonCoup(horloge, ecartPremierTemps, voixDe(firstBeatIndex), horloge.bipCount);
            ecartPremierTemps = null;
        }
    } else {
        console.error('❌ Impossible de démarrer le jeu');
    }
}

// --- Gestionnaires d'événements ---
function setupEventListeners() {
    console.log('🔗 Configuration des event listeners');
    
    // Event listener pour le bouton de démarrage du jeu
    const startGameBtn = document.getElementById('startGamePlayBtn');
    if (startGameBtn) {
        // Vérifier si l'event listener existe déjà
        if (!startGameBtn.hasAttribute('data-listener-added')) {
            startGameBtn.addEventListener('click', startGame);
            startGameBtn.setAttribute('data-listener-added', 'true');
            console.log('✅ Event listener ajouté pour le bouton startGame');
        } else {
            console.log('⚠️ Event listener déjà présent pour le bouton startGame');
        }
    }
    
    document.getElementById('stop-game-btn')?.addEventListener('click', stopGame);

    // Event listener pour le bouton de redémarrage
    const restartBtn = document.getElementById('restartBtn');
    if (restartBtn) {
        if (!restartBtn.hasAttribute('data-listener-added')) {
            restartBtn.addEventListener('click', startNewGame);
            restartBtn.setAttribute('data-listener-added', 'true');
            console.log('✅ Event listener ajouté pour le bouton restart');
        } else {
            console.log('⚠️ Event listener déjà présent pour le bouton restart');
        }
    }
    
    // Event listeners pour les niveaux de vitesse
    const speedInputs = document.querySelectorAll('input[name="speed_level"]');
    speedInputs.forEach(input => {
        if (!input.hasAttribute('data-listener-added')) {
            input.addEventListener('change', () => {
                setSpeedLevel(parseInt(input.value));
                saveSettings();
            });
            input.setAttribute('data-listener-added', 'true');
        }
    });

    // Event listeners pour les niveaux de coups
    const shotsInputs = document.querySelectorAll('input[name="shots_level"]');
    shotsInputs.forEach(input => {
        if (!input.hasAttribute('data-listener-added')) {
            input.addEventListener('change', () => {
                setShotsLevel(parseInt(input.value));
                saveSettings();
            });
            input.setAttribute('data-listener-added', 'true');
        }
    });

    // Event listeners pour le volume
    const vol1Range = document.getElementById('vol1_range');
    if (vol1Range && !vol1Range.hasAttribute('data-listener-added')) {
        vol1Range.addEventListener('change', () => {
            saveSettings();
        });
        vol1Range.setAttribute('data-listener-added', 'true');
    }

    const vol2Range = document.getElementById('vol2_range');
    if (vol2Range && !vol2Range.hasAttribute('data-listener-added')) {
        vol2Range.addEventListener('change', () => {
            saveSettings();
        });
        vol2Range.setAttribute('data-listener-added', 'true');
    }

    // Event listener pour le thème
    const themeSelector = document.getElementById('theme-selector');
    if (themeSelector && !themeSelector.hasAttribute('data-listener-added')) {
        themeSelector.addEventListener('change', () => {
            saveSettings();
        });
        themeSelector.setAttribute('data-listener-added', 'true');
    }
}

// --- Bouton « Stop » : abandonne la partie (décompte compris) et revient à la liste des exercices ---
function stopGame() {
    if (!gameCountdownTimer && !window.start_b) return;
    // D'abord la surveillance de fin de partie : une partie abandonnée n'a ni résultat ni échec
    LevelIntegration.abandonGame();
    window.MoteurRythme.arreter();
    window.start_b = false;
    gameCountdownTimer = null;
    premierTempsPrevu = 0;
    ecartPremierTemps = null;
    document.getElementById('game-countdown')?.remove();
    hideGameInterface();
    hideZoneClic();
    horloge?.dessine();
    LevelIntegration.showExercisePicker();
}

// --- Fonction de fin de jeu ---
function endGame() {
    console.log('🏁 Fin de jeu');
    
    // Arrêter l'animation et les sons programmés
    window.MoteurRythme.arreter();
    
    // Arrêter le jeu
    window.start_b = false;
    start_b = false;
    
    // Masquer l'interface de jeu
    hideGameInterface();
    
    // Masquer la zone de clic
    hideZoneClic();
    
    // Calculer la moyenne
    const numericDelays = lesDelais.filter(delay => typeof delay === 'number' && Number.isFinite(delay));
    const moyenne = numericDelays.length ? numericDelays.reduce((sum, delay) => sum + delay, 0) / numericDelays.length : 0;
    
    // Créer le score
    const scoreData = {
        nomRythme: ProgressionManager.getCurrentRhythm(),
        vitesse: getCurrentSpeedValue(),
        nbCoups: getCurrentShotsValue(),
        moyenne: Math.round(moyenne * 100) / 100,
        date: new Date().toISOString(),
        delais: lesDelais,
        hits: nbClick,
        total: nbCoupsUser
    };
    
    // En mode niveaux, passer immédiatement la main à LevelIntegration
    if (document.body.classList.contains('mode-niveaux')) {
        console.log('🏁 Fin de jeu transmise à LevelIntegration');
        if (window.LevelIntegration && typeof window.LevelIntegration.triggerGameCompletion === 'function') {
            window.LevelIntegration.triggerGameCompletion();
        }
        return;
    }

    // En mode libre, la partie est gardée sur l'appareil.
    scoreManager.addScore({
        rhythm: scoreData.nomRythme,
        speed: scoreData.vitesse,
        shots: scoreData.nbCoups,
        average: scoreData.moyenne,
        date: scoreData.date
    });
    
    // Débloquer les niveaux suivants uniquement en mode libre.
    if (!document.body.classList.contains('mode-niveaux')) {
        console.log('🔓 Déblocage des niveaux suivants (mode libre)...');
        console.log('   - Niveau vitesse actuel:', ProgressionManager.getCurrentSpeedLevel());
        console.log('   - Niveau coups actuel:', ProgressionManager.getCurrentShotsLevel());
        ProgressionManager.unlockNextLevel();
        showResults(moyenne, lesDelais);
    }
}

// La fonction startNewGame est définie dans navigation.js

// --- Fonction d'affichage des résultats ---
function showResults(moyenne, delais) {
    console.log('📊 Affichage des résultats');
    
    // En mode niveaux, on ne montre pas l'écran de résultats standard
    // C'est le LevelUI qui gère l'affichage (Succès/Échec)
    if (document.body.classList.contains('mode-niveaux')) {
        return;
    }
    
    console.log('   - Moyenne:', moyenne, 'ms');
    console.log('   - Délais:', delais);
    
    // Masquer la vue de jeu
    const gameView = document.getElementById('game-view');
    if (gameView) {
        gameView.style.display = 'none';
    }
    
    // Afficher la vue des résultats
    const resultsView = document.getElementById('results-view');
    if (resultsView) {
        resultsView.style.display = 'block';
    }
    
    // Mettre à jour les statistiques
    updateResultsStats(moyenne, delais);
    
    // Mettre à jour la liste des décalages
    updateOffsetsList(delais);

}

function updateResultsStats(moyenne, delais) {
    const statsSection = document.querySelector('.results-stats-section');
    if (statsSection && !document.getElementById('results-bpm-badge')) {
        const tempoContainer = document.createElement('div');
        tempoContainer.className = 'tempo-highlight';

        const label = document.createElement('span');
        label.className = 'tempo-label';
        label.textContent = window.tr('ui.common.tempo');

        const badge = document.createElement('span');
        badge.id = 'results-bpm-badge';
        badge.className = 'bpm-badge';
        badge.textContent = '--';

        tempoContainer.append(label, badge);

        const insertBeforeNode = statsSection.children.length >= 1 ? statsSection.children[1] : null;
        statsSection.insertBefore(tempoContainer, insertBeforeNode);
    }

    const bpmValue = getCurrentSpeedValue();
    const currentLevelInfo = levelProgression?.getLevelInfo ? levelProgression.getLevelInfo() : null;
    const rhythmKey = currentLevelInfo?.rhythm || (typeof ProgressionManager.getCurrentRhythm === 'function' ? ProgressionManager.getCurrentRhythm() : 'default');
    const theme = getThemeClasses(rhythmKey, bpmValue);

    const tempoBadge = document.getElementById('results-bpm-badge');
    if (tempoBadge) {
        BPM_BADGE_CLASSES.forEach(cls => tempoBadge.classList.remove(cls));
        tempoBadge.textContent = `${bpmValue} BPM`;
        if (theme?.badgeClass) {
            tempoBadge.classList.add(theme.badgeClass);
        }
    }

    const tempoHighlight = statsSection?.querySelector('.tempo-highlight');
    if (tempoHighlight) {
        TEMPO_TIER_CLASSES.forEach(cls => tempoHighlight.classList.remove(cls));
        if (theme?.tempoClass) {
            tempoHighlight.classList.add(theme.tempoClass);
        }
    }

    const resultsView = document.getElementById('results-view');
    if (resultsView) {
        applyThemeClasses(resultsView, theme);
        const resultCard = resultsView.querySelector('.result');
        if (resultCard) {
            applyThemeClasses(resultCard, theme);
        }
    }

    // Moyenne réelle (signée)
    const moyenneElement = document.getElementById('moyenne-value');
    if (moyenneElement) {
        moyenneElement.textContent = `${Math.round(moyenne * 100) / 100} ms`;
    }
    // Calculer l'écart-type
    const numericDelays = delais.filter(delay => typeof delay === 'number' && Number.isFinite(delay));
    const variance = numericDelays.length
        ? numericDelays.reduce((sum, delay) => sum + Math.pow(delay - moyenne, 2), 0) / numericDelays.length
        : 0;
    const ecartType = Math.sqrt(variance);
    const ecartTypeElement = document.getElementById('ecart-type');
    if (ecartTypeElement) {
        ecartTypeElement.textContent = `${Math.round(ecartType * 100) / 100} ms`;
    }
    // Parties jouées (à implémenter avec le score manager)
    const partiesJoueesElement = document.getElementById('parties-jouees');
    if (partiesJoueesElement) {
        partiesJoueesElement.textContent = '1'; // Pour l'instant
    }
    // Moyenne globale (à implémenter avec le score manager)
    const moyenneGlobaleElement = document.getElementById('moyenne-globale');
    if (moyenneGlobaleElement) {
        moyenneGlobaleElement.textContent = `${Math.round(moyenne * 100) / 100} ms`; // Pour l'instant
    }
}

function updateOffsetsList(delais) {
    const offsetsList = document.getElementById('offsets-list');
    if (offsetsList) {
        offsetsList.innerHTML = '';
        
        delais.forEach((delay, i) => {
            const delayElement = document.createElement('div');
            if (delay === OUT_MARKER) {
                delayElement.className = 'offset-item error';
                delayElement.innerHTML = `<span class="offset-value">${window.tr('ui.results.trialOut', { n: i + 1 })}</span>`;
                offsetsList.appendChild(delayElement);
                return;
            }
            const isValid = Math.abs(delay) < 500 && Math.abs(delay) <= 250;
            delayElement.className = `offset-item ${isValid ? 'valid' : 'error'}`;
            const signe = delay < 0 ? window.tr('ui.results.early') : (delay > 0 ? window.tr('ui.results.late') : window.tr('ui.results.onTime'));
            const statut = isValid ? window.tr('ui.results.valid') : (Math.abs(delay) >= 500 ? window.tr('ui.results.wrong') : window.tr('ui.results.invalid'));
            delayElement.innerHTML = `
                <span class="offset-value">${window.tr('ui.results.trialLine', { n: i + 1, ms: Math.round(delay * 100) / 100, direction: signe, status: statut })}</span>
            `;
            offsetsList.appendChild(delayElement);
        });
    }
}

// --- Fonction pour recommencer une partie ---
// Supprimée car dupliquée dans navigation.js

// --- Fonction pour démarrer l'animation de l'horloge ---
function startHorlogeAnimation(firstBeatIndex = 0, heure = Date.now()) {
    window.gameStartTime = heure;
    window.firstBipExpectedTime = heure;
    if (horloge) {
        horloge.lastTickTime = window.gameStartTime;
        horloge.lastBipTime = 0;
        horloge.nextBipTime = 0;
        if (typeof horloge.resetBipAnswers === 'function') {
            horloge.resetBipAnswers();
        } else {
            horloge.bipAnswered = false;
        }
        horloge.bipCount = 0;
        horloge.numPastilleActive = firstBeatIndex;
    }
    
    // Callback quand un bip précédent a été manqué
    window.onMissedBip = function(bipIndex) {
        if (!window.start_b) return;
        console.warn(`❌ Temps fort #${bipIndex} manqué !`);
        // Un temps fort manqué est noté dans le résultat sans pénalité ni comptage comme clic.
        lesDelais.push(OUT_MARKER);
        lesVoix.push(voixDe(horloge.lastBipPastille));
        showFeedback(window.tr('ui.feedback.missedBeat'), false);
    };
    
    afficheTemps(heure);
}

// --- Affiche un temps du jeu au moment où il est entendu (appelé par MoteurRythme) ---
function afficheTemps(heure) {
    if (!window.start_b || !horloge) return;
    horloge.animSuivant(heure);

    // Si le nombre total de bips requis a été atteint
    if (horloge.bipCount >= (nbCoupsUser || 10)) {
        window.MoteurRythme.arreter();
        // Laisser une brève marge de retard pour le dernier bip (max 300ms)
        setTimeout(() => {
            if (window.start_b) {
                const lastAnswered = typeof horloge.isBipAnswered === 'function'
                    ? horloge.isBipAnswered(horloge.bipCount)
                    : horloge.bipAnswered;
                if (!lastAnswered) {
                    lesDelais.push(OUT_MARKER);
                    lesVoix.push(voixDe(horloge.lastBipPastille));
                }
                endGame();
            }
        }, Math.min(300, window.delaiParTemps || 250));
    }
}

// --- Enregistre un coup attribué au temps fort en cours et affiche son écart ---
function enregistreBonCoup(clock, d, voix = 'a', bipIndex = clock.bipCount) {
    if (typeof clock.markBipAnswered === 'function') {
        clock.markBipAnswered(bipIndex);
    } else {
        clock.bipAnswered = true;
    }
    lesDelais.push(d);
    lesVoix.push(voix);
    window.nbClick++;
    updateGameCounter();

    const absD = Math.abs(d);
    let precisionMessage = window.tr('ui.feedback.offsetRecorded');
    if (absD <= 50) precisionMessage = '<img class="ui-icon" src="img/ui-icons/target.png" alt=""> ' + window.tr('ui.feedback.veryGood');
    else if (absD <= 100) precisionMessage = '<img class="ui-icon" src="img/ui-icons/thumb.png" alt=""> ' + window.tr('ui.feedback.good');
    else if (absD <= 200) precisionMessage = '<img class="ui-icon" src="img/ui-icons/sad.png" alt=""> ' + window.tr('ui.feedback.average');

    showFeedback(`<img class="ui-icon ui-icon--sm" src="img/ui-icons/check.png" alt=""> ${window.tr('ui.feedback.strongBeat')} ${precisionMessage} <span style='font-size:0.95em;color:#888;'>(${d < 0 ? '' : '+'}${Math.round(d)} ms)</span>`, true);

    if (window.nbClick >= nbCoupsUser || clock.bipCount >= nbCoupsUser) {
        setTimeout(() => { if (window.start_b) endGame(); }, 200);
    }
}

// --- Fonction de gestion des clics utilisateur ---
/**
 * @param {number} [instant] - event.timeStamp du toucher : le retard d'un téléphone lent n'est pas compté au joueur
 */
export function checkUser(instant) {
    const attente = typeof instant === 'number' ? performance.now() - instant : 0;
    const now = Date.now() - (attente > 0 && attente < 1000 ? attente : 0);
    
    if (!window.start_b) {
        // Fin du décompte : un coup légèrement en avance sur le premier temps est gardé s'il est bon
        if (gameCountdownTimer && premierTempsPrevu && ecartPremierTemps === null) {
            const ecart = now - premierTempsPrevu;
            const marge = Math.min(250, (window.delaiParTemps || 250) * 0.4);
            if (Math.abs(ecart) <= marge && levelProgression.isGoodDelay(ecart)) ecartPremierTemps = ecart;
        }
        return;
    }
    
    const timeSinceLastClick = now - (window.lastClickTime || 0);
    
    // Anti-debounce court (80ms) pour éviter les micro-rebonds physiques
    if (timeSinceLastClick < 80) {
        return;
    }
    window.lastClickTime = now;
    
    const clock = window.horloge || horloge;
    if (!clock) return;
    
    const lastBip = clock.lastBipTime || 0;
    const firstBipPending = !clock.lastBipTime && clock.bipCount === 0;
    const nextBip = firstBipPending
        ? (window.firstBipExpectedTime || clock.nextBipTime || 0)
        : (clock.nextBipTime || 0);
    const tickDuration = window.delaiParTemps || clock.beatDuration || 250;
    const interBip = (lastBip > 0 && nextBip > lastBip) ? (nextBip - lastBip) : (tickDuration * 4);
    // Tolérance dynamique (max 250ms, ou 40% de l'intervalle entre bips)
    const maxTolerance = Math.min(250, interBip * 0.4);
    
    const delayFromLast = lastBip > 0 ? (now - lastBip) : Infinity;
    const delayToNext = nextBip > 0 ? (now - nextBip) : -Infinity;
    
    console.log(`🎯 Clic utilisateur à ${now}: delayFromLast=+${delayFromLast}ms, delayToNext=${delayToNext}ms, maxTolerance=${maxTolerance}ms, bipAnswered=${clock.bipAnswered}`);
    
    // Attribuer le clic au temps fort le plus proche. Cela évite de compter
    // une anticipation du prochain temps fort comme un retard sur le précédent.
    const previousIsCloser = lastBip > 0 && (nextBip <= 0 || Math.abs(delayFromLast) <= Math.abs(delayToNext));
    const lastBipIndex = clock.bipCount;
    const nextBipIndex = clock.bipCount + 1;
    const isLastAnswered = typeof clock.isBipAnswered === 'function'
        ? clock.isBipAnswered(lastBipIndex)
        : clock.bipAnswered;
    const isNextAnswered = typeof clock.isBipAnswered === 'function'
        ? clock.isBipAnswered(nextBipIndex)
        : clock.bipAnswered;

    // 1. Clic après le dernier bip (dans la fenêtre de retard permise)
    if (!isLastAnswered && previousIsCloser && delayFromLast >= -60 && delayFromLast <= maxTolerance) {
        enregistreBonCoup(clock, delayFromLast, voixDe(clock.lastBipPastille, clock), lastBipIndex);
        return;
    }
    
    // 2. Clic autour du prochain bip : en avance, ou juste après le son quand l'image n'a pas encore suivi
    //    (delayToNext est alors positif de quelques ms : c'est bien ce bip que le joueur a tapé)
    if (nextBip > 0 && !isNextAnswered && !previousIsCloser && Math.abs(delayToNext) <= maxTolerance) {
        // Le bip en cours n'a pas été tapé : le noter manqué tout de suite, pour garder les lignes dans l'ordre
        if (lastBip > 0 && !isLastAnswered && typeof clock.markBipAnswered === 'function') {
            if (typeof window.onMissedBip === 'function') window.onMissedBip(lastBipIndex);
            clock.markBipAnswered(lastBipIndex);
        }
        const prochaine = clock.nextBipPastille >= 0 ? clock.nextBipPastille : (clock.cadence[0] ?? 0);
        enregistreBonCoup(clock, delayToNext, voixDe(prochaine, clock), nextBipIndex); // bip validé en avance
        return;
    }
    
    // 3. Clic HORS TEMPO (trop loin du bip ou clic d'affilée en trop)
    // "Parfois, je clic plusieurs fois d'affilé, donc je pourrais avoir le premier clic de bon, mais les suivant sont 
    // trop loin dans le temps par rapport au prochain 'bip' et devrait être compté comme faux."
    // Pour un clic hors tolérance, mesurer l'écart au bip le plus proche.
    // Utiliser systématiquement le prochain bip donnait de grandes erreurs
    // négatives quand plusieurs temps faibles le séparaient du bip précédent.
    const hasPreviousBip = lastBip > 0;
    const hasNextBip = nextBip > 0;
    const precedentPlusProche = hasPreviousBip && (!hasNextBip || Math.abs(delayFromLast) <= Math.abs(delayToNext));
    const nearestBeatDelay = precedentPlusProche ? delayFromLast : delayToNext;
    const caseProche = precedentPlusProche ? clock.lastBipPastille
        : (clock.nextBipPastille >= 0 ? clock.nextBipPastille : (clock.cadence[0] ?? 0));
    const ecartNext = Number.isFinite(nearestBeatDelay) ? Math.round(nearestBeatDelay) : 0;
    console.warn(`❌ Clic HORS RYTHME - écart au bip le plus proche (${ecartNext}ms)`);
    
    // Conserver l'écart mesuré réel, même s'il dépasse 500 ms.
    lesDelais.push(ecartNext);
    lesVoix.push(voixDe(caseProche, clock));
    window.nbClick++;
    updateGameCounter();
    showFeedback(window.tr('ui.feedback.offsetRecordedMs', { ms: ecartNext }), false);
    
    if (window.nbClick >= nbCoupsUser) {
        setTimeout(() => { if (window.start_b) endGame(); }, 200);
    }
}

// --- Fonction d'initialisation des textes ---
async function initializeInterfaceTexts() {
    console.log('📝 Initialisation des textes de l\'interface');
    
    // Attendre que TextManager soit chargé
    if (window.textManager && !window.textManager.loaded) {
        console.log('⏳ Attente du chargement de TextManager...');
        await window.textManager.load();
    }
    
    // Mettre à jour le titre de la page
    const pageTitle = document.getElementById('page-title');
    if (pageTitle && window.getText) {
        const titleText = window.getText('navigation.pageTitle');
        if (titleText && titleText !== 'navigation.pageTitle') {
            pageTitle.textContent = titleText;
            document.title = titleText;
        }
    }

    // Mettre à jour les instructions et le bouton de démarrage
    const instructionPC = document.getElementById('instructionPC');
    if (instructionPC && window.getText) {
        const pcText = window.getText('game.instructions.pc');
        if (pcText && pcText !== 'game.instructions.pc') {
            instructionPC.innerHTML = pcText;
        }
    }

    const instructionTab = document.getElementById('instructionTab');
    if (instructionTab && window.getText) {
        const mobileText = window.getText('game.instructions.mobile');
        if (mobileText && mobileText !== 'game.instructions.mobile') {
            instructionTab.innerHTML = mobileText;
        }
    }

    const startGamePlayBtn = document.getElementById('startGamePlayBtn');
    if (startGamePlayBtn && window.getText) {
        const startText = window.getText('game.startButton');
        if (startText && startText !== 'game.startButton') {
            startGamePlayBtn.innerHTML = startText;
        }
    }

    // Mettre à jour les titres des niveaux
    initializeLevelTitles();
    
    // Initialiser les textes de navigation
    const gameBtn = document.getElementById('tab-game-btn');
    const settingsBtn = document.getElementById('tab-settings-btn');
    const historyBtn = document.getElementById('tab-history-btn');
    
    if (gameBtn && window.getText) {
        const gameText = window.getText('navigation.menu.startButton');
        gameBtn.innerHTML = gameText || '';
    } else if (gameBtn) {
        gameBtn.innerHTML = window.tr('navigation.menu.startButton');
    }
    
    if (settingsBtn && window.getText) {
        const settingsText = window.getText('navigation.menu.settingsButton');
        settingsBtn.innerHTML = settingsText || '';
    } else if (settingsBtn) {
        settingsBtn.innerHTML = window.tr('navigation.menu.settingsButton');
    }
    
    if (historyBtn && window.getText) {
        const historyText = window.getText('navigation.menu.historyButton');
        historyBtn.innerHTML = historyText || '';
    } else if (historyBtn) {
        historyBtn.innerHTML = window.tr('navigation.menu.historyButton');
    }
}

document.addEventListener('languageChanged', () => {
    initializeInterfaceTexts();
    initializeLevelTitles();
    updateUserLevelInfo();
    updateGameCounter();
});

// --- Fonction d'initialisation des titres de niveaux ---
function initializeLevelTitles() {
    const speedValue = getCurrentSpeedValue();
    const shotsValue = getCurrentShotsValue();
    
    const speedTitle = document.querySelector('#speed_title');
    const shotsTitle = document.querySelector('#shots_title');
    
    if (speedTitle && window.getText) {
        speedTitle.innerHTML = window.getText('settings.levels.speed.title', { value: speedValue });
    } else if (speedTitle) {
        speedTitle.innerHTML = `<img class="ui-icon" src="img/ui-icons/target.png" alt=""> ${speedValue} BPM`;
    }
    
    if (shotsTitle && window.getText) {
        shotsTitle.innerHTML = window.getText('settings.levels.shots.title', { value: shotsValue });
    } else if (shotsTitle) {
        shotsTitle.innerHTML = `<img class="ui-icon" src="img/ui-icons/target.png" alt=""> ${shotsValue}`;
    }
}

// --- Exposer les fonctions globalement pour compatibilité ---
window.startGame = startGame;
window.endGame = endGame;
window.showResults = showResults;
window.checkUser = checkUser;
window.start = start;
window.configurerCadence = configurerCadence;
window.genereCadence = genereCadence;
window.configureStatusBar = configureStatusBar;
window.detectStatusBarHeight = detectStatusBarHeight;
window.setSpeedLevel = setSpeedLevel;
window.setShotsLevel = setShotsLevel;
window.getCurrentSpeedValue = getCurrentSpeedValue;
window.getCurrentShotsValue = getCurrentShotsValue;
window.nbPastilles = nbPastilles;
window.setNbCoups = setNbCoups;
window.ProgressionManager = ProgressionManager;
window.scoreManager = scoreManager;
window.RythmesManager = RythmesManager;
window.showTab = showTab;
window.saveSettings = saveSettings;
window.loadSettings = loadSettings;
window.startNewGame = startNewGame;

// --- Fonctions de gestion de l'interface de jeu ---
function showGameInterface() {
    console.log('🎮 Affichage de l\'interface de jeu');
    
    // Masquer le bouton de démarrage
    const startBtn = document.getElementById('startGamePlayBtn');
    if (startBtn) {
        startBtn.style.display = 'none';
    }
    
    // Afficher le compteur de coups
    const gameCounter = document.getElementById('game-counter');
    if (gameCounter) {
        gameCounter.style.display = 'block';
        updateGameCounter();
    }
    
    // Afficher la zone de feedback
    const feedbackZone = document.getElementById('feedback-zone');
    if (feedbackZone) {
        feedbackZone.style.display = 'block';
    }

    afficheLegendeVoix();
}

/**
 * Sous le cercle : l'élément de batterie à taper (grand cercle) et, en mode 2 voix, celui du petit cercle.
 */
function afficheLegendeVoix() {
    const hote = document.querySelector('.game-info');
    if (!hote) return;
    let legende = document.getElementById('voix-legende');
    if (!legende) {
        legende = document.createElement('div');
        legende.id = 'voix-legende';
        legende.className = 'voix-legende';
        hote.insertBefore(legende, hote.firstChild);
    }
    const batterie = RythmesManager.getBatterie();
    const nom = (element) => window.tr(`ui.drums.${element}`);
    const icone = (element, voix) => (window.IconesBatterie ? window.IconesBatterie.html(element, voix) : '<span class="voix-point" aria-hidden="true"></span>');
    const item = (voix, element) => `<span class="voix-legende-item voix-${voix}">${icone(element, voix)}${nom(element)}</span>`;
    legende.innerHTML = item('a', batterie.a) + (RythmesManager.duo ? item('b', batterie.b) : '');
    legende.style.display = '';
    hote.classList.add('avec-legende');

    // Consigne : en mode 2 voix, on tape aussi les points roses du petit cercle
    const consigne = document.getElementById('instructionGeneral');
    if (consigne && window.getText) {
        const cle = RythmesManager.duo ? 'game.instructions.generalDuo' : 'game.instructions.general';
        const texte = window.getText(cle);
        if (texte && texte !== cle) consigne.textContent = texte;
    }
}

function hideGameInterface() {
    console.log('🎮 Masquage de l\'interface de jeu');
    document.body.classList.remove('en-partie');

    ArriveeAiguille.retire();
    
    // Afficher le bouton de démarrage
    const startBtn = document.getElementById('startGamePlayBtn');
    if (startBtn) {
        startBtn.style.display = 'block';
    }
    
    // Masquer le compteur de coups
    const gameCounter = document.getElementById('game-counter');
    if (gameCounter) {
        gameCounter.style.display = 'none';
    }
    
    // Masquer la zone de feedback
    const feedbackZone = document.getElementById('feedback-zone');
    if (feedbackZone) {
        feedbackZone.style.display = 'none';
    }

    const legende = document.getElementById('voix-legende');
    if (legende) legende.style.display = 'none';
    document.querySelector('.game-info')?.classList.remove('avec-legende');
}

function updateGameCounter() {
    const gameCounter = document.getElementById('game-counter');
    if (gameCounter) {
        const remaining = nbCoupsUser - window.nbClick;
        gameCounter.innerHTML = `<img class="ui-icon" src="img/ui-icons/target.png" alt=""> ${window.tr('ui.game.counter', { remaining, total: nbCoupsUser })}`;
    }
}

let feedbackTimer = null;
function showFeedback(message, isCorrect = true) {
    const feedbackZone = document.getElementById('feedback-zone');
    if (feedbackZone) {
        feedbackZone.innerHTML = message;
        feedbackZone.className = `feedback ${isCorrect ? 'correct' : 'incorrect'}`;
        
        // Effacer le feedback après 3 secondes pour avoir le temps de lire
        clearTimeout(feedbackTimer);
        feedbackTimer = setTimeout(() => {
            feedbackZone.innerHTML = '';
            feedbackZone.className = 'feedback';
        }, 3000);
    }
}

// --- Exposer les fonctions globalement ---
window.saveSettings = saveSettings;
window.loadSettings = loadSettings;
window.showGameInterface = showGameInterface;
window.hideGameInterface = hideGameInterface;
window.updateGameCounter = updateGameCounter;
window.showFeedback = showFeedback;

// Mettre à jour à chaque changement de niveau ou utilisateur
window.updateUserLevelInfo = updateUserLevelInfo;

function updateUserLevelInfo() {
    // Niveau actuel (niveau, rythme, vitesse)
    let levelLabel = window.tr('ui.common.levelUnknown');
    if (window.LevelIntegration && typeof window.LevelIntegration.getLevelInfo === 'function') {
        const info = window.LevelIntegration.getLevelInfo();
        if (info) {
            const rhythmId = info.rhythm || '';
            const rhythmName = rhythmId
                ? rhythmId.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
                : '';
            const parts = [];
            if (info.level) parts.push(window.tr('ui.common.level', { n: info.level }));
            if (rhythmName) parts.push(rhythmName);
            if (info.speed) parts.push(`${info.speed} BPM`);
            if (parts.length > 0) {
                levelLabel = parts.join(' • ');
            } else if (info.displayLevel) {
                levelLabel = info.displayLevel;
            }
        }
    }
    // Mettre à jour l'affichage
    const levelEl = document.getElementById('user-level-label');
    if (levelEl) levelEl.textContent = levelLabel;
}

// Réinitialisation utilisateur et niveau
window.resetUserAndLevel = function() {
    // Réinitialiser la progression au niveau 1
    if (window.LevelIntegration && window.LevelIntegration.resetProgression) {
        window.LevelIntegration.resetProgression();
    }
    // Mettre à jour l'affichage
    if (window.updateUserLevelInfo) window.updateUserLevelInfo();
    alert(window.tr('ui.user.resetDone'));
};
