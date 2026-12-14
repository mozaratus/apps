/**
 * Test des permissions microphone - Diagnostic rapide
 * =================================================
 * 
 * Ce script permet de diagnostiquer rapidement les problèmes d'accès au microphone
 * sur les appareils mobiles et APK.
 */

class MicrophonePermissionTester {
    constructor() {
        this.results = {
            environment: {},
            permissions: {},
            audio: {},
            recommendations: []
        };
    }
    
    /**
     * Diagnostic complet
     */
    async runFullDiagnostic() {
        console.log('🔍 Démarrage du diagnostic microphone...');
        
        this.results.environment = this.checkEnvironment();
        this.results.permissions = await this.checkPermissions();
        this.results.audio = await this.checkAudioSupport();
        this.results.recommendations = this.generateRecommendations();
        
        this.displayResults();
        return this.results;
    }
    
    /**
     * Vérifier l'environnement
     */
    checkEnvironment() {
        const env = {
            userAgent: navigator.userAgent,
            platform: navigator.platform,
            isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
            isAPK: this.detectAPK(),
            isCordova: !!(window.cordova || window.PhoneGap),
            isCapacitor: !!window.Capacitor,
            protocol: window.location.protocol,
            hostname: window.location.hostname
        };
        
        console.log('📱 Environnement:', env);
        return env;
    }
    
    /**
     * Détecter si c'est un APK
     */
    detectAPK() {
        return (
            window.cordova !== undefined ||
            window.PhoneGap !== undefined ||
            window.Capacitor !== undefined ||
            navigator.userAgent.includes('Cordova') ||
            navigator.userAgent.includes('PhoneGap') ||
            navigator.userAgent.includes('Capacitor') ||
            window.location.href.includes('file://') ||
            window.location.protocol === 'file:'
        );
    }
    
    /**
     * Vérifier les permissions
     */
    async checkPermissions() {
        const permissions = {
            hasPermissionsAPI: !!navigator.permissions,
            hasQueryMethod: !!navigator.permissions?.query,
            microphoneState: 'unknown',
            canRequest: false,
            error: null
        };
        
        try {
            if (navigator.permissions && navigator.permissions.query) {
                const permission = await navigator.permissions.query({ name: 'microphone' });
                permissions.microphoneState = permission.state;
                permissions.canRequest = permission.state === 'prompt';
            }
        } catch (error) {
            permissions.error = error.message;
            console.warn('⚠️ Erreur vérification permissions:', error);
        }
        
        console.log('🔐 Permissions:', permissions);
        return permissions;
    }
    
    /**
     * Vérifier le support audio
     */
    async checkAudioSupport() {
        const audio = {
            hasMediaDevices: !!navigator.mediaDevices,
            hasGetUserMedia: !!navigator.mediaDevices?.getUserMedia,
            hasAudioContext: !!(window.AudioContext || window.webkitAudioContext),
            testResult: 'not_tested',
            testError: null
        };
        
        // Tester l'accès au microphone
        if (audio.hasGetUserMedia) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                stream.getTracks().forEach(track => track.stop());
                audio.testResult = 'success';
            } catch (error) {
                audio.testResult = 'failed';
                audio.testError = error.name + ': ' + error.message;
            }
        }
        
        console.log('🎤 Support audio:', audio);
        return audio;
    }
    
    /**
     * Générer les recommandations
     */
    generateRecommendations() {
        const recommendations = [];
        
        // Vérifier l'environnement
        if (this.results.environment.isAPK) {
            recommendations.push({
                type: 'info',
                message: 'Application détectée comme APK - Vérifiez les permissions système'
            });
        }
        
        if (this.results.environment.isMobile) {
            recommendations.push({
                type: 'info',
                message: 'Appareil mobile détecté - Les permissions peuvent être plus restrictives'
            });
        }
        
        // Vérifier les permissions
        if (this.results.permissions.microphoneState === 'denied') {
            recommendations.push({
                type: 'error',
                message: 'Permission microphone refusée - Allez dans Paramètres > Applications > Learning Strings Bass > Permissions > Microphone'
            });
        }
        
        if (this.results.permissions.microphoneState === 'prompt') {
            recommendations.push({
                type: 'warning',
                message: 'Permission microphone non définie - Cliquez sur "Demander l\'autorisation"'
            });
        }
        
        // Vérifier le support audio
        if (!this.results.audio.hasGetUserMedia) {
            recommendations.push({
                type: 'error',
                message: 'getUserMedia non supporté - Mettez à jour votre navigateur'
            });
        }
        
        if (this.results.audio.testResult === 'failed') {
            const error = this.results.audio.testError;
            if (error.includes('NotAllowedError')) {
                recommendations.push({
                    type: 'error',
                    message: 'Accès au microphone refusé - Autorisez l\'accès dans les paramètres'
                });
            } else if (error.includes('NotFoundError')) {
                recommendations.push({
                    type: 'error',
                    message: 'Aucun microphone détecté - Vérifiez votre matériel'
                });
            } else {
                recommendations.push({
                    type: 'error',
                    message: `Erreur audio: ${error}`
                });
            }
        }
        
        return recommendations;
    }
    
    /**
     * Afficher les résultats
     */
    displayResults() {
        console.log('\n📊 RÉSULTATS DU DIAGNOSTIC MICROPHONE');
        console.log('=====================================');
        
        // Environnement
        console.log('\n📱 ENVIRONNEMENT:');
        console.log(`- Mobile: ${this.results.environment.isMobile ? '✅' : '❌'}`);
        console.log(`- APK: ${this.results.environment.isAPK ? '✅' : '❌'}`);
        console.log(`- Cordova: ${this.results.environment.isCordova ? '✅' : '❌'}`);
        console.log(`- Protocole: ${this.results.environment.protocol}`);
        
        // Permissions
        console.log('\n🔐 PERMISSIONS:');
        console.log(`- API Permissions: ${this.results.permissions.hasPermissionsAPI ? '✅' : '❌'}`);
        console.log(`- État Microphone: ${this.results.permissions.microphoneState}`);
        if (this.results.permissions.error) {
            console.log(`- Erreur: ${this.results.permissions.error}`);
        }
        
        // Audio
        console.log('\n🎤 SUPPORT AUDIO:');
        console.log(`- MediaDevices: ${this.results.audio.hasMediaDevices ? '✅' : '❌'}`);
        console.log(`- getUserMedia: ${this.results.audio.hasGetUserMedia ? '✅' : '❌'}`);
        console.log(`- AudioContext: ${this.results.audio.hasAudioContext ? '✅' : '❌'}`);
        console.log(`- Test: ${this.results.audio.testResult === 'success' ? '✅' : this.results.audio.testResult === 'failed' ? '❌' : '⏳'}`);
        if (this.results.audio.testError) {
            console.log(`- Erreur test: ${this.results.audio.testError}`);
        }
        
        // Recommandations
        console.log('\n💡 RECOMMANDATIONS:');
        this.results.recommendations.forEach((rec, index) => {
            const icon = rec.type === 'error' ? '❌' : rec.type === 'warning' ? '⚠️' : 'ℹ️';
            console.log(`${index + 1}. ${icon} ${rec.message}`);
        });
        
        console.log('\n🔧 SOLUTIONS RAPIDES:');
        console.log('1. Paramètres > Applications > Learning Strings Bass > Permissions > Microphone');
        console.log('2. Redémarrer l\'application après avoir accordé les permissions');
        console.log('3. Vérifier que le microphone n\'est pas utilisé par une autre application');
    }
    
    /**
     * Test rapide
     */
    async quickTest() {
        console.log('⚡ Test rapide microphone...');
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop());
            
            console.log('✅ Test rapide réussi - Microphone accessible');
            return { success: true, message: 'Microphone accessible' };
            
        } catch (error) {
            console.error('❌ Test rapide échoué:', error.name, error.message);
            
            let message = 'Erreur inconnue';
            if (error.name === 'NotAllowedError') {
                message = 'Permission refusée - Autorisez dans les paramètres';
            } else if (error.name === 'NotFoundError') {
                message = 'Aucun microphone détecté';
            } else if (error.name === 'NotSupportedError') {
                message = 'Microphone non supporté';
            }
            
            return { success: false, message, error: error.name };
        }
    }
}

// Exposer globalement
window.MicrophonePermissionTester = MicrophonePermissionTester;

// Fonction de test rapide
window.testMicrophoneQuick = async function() {
    const tester = new MicrophonePermissionTester();
    return await tester.quickTest();
};

// Fonction de diagnostic complet
window.testMicrophoneFull = async function() {
    const tester = new MicrophonePermissionTester();
    return await tester.runFullDiagnostic();
};

console.log('🎤 MicrophonePermissionTester chargé - Utilisez testMicrophoneQuick() ou testMicrophoneFull()'); 