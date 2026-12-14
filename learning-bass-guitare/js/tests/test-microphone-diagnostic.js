/**
 * 🎤 Test de diagnostic du microphone
 * Script complet pour identifier les problèmes de détection du microphone
 */

class MicrophoneDiagnostic {
    constructor() {
        this.results = {
            browserSupport: false,
            permissions: 'unknown',
            audioContext: false,
            getUserMedia: false,
            audioIN: false,
            stream: false,
            analyser: false
        };
        
        this.testResults = [];
    }
    
    /**
     * Diagnostic complet du microphone
     */
    async runFullDiagnostic() {
        console.log('🔍 Démarrage du diagnostic microphone...');
        
        this.testResults = [];
        
        // Test 1: Support du navigateur
        await this.testBrowserSupport();
        
        // Test 2: Permissions
        await this.testPermissions();
        
        // Test 3: AudioContext
        await this.testAudioContext();
        
        // Test 4: getUserMedia
        await this.testGetUserMedia();
        
        // Test 5: AudioIN
        await this.testAudioIN();
        
        // Test 6: Stream audio
        await this.testAudioStream();
        
        // Test 7: Analyseur
        await this.testAnalyser();
        
        // Afficher les résultats
        this.displayResults();
        
        return this.results;
    }
    
    /**
     * Test du support navigateur
     */
    async testBrowserSupport() {
        const test = {
            name: 'Support navigateur',
            status: 'pending',
            details: []
        };
        
        try {
            // Vérifier Web Audio API
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                test.details.push('✅ Web Audio API supportée');
                this.results.audioContext = true;
            } else {
                test.details.push('❌ Web Audio API non supportée');
                this.results.audioContext = false;
            }
            
            // Vérifier getUserMedia
            if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                test.details.push('✅ getUserMedia supporté');
                this.results.getUserMedia = true;
            } else {
                test.details.push('❌ getUserMedia non supporté');
                this.results.getUserMedia = false;
            }
            
            // Vérifier les permissions
            if (navigator.permissions && navigator.permissions.query) {
                test.details.push('✅ API Permissions supportée');
            } else {
                test.details.push('⚠️ API Permissions non supportée');
            }
            
            this.results.browserSupport = this.results.audioContext && this.results.getUserMedia;
            test.status = this.results.browserSupport ? 'success' : 'error';
            
        } catch (error) {
            test.status = 'error';
            test.details.push(`❌ Erreur: ${error.message}`);
        }
        
        this.testResults.push(test);
    }
    
    /**
     * Test des permissions microphone
     */
    async testPermissions() {
        const test = {
            name: 'Permissions microphone',
            status: 'pending',
            details: []
        };
        
        try {
            if (navigator.permissions && navigator.permissions.query) {
                const permission = await navigator.permissions.query({ name: 'microphone' });
                test.details.push(`État: ${permission.state}`);
                this.results.permissions = permission.state;
                
                switch (permission.state) {
                    case 'granted':
                        test.status = 'success';
                        test.details.push('✅ Permissions accordées');
                        break;
                    case 'denied':
                        test.status = 'error';
                        test.details.push('❌ Permissions refusées');
                        break;
                    case 'prompt':
                        test.status = 'warning';
                        test.details.push('⚠️ Permissions à demander');
                        break;
                }
            } else {
                test.status = 'warning';
                test.details.push('⚠️ API Permissions non disponible');
                this.results.permissions = 'unknown';
            }
            
        } catch (error) {
            test.status = 'error';
            test.details.push(`❌ Erreur: ${error.message}`);
        }
        
        this.testResults.push(test);
    }
    
    /**
     * Test de l'AudioContext
     */
    async testAudioContext() {
        const test = {
            name: 'AudioContext',
            status: 'pending',
            details: []
        };
        
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            
            if (!AudioContext) {
                test.status = 'error';
                test.details.push('❌ AudioContext non supporté');
                return;
            }
            
            // Créer un AudioContext temporaire
            const tempContext = new AudioContext();
            test.details.push(`✅ AudioContext créé (sampleRate: ${tempContext.sampleRate})`);
            test.details.push(`✅ Latence de base: ${tempContext.baseLatency}s`);
            
            // Vérifier les méthodes nécessaires
            if (tempContext.createAnalyser) {
                test.details.push('✅ createAnalyser disponible');
            } else {
                test.details.push('❌ createAnalyser non disponible');
            }
            
            if (tempContext.createMediaStreamSource) {
                test.details.push('✅ createMediaStreamSource disponible');
            } else {
                test.details.push('❌ createMediaStreamSource non disponible');
            }
            
            // Fermer le contexte temporaire
            await tempContext.close();
            test.status = 'success';
            
        } catch (error) {
            test.status = 'error';
            test.details.push(`❌ Erreur: ${error.message}`);
        }
        
        this.testResults.push(test);
    }
    
    /**
     * Test de getUserMedia
     */
    async testGetUserMedia() {
        const test = {
            name: 'getUserMedia',
            status: 'pending',
            details: []
        };
        
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                test.status = 'error';
                test.details.push('❌ getUserMedia non disponible');
                return;
            }
            
            // Lister les périphériques audio
            if (navigator.mediaDevices.enumerateDevices) {
                const devices = await navigator.mediaDevices.enumerateDevices();
                const audioDevices = devices.filter(device => device.kind === 'audioinput');
                test.details.push(`✅ ${audioDevices.length} périphérique(s) audio détecté(s)`);
                
                audioDevices.forEach((device, index) => {
                    test.details.push(`  - ${index + 1}: ${device.label || `Microphone ${index + 1}`}`);
                });
            }
            
            test.status = 'success';
            
        } catch (error) {
            test.status = 'error';
            test.details.push(`❌ Erreur: ${error.message}`);
        }
        
        this.testResults.push(test);
    }
    
    /**
     * Test d'AudioIN
     */
    async testAudioIN() {
        const test = {
            name: 'AudioIN',
            status: 'pending',
            details: []
        };
        
        try {
            if (typeof AudioIN === 'undefined') {
                test.status = 'error';
                test.details.push('❌ AudioIN non défini');
                this.results.audioIN = false;
                return;
            }
            
            test.details.push('✅ AudioIN disponible');
            
            // Vérifier les propriétés importantes
            const properties = [
                'ok_b', 'audioActif_b', 'audioContext', 'analyserNode', 
                'microphone_stream', 'gain_node'
            ];
            
            properties.forEach(prop => {
                if (AudioIN.hasOwnProperty(prop)) {
                    const value = AudioIN[prop];
                    const status = value ? '✅' : '⚠️';
                    test.details.push(`${status} ${prop}: ${value}`);
                } else {
                    test.details.push(`❌ ${prop}: non défini`);
                }
            });
            
            this.results.audioIN = AudioIN.ok_b;
            test.status = AudioIN.ok_b ? 'success' : 'warning';
            
        } catch (error) {
            test.status = 'error';
            test.details.push(`❌ Erreur: ${error.message}`);
        }
        
        this.testResults.push(test);
    }
    
    /**
     * Test du stream audio
     */
    async testAudioStream() {
        const test = {
            name: 'Stream audio',
            status: 'pending',
            details: []
        };
        
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                test.status = 'error';
                test.details.push('❌ getUserMedia non disponible');
                return;
            }
            
            // Essayer d'obtenir un stream audio
            const stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                } 
            });
            
            test.details.push('✅ Stream audio obtenu');
            
            // Vérifier les pistes audio
            const audioTracks = stream.getAudioTracks();
            test.details.push(`✅ ${audioTracks.length} piste(s) audio`);
            
            audioTracks.forEach((track, index) => {
                test.details.push(`  - Piste ${index + 1}: ${track.label || 'Sans nom'}`);
                test.details.push(`    Actif: ${track.enabled}, État: ${track.readyState}`);
            });
            
            // Arrêter le stream
            stream.getTracks().forEach(track => track.stop());
            test.details.push('✅ Stream arrêté');
            
            this.results.stream = true;
            test.status = 'success';
            
        } catch (error) {
            test.status = 'error';
            test.details.push(`❌ Erreur: ${error.message}`);
            this.results.stream = false;
        }
        
        this.testResults.push(test);
    }
    
    /**
     * Test de l'analyseur
     */
    async testAnalyser() {
        const test = {
            name: 'Analyseur audio',
            status: 'pending',
            details: []
        };
        
        try {
            // Vérifier si AudioIN a un analyseur
            if (typeof AudioIN !== 'undefined' && AudioIN.analyserNode) {
                test.details.push('✅ AudioIN.analyserNode disponible');
                
                const analyser = AudioIN.analyserNode;
                test.details.push(`✅ FFT Size: ${analyser.fftSize}`);
                test.details.push(`✅ Frequency Bin Count: ${analyser.frequencyBinCount}`);
                test.details.push(`✅ Smoothing: ${analyser.smoothingTimeConstant}`);
                
                this.results.analyser = true;
                test.status = 'success';
                
            } else {
                test.details.push('⚠️ AudioIN.analyserNode non disponible');
                this.results.analyser = false;
                test.status = 'warning';
            }
            
        } catch (error) {
            test.status = 'error';
            test.details.push(`❌ Erreur: ${error.message}`);
        }
        
        this.testResults.push(test);
    }
    
    /**
     * Afficher les résultats
     */
    displayResults() {
        console.log('\n📊 RÉSULTATS DU DIAGNOSTIC MICROPHONE');
        console.log('=====================================');
        
        this.testResults.forEach(test => {
            const statusIcon = {
                'success': '✅',
                'error': '❌',
                'warning': '⚠️',
                'pending': '⏳'
            }[test.status];
            
            console.log(`\n${statusIcon} ${test.name}`);
            test.details.forEach(detail => {
                console.log(`  ${detail}`);
            });
        });
        
        console.log('\n🎯 RÉSUMÉ');
        console.log('==========');
        console.log(`Support navigateur: ${this.results.browserSupport ? '✅' : '❌'}`);
        console.log(`Permissions: ${this.results.permissions}`);
        console.log(`AudioContext: ${this.results.audioContext ? '✅' : '❌'}`);
        console.log(`getUserMedia: ${this.results.getUserMedia ? '✅' : '❌'}`);
        console.log(`AudioIN: ${this.results.audioIN ? '✅' : '❌'}`);
        console.log(`Stream: ${this.results.stream ? '✅' : '❌'}`);
        console.log(`Analyseur: ${this.results.analyser ? '✅' : '❌'}`);
        
        // Recommandations
        console.log('\n💡 RECOMMANDATIONS');
        console.log('==================');
        
        if (!this.results.browserSupport) {
            console.log('❌ Le navigateur ne supporte pas les APIs audio nécessaires');
            console.log('   → Utilisez Chrome, Firefox ou Safari récent');
        }
        
        if (this.results.permissions === 'denied') {
            console.log('❌ Permissions microphone refusées');
            console.log('   → Allez dans les paramètres du navigateur pour autoriser le microphone');
        }
        
        if (!this.results.audioIN) {
            console.log('⚠️ AudioIN non initialisé');
            console.log('   → Vérifiez que AudioIN.on() a été appelé');
        }
        
        if (!this.results.stream) {
            console.log('❌ Impossible d\'obtenir un stream audio');
            console.log('   → Vérifiez les permissions et la disponibilité du microphone');
        }
    }
}

// Fonctions globales pour les tests
window.testMicrophoneDiagnostic = async function() {
    const diagnostic = new MicrophoneDiagnostic();
    return await diagnostic.runFullDiagnostic();
};

window.quickMicrophoneTest = async function() {
    console.log('🎤 Test rapide du microphone...');
    
    try {
        // Test simple de getUserMedia
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        console.log('✅ Microphone accessible');
        
        // Vérifier AudioIN
        if (typeof AudioIN !== 'undefined') {
            console.log(`AudioIN.ok_b: ${AudioIN.ok_b}`);
            console.log(`AudioIN.audioActif_b: ${AudioIN.audioActif_b}`);
        } else {
            console.log('❌ AudioIN non défini');
        }
        
        // Arrêter le stream
        stream.getTracks().forEach(track => track.stop());
        
    } catch (error) {
        console.error('❌ Erreur microphone:', error.message);
    }
};

// Auto-test au chargement
if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
        console.log('🎤 Diagnostic microphone disponible');
        console.log('Utilisez testMicrophoneDiagnostic() pour un test complet');
        console.log('Utilisez quickMicrophoneTest() pour un test rapide');
    });
} 