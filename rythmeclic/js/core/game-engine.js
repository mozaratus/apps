// --- Moteur de jeu principal ---
import { RythmesManager } from './rythmes-manager.js?v=20261217b';

// Variables globales du jeu
export var delaiRythme = 0;
export var delaiParTemps = 0; // Variable manquante ajoutée
export var horloge = null;
export var nbPastilleUser = 16;
export var nbCoupsUser = 10;
export var sonExo = null;
export var sonTic = null;
export var msg = null;
export var nbClick = 0;
export var lesDelais = [];
export var result = [0, 0, 0, 0];
export var timer_id = null;
export var start_b = false;
export var lastClickTime = 0;
export var clickWindow = 100; // Fenêtre de temps pour éviter les clics multiples
export var isWaitingForNextBeat = false;
let currentSpeedSetting = 60;
let coupsVoulus = 10; // nombre de coups de l'exercice (10, ou 16 en mode 2 voix), fixé par setNbCoups

// Variables globales pour la gestion des clics
window.start_b = false;
window.lastClickTime = 0;
window.checkUser = null; // Sera défini plus tard

// Initialisation des variables globales
if (typeof window.start_b === 'undefined') {
    window.start_b = false;
}
if (typeof window.lastClickTime === 'undefined') {
    window.lastClickTime = 0;
}

// Initialisation des éléments audio
document.addEventListener('DOMContentLoaded', function() {
    sonExo = document.getElementById('pocTop');
    sonTic = document.getElementById('ch');
    msg = document.querySelector('.msg');
    
    console.log('🔊 Éléments audio initialisés:', {
        sonExo: !!sonExo,
        sonTic: !!sonTic,
        msg: !!msg
    });
});

// --- Fonctions de base du jeu ---
export function bpm(v) {
    return 60000 / v;
}

export function start() {
    console.log('🎮 start() appelé');
    start_b = true;
    window.start_b = true;
    nbClick = 0;
    window.nbClick = 0;
    // Vider la liste des écarts en conservant la même référence pour window.lesDelais
    if (Array.isArray(lesDelais)) {
        lesDelais.length = 0;
    } else {
        lesDelais = [];
    }
    result = [0, 0, 0, 0];
    lastClickTime = 0;
    window.lastClickTime = 0;
    
    window.lesDelais = lesDelais;
    console.log('✅ Variables réinitialisées dans start()');
    console.log('   - start_b:', start_b);
    console.log('   - nbClick:', nbClick);
    console.log('   - lesDelais:', lesDelais);
    console.log('   - result:', result);
}

export function configurerCadence() {
    console.log('🎯 Appel de configurerCadence()');
    
    // Obtenir les valeurs actuelles
    const speedValue = getCurrentSpeedValue();
    const shotsValue = getCurrentShotsValue();
    
    console.log('📊 Configuration cadence:');
    console.log('   - Vitesse:', speedValue, 'BPM');
    console.log('   - Nombre de coups:', shotsValue);
    
    // Configurer les délais
    delaiRythme = bpm(speedValue);
    delaiParTemps = delaiRythme / 2;
    nbCoupsUser = shotsValue;
    
    console.log('⏱️ Délais configurés:');
    console.log('   - delaiRythme:', delaiRythme, 'ms');
    console.log('   - delaiParTemps:', delaiParTemps, 'ms');
    console.log('   - nbCoupsUser:', nbCoupsUser);
}

export function genereCadence() {
    console.log('🎵 Génération de la cadence...');
    
    // Vérifier que l'horloge est disponible
    if (!horloge) {
        console.log('⏰ Horloge non initialisée, initialisation...');
        if (!initHorloge()) {
            console.error('❌ Impossible d\'initialiser l\'horloge');
            return null;
        }
    }
    
    // S'assurer que l'horloge est exposée globalement
    window.horloge = horloge;
    
    // Récupérer le rythme actuel
    const rythmeActuel = RythmesManager.getCurrentRythme();
    console.log('🎵 Rythme actuel:', rythmeActuel);
    
    // Utiliser le pattern du rythme pour générer la cadence
    const pattern = rythmeActuel.pattern;
    const nbPastilles = pattern.length;
    
    // Générer la cadence basée sur le pattern
    const cadence = [];
    for (let i = 0; i < nbPastilles; i++) {
        if (pattern[i] === 1) {
            cadence.push(i);
        }
    }
    
    // Mode « 2 voix » : la deuxième voix (petit cercle) s'ajoute aux coups à taper
    const voixB = RythmesManager.getVoixB();
    horloge.voixB = voixB;
    voixB.forEach(i => { if (!cadence.includes(i)) cadence.push(i); });
    cadence.sort((x, y) => x - y);

    // Mettre à jour l'horloge avec la nouvelle cadence
    horloge.cadence = cadence;
    horloge.nbPastille = nbPastilles;
    horloge.recalculerDimensions();
    horloge.dessine();
    
    console.log('✅ Cadence générée:', cadence, 'pour', nbPastilles, 'pastilles');
    ajusterDelaiParTempsAvecCadence(cadence);
    return cadence;
}

