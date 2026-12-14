/**
 * Test APK Quick - Test rapide pour vérifier la fonctionnalité APK Audio Fix
 */

// Attendre que la page soit chargée
document.addEventListener('DOMContentLoaded', () => {
    console.log('🧪 Test rapide APK Audio Fix...');
    
    // Attendre un peu que les modules se chargent
    setTimeout(() => {
        runQuickTest();
    }, 2000);
});

async function runQuickTest() {
    console.log('⚡ Lancement du test rapide...');
    
    const results = {
        timestamp: new Date().toISOString(),
        modulesLoaded: {},
        apkDetected: false,
        audioSupported: false,
        integrationOk: false
    };
    
    // Vérifier les modules chargés
    results.modulesLoaded = {
        apkAudioFix: !!window.APKAudioFix,
        apkAudioAdapter: !!window.APKAudioAdapter,
        testAPKAudio: !!window.testAPKAudio,
        loadAPKAudioFix: !!window.LoadAPKAudioFix
    };
    
    // Test de détection APK
    if (window.APKAudioFix) {
        results.apkDetected = window.APKAudioFix.isAPK;
        results.audioSupported = window.APKAudioFix.checkAudioSupport();
        results.fallbackMode = window.APKAudioFix.fallbackMode;
    }
    
    // Test d'intégration
    if (window.APKAudioAdapter) {
        results.integrationOk = window.APKAudioAdapter.isInitialized;
    }
    
    // Test rapide si disponible
    if (window.testAPKAudio) {
        try {
            const quickResults = await window.testAPKAudio.quickTest();
            results.quickTest = quickResults;
        } catch (error) {
            console.warn('⚠️ Erreur test rapide:', error);
        }
    }
    
    // Afficher les résultats
    console.log('📊 Résultats test rapide:', results);
    
    // Afficher un message utilisateur
    if (results.apkDetected) {
        console.log('📱 APK détecté - Modules audio APK chargés');
    } else {
        console.log('🌐 Navigateur détecté - Modules audio compatibles chargés');
    }
    
    if (results.audioSupported) {
        console.log('✅ Support audio disponible');
    } else if (results.fallbackMode) {
        console.log('🔄 Mode fallback activé - Simulation audio');
    } else {
        console.log('⚠️ Support audio limité');
    }
    
    if (results.integrationOk) {
        console.log('✅ Intégration réussie');
    } else {
        console.log('⚠️ Intégration en cours...');
    }
    
    // Sauvegarder les résultats
    window.apkQuickTestResults = results;
    
    return results;
}

// Fonction pour relancer le test
window.testAPKQuick = runQuickTest;

// Fonction pour obtenir les résultats
window.getAPKQuickResults = () => window.apkQuickTestResults;

// Fonction pour diagnostiquer les problèmes
window.diagnoseAPKProblems = () => {
    console.log('🔍 Diagnostic des problèmes APK...');
    
    const problems = [];
    
    if (!window.APKAudioFix) {
        problems.push('Module APKAudioFix non chargé');
    }
    
    if (!window.APKAudioAdapter) {
        problems.push('Module APKAudioAdapter non chargé');
    }
    
    if (window.APKAudioFix && !window.APKAudioFix.checkAudioSupport()) {
        problems.push('Support audio non disponible');
    }
    
    if (window.APKAudioAdapter && !window.APKAudioAdapter.isInitialized) {
        problems.push('Adaptateur non initialisé');
    }
    
    if (problems.length === 0) {
        console.log('✅ Aucun problème détecté');
    } else {
        console.log('❌ Problèmes détectés:', problems);
    }
    
    return problems;
};

// Fonction pour forcer le mode fallback
window.forceAPKFallback = () => {
    if (window.APKAudioFix) {
        window.APKAudioFix.enableFallbackMode();
        console.log('🔄 Mode fallback forcé');
    } else {
        console.warn('⚠️ Module APKAudioFix non disponible');
    }
};

// Fonction pour tester l'audio
window.testAPKAudio = async () => {
    if (window.APKAudioFix) {
        console.log('🎤 Test de l\'audio APK...');
        
        try {
            const success = await window.APKAudioFix.startAudioCapture();
            
            if (success) {
                console.log('✅ Audio APK démarré avec succès');
                
                // Arrêter après 3 secondes
                setTimeout(() => {
                    window.APKAudioFix.stopAudioCapture();
                    console.log('🔇 Audio APK arrêté');
                }, 3000);
                
            } else {
                console.log('❌ Échec démarrage audio APK');
            }
            
        } catch (error) {
            console.error('❌ Erreur test audio APK:', error);
        }
    } else {
        console.warn('⚠️ Module APKAudioFix non disponible');
    }
};

console.log('🧪 Test APK Quick chargé - Utilisez testAPKQuick() pour lancer le test'); 