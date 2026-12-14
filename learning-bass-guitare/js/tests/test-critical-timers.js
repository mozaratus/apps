/**
 * Test des Timers Critiques - Vérification de la gestion des timers musicaux
 * Teste que les timers critiques (métronome, rythme) sont bien gérés par le TimerManager
 */

class CriticalTimerTester {
    constructor() {
        this.testResults = [];
        this.criticalTimers = [];
    }
    
    /**
     * Lance tous les tests des timers critiques
     */
    async runAllTests() {
        console.log('🎵 === TEST DES TIMERS CRITIQUES ===');
        
        await this.testCriticalTimerDetection();
        await this.testMetronomeTimer();
        await this.testRhythmTimer();
        await this.testCriticalTimerStats();
        await this.testCriticalTimerCleanup();
        
        this.generateReport();
    }
    
    /**
     * Teste la détection des timers critiques
     */
    async testCriticalTimerDetection() {
        console.log('🔍 Test 1: Détection des timers critiques');
        
        const testCases = [
            {
                name: 'metronome_timer',
                callback: () => console.log('tick'),
                expected: true
            },
            {
                name: 'rythme_demo',
                callback: () => console.log('beat'),
                expected: true
            },
            {
                name: 'pointeur_partoche',
                callback: () => console.log('move'),
                expected: true
            },
            {
                name: 'normal_timer',
                callback: () => console.log('normal'),
                expected: false
            }
        ];
        
        let passed = 0;
        for (const testCase of testCases) {
            const isCritical = window.TimerManager.isCriticalTimer(
                testCase.callback, 
                testCase.name
            );
            
            if (isCritical === testCase.expected) {
                passed++;
                console.log(`✅ ${testCase.name}: ${isCritical ? 'CRITIQUE' : 'NORMAL'}`);
            } else {
                console.log(`❌ ${testCase.name}: attendu ${testCase.expected}, obtenu ${isCritical}`);
            }
        }
        
        this.testResults.push({
            test: 'Détection des timers critiques',
            passed,
            total: testCases.length,
            success: passed === testCases.length
        });
    }
    
    /**
     * Teste la création d'un timer métronome
     */
    async testMetronomeTimer() {
        console.log('🎵 Test 2: Timer métronome critique');
        
        let tickCount = 0;
        const metronomeTimer = window.setInterval(() => {
            tickCount++;
            console.log(`🎵 Métronome tick ${tickCount}`);
        }, 500, 'metronome_test');
        
        // Attendre quelques ticks
        await this.wait(1500);
        
        // Vérifier que le timer est marqué comme critique
        const stats = window.TimerManager.getStats();
        const criticalTimers = window.TimerManager.getCriticalTimers();
        
        const isCritical = criticalTimers.some(t => t.name === 'metronome_test');
        const isTracked = stats.intervals.critical > 0;
        
        // Nettoyer
        window.clearInterval(metronomeTimer);
        
        const success = isCritical && isTracked && tickCount >= 2;
        this.testResults.push({
            test: 'Timer métronome critique',
            passed: success ? 1 : 0,
            total: 1,
            success
        });
        
        console.log(`✅ Timer métronome: ${success ? 'SUCCÈS' : 'ÉCHEC'} (${tickCount} ticks)`);
    }
    
    /**
     * Teste la création d'un timer rythmique
     */
    async testRhythmTimer() {
        console.log('🥁 Test 3: Timer rythmique critique');
        
        let beatCount = 0;
        const rhythmTimer = window.setInterval(() => {
            beatCount++;
            console.log(`🥁 Beat ${beatCount}`);
        }, 300, 'rythme_demo_test');
        
        // Attendre quelques beats
        await this.wait(1000);
        
        // Vérifier que le timer est marqué comme critique
        const criticalTimers = window.TimerManager.getCriticalTimers();
        const isCritical = criticalTimers.some(t => t.name === 'rythme_demo_test');
        
        // Nettoyer
        window.clearInterval(rhythmTimer);
        
        const success = isCritical && beatCount >= 2;
        this.testResults.push({
            test: 'Timer rythmique critique',
            passed: success ? 1 : 0,
            total: 1,
            success
        });
        
        console.log(`✅ Timer rythmique: ${success ? 'SUCCÈS' : 'ÉCHEC'} (${beatCount} beats)`);
    }
    
