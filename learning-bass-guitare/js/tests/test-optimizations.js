/**
 * 🧪 Test des Optimisations - Learning Strings
 * 
 * Script de test pour valider les améliorations apportées
 * - TimerManager (gestion des timers)
 * - ModernAudioManager (API audio moderne)
 * - Performance générale
 * 
 * @author Learning Strings Team
 * @version 1.0.0
 */

class OptimizationTester {
    constructor() {
        this.results = {
            timerManager: {},
            audioManager: {},
            performance: {},
            css: {},
            overall: {}
        };
        this.startTime = Date.now();
    }
    
    /**
     * Lance tous les tests d'optimisation
     */
    async runAllTests() {
        console.log('🧪 === TESTS D\'OPTIMISATION ===');
        console.log('Démarrage des tests...');
        
        try {
            // Test 1: TimerManager
            await this.testTimerManager();
            
            // Test 2: ModernAudioManager
            await this.testAudioManager();
            
            // Test 3: Performance générale
            await this.testPerformance();
            
            // Test 4: CSS et ressources
            await this.testCSS();
            
            // Test 5: Intégration globale
            await this.testIntegration();
            
            // Générer le rapport final
            this.generateReport();
            
        } catch (error) {
            console.error('❌ Erreur lors des tests:', error);
        }
    }
    
    /**
     * Test du TimerManager
     */
    async testTimerManager() {
        console.log('\n🕐 Test du TimerManager...');
        
        const results = {
            status: 'pending',
            issues: [],
            stats: null
        };
        
        try {
            // Vérifier que TimerManager est disponible
            if (!window.TimerManager) {
                throw new Error('TimerManager non disponible');
            }
            
            // Test de création de timers
            const timerId1 = window.TimerManager.setTimeout(() => {
                console.log('✅ Timer 1 exécuté');
            }, 100, 'test-timer-1');
            
            const intervalId1 = window.TimerManager.setInterval(() => {
                console.log('✅ Interval 1 exécuté');
            }, 200, 'test-interval-1');
            
            // Vérifier les statistiques
            await this.wait(150);
            const stats = window.TimerManager.getStats();
            results.stats = stats;
            
            // Nettoyer les timers de test
            window.TimerManager.clearTimeout(timerId1);
            window.TimerManager.clearInterval(intervalId1);
            
            // Vérifier le nettoyage
            await this.wait(100);
            const finalStats = window.TimerManager.getStats();
            
            if (finalStats.total === 0) {
                results.status = 'success';
                console.log('✅ TimerManager fonctionne correctement');
            } else {
                results.status = 'warning';
                results.issues.push('Timers de test non nettoyés');
                console.warn('⚠️ Timers de test non nettoyés');
            }
            
        } catch (error) {
            results.status = 'error';
            results.issues.push(error.message);
            console.error('❌ Erreur TimerManager:', error);
        }
        
        this.results.timerManager = results;
    }
    
    /**
     * Test du ModernAudioManager
     */
    async testAudioManager() {
        console.log('\n🎵 Test du ModernAudioManager...');
        
        const results = {
            status: 'pending',
            issues: [],
            stats: null
        };
        
        try {
            // Vérifier que ModernAudioManager est disponible
            if (!window.ModernAudioManager) {
                throw new Error('ModernAudioManager non disponible');
            }
            
            // Test d'initialisation
            const initSuccess = await window.ModernAudioManager.initialize();
            if (!initSuccess) {
                throw new Error('Échec de l\'initialisation audio');
            }
            
            // Test d'accès microphone (optionnel)
            try {
                const micSuccess = await window.ModernAudioManager.requestMicrophoneAccess();
                if (micSuccess) {
                    console.log('✅ Accès microphone réussi');
                    
                    // Test d'enregistrement court
                    const recordSuccess = await window.ModernAudioManager.startRecording();
                    if (recordSuccess) {
                        await this.wait(1000);
                        window.ModernAudioManager.stopRecording();
                        console.log('✅ Test d\'enregistrement réussi');
                    }
                }
            } catch (micError) {
                console.warn('⚠️ Test microphone ignoré (permissions)');
            }
            
            // Obtenir les statistiques
            results.stats = window.ModernAudioManager.getStats();
            
            if (results.stats.isInitialized) {
                results.status = 'success';
                console.log('✅ ModernAudioManager fonctionne correctement');
            } else {
                results.status = 'error';
                results.issues.push('Échec de l\'initialisation audio');
            }
            
        } catch (error) {
            results.status = 'error';
            results.issues.push(error.message);
            console.error('❌ Erreur ModernAudioManager:', error);
        }
        
        this.results.audioManager = results;
    }
    
