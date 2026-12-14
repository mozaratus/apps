/**
 * Test APK Audio - Script de test pour la compatibilité audio dans les APK
 */

class TestAPKAudio {
    constructor() {
        this.testResults = {};
        this.isRunning = false;
    }
    
    /**
     * Lance tous les tests de compatibilité APK
     */
    async runAllTests() {
        console.log('🧪 Démarrage des tests de compatibilité APK...');
        
        this.isRunning = true;
        this.testResults = {};
        
        try {
            // Test 1: Détection APK
            await this.testAPKDetection();
            
            // Test 2: Support audio
            await this.testAudioSupport();
            
            // Test 3: Permissions
            await this.testPermissions();
            
            // Test 4: Capture audio
            await this.testAudioCapture();
            
            // Test 5: Intégration
            await this.testIntegration();
            
            // Test 6: Performance
            await this.testPerformance();
            
            console.log('✅ Tous les tests terminés');
            this.generateReport();
            
        } catch (error) {
            console.error('❌ Erreur lors des tests:', error);
        } finally {
            this.isRunning = false;
        }
    }
    
    /**
     * Test 1: Détection APK
     */
    async testAPKDetection() {
        console.log('\n1️⃣ Test de détection APK...');
        
        const results = {
            isAPK: false,
            isMobile: false,
            userAgent: navigator.userAgent,
            location: window.location.href,
            cordova: !!window.cordova,
            phonegap: !!window.PhoneGap,
            capacitor: !!window.Capacitor
        };
        
        if (window.APKAudioFix) {
            results.isAPK = window.APKAudioFix.isAPK;
            results.isMobile = window.APKAudioFix.isMobile;
        }
        
        this.testResults.apkDetection = results;
        console.log('📊 Résultats détection APK:', results);
        
        return results;
    }
    
    /**
     * Test 2: Support audio
     */
    async testAudioSupport() {
        console.log('\n2️⃣ Test du support audio...');
        
        const results = {
            mediaDevices: !!navigator.mediaDevices,
            getUserMedia: !!navigator.mediaDevices?.getUserMedia,
            audioContext: !!(window.AudioContext || window.webkitAudioContext),
            permissions: !!navigator.permissions,
            permissionsQuery: !!navigator.permissions?.query
        };
        
        // Test spécifique APK Audio Fix
        if (window.APKAudioFix) {
            results.audioSupport = window.APKAudioFix.checkAudioSupport();
            results.fallbackMode = window.APKAudioFix.fallbackMode;
        }
        
        this.testResults.audioSupport = results;
        console.log('📊 Résultats support audio:', results);
        
        return results;
    }
    
    /**
     * Test 3: Permissions
     */
    async testPermissions() {
        console.log('\n3️⃣ Test des permissions...');
        
        const results = {
            permissionsGranted: false,
            permissionState: 'unknown',
            canRequest: false
        };
        
        try {
            // Tester la disponibilité des permissions
            if (navigator.permissions && navigator.permissions.query) {
                const permission = await navigator.permissions.query({ name: 'microphone' });
                results.permissionState = permission.state;
                results.permissionsGranted = permission.state === 'granted';
                results.canRequest = true;
            }
            
            // Test avec APK Audio Fix
            if (window.APKAudioFix) {
                results.apkPermissionsGranted = window.APKAudioFix.permissionsGranted;
            }
            
        } catch (error) {
            console.warn('⚠️ Erreur test permissions:', error.message);
            results.error = error.message;
        }
        
        this.testResults.permissions = results;
        console.log('📊 Résultats permissions:', results);
        
        return results;
    }
    
    /**
     * Test 4: Capture audio
     */
    async testAudioCapture() {
        console.log('\n4️⃣ Test de capture audio...');
        
        const results = {
            captureStarted: false,
            captureSuccess: false,
            error: null,
            duration: 0
        };
        
        const startTime = Date.now();
        
        try {
            if (window.APKAudioFix) {
                console.log('🎤 Test de démarrage capture audio...');
                
                const success = await window.APKAudioFix.startAudioCapture();
                results.captureStarted = true;
                results.captureSuccess = success;
                
                if (success) {
                    // Attendre un peu pour voir si ça fonctionne
                    await new Promise(resolve => setTimeout(resolve, 2000));
                    
                    // Arrêter la capture
                    window.APKAudioFix.stopAudioCapture();
                    console.log('✅ Test capture audio réussi');
                } else {
                    console.warn('⚠️ Échec capture audio');
                }
            } else {
                results.error = 'APK Audio Fix non disponible';
            }
            
        } catch (error) {
            console.error('❌ Erreur test capture audio:', error);
            results.error = error.message;
        }
        
        results.duration = Date.now() - startTime;
        this.testResults.audioCapture = results;
        console.log('📊 Résultats capture audio:', results);
        
        return results;
    }
    
    /**
     * Test 5: Intégration
     */
    async testIntegration() {
        console.log('\n5️⃣ Test d\'intégration...');
        
        const results = {
            audioINPatched: false,
            audioManagerPatched: false,
            adapterInitialized: false,
            eventsWorking: false
        };
        
        // Vérifier l'adaptateur
        if (window.APKAudioAdapter) {
            results.adapterInitialized = window.APKAudioAdapter.isInitialized;
            results.audioINPatched = !!window.AudioIN;
            results.audioManagerPatched = !!window.AudioManager;
        }
        
        // Tester les événements
        try {
            let eventReceived = false;
            
            const testListener = (event) => {
                eventReceived = true;
                console.log('✅ Événement audio reçu:', event.detail);
            };
            
            window.addEventListener('frequencyDetected', testListener);
            
            // Simuler un événement
            const testEvent = new CustomEvent('frequencyDetected', {
                detail: { frequency: 440, note: { name: 'A', octave: 4 } }
            });
            window.dispatchEvent(testEvent);
            
            // Attendre un peu
            await new Promise(resolve => setTimeout(resolve, 100));
            
            results.eventsWorking = eventReceived;
            
            // Nettoyer
            window.removeEventListener('frequencyDetected', testListener);
            
        } catch (error) {
            console.warn('⚠️ Erreur test événements:', error);
            results.error = error.message;
        }
        
        this.testResults.integration = results;
        console.log('📊 Résultats intégration:', results);
        
        return results;
    }
    
    /**
     * Test 6: Performance
     */
    async testPerformance() {
        console.log('\n6️⃣ Test de performance...');
        
        const results = {
            memoryUsage: 0,
            cpuUsage: 0,
            latency: 0,
            frameRate: 0
        };
        
        try {
            // Mesurer l'utilisation mémoire
            if (performance.memory) {
                results.memoryUsage = performance.memory.usedJSHeapSize;
            }
            
            // Mesurer la latence audio
            if (window.APKAudioFix && window.APKAudioFix.audioContext) {
                results.latency = window.APKAudioFix.audioContext.baseLatency || 0;
            }
            
            // Test de frame rate
            let frameCount = 0;
            const startTime = performance.now();
            
            const measureFrameRate = () => {
                frameCount++;
                if (frameCount < 60) {
                    requestAnimationFrame(measureFrameRate);
                } else {
                    const duration = performance.now() - startTime;
                    results.frameRate = (frameCount / duration) * 1000;
                }
            };
            
            requestAnimationFrame(measureFrameRate);
            
            // Attendre la fin du test
            await new Promise(resolve => setTimeout(resolve, 2000));
            
        } catch (error) {
            console.warn('⚠️ Erreur test performance:', error);
            results.error = error.message;
        }
        
        this.testResults.performance = results;
        console.log('📊 Résultats performance:', results);
        
        return results;
    }
    
    /**
     * Génère un rapport complet
     */
    generateReport() {
        console.log('\n📋 RAPPORT COMPLET DES TESTS APK');
        console.log('=====================================');
        
        const report = {
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href,
            tests: this.testResults
        };
        
        // Résumé des résultats
        const summary = {
            totalTests: Object.keys(this.testResults).length,
            passedTests: 0,
            failedTests: 0,
            warnings: 0
        };
        
        Object.values(this.testResults).forEach(testResult => {
            if (testResult.error) {
                summary.failedTests++;
            } else if (testResult.warning) {
                summary.warnings++;
            } else {
                summary.passedTests++;
            }
        });
        
        report.summary = summary;
        
        // Afficher le rapport
        console.log('📊 Résumé:', summary);
        console.log('🔍 Détails:', report);
        
        // Sauvegarder le rapport
        this.lastReport = report;
        
        return report;
    }
    
    /**
     * Obtient le dernier rapport
     */
    getLastReport() {
        return this.lastReport;
    }
    
    /**
     * Test rapide de compatibilité
     */
    async quickTest() {
        console.log('⚡ Test rapide de compatibilité APK...');
        
        const quickResults = {
            apkDetected: false,
            audioSupported: false,
            permissionsOk: false,
            integrationOk: false
        };
        
        // Test rapide APK
        if (window.APKAudioFix) {
            quickResults.apkDetected = window.APKAudioFix.isAPK;
            quickResults.audioSupported = window.APKAudioFix.checkAudioSupport();
            quickResults.permissionsOk = window.APKAudioFix.permissionsGranted;
        }
        
        // Test rapide intégration
        if (window.APKAudioAdapter) {
            quickResults.integrationOk = window.APKAudioAdapter.isInitialized;
        }
        
        console.log('📊 Résultats test rapide:', quickResults);
        
        return quickResults;
    }
    
    /**
     * Test de diagnostic pour APK
     */
    async diagnosticTest() {
        console.log('🔍 Test de diagnostic APK...');
        
        const diagnostic = {
            environment: {
                userAgent: navigator.userAgent,
                platform: navigator.platform,
                vendor: navigator.vendor,
                language: navigator.language
            },
            apis: {
                mediaDevices: !!navigator.mediaDevices,
                getUserMedia: !!navigator.mediaDevices?.getUserMedia,
                audioContext: !!(window.AudioContext || window.webkitAudioContext),
                permissions: !!navigator.permissions
            },
            modules: {
                apkAudioFix: !!window.APKAudioFix,
                apkAudioAdapter: !!window.APKAudioAdapter,
                audioIN: !!window.AudioIN,
                audioManager: !!window.AudioManager
            }
        };
        
        // Informations spécifiques APK
        if (window.APKAudioFix) {
            diagnostic.apkInfo = window.APKAudioFix.getDiagnosticInfo();
        }
        
        console.log('🔍 Diagnostic complet:', diagnostic);
        
        return diagnostic;
    }
}

// Créer l'instance globale
window.TestAPKAudio = new TestAPKAudio();

// Fonctions utilitaires globales
window.testAPKAudio = {
    runAll: () => window.TestAPKAudio.runAllTests(),
    quickTest: () => window.TestAPKAudio.quickTest(),
    diagnostic: () => window.TestAPKAudio.diagnosticTest(),
    getReport: () => window.TestAPKAudio.getLastReport()
};

// Exporter pour utilisation
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TestAPKAudio;
} 