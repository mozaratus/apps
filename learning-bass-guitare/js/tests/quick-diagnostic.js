// Script de diagnostic rapide pour Learning Strings
console.log('🔍 DIAGNOSTIC RAPIDE - Learning Strings');
console.log('========================================');

// Fonction de diagnostic principal
function quickDiagnostic() {
    const results = {
        core: {},
        ui: {},
        audio: {},
        navigation: {},
        compatibility: {},
        miniCadres: {}
    };

    console.log('\n1️⃣ VÉRIFICATION DES MODULES DE BASE...');
    
    // Core modules
    results.core.eventManager = !!window.EventManager;
    results.core.stateManager = !!window.StateManager;
    results.core.errorHandler = !!window.ErrorHandler;
    results.core.initializationManager = !!window.InitializationManager;
    results.core.app = !!window.App;

    console.log(`   EventManager: ${results.core.eventManager ? '✅' : '❌'}`);
    console.log(`   StateManager: ${results.core.stateManager ? '✅' : '❌'}`);
    console.log(`   ErrorHandler: ${results.core.errorHandler ? '✅' : '❌'}`);
    console.log(`   InitializationManager: ${results.core.initializationManager ? '✅' : '❌'}`);
    console.log(`   App: ${results.core.app ? '✅' : '❌'}`);

    console.log('\n2️⃣ VÉRIFICATION DES MODULES UI...');
    
    // UI modules
    results.ui.mancheManager = !!window.MancheManager;
    results.ui.canvasManager = !!window.CanvasManager;
    results.ui.ihm_exo = !!window.Ihm_exo;
    results.ui.ihm_manche = !!window.Ihm_Manche;

    console.log(`   MancheManager: ${results.ui.mancheManager ? '✅' : '❌'}`);
    console.log(`   CanvasManager: ${results.ui.canvasManager ? '✅' : '❌'}`);
    console.log(`   Ihm_exo: ${results.ui.ihm_exo ? '✅' : '❌'}`);
    console.log(`   Ihm_Manche: ${results.ui.ihm_manche ? '✅' : '❌'}`);

    console.log('\n3️⃣ VÉRIFICATION DES MODULES AUDIO...');
    
    // Audio modules
    results.audio.audioManager = !!window.AudioManager;
    results.audio.amp = !!window.AMP;
    results.audio.audioManagerCount = Object.keys(window).filter(key => 
        key.includes('AudioManager') || 
        (window[key] && window[key].constructor && 
         window[key].constructor.name === 'AudioManager')
    ).length;

    console.log(`   AudioManager: ${results.audio.audioManager ? '✅' : '❌'}`);
    console.log(`   AMP: ${results.audio.amp ? '✅' : '❌'}`);
    console.log(`   Nombre d'instances AudioManager: ${results.audio.audioManagerCount}`);

    console.log('\n4️⃣ VÉRIFICATION DES MODULES DE NAVIGATION...');
    
    // Navigation modules
    results.navigation.navigationManager = !!window.NavigationManager;
    results.navigation.simpleNavigation = !!window.SimpleNavigation;
    results.navigation.ihm_listeExo = !!window.Ihm_listeExo;
    results.navigation.backToAccueil = typeof window.backToAccueil === 'function';

    console.log(`   NavigationManager: ${results.navigation.navigationManager ? '✅' : '❌'}`);
    console.log(`   SimpleNavigation: ${results.navigation.simpleNavigation ? '✅' : '❌'}`);
    console.log(`   Ihm_listeExo: ${results.navigation.ihm_listeExo ? '✅' : '❌'}`);
    console.log(`   backToAccueil: ${results.navigation.backToAccueil ? '✅' : '❌'}`);

    console.log('\n5️⃣ VÉRIFICATION DES MINICADRES...');
    
    // MiniCadres spécifique (utiliser les canvas créés par Ihm_listeExo)
    const miniCadres = document.querySelectorAll('canvas[class*="visuAcc_"]');
    results.miniCadres.count = miniCadres.length;
    results.miniCadres.visible = Array.from(miniCadres).filter(canvas => 
        canvas.style.display !== 'none' && 
        canvas.offsetWidth > 0 && 
        canvas.offsetHeight > 0
    ).length;
    
    // Vérifier les données d'exercices
    results.miniCadres.exercisesData = {
        joueExo: !!window.JoueExo,
        joueExoExercices: !!(window.JoueExo && window.JoueExo.exercices),
        ihm_listeExo: !!(window.Ihm_listeExo && window.Ihm_listeExo.niveauEtPb_arr),
        niveauEtPb_arr: window.Ihm_listeExo ? window.Ihm_listeExo.niveauEtPb_arr?.length || 0 : 0
    };

    console.log(`   Nombre de miniCadres trouvés: ${results.miniCadres.count}`);
    console.log(`   MiniCadres visibles: ${results.miniCadres.visible}`);
    console.log(`   JoueExo disponible: ${results.miniCadres.exercisesData.joueExo ? '✅' : '❌'}`);
    console.log(`   JoueExo.exercices: ${results.miniCadres.exercisesData.joueExoExercices ? '✅' : '❌'}`);
    console.log(`   Ihm_listeExo.niveauEtPb_arr: ${results.miniCadres.exercisesData.niveauEtPb_arr} exercices`);

    // Vérifier l'état de CanvasManager
    if (window.CanvasManager) {
        console.log('   CanvasManager initialisé:', window.CanvasManager.isInitialized ? '✅' : '❌');
        console.log('   CanvasManager stats:', window.CanvasManager.getStats());
        console.log('   CanvasManager miniCadres status:', window.CanvasManager.getMiniCadresStatus());
    } else {
        console.log('   CanvasManager: ❌ (non disponible)');
    }

    console.log('\n6️⃣ VÉRIFICATION DES FONCTIONS CRITIQUES...');
    
    // Fonctions critiques
    results.compatibility.creeCanvas = typeof window.Ihm_exo?.creeCanvas === 'function';
    results.compatibility.cercles_arrowHide = typeof window.Ihm_Manche?.cercles_arrowHide === 'function';
    results.compatibility.playExercise = typeof window.JoueExo?.playExercise === 'function';
    results.compatibility.navigateTo = typeof window.SimpleNavigation?.navigateTo === 'function';

    console.log(`   Ihm_exo.creeCanvas: ${results.compatibility.creeCanvas ? '✅' : '❌'}`);
    console.log(`   Ihm_Manche.cercles_arrowHide: ${results.compatibility.cercles_arrowHide ? '✅' : '❌'}`);
    console.log(`   JoueExo.playExercise: ${results.compatibility.playExercise ? '✅' : '❌'}`);
    console.log(`   SimpleNavigation.navigateTo: ${results.compatibility.navigateTo ? '✅' : '❌'}`);

    console.log('\n7️⃣ TEST DE CRÉATION DE CANVAS...');
    
    // Test de création de canvas
    try {
        if (window.CanvasManager && window.CanvasManager.creeCanvas) {
            const testCanvas = window.CanvasManager.creeCanvas(999);
            results.miniCadres.canvasCreation = !!(testCanvas && testCanvas.getContext);
            console.log(`   Création de canvas test: ${results.miniCadres.canvasCreation ? '✅' : '❌'}`);
        } else {
            results.miniCadres.canvasCreation = false;
            console.log(`   Création de canvas test: ❌ (CanvasManager.creeCanvas non disponible)`);
        }
    } catch (error) {
        results.miniCadres.canvasCreation = false;
        console.log(`   Création de canvas test: ❌ (Erreur: ${error.message})`);
    }

    console.log('\n8️⃣ ANALYSE DES PROBLÈMES...');
    
    // Analyse des problèmes
    const problems = [];
    
    if (results.miniCadres.count === 0) {
        problems.push('❌ Aucun miniCadre trouvé dans le DOM');
    }
    
    if (results.miniCadres.exercisesData.niveauEtPb_arr === 0) {
        problems.push('❌ Aucune donnée d\'exercice disponible (niveauEtPb_arr vide)');
    }
    
    if (!results.compatibility.creeCanvas) {
        problems.push('❌ Fonction creeCanvas non disponible');
    }
    
    if (results.audio.audioManagerCount > 1) {
        problems.push('❌ Plusieurs instances AudioManager détectées');
    }
    
    if (!results.navigation.backToAccueil) {
        problems.push('❌ Fonction backToAccueil non disponible');
    }

    if (problems.length === 0) {
        console.log('✅ Aucun problème critique détecté');
    } else {
        console.log('❌ PROBLÈMES DÉTECTÉS:');
        problems.forEach(problem => console.log(`   ${problem}`));
    }

    console.log('\n9️⃣ RECOMMANDATIONS...');
    
    if (results.miniCadres.count === 0 && results.miniCadres.exercisesData.niveauEtPb_arr > 0) {
        console.log('💡 Les données d\'exercices existent mais les miniCadres ne sont pas créés');
        console.log('   → Vérifier l\'appel à updateMiniCadres() dans CanvasManager');
    }
    
    if (results.miniCadres.exercisesData.niveauEtPb_arr === 0) {
        console.log('💡 Aucune donnée d\'exercice disponible');
        console.log('   → Vérifier l\'initialisation de Ihm_listeExo.niveauEtPb_arr');
    }
    
    if (!results.compatibility.creeCanvas) {
        console.log('💡 Fonction creeCanvas manquante');
        console.log('   → Vérifier l\'exposition de CanvasManager.creeCanvas');
    }

    console.log('\n📊 RÉSUMÉ DU DIAGNOSTIC');
    console.log('========================');
    
    const totalChecks = Object.values(results).reduce((sum, category) => 
        sum + Object.keys(category).length, 0);
    const passedChecks = Object.values(results).reduce((sum, category) => 
        sum + Object.values(category).filter(v => v === true).length, 0);
    
    console.log(`   Tests réussis: ${passedChecks}/${totalChecks} (${Math.round(passedChecks/totalChecks*100)}%)`);
    console.log(`   Problèmes détectés: ${problems.length}`);
    
    return {
        results,
        problems,
        summary: {
            total: totalChecks,
            passed: passedChecks,
            failed: totalChecks - passedChecks
        }
    };
}

