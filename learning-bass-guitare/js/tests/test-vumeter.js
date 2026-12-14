/**
 * 🎤 Test spécifique du vu-mètre
 * Script pour diagnostiquer et corriger les problèmes du vu-mètre
 */

class VumeterTest {
    constructor() {
        this.testInterval = null;
        this.isRunning = false;
    }
    
    /**
     * Test complet du vu-mètre
     */
    async runVumeterTest() {
        console.log('🎤 Démarrage du test du vu-mètre...');
        
        // Test 1: Vérifier les éléments DOM
        this.testDOMElements();
        
        // Test 2: Vérifier AudioIN
        this.testAudioIN();
        
        // Test 3: Test manuel du vu-mètre
        this.testManualVumeter();
        
        // Test 4: Test en temps réel
        this.testRealTimeVumeter();
    }
    
    /**
     * Test des éléments DOM
     */
    testDOMElements() {
        console.log('\n🔍 Test des éléments DOM...');
        
        const vumeterFill = document.getElementById('vumeter-fill');
        const vumeterStatus = document.getElementById('vumeter-status');
        
        if (vumeterFill) {
            console.log('✅ vumeter-fill trouvé');
            console.log('  - Classes:', vumeterFill.className);
            console.log('  - Style:', vumeterFill.style.cssText);
        } else {
            console.log('❌ vumeter-fill non trouvé');
        }
        
        if (vumeterStatus) {
            console.log('✅ vumeter-status trouvé');
            console.log('  - Texte:', vumeterStatus.textContent);
            console.log('  - Classes:', vumeterStatus.className);
        } else {
            console.log('❌ vumeter-status non trouvé');
        }
    }
    
    /**
     * Test d'AudioIN
     */
    testAudioIN() {
        console.log('\n🎵 Test d\'AudioIN...');
        
        if (typeof AudioIN === 'undefined') {
            console.log('❌ AudioIN non défini');
            return;
        }
        
        console.log('✅ AudioIN disponible');
        console.log('  - ok_b:', AudioIN.ok_b);
        console.log('  - audioActif_b:', AudioIN.audioActif_b);
        console.log('  - analyserNode:', !!AudioIN.analyserNode);
        
        if (AudioIN.analyserNode) {
            console.log('  - FFT Size:', AudioIN.analyserNode.fftSize);
            console.log('  - Frequency Bin Count:', AudioIN.analyserNode.frequencyBinCount);
            console.log('  - Smoothing:', AudioIN.analyserNode.smoothingTimeConstant);
        }
    }
    
    /**
     * Test manuel du vu-mètre
     */
    testManualVumeter() {
        console.log('\n🎛️ Test manuel du vu-mètre...');
        
        const vumeterFill = document.getElementById('vumeter-fill');
        if (!vumeterFill) {
            console.log('❌ Vu-mètre non trouvé');
            return;
        }
        
        // Test avec différents niveaux
        const testLevels = [0, 0.1, 0.3, 0.5, 0.8, 1.0];
        
        testLevels.forEach((level, index) => {
            setTimeout(() => {
                this.updateVumeterManually(level);
                console.log(`🎤 Test niveau ${level} (${Math.round(level * 100)}%)`);
            }, index * 500);
        });
        
        // Réinitialiser après les tests
        setTimeout(() => {
            this.updateVumeterManually(0);
            console.log('🎤 Test manuel terminé');
        }, testLevels.length * 500 + 500);
    }
    
    /**
     * Mise à jour manuelle du vu-mètre
     */
    updateVumeterManually(level) {
        const vumeterFill = document.getElementById('vumeter-fill');
        const vumeterStatus = document.getElementById('vumeter-status');
        
        if (!vumeterFill) return;
        
        const percentage = Math.round(level * 100);
        
        // Supprimer toutes les classes de niveau
        vumeterFill.className = 'vumeter-fill';
        
        // Ajouter la classe de niveau appropriée
        if (percentage > 0) {
            const levelClass = `vumeter-level-${Math.min(percentage, 100)}`;
            vumeterFill.classList.add(levelClass);
        }
        
        // Mettre à jour le statut
        if (vumeterStatus) {
            if (level > 0) {
                vumeterStatus.textContent = `Test: ${percentage}%`;
                vumeterStatus.className = 'vumeter-status connected';
            } else {
                vumeterStatus.textContent = 'Test terminé';
                vumeterStatus.className = 'vumeter-status disconnected';
            }
        }
    }
    