function ajusterDelaiParTempsAvecCadence(cadence) {
    const speedValue = getCurrentSpeedValue();
    const beatDuration = bpm(speedValue);
    const nbStrongBeats = cadence && cadence.length ? cadence.length : 1;
    const totalPastilles = horloge && horloge.nbPastille ? horloge.nbPastille : cadence && cadence.length ? cadence.length : 1;
    const subdivisionsPerBeat = Math.max(1, totalPastilles / nbStrongBeats);

    delaiParTemps = beatDuration;
    window.delaiParTemps = delaiParTemps;
    window.tickInterval = beatDuration;
    window.subdivisionsPerBeat = subdivisionsPerBeat;

    if (horloge) {
        horloge.beatDuration = beatDuration;
        horloge.subdivisionsPerBeat = subdivisionsPerBeat;
        horloge.timingCadence = Array.isArray(cadence) ? cadence.slice() : [];
        horloge.originalCadence = Array.isArray(cadence) ? cadence.slice() : [];
        horloge.cadence = Array.isArray(cadence) ? cadence.slice() : [];
        horloge.currentTimingIndex = 0;
    }

    console.log('⏱️ delaiParTemps ajusté (1 beat = 1 tic):', {
        speedValue,
        beatDuration,
        totalPastilles,
        nbStrongBeats,
        subdivisionsPerBeat,
        delaiParTemps
    });
}

// --- Fonctions utilitaires ---
export function getCurrentSpeedValue() {
    const speedRadio = document.querySelector('input[name="speed_level"]:checked');
    if (speedRadio) {
        currentSpeedSetting = parseInt(speedRadio.value);
    }
    return currentSpeedSetting;
}

export function getCurrentShotsValue() {
    const shotsRadio = document.querySelector('input[name="shots_level"]:checked');
    return shotsRadio ? parseInt(shotsRadio.value) : coupsVoulus;
}

/**
 * Initialise l'horloge au démarrage de l'application
 */
export function initHorloge() {
    console.log('⏰ Initialisation de l\'horloge au démarrage...');
    
    const canvas = document.getElementById('canvas');
    if (!canvas) {
        console.error('❌ Canvas non trouvé pour l\'initialisation de l\'horloge');
        return false;
    }
    
    // Utiliser le rythme actuel pour l'initialisation
    const rythmeActuel = RythmesManager.getCurrentRythme();
    if (!rythmeActuel) {
        console.error('❌ Aucun rythme disponible pour l\'initialisation');
        return false;
    }
    
    console.log('🎵 Utilisation du rythme actuel pour l\'initialisation:', rythmeActuel);
    
    // Convertir le pattern en cadence
    const cadence = [];
    rythmeActuel.pattern.forEach((beat, index) => {
        if (beat === 1) {
            cadence.push(index);
        }
    });
    
    // Créer l'horloge avec le pattern du rythme actuel
    horloge = new Horloge("canvas", {
        cadence: cadence,
        nbPastille: rythmeActuel.pattern.length
    }, sonExo, sonTic);
    
    // Exposer l'horloge globalement
    window.horloge = horloge;
    
    if (horloge) {
        console.log('✅ Horloge initialisée avec succès avec le rythme', rythmeActuel.nom);
        // Dessiner l'horloge avec le rythme actuel
        horloge.dessine();
        return true;
    } else {
        console.error('❌ Échec de l\'initialisation de l\'horloge');
        return false;
    }
}

export function setSpeedLevel(value) {
    const speedValue = parseInt(value);
    currentSpeedSetting = speedValue;
    delaiRythme = bpm(speedValue);
    delaiParTemps = delaiRythme / 2;
    
    // Mettre à jour l'affichage dans le titre
    const speedTitle = document.querySelector('#speed_title');
    if (speedTitle && window.getText) {
        speedTitle.innerHTML = window.getText('settings.levels.speed.title', { value: speedValue });
    } else if (speedTitle) {
        speedTitle.innerHTML = `<img class="ui-icon" src="img/ui-icons/stopwatch.png" alt=""> ${speedValue} BPM`;
    }
    
    // Mettre à jour le titre du rythme
    if (window.RythmesManager) {
        window.RythmesManager.updateRhythmTitle();
    }
    
    console.log('⚡ Niveau de vitesse mis à jour:', speedValue, 'BPM');
    window.currentSpeedSetting = currentSpeedSetting;
}

export function setShotsLevel(value) {
    const shotsValue = parseInt(value);
    nbCoupsUser = shotsValue;
    
    // Mettre à jour l'affichage dans le titre
    const shotsTitle = document.querySelector('#shots_title');
    if (shotsTitle && window.getText) {
        shotsTitle.innerHTML = window.getText('settings.levels.shots.title', { value: shotsValue });
    } else if (shotsTitle) {
        shotsTitle.innerHTML = `<img class="ui-icon" src="img/ui-icons/target.png" alt=""> ${shotsValue}`;
    }
    
    // Mettre à jour le titre du rythme
    if (window.RythmesManager) {
        window.RythmesManager.updateRhythmTitle();
    }
    
    console.log('🎯 Nombre de coups mis à jour:', shotsValue);
}

// --- Fonctions pour compatibilité avec l'ancien code ---
export function nbPastilles(nb) {
    nbPastilleUser = parseInt(nb);
    console.log('🎵 Nombre de pastilles mis à jour:', nbPastilleUser);
}

export function setNbCoups(val) {
    nbCoupsUser = parseInt(val);
    if (nbCoupsUser > 0) coupsVoulus = nbCoupsUser;
    console.log('🎯 Nombre de coups mis à jour:', nbCoupsUser);
}

// --- Exposer les variables globalement pour compatibilité ---
window.nbClick = nbClick;
window.nbCoupsUser = nbCoupsUser;
window.lesDelais = lesDelais;
window.result = result;
window.start_b = start_b;
window.delaiRythme = delaiRythme;
window.delaiParTemps = delaiParTemps;
window.nbPastilleUser = nbPastilleUser;
window.horloge = horloge;