// Fonction pour forcer la création des miniCadres
function forceCreateMiniCadres() {
    console.log('🔧 Tentative de création forcée des miniCadres...');
    
    try {
        // Vérifier si CanvasManager est disponible
        if (window.CanvasManager && window.CanvasManager.forceRegenerateMiniCadres) {
            console.log('✅ Utilisation de CanvasManager.forceRegenerateMiniCadres');
            return window.CanvasManager.forceRegenerateMiniCadres();
        }
        
        // Fallback: création manuelle
        console.log('⚠️ CanvasManager non disponible, création manuelle...');
        
        const container = document.getElementById('listeExos_div');
        if (!container) {
            console.error('❌ Conteneur listeExos_div non trouvé');
            return false;
        }

        // Créer un miniCadre de test
        const canvas = document.createElement('canvas');
        canvas.id = 'miniCadreTest';
        canvas.width = 150;
        canvas.height = 100;
        canvas.style.border = '2px solid red';
        canvas.style.margin = '10px';
        canvas.style.display = 'inline-block';
        
        container.appendChild(canvas);
        
        // Dessiner quelque chose
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#ffffff';
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('TEST', canvas.width/2, canvas.height/2);
        }
        
        console.log('✅ MiniCadre de test créé');
        return true;
        
    } catch (error) {
        console.error('❌ Erreur lors de la création forcée:', error);
        return false;
    }
}

// Fonction pour diagnostiquer les données d'exercices
function diagnoseExerciseData() {
    console.log('🔍 DIAGNOSTIC DES DONNÉES D\'EXERCICES');
    console.log('=====================================');
    
    console.log('1️⃣ JoueExo:');
    console.log('   - JoueExo disponible:', !!window.JoueExo);
    console.log('   - JoueExo.exoS:', window.JoueExo?.exoS);
    console.log('   - JoueExo.exoS.length:', window.JoueExo?.exoS?.length);
    
    console.log('2️⃣ Ihm_listeExo:');
    console.log('   - Ihm_listeExo disponible:', !!window.Ihm_listeExo);
    console.log('   - Ihm_listeExo.init disponible:', typeof window.Ihm_listeExo?.init);
    console.log('   - Ihm_listeExo.niveauEtPb_arr:', window.Ihm_listeExo?.niveauEtPb_arr);
    console.log('   - niveauEtPb_arr.length:', window.Ihm_listeExo?.niveauEtPb_arr?.length);
    
    console.log('3️⃣ CanvasManager:');
    console.log('   - CanvasManager disponible:', !!window.CanvasManager);
    console.log('   - CanvasManager.createMiniCadres disponible:', typeof window.CanvasManager?.createMiniCadres);
    
    console.log('4️⃣ Conteneur:');
    console.log('   - listeExos_div disponible:', !!document.getElementById('listeExos_div'));
    
    // Suggestions
    if (!window.JoueExo?.exoS || window.JoueExo.exoS.length <= 1) {
        console.log('💡 SUGGESTION: JoueExo.exoS non initialisé');
        console.log('   → Vérifier que JoueExo.generationArray() est appelé');
    }
    
    if (!window.Ihm_listeExo?.niveauEtPb_arr || window.Ihm_listeExo.niveauEtPb_arr.length === 0) {
        console.log('💡 SUGGESTION: niveauEtPb_arr vide');
        console.log('   → Appeler Ihm_listeExo.init()');
    }
    
    if (!window.CanvasManager) {
        console.log('💡 SUGGESTION: CanvasManager non disponible');
        console.log('   → Vérifier le chargement du module CanvasManager');
    }
    
    return {
        joueExo: !!window.JoueExo?.exoS,
        ihm_listeExo: !!window.Ihm_listeExo?.niveauEtPb_arr,
        canvasManager: !!window.CanvasManager,
        container: !!document.getElementById('listeExos_div')
    };
}

// Installation globale
window.quickDiagnostic = quickDiagnostic;
window.forceCreateMiniCadres = forceCreateMiniCadres;
window.diagnoseExerciseData = diagnoseExerciseData;

// Fonction simple pour tester le dessin des miniCadres
function testDrawMiniCadres() {
    console.log('🎨 Test direct du dessin des miniCadres...');
    
    // Vérifier les données
    console.log('📊 État des données:');
    console.log('   JoueExo.exoAccENCours_arr:', JoueExo?.exoAccENCours_arr?.length || 0);
    console.log('   JoueExo.fretUsed_arr:', JoueExo?.fretUsed_arr?.length || 0);
    console.log('   Manche.nbCordes:', Manche?.nbCordes);
    
    // Vérifier les canvas existants
    console.log('🎨 Canvas existants:');
    const allCanvas = document.querySelectorAll('canvas');
    allCanvas.forEach((canvas, index) => {
        console.log(`   Canvas ${index}: id="${canvas.id}", class="${canvas.className}"`);
    });
    
    // Vérifier les canvas visuAcc_ spécifiquement
    const visuAccCanvas = document.querySelectorAll('canvas[class*="visuAcc_"]');
    console.log(`   Canvas visuAcc_ trouvés: ${visuAccCanvas.length}`);
    visuAccCanvas.forEach((canvas, index) => {
        console.log(`   visuAcc_${index}: class="${canvas.className}"`);
    });
    
    // Tester le dessin d'un canvas spécifique
    console.log('🎨 Test de dessin direct sur un canvas...');
    
    // Tester le premier canvas
    const testCanvas = document.querySelector('canvas[class="visuAcc_1"]');
    if (testCanvas) {
        console.log('🎨 Test du canvas visuAcc_1:', testCanvas);
        const ctx = testCanvas.getContext('2d');
        
        // Dessiner quelque chose de simple pour tester
        ctx.fillStyle = 'red';
        ctx.fillRect(10, 10, 50, 50);
        console.log('✅ Test de dessin réussi sur visuAcc_1');
    } else {
        console.error('❌ Canvas visuAcc_1 non trouvé');
    }
    
    // Tester la fonction originale
    if (typeof Ihm_exo?.creeCanvas === 'function') {
        console.log('🎨 Appel à Ihm_exo.creeCanvas()...');
        Ihm_exo.creeCanvas();
        console.log('✅ Ihm_exo.creeCanvas() exécuté');
    } else {
        console.error('❌ Ihm_exo.creeCanvas non disponible');
    }
}

window.testDrawMiniCadres = testDrawMiniCadres;

// Fonction pour diagnostiquer la lecture d'exercices
function testExercisePlayback() {
    console.log('🎵 === DIAGNOSTIC LECTURE D\'EXERCICES ===');
    
    // Vérifier l'état de JoueExo
    console.log('📊 État de JoueExo:');
    console.log('   - play_b:', JoueExo?.play_b);
    console.log('   - numExo:', JoueExo?.numExo);
    console.log('   - totalNotesAccExo:', JoueExo?.totalNotesAccExo);
    console.log('   - totalNotesAJouer:', JoueExo?.totalNotesAJouer);
    console.log('   - noteEncours:', JoueExo?.noteEncours);
    
    // Vérifier l'état de Decompte
    console.log('⏱️ État de Decompte:');
    console.log('   - pos:', Decompte?.pos);
    console.log('   - active:', Decompte?.active);
    
    // Vérifier l'état de Ihm_exo
    console.log('🎯 État de Ihm_exo:');
    console.log('   - BPMnbBeat:', Ihm_exo?.BPMnbBeat);
    console.log('   - bassPartoche_idx:', Ihm_exo?.bassPartoche_idx);
    console.log('   - noteEncours:', Ihm_exo?.noteEncours);
    console.log('   - pointeurPartoche_idx:', Ihm_exo?.pointeurPartoche_idx);
    
    // Vérifier le bouton play
    const playButton = document.querySelector('.btnJoueExo img');
    const playButtonContainer = document.querySelector('#cadreSpeedPlay_div .btnJoueExo a img');
    if (playButton) {
        console.log('▶️ Bouton play:');
        console.log('   - src:', playButton.src);
        console.log('   - alt:', playButton.alt);
    } else {
        console.log('❌ Bouton play non trouvé');
    }
    
    if (playButtonContainer) {
        console.log('▶️ Bouton play container:');
        console.log('   - src:', playButtonContainer.src);
        console.log('   - alt:', playButtonContainer.alt);
    } else {
        console.log('❌ Bouton play container non trouvé');
    }
    
    // Vérifier Ihm_glob
    console.log('🎛️ Ihm_glob:');
    console.log('   - imgBtnPlay:', Ihm_glob?.imgBtnPlay ? 'Présent' : 'Absent');
    console.log('   - btnPlay:', Ihm_glob?.btnPlay ? 'Présent' : 'Absent');
    
    // Vérifier les animations sur le manche
    const rotatingElements = document.querySelectorAll('.cercles_arrow');
    console.log('🔄 Éléments rotatifs sur le manche:', rotatingElements.length);
    
    // Vérifier le bip de tempo
    console.log('🔊 Bip de tempo:');
    console.log('   - AudioManager instances:', window.AudioManager ? 'Présent' : 'Absent');
    
    console.log('✅ Diagnostic terminé');
}

/**
 * Vérifie l'état de la flèche qui tourne
 */
function checkArrowState() {
    console.log('🎯 === DIAGNOSTIC FLÈCHE ===');
    
    const flecheElement = document.querySelector('.flecheCercleCan');
    if (flecheElement) {
        console.log('📍 Élément flèche trouvé:');
        console.log(`   - top: ${flecheElement.style.top}`);
        console.log(`   - left: ${flecheElement.style.left}`);
        console.log(`   - right: ${flecheElement.style.right}`);
        console.log(`   - classe tourneCerclesFleches: ${flecheElement.classList.contains('tourneCerclesFleches')}`);
        console.log(`   - visible: ${flecheElement.style.top !== '-1000px'}`);
    } else {
        console.log('❌ Élément flèche non trouvé');
    }
    
    // Vérifier l'état de l'exercice
    if (typeof JoueExo !== 'undefined') {
        console.log(`🎵 Exercice en cours: ${JoueExo.play_b}`);
    }
    
    console.log('✅ Diagnostic flèche terminé');
}

/**
 * Diagnostic de la progression de l'exercice
 */
function diagnoseProgression() {
    console.log('🔍 === DIAGNOSTIC PROGRESSION ===');
    
    if (typeof JoueExo !== 'undefined' && typeof Ihm_exo !== 'undefined') {
        console.log('📊 État de l\'exercice:');
        console.log(`   - numExo: ${JoueExo.numExo}`);
        console.log(`   - nbRepeat: ${JoueExo.nbRepeat}`);
        console.log(`   - countRepeat: ${JoueExo.countRepeat}`);
        console.log(`   - totalNotesAccExo: ${JoueExo.totalNotesAccExo}`);
        console.log(`   - totalNotesAJouer: ${JoueExo.totalNotesAJouer}`);
        console.log(`   - noteEncours: ${Ihm_exo.noteEncours}`);
        console.log(`   - bassPartoche_idx: ${Ihm_exo.bassPartoche_idx}`);
        
        if (JoueExo.exoAccENCours_arr && JoueExo.exoAccENCours_arr[JoueExo.numExo]) {
            console.log(`   - exoLength: ${JoueExo.exoAccENCours_arr[JoueExo.numExo].length}`);
            console.log(`   - notes restantes: ${JoueExo.exoAccENCours_arr[JoueExo.numExo].length - Ihm_exo.noteEncours}`);
        }
        
        if (typeof RythmSolf !== 'undefined' && RythmSolf.rythmeBass_arr && RythmSolf.rythmeBass_arr[RythmSolf.arrIndex]) {
            console.log(`   - rythmeBassLength: ${RythmSolf.rythmeBass_arr[RythmSolf.arrIndex].length}`);
        }
    } else {
        console.log('❌ JoueExo ou Ihm_exo non disponible');
    }
    
    console.log('✅ Diagnostic progression terminé');
}

/**
 * Force l'affichage de la flèche
 */
function forceShowArrow() {
    console.log('🔧 === FORÇAGE AFFICHAGE FLÈCHE ===');
    
    const flecheElement = document.querySelector('.flecheCercleCan');
    if (flecheElement) {
        console.log('📍 État avant correction:');
        console.log(`   - top: ${flecheElement.style.top}`);
        console.log(`   - classe tourneCerclesFleches: ${flecheElement.classList.contains('tourneCerclesFleches')}`);
        
        // Forcer la visibilité
        flecheElement.style.top = "";
        flecheElement.classList.add('tourneCerclesFleches');
        
        // Repositionner la flèche
        if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.cerclesPos_arrow === 'function') {
            Ihm_Manche.cerclesPos_arrow();
        }
        
        console.log('📍 État après correction:');
        console.log(`   - top: ${flecheElement.style.top}`);
        console.log(`   - classe tourneCerclesFleches: ${flecheElement.classList.contains('tourneCerclesFleches')}`);
        console.log('✅ Flèche forcée à l\'affichage');
    } else {
        console.log('❌ Élément flèche non trouvé');
    }
}

/**
 * Test pour vérifier l'état après arrêt d'intervalle
 */
function testAfterIntervalStop() {
    console.log('🧪 === TEST APRÈS ARRÊT INTERVALLE ===');
    
    // Simuler l'arrêt d'un intervalle
    console.log('🔄 Simulation de l\'arrêt d\'intervalle...');
    
    // Vérifier l'état de la flèche avant
    console.log('📍 État de la flèche avant:');
    checkArrowState();
    
    // Simuler l'appel qui causait le problème
    if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.cerclesPos_arrow === 'function') {
        console.log('🔧 Appel de cerclesPos_arrow()...');
        Ihm_Manche.cerclesPos_arrow();
    }
    
    // Vérifier l'état de la flèche après
    console.log('📍 État de la flèche après:');
    checkArrowState();
    
    console.log('✅ Test terminé');
}

/**
 * Force la rotation de la flèche
 */
function forceArrowRotation() {
    console.log('🔄 === FORÇAGE ROTATION FLÈCHE ===');
    
    const flecheElement = document.querySelector('.flecheCercleCan');
    if (flecheElement) {
        console.log('📍 État avant rotation:');
        console.log(`   - classe tourneCerclesFleches: ${flecheElement.classList.contains('tourneCerclesFleches')}`);
        
        // Forcer la rotation
        flecheElement.classList.add('tourneCerclesFleches');
        
        // Repositionner la flèche
        if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.cerclesPos_arrow === 'function') {
            Ihm_Manche.cerclesPos_arrow();
        }
        
        console.log('📍 État après rotation:');
        console.log(`   - classe tourneCerclesFleches: ${flecheElement.classList.contains('tourneCerclesFleches')}`);
        console.log('✅ Rotation forcée');
    } else {
        console.log('❌ Élément flèche non trouvé');
    }
}

/**
 * Diagnostic de la progression de l'exercice
 */
function diagnoseProgression() {
    console.log('🔍 === DIAGNOSTIC PROGRESSION ===');
    
    if (typeof JoueExo !== 'undefined' && typeof Ihm_exo !== 'undefined') {
        console.log('📊 État de l\'exercice:');
        console.log(`   - numExo: ${JoueExo.numExo}`);
        console.log(`   - nbRepeat: ${JoueExo.nbRepeat}`);
        console.log(`   - countRepeat: ${JoueExo.countRepeat}`);
        console.log(`   - totalNotesAccExo: ${JoueExo.totalNotesAccExo}`);
        console.log(`   - totalNotesAJouer: ${JoueExo.totalNotesAJouer}`);
        console.log(`   - noteEncours: ${Ihm_exo.noteEncours}`);
        console.log(`   - bassPartoche_idx: ${Ihm_exo.bassPartoche_idx}`);
        
        if (JoueExo.exoAccENCours_arr && JoueExo.exoAccENCours_arr[JoueExo.numExo]) {
            console.log(`   - exoLength: ${JoueExo.exoAccENCours_arr[JoueExo.numExo].length}`);
            console.log(`   - notes restantes: ${JoueExo.exoAccENCours_arr[JoueExo.numExo].length - Ihm_exo.noteEncours}`);
        }
        
        if (typeof RythmSolf !== 'undefined' && RythmSolf.rythmeBass_arr && RythmSolf.rythmeBass_arr[RythmSolf.arrIndex]) {
            console.log(`   - rythmeBassLength: ${RythmSolf.rythmeBass_arr[RythmSolf.arrIndex].length}`);
        }
    } else {
        console.log('❌ JoueExo ou Ihm_exo non disponible');
    }
    
    console.log('✅ Diagnostic progression terminé');
}

/**
 * Force la progression de l'exercice
 */
function forceProgression() {
    console.log('🔄 === FORÇAGE PROGRESSION ===');
    
    if (typeof Ihm_exo !== 'undefined' && typeof JoueExo !== 'undefined') {
        console.log('📍 État avant progression:');
        console.log(`   - noteEncours: ${Ihm_exo.noteEncours}`);
        console.log(`   - countRepeat: ${JoueExo.countRepeat}`);
        
        // Incrémenter la note en cours
        Ihm_exo.noteEncours++;
        
        // Vérifier si on doit passer à la répétition suivante
        if (Ihm_exo.noteEncours >= JoueExo.exoAccENCours_arr[JoueExo.numExo].length) {
            Ihm_exo.noteEncours = 0;
            JoueExo.countRepeat++;
            console.log('🔄 Nouvelle répétition:', JoueExo.countRepeat);
        }
        
        // Synchroniser bassPartoche_idx
        Ihm_exo.bassPartoche_idx = Ihm_exo.noteEncours;
        
        console.log('📍 État après progression:');
        console.log(`   - noteEncours: ${Ihm_exo.noteEncours}`);
        console.log(`   - countRepeat: ${JoueExo.countRepeat}`);
        console.log('✅ Progression forcée');
    } else {
        console.log('❌ Ihm_exo ou JoueExo non disponible');
    }
}

/**
 * Filtre les logs pour ne voir que les logs importants
 */
function filterLogs() {
    console.log('🔍 === FILTRAGE DES LOGS ===');
    
    // Sauvegarder la fonction console.log originale
    const originalLog = console.log;
    const originalWarn = console.warn;
    const originalError = console.error;
    
    // Remplacer console.log pour filtrer
    console.log = function(...args) {
        const message = args.join(' ');
        
        // Afficher seulement les logs importants
        if (message.includes('🎵') || 
            message.includes('🔄') || 
            message.includes('✅') || 
            message.includes('🛑') || 
            message.includes('📊') || 
            message.includes('🔍') ||
            message.includes('Fin d\'une séquence') ||
            message.includes('Début de la répétition') ||
            message.includes('Exercice terminé')) {
            originalLog.apply(console, args);
        }
    };
    
    console.warn = originalWarn;
    console.error = originalError;
    
    console.log('✅ Filtrage des logs activé - seuls les logs importants sont affichés');
    console.log('💡 Utilisez filterLogs() pour activer/désactiver le filtrage');
}

window.testExercisePlayback = testExercisePlayback;

/**
 * Diagnostic en temps réel de l'exercice
 */
function diagnoseExerciseRealTime() {
    console.log('🔍 === DIAGNOSTIC TEMPS RÉEL ===');
    
    if (typeof JoueExo === 'undefined') {
        console.log('❌ JoueExo non défini');
        return;
    }
    
    if (typeof Ihm_exo === 'undefined') {
        console.log('❌ Ihm_exo non défini');
        return;
    }
    
    console.log('📊 État actuel:', {
        play_b: JoueExo.play_b,
        numExo: JoueExo.numExo,
        nbRepeat: JoueExo.nbRepeat,
        countRepeat: JoueExo.countRepeat,
        totalNotesAccExo: JoueExo.totalNotesAccExo,
        totalNotesAJouer: JoueExo.totalNotesAJouer,
        noteEncours: Ihm_exo.noteEncours,
        bassPartoche_idx: Ihm_exo.bassPartoche_idx,
        pointeurPartoche_idx: Ihm_exo.pointeurPartoche_idx,
        exoLength: JoueExo.exoAccENCours_arr[JoueExo.numExo]?.length,
        decompte_pos: typeof Decompte !== 'undefined' ? Decompte.pos : 'N/A',
        timerMetroId: typeof Partoche !== 'undefined' ? Partoche.timerMetroId : 'N/A'
    });
    
    if (typeof scoreBass_arr !== 'undefined') {
        console.log('🎵 scoreBass_arr:', {
            length: scoreBass_arr.length,
            current_value: scoreBass_arr[Ihm_exo.bassPartoche_idx],
            next_value: scoreBass_arr[Ihm_exo.bassPartoche_idx + 1]
        });
    }
    
    console.log('✅ Diagnostic temps réel terminé');
}

console.log('✅ Script de diagnostic installé');
console.log('   Utilisez quickDiagnostic() pour diagnostiquer');
console.log('   Utilisez forceCreateMiniCadres() pour forcer la création des miniCadres');
console.log('   Utilisez diagnoseExerciseData() pour diagnostiquer les données d\'exercices');
console.log('   Utilisez testDrawMiniCadres() pour tester le dessin des miniCadres');
console.log('   Utilisez testExercisePlayback() pour diagnostiquer la lecture d\'exercices'); 