/**
 * Test de l'activation du microphone
 * À exécuter dans la console pour vérifier le bon fonctionnement
 */

LogManager.debug('🎤 Test de l\'activation du microphone...');

// Fonction de test sécurisée
function testMicrophone() {
    LogManager.debug('\n=== TEST MICROPHONE ===');
    
    // Test 1: Vérification de l'état initial
    LogManager.debug('\n1️⃣ État initial:');
    LogManager.debug('AudioIN.audioActif_b:', AudioIN.audioActif_b);
    LogManager.debug('AudioIN.ok_b:', AudioIN.ok_b);
    
    // Test 2: Vérification de la disponibilité
    LogManager.debug('\n2️⃣ Disponibilité:');
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        LogManager.debug('✅ getUserMedia disponible');
    } else {
        LogManager.debug('❌ getUserMedia non disponible');
        return false;
    }
    
    // Test 3: Test d'activation
    LogManager.debug('\n3️⃣ Test d\'activation:');
    try {
        if (!AudioIN.audioActif_b) {
            LogManager.debug('Activation du microphone...');
            AudioIN.on();
            
            // Attendre un peu pour voir si ça fonctionne
            setTimeout(() => {
                LogManager.debug('État après activation:');
                LogManager.debug('AudioIN.audioActif_b:', AudioIN.audioActif_b);
                LogManager.debug('AudioIN.ok_b:', AudioIN.ok_b);
                
                if (AudioIN.audioActif_b) {
                    LogManager.debug('✅ Microphone activé avec succès');
                    
                    // Test 4: Vérification de la détection
                    LogManager.debug('\n4️⃣ Test de détection:');
                    LogManager.debug('Manche.noteJouee_arr:', Manche.noteJouee_arr);
                    LogManager.debug('AudioIN.freq_actu:', AudioIN.freq_actu);
                    
                    // Test 5: Arrêt du microphone
                    LogManager.debug('\n5️⃣ Test d\'arrêt:');
                    AudioIN.off();
                    LogManager.debug('État après arrêt:');
                    LogManager.debug('AudioIN.audioActif_b:', AudioIN.audioActif_b);
                    
                } else {
                    LogManager.debug('❌ Échec de l\'activation du microphone');
                }
            }, 2000);
            
        } else {
            LogManager.debug('✅ Microphone déjà actif');
        }
        
    } catch (error) {
        LogManager.debug('❌ Erreur lors du test:', error.message);
        return false;
    }
    
    return true;
}

// Fonction pour tester l'activation lors de la sélection d'un exercice
function testExerciseSelection() {
    LogManager.debug('\n=== TEST SÉLECTION EXERCICE ===');
    
    // Simuler la sélection d'un exercice
    LogManager.debug('Simulation de la sélection d\'un exercice...');
    
    // Sauvegarder l'état actuel
    const wasActive = AudioIN.audioActif_b;
    
    // Désactiver le microphone s'il est actif
    if (wasActive) {
        AudioIN.off();
    }
    
    // Simuler la sélection d'un exercice
    setTimeout(() => {
        LogManager.debug('État avant sélection:');
        LogManager.debug('AudioIN.audioActif_b:', AudioIN.audioActif_b);
        
        // Appeler la fonction de préparation d'exercice SANS lancer l'exercice
        if (typeof Ihm_listeExo.prepareExo === 'function') {
            // Sauvegarder l'état actuel
            const currentPage = Menu.pageCourante;
            const currentExo = JoueExo.numExo;
            
            // Préparer l'exercice sans le lancer
            // Ihm_listeExo.prepareExo(1, 0); // DÉSACTIVÉ pour éviter le lancement automatique
            
            // Immédiatement revenir à la liste des exercices
            setTimeout(() => {
                Menu.pageCourante = 'listeExos_sec';
                Ihm_listeExo.affDiv();
                
                LogManager.debug('État après sélection (sans lancement):');
                LogManager.debug('AudioIN.audioActif_b:', AudioIN.audioActif_b);
                
                if (AudioIN.audioActif_b) {
                    LogManager.debug('✅ Microphone activé automatiquement lors de la sélection');
                } else {
                    LogManager.debug('❌ Microphone non activé automatiquement');
                }
                
                // Restaurer l'état initial
                if (wasActive && !AudioIN.audioActif_b) {
                    AudioIN.on();
                } else if (!wasActive && AudioIN.audioActif_b) {
                    AudioIN.off();
                }
                
            }, 100);
            
        } else {
            LogManager.debug('❌ Fonction Ihm_listeExo.prepareExo non disponible');
        }
    }, 500);
}

// Fonction pour afficher les informations de debug
function showMicrophoneInfo() {
    LogManager.debug('\n=== INFORMATIONS MICROPHONE ===');
    LogManager.debug('AudioIN:', {
        audioActif_b: AudioIN.audioActif_b,
        ok_b: AudioIN.ok_b,
        freq_actu: AudioIN.freq_actu,
        volumeIn: AudioIN.volumeIn,
        dbAmpCut: AudioIN.dbAmpCut
    });
    
    if (window.Manche) {
        LogManager.debug('Manche:', {
            noteJouee: Manche.noteJouee,
            freq_jouee: Manche.freq_jouee,
            noteJouee_arr: Manche.noteJouee_arr
        });
    }
    
    if (window.audioManager) {
        LogManager.debug('AudioManager:', {
            isActive: audioManager.isActive,
            isSupported: audioManager.isSupported
        });
    }
}

// Exécution automatique des tests
setTimeout(() => {
    testMicrophone();
    setTimeout(() => {
        testExerciseSelection();
    }, 3000);
}, 1000);

// Commandes utiles
LogManager.debug('\n🔧 Commandes utiles:');
LogManager.debug('- testMicrophone() : Test complet du microphone');
LogManager.debug('- testExerciseSelection() : Test de sélection d\'exercice');
LogManager.debug('- showMicrophoneInfo() : Afficher les informations de debug');
LogManager.debug('- AudioIN.on() : Activer le microphone');
LogManager.debug('- AudioIN.off() : Désactiver le microphone'); 