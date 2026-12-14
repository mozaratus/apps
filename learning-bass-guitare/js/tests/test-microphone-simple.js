/**
 * Test simple du microphone
 * Vérification rapide sans logs verbeux
 */

// Test rapide du microphone
async function testMicrophoneSimple() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(track => track.stop());
        return { success: true, message: 'Microphone OK' };
    } catch (error) {
        return { 
            success: false, 
            error: error.name, 
            message: error.name === 'NotAllowedError' ? 'Permission refusée' : 'Erreur microphone'
        };
    }
}

// Test de l'état AudioIN
function testAudioIN() {
    if (typeof AudioIN === 'undefined') {
        return { success: false, message: 'AudioIN non défini' };
    }
    
    return {
        success: true,
        ok_b: AudioIN.ok_b,
        audioActif_b: AudioIN.audioActif_b,
        message: `AudioIN: ok_b=${AudioIN.ok_b}, audioActif_b=${AudioIN.audioActif_b}`
    };
}

// Test complet silencieux
async function testMicrophoneComplete() {
    const micTest = await testMicrophoneSimple();
    const audioINTest = testAudioIN();
    
    return {
        microphone: micTest,
        audioIN: audioINTest,
        accessMicro_b: window.accessMicro_b
    };
}

// Exposer les fonctions globalement
window.testMicrophoneSimple = testMicrophoneSimple;
window.testAudioIN = testAudioIN;
window.testMicrophoneComplete = testMicrophoneComplete;

// Test automatique après 3 secondes
setTimeout(async () => {
    const result = await testMicrophoneComplete();
    if (!result.microphone.success) {
        console.log('🎤 Problème microphone détecté:', result.microphone.message);
    }
}, 3000); 