    /**
     * Test en temps réel du vu-mètre
     */
    testRealTimeVumeter() {
        console.log('\n⏱️ Test en temps réel du vu-mètre...');
        
        if (this.isRunning) {
            console.log('⚠️ Test déjà en cours');
            return;
        }
        
        this.isRunning = true;
        let frameCount = 0;
        
        const testFunction = () => {
            if (!this.isRunning) return;
            
            frameCount++;
            
            try {
                let level = 0;
                
                // Utiliser la fonction getAudioLevel() si disponible
                if (typeof getAudioLevel === 'function') {
                    level = getAudioLevel();
                    
                    if (level > 0.01) {
                        console.log(`🎤 Frame ${frameCount}: Niveau ${level.toFixed(3)} (${Math.round(level * 100)}%)`);
                    }
                    
                    this.updateVumeterManually(level);
                    
                } else if (typeof AudioIN !== 'undefined' && AudioIN.audioActif_b && AudioIN.analyserNode) {
                    // Fallback vers l'ancienne méthode
                    const bufferLength = AudioIN.analyserNode.frequencyBinCount;
                    const timeDataArray = new Uint8Array(bufferLength);
                    
                    AudioIN.analyserNode.getByteTimeDomainData(timeDataArray);
                    
                    let sum = 0;
                    for (let i = 0; i < bufferLength; i++) {
                        const sample = (timeDataArray[i] - 128) / 128;
                        sum += sample * sample;
                    }
                    
                    const rms = Math.sqrt(sum / bufferLength);
                    level = Math.min(rms, 1.0);
                    level = Math.pow(level, 0.5);
                    
                    if (level < 0.005) {
                        level = 0;
                    }
                    
                    if (frameCount % 10 === 0 && level > 0.01) {
                        console.log(`🎤 Frame ${frameCount}: Niveau ${level.toFixed(3)} (${Math.round(level * 100)}%)`);
                    }
                    
                    this.updateVumeterManually(level);
                    
                } else {
                    // Simulation si rien n'est disponible
                    const simulatedLevel = Math.sin(frameCount * 0.1) * 0.5 + 0.5;
                    this.updateVumeterManually(simulatedLevel * 0.3);
                    
                    if (frameCount % 30 === 0) {
                        console.log(`🎤 Simulation frame ${frameCount}: Niveau ${simulatedLevel.toFixed(3)}`);
                    }
                }
                
            } catch (error) {
                console.error('❌ Erreur test temps réel:', error);
                this.isRunning = false;
            }
            
            this.testInterval = requestAnimationFrame(testFunction);
        };
        
        testFunction();
        
        // Arrêter après 10 secondes
        setTimeout(() => {
            this.stopRealTimeTest();
        }, 10000);
    }
    
    /**
     * Arrêter le test en temps réel
     */
    stopRealTimeTest() {
        this.isRunning = false;
        if (this.testInterval) {
            cancelAnimationFrame(this.testInterval);
            this.testInterval = null;
        }
        
        this.updateVumeterManually(0);
        console.log('🎤 Test en temps réel terminé');
    }
    
    /**
     * Forcer l'activation d'AudioIN
     */
    forceAudioINActivation() {
        console.log('\n🔧 Forçage de l\'activation d\'AudioIN...');
        
        if (typeof AudioIN === 'undefined') {
            console.log('❌ AudioIN non disponible');
            return;
        }
        
        if (!AudioIN.audioActif_b) {
            console.log('🎤 Activation d\'AudioIN...');
            AudioIN.on();
            
            // Vérifier l'activation
            setTimeout(() => {
                console.log('✅ AudioIN activé:', AudioIN.audioActif_b);
                console.log('✅ Analyseur disponible:', !!AudioIN.analyserNode);
            }, 1000);
        } else {
            console.log('✅ AudioIN déjà actif');
        }
    }
    
    /**
     * Test complet avec activation forcée
     */
    async runCompleteTest() {
        console.log('🎤 Test complet du vu-mètre avec activation forcée...');
        
        // Forcer l'activation d'AudioIN
        this.forceAudioINActivation();
        
        // Attendre un peu
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Lancer le test complet
        await this.runVumeterTest();
    }
}

// Instance globale
const vumeterTest = new VumeterTest();

// Fonctions globales
window.testVumeter = function() {
    return vumeterTest.runVumeterTest();
};

window.testVumeterComplete = function() {
    return vumeterTest.runCompleteTest();
};

window.stopVumeterTest = function() {
    vumeterTest.stopRealTimeTest();
};

console.log('🎤 VumeterTest chargé');
console.log('Utilisez testVumeter() pour un test basique');
console.log('Utilisez testVumeterComplete() pour un test complet avec activation forcée');
console.log('Utilisez stopVumeterTest() pour arrêter les tests'); 