    /**
     * Teste les statistiques des timers critiques
     */
    async testCriticalTimerStats() {
        console.log('📊 Test 4: Statistiques des timers critiques');
        
        // Créer plusieurs timers critiques
        const timers = [];
        for (let i = 0; i < 3; i++) {
            const timer = window.setInterval(() => {}, 1000, `critical_timer_${i}`);
            timers.push(timer);
        }
        
        await this.wait(100);
        
        // Vérifier les statistiques
        const stats = window.TimerManager.getStats();
        const criticalTimers = window.TimerManager.getCriticalTimers();
        
        const hasCriticalStats = stats.criticalTotal > 0;
        const hasCriticalList = criticalTimers.length > 0;
        const correctCount = criticalTimers.length === 3;
        
        // Nettoyer
        timers.forEach(timer => window.clearInterval(timer));
        
        const success = hasCriticalStats && hasCriticalList && correctCount;
        this.testResults.push({
            test: 'Statistiques des timers critiques',
            passed: success ? 1 : 0,
            total: 1,
            success
        });
        
        console.log(`✅ Statistiques critiques: ${success ? 'SUCCÈS' : 'ÉCHEC'} (${criticalTimers.length} timers)`);
    }
    
    /**
     * Teste le nettoyage des timers critiques
     */
    async testCriticalTimerCleanup() {
        console.log('🧹 Test 5: Nettoyage des timers critiques');
        
        // Créer des timers critiques et normaux
        const criticalTimer = window.setInterval(() => {}, 1000, 'critical_cleanup_test');
        const normalTimer = window.setInterval(() => {}, 1000, 'normal_cleanup_test');
        
        await this.wait(100);
        
        // Vérifier qu'ils sont créés
        const beforeStats = window.TimerManager.getStats();
        const beforeCritical = beforeStats.criticalTotal;
        const beforeTotal = beforeStats.total;
        
        // Nettoyer par nom
        window.TimerManager.clearByName('critical_cleanup_test');
        window.TimerManager.clearByName('normal_cleanup_test');
        
        await this.wait(100);
        
        // Vérifier qu'ils sont nettoyés
        const afterStats = window.TimerManager.getStats();
        const afterCritical = afterStats.criticalTotal;
        const afterTotal = afterStats.total;
        
        const criticalCleaned = beforeCritical > afterCritical;
        const totalCleaned = beforeTotal > afterTotal;
        
        const success = criticalCleaned && totalCleaned;
        this.testResults.push({
            test: 'Nettoyage des timers critiques',
            passed: success ? 1 : 0,
            total: 1,
            success
        });
        
        console.log(`✅ Nettoyage: ${success ? 'SUCCÈS' : 'ÉCHEC'} (critiques: ${beforeCritical}→${afterCritical}, total: ${beforeTotal}→${afterTotal})`);
    }
    
    /**
     * Génère le rapport de test
     */
    generateReport() {
        console.log('\n📋 === RAPPORT DES TESTS TIMERS CRITIQUES ===');
        
        const totalTests = this.testResults.length;
        const passedTests = this.testResults.filter(r => r.success).length;
        const totalChecks = this.testResults.reduce((sum, r) => sum + r.total, 0);
        const passedChecks = this.testResults.reduce((sum, r) => sum + r.passed, 0);
        
        console.log(`📊 Résultats: ${passedTests}/${totalTests} tests réussis`);
        console.log(`🔍 Vérifications: ${passedChecks}/${totalChecks} réussies`);
        
        this.testResults.forEach(result => {
            const status = result.success ? '✅' : '❌';
            console.log(`${status} ${result.test}: ${result.passed}/${result.total}`);
        });
        
        // Recommandations
        console.log('\n💡 Recommandations:');
        if (passedTests === totalTests) {
            console.log('✅ Tous les timers critiques sont correctement gérés');
            console.log('✅ Le TimerManager peut gérer en toute sécurité les timers musicaux');
        } else {
            console.log('⚠️ Certains problèmes détectés dans la gestion des timers critiques');
            console.log('🔧 Vérifiez la configuration des patterns critiques');
        }
        
        // Afficher les timers critiques actifs
        const criticalTimers = window.TimerManager.getCriticalTimers();
        if (criticalTimers.length > 0) {
            console.log('\n🎵 Timers critiques actuellement actifs:');
            criticalTimers.forEach(timer => {
                console.log(`  - ${timer.name} (${timer.type}, ${timer.delay}ms)`);
            });
        }
    }
    
    /**
     * Attend un délai
     */
    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Instance globale du testeur
window.CriticalTimerTester = new CriticalTimerTester();

// Fonction globale pour lancer les tests
window.testCriticalTimers = function() {
    return window.CriticalTimerTester.runAllTests();
};

console.log('✅ CriticalTimerTester installé - Utilisez testCriticalTimers() pour lancer les tests'); 