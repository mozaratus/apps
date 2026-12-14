/**
 * Test de réactivation du microphone
 * Vérifie que toutes les fonctionnalités microphone sont opérationnelles
 */

console.log('🎤 Test de réactivation du microphone...');

// Fonction de test complète
function testMicrophoneReactivation() {
    console.log('🎤 Démarrage du test de réactivation...');
    
    // 1. Vérifier que la variable globale n'est plus bloquante
    if (typeof window.accessMicro_b !== 'undefined' && !window.accessMicro_b) {
        console.error('❌ accessMicro_b est encore à false !');
        return false;
    } else {
        console.log('✅ Variable accessMicro_b OK');
    }
    
    // 2. Vérifier que getUserMedia n'est pas bloqué
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        console.log('✅ getUserMedia disponible');
    } else {
        console.error('❌ getUserMedia non disponible');
        return false;
    }
    
    // 3. Vérifier que AudioIN est disponible
    if (typeof AudioIN !== 'undefined') {
        console.log('✅ AudioIN disponible');
        console.log('AudioIN.ok_b:', AudioIN.ok_b);
        console.log('AudioIN.audioActif_b:', AudioIN.audioActif_b);
    } else {
        console.error('❌ AudioIN non disponible');
        return false;
    }
    
    // 4. Vérifier que AudioManager est disponible
    if (typeof AudioManager !== 'undefined') {
        console.log('✅ AudioManager disponible');
    } else {
        console.log('ℹ️ AudioManager non disponible (peut être normal)');
    }
    
    // 5. Test d'accès au microphone
    console.log('🎤 Test d\'accès au microphone...');
    navigator.mediaDevices.getUserMedia({ audio: true })
        .then(stream => {
            console.log('✅ Accès au microphone réussi !');
            console.log('Stream actif:', stream.active);
            console.log('Tracks:', stream.getTracks().length);
            
            // Arrêter le stream de test
            stream.getTracks().forEach(track => track.stop());
            console.log('✅ Stream de test arrêté');
            
            // 6. Test d'activation via AudioIN
            console.log('🎤 Test d\'activation via AudioIN...');
            if (typeof AudioIN.on === 'function') {
                AudioIN.on().then(() => {
                    console.log('✅ AudioIN.on() réussi');
                    console.log('AudioIN.ok_b après activation:', AudioIN.ok_b);
                    console.log('AudioIN.audioActif_b après activation:', AudioIN.audioActif_b);
                    
                    // Test d'arrêt
                    setTimeout(() => {
                        if (typeof AudioIN.off === 'function') {
                            AudioIN.off();
                            console.log('✅ AudioIN.off() réussi');
                            console.log('🎤 Test de réactivation terminé avec succès !');
                        }
                    }, 1000);
                }).catch(error => {
                    console.error('❌ Erreur AudioIN.on():', error);
                });
            } else {
                console.error('❌ AudioIN.on() non disponible');
            }
        })
        .catch(error => {
            console.error('❌ Erreur accès microphone:', error);
            console.log('Type d\'erreur:', error.name);
            console.log('Message:', error.message);
        });
    
    return true;
}

// Fonction de test rapide
function quickMicrophoneTest() {
    console.log('🎤 Test rapide du microphone...');
    
    // Vérifier les variables globales
    const checks = [
        { name: 'accessMicro_b', value: typeof window.accessMicro_b === 'undefined' || window.accessMicro_b },
        { name: 'getUserMedia', value: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) },
        { name: 'AudioIN', value: typeof AudioIN !== 'undefined' },
        { name: 'AudioIN.on', value: typeof AudioIN !== 'undefined' && typeof AudioIN.on === 'function' }
    ];
    
    let allOk = true;
    checks.forEach(check => {
        if (check.value) {
            console.log(`✅ ${check.name}: OK`);
        } else {
            console.log(`❌ ${check.name}: ÉCHEC`);
            allOk = false;
        }
    });
    
    if (allOk) {
        console.log('🎤 Test rapide réussi - Microphone prêt !');
    } else {
        console.log('🎤 Test rapide échoué - Problèmes détectés');
    }
    
    return allOk;
}

// Exposer les fonctions globalement
window.testMicrophoneReactivation = testMicrophoneReactivation;
window.quickMicrophoneTest = quickMicrophoneTest;

// Test automatique au chargement
setTimeout(() => {
    console.log('🎤 Test automatique de réactivation...');
    quickMicrophoneTest();
}, 2000);

console.log('🎤 Script de test de réactivation chargé'); 