/**
 * Script de test pour vérifier les corrections apportées
 * - Lancement automatique du premier exercice
 * - Gestion du microphone
 */

LogManager.debug('🧪 Test des corrections...');

// Test 1: Vérifier que la page par défaut est la liste des exercices
function testDefaultPage() {
    LogManager.debug('\n1️⃣ Test de la page par défaut:');
    
    if (Menu.pageCourante === 'listeExos_sec') {
        LogManager.debug('✅ Page par défaut correctement définie comme liste des exercices');
    } else {
        LogManager.debug('❌ Page par défaut incorrecte:', Menu.pageCourante);
    }
    
    // Vérifier que la liste des exercices est visible
    const listeExosDiv = document.querySelector('#listeExos_div');
    if (listeExosDiv && listeExosDiv.style.left !== '-3000px') {
        LogManager.debug('✅ Liste des exercices visible');
    } else {
        LogManager.debug('❌ Liste des exercices masquée');
    }
}

// Test 2: Vérifier que le premier exercice ne se lance pas automatiquement
function testNoAutoLaunch() {
    LogManager.debug('\n2️⃣ Test du lancement automatique:');
    
    // Vérifier que JoueExo.numExo n'est pas défini au démarrage
    if (!JoueExo.numExo) {
        LogManager.debug('✅ Aucun exercice sélectionné au démarrage');
    } else {
        LogManager.debug('❌ Exercice sélectionné au démarrage:', JoueExo.numExo);
    }
    
    // Vérifier que l'exercice n'est pas en cours de lecture
    if (!JoueExo.play_b) {
        LogManager.debug('✅ Aucun exercice en cours de lecture');
    } else {
        LogManager.debug('❌ Exercice en cours de lecture');
    }
}

// Test 3: Vérifier la gestion du microphone
function testMicrophoneHandling() {
    LogManager.debug('\n3️⃣ Test de la gestion du microphone:');
    
    // Vérifier l'état du microphone
    LogManager.debug('État AudioIN:', {
        audioActif_b: AudioIN.audioActif_b,
        ok_b: AudioIN.ok_b
    });
    
    // Vérifier l'état de l'AudioManager
    if (window.audioManager) {
        LogManager.debug('État AudioManager:', {
            isActive: window.audioManager.isActive,
            isSupported: window.audioManager.isSupported,
            simulationMode: window.audioManager.simulationMode
        });
    }
    
    // Test d'activation du microphone
    LogManager.debug('Test d\'activation du microphone...');
    try {
        AudioIN.on();
        setTimeout(() => {
            LogManager.debug('État après activation:', {
                audioActif_b: AudioIN.audioActif_b,
                ok_b: AudioIN.ok_b
            });
            
            if (AudioIN.audioActif_b) {
                LogManager.debug('✅ Microphone activé avec succès');
            } else {
                LogManager.debug('❌ Échec de l\'activation du microphone');
            }
        }, 1000);
    } catch (error) {
        LogManager.debug('❌ Erreur lors de l\'activation:', error.message);
    }
}

// Test 4: Vérifier la sélection manuelle d'un exercice
function testManualExerciseSelection() {
    LogManager.debug('\n4️⃣ Test de sélection manuelle d\'exercice:');
    
    // Simuler un clic sur le premier exercice disponible
    const firstExercise = document.querySelector('.numExDiff_1_0');
    if (firstExercise) {
        LogManager.debug('✅ Premier exercice trouvé, simulation du clic...');
        
        // Sauvegarder l'état actuel
        const wasPlaying = JoueExo.play_b;
        const wasAudioActive = AudioIN.audioActif_b;
        
        // Simuler le clic
        firstExercise.click();
        
        setTimeout(() => {
            LogManager.debug('État après sélection:', {
                numExo: JoueExo.numExo,
                play_b: JoueExo.play_b,
                audioActif_b: AudioIN.audioActif_b
            });
            
            if (JoueExo.numExo === 1) {
                LogManager.debug('✅ Exercice sélectionné correctement');
            } else {
                LogManager.debug('❌ Exercice non sélectionné');
            }
            
            // Restaurer l'état initial
            if (wasPlaying !== JoueExo.play_b) {
                JoueExo.stop();
            }
            if (wasAudioActive !== AudioIN.audioActif_b) {
                if (wasAudioActive) {
                    AudioIN.on();
                } else {
                    AudioIN.off();
                }
            }
        }, 2000);
    } else {
        LogManager.debug('❌ Aucun exercice trouvé');
    }
}

// Exécution des tests
setTimeout(() => {
    testDefaultPage();
    setTimeout(() => {
        testNoAutoLaunch();
        setTimeout(() => {
            testMicrophoneHandling();
            setTimeout(() => {
                testManualExerciseSelection();
            }, 2000);
        }, 1000);
    }, 1000);
}, 1000);

// Commandes utiles pour les tests
window.testCorrections = {
    testDefaultPage,
    testNoAutoLaunch,
    testMicrophoneHandling,
    testManualExerciseSelection
};

LogManager.debug('\n🔧 Commandes de test disponibles:');
LogManager.debug('- window.testCorrections.testDefaultPage()');
LogManager.debug('- window.testCorrections.testNoAutoLaunch()');
LogManager.debug('- window.testCorrections.testMicrophoneHandling()');
LogManager.debug('- window.testCorrections.testManualExerciseSelection()'); 