    /**
     * Test des performances générales
     */
    async testPerformance() {
        console.log('\n⚡ Test des performances...');
        
        const results = {
            status: 'pending',
            issues: [],
            metrics: {}
        };
        
        try {
            // Mesurer le temps de chargement
            const loadTime = performance.now();
            results.metrics.loadTime = loadTime;
            
            // Mesurer l'utilisation mémoire
            if (performance.memory) {
                results.metrics.memory = {
                    used: performance.memory.usedJSHeapSize,
                    total: performance.memory.totalJSHeapSize,
                    limit: performance.memory.jsHeapSizeLimit
                };
            }
            
            // Mesurer les FPS
            let frameCount = 0;
            let lastTime = performance.now();
            
            const measureFPS = () => {
                frameCount++;
                const currentTime = performance.now();
                
                if (currentTime - lastTime >= 1000) {
                    const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
                    results.metrics.fps = fps;
                    
                    if (fps >= 30) {
                        console.log(`✅ FPS: ${fps}`);
                    } else {
                        console.warn(`⚠️ FPS faible: ${fps}`);
                        results.issues.push(`FPS faible: ${fps}`);
                    }
                    
                    return;
                }
                
                requestAnimationFrame(measureFPS);
            };
            
            requestAnimationFrame(measureFPS);
            
            // Attendre la mesure FPS
            await this.wait(1500);
            
            // Évaluer les performances
            if (results.metrics.fps >= 30 && results.metrics.loadTime < 3000) {
                results.status = 'success';
                console.log('✅ Performances satisfaisantes');
            } else {
                results.status = 'warning';
                console.warn('⚠️ Performances à améliorer');
            }
            
        } catch (error) {
            results.status = 'error';
            results.issues.push(error.message);
            console.error('❌ Erreur test performance:', error);
        }
        
        this.results.performance = results;
    }
    
    /**
     * Test des ressources CSS
     */
    async testCSS() {
        console.log('\n🎨 Test des ressources CSS...');
        
        const results = {
            status: 'pending',
            issues: [],
            metrics: {}
        };
        
        try {
            // Compter les fichiers CSS chargés
            const cssLinks = document.querySelectorAll('link[rel="stylesheet"]');
            results.metrics.cssFiles = cssLinks.length;
            
            // Calculer la taille totale CSS
            let totalCSSSize = 0;
            for (let link of cssLinks) {
                try {
                    const response = await fetch(link.href);
                    const text = await response.text();
                    totalCSSSize += text.length;
                } catch (error) {
                    console.warn('⚠️ Impossible de mesurer la taille de:', link.href);
                }
            }
            
            results.metrics.totalCSSSize = totalCSSSize;
            results.metrics.totalCSSSizeKB = Math.round(totalCSSSize / 1024);
            
            // Évaluer les métriques CSS
            if (cssLinks.length <= 20 && totalCSSSize < 150000) {
                results.status = 'success';
                console.log(`✅ CSS: ${cssLinks.length} fichiers, ${results.metrics.totalCSSSizeKB}KB`);
            } else {
                results.status = 'warning';
                results.issues.push(`Trop de fichiers CSS: ${cssLinks.length}`);
                results.issues.push(`Taille CSS excessive: ${results.metrics.totalCSSSizeKB}KB`);
                console.warn(`⚠️ CSS: ${cssLinks.length} fichiers, ${results.metrics.totalCSSSizeKB}KB`);
            }
            
        } catch (error) {
            results.status = 'error';
            results.issues.push(error.message);
            console.error('❌ Erreur test CSS:', error);
        }
        
        this.results.css = results;
    }
    
    /**
     * Test d'intégration globale
     */
    async testIntegration() {
        console.log('\n🔗 Test d\'intégration globale...');
        
        const results = {
            status: 'pending',
            issues: [],
            checks: {}
        };
        
        try {
            // Vérifier les dépendances critiques
            results.checks.timerManager = !!window.TimerManager;
            results.checks.audioManager = !!window.ModernAudioManager;
            results.checks.audioUtils = !!window.AudioUtils;
            results.checks.timerUtils = !!window.TimerUtils;
            
            // Vérifier les fonctionnalités principales
            results.checks.miniCadres = this.checkMiniCadres();
            results.checks.audioContext = this.checkAudioContext();
            results.checks.responsive = this.checkResponsive();
            
            // Évaluer l'intégration
            const allChecks = Object.values(results.checks);
            const successCount = allChecks.filter(check => check === true).length;
            
            if (successCount === allChecks.length) {
                results.status = 'success';
                console.log('✅ Intégration globale réussie');
            } else {
                results.status = 'warning';
                results.issues.push(`${successCount}/${allChecks.length} vérifications réussies`);
                console.warn(`⚠️ Intégration partielle: ${successCount}/${allChecks.length}`);
            }
            
        } catch (error) {
            results.status = 'error';
            results.issues.push(error.message);
            console.error('❌ Erreur test intégration:', error);
        }
        
        this.results.overall = results;
    }
    
    /**
     * Vérifier les miniCadres
     */
    checkMiniCadres() {
        try {
            const miniCadres = document.querySelectorAll('.miniCadre');
            if (miniCadres.length === 0) return false;
            
            const canvas = miniCadres[0].querySelector('canvas');
            if (!canvas) return false;
            
            const ctx = canvas.getContext('2d');
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const hasContent = imageData.data.some(pixel => pixel !== 0);
            
            return hasContent;
        } catch (error) {
            return false;
        }
    }
    
    /**
     * Vérifier le contexte audio
     */
    checkAudioContext() {
        try {
            return !!(window.AudioContext || window.webkitAudioContext);
        } catch (error) {
            return false;
        }
    }
    
    /**
     * Vérifier le responsive design
     */
    checkResponsive() {
        try {
            const viewport = document.querySelector('meta[name="viewport"]');
            return !!viewport;
        } catch (error) {
            return false;
        }
    }
    
    /**
     * Attendre un délai
     */
    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    /**
     * Générer le rapport final
     */
    generateReport() {
        const totalTime = Date.now() - this.startTime;
        
        console.log('\n📊 === RAPPORT D\'OPTIMISATION ===');
        console.log(`⏱️ Temps total des tests: ${totalTime}ms`);
        
        // Résumé par catégorie
        Object.entries(this.results).forEach(([category, result]) => {
            const status = result.status;
            const icon = status === 'success' ? '✅' : status === 'warning' ? '⚠️' : '❌';
            console.log(`${icon} ${category}: ${status}`);
            
            if (result.issues && result.issues.length > 0) {
                result.issues.forEach(issue => {
                    console.log(`   - ${issue}`);
                });
            }
        });
        
        // Statistiques détaillées
        if (this.results.timerManager.stats) {
            console.log('\n🕐 Statistiques TimerManager:');
            console.log(this.results.timerManager.stats);
        }
        
        if (this.results.audioManager.stats) {
            console.log('\n🎵 Statistiques AudioManager:');
            console.log(this.results.audioManager.stats);
        }
        
        if (this.results.performance.metrics) {
            console.log('\n⚡ Métriques Performance:');
            console.log(this.results.performance.metrics);
        }
        
        if (this.results.css.metrics) {
            console.log('\n🎨 Métriques CSS:');
            console.log(this.results.css.metrics);
        }
        
        // Recommandations
        this.generateRecommendations();
        
        console.log('\n✅ Tests d\'optimisation terminés');
    }
    
    /**
     * Générer des recommandations
     */
    generateRecommendations() {
        console.log('\n💡 Recommandations:');
        
        const recommendations = [];
        
        // Recommandations TimerManager
        if (this.results.timerManager.status !== 'success') {
            recommendations.push('Corriger les problèmes de TimerManager');
        }
        
        // Recommandations AudioManager
        if (this.results.audioManager.status !== 'success') {
            recommendations.push('Corriger les problèmes d\'AudioManager');
        }
        
        // Recommandations Performance
        if (this.results.performance.status !== 'success') {
            recommendations.push('Optimiser les performances générales');
        }
        
        // Recommandations CSS
        if (this.results.css.status !== 'success') {
            recommendations.push('Consolider les fichiers CSS');
        }
        
        if (recommendations.length === 0) {
            console.log('✅ Aucune recommandation - tout fonctionne bien !');
        } else {
            recommendations.forEach((rec, index) => {
                console.log(`${index + 1}. ${rec}`);
            });
        }
    }
}

// Instance globale du testeur
window.OptimizationTester = new OptimizationTester();

// Fonction de test rapide
window.testOptimizations = function() {
    return window.OptimizationTester.runAllTests();
};

// Test automatique au chargement (optionnel)
if (document.readyState === 'complete') {
    setTimeout(() => {
        console.log('🧪 Test automatique des optimisations...');
        window.testOptimizations();
    }, 2000);
} else {
    window.addEventListener('load', () => {
        setTimeout(() => {
            console.log('🧪 Test automatique des optimisations...');
            window.testOptimizations();
        }, 2000);
    });
}

console.log('✅ OptimizationTester installé - Utilisez testOptimizations() pour lancer les tests'); 