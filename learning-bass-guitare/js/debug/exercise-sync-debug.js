/**
 * DEBUG - Problème de synchronisation des notes
 * =============================================
 * 
 * Script pour diagnostiquer pourquoi les notes ne sont pas détectées
 * et pourquoi il y a un problème de timing
 */

class ExerciseSyncDebug {
    constructor() {
        this.isActive = false;
        this.debugLog = [];
        this.audioContext = null;
        this.analyser = null;
        this.microphone = null;
        this.isListening = false;
    }
    
    /**
     * Initialiser le debug
     */
    init() {
        console.log('🔍 DEBUG - Initialisation du diagnostic de synchronisation');
        
        // Vérifier les composants critiques
        this.checkCriticalComponents();
        
        // Surveiller les événements d'exercice
        this.monitorExerciseEvents();
        
        // Surveiller l'audio
        this.monitorAudio();
        
        console.log('✅ DEBUG - Diagnostic de synchronisation initialisé');
    }
    
    /**
     * Vérifier les composants critiques
     */
    checkCriticalComponents() {
        console.log('🔍 Vérification des composants critiques...');
        
        // Vérifier AudioManager
        if (window.AudioManager) {
            console.log('✅ AudioManager disponible');
            console.log('📊 AudioManager état:', {
                isInitialized: window.AudioManager.isInitialized,
                hasMicrophone: !!window.AudioManager.microphone,
                hasAnalyser: !!window.AudioManager.analyser,
                sampleRate: window.AudioManager.audioContext?.sampleRate
            });
        } else {
            console.error('❌ AudioManager non disponible');
        }
        
        // Vérifier ExerciseNoteDetection
        if (window.exerciseNoteDetection) {
            console.log('✅ ExerciseNoteDetection disponible');
            console.log('📊 ExerciseNoteDetection état:', {
                isActive: window.exerciseNoteDetection.isActive,
                currentNoteIndex: window.exerciseNoteDetection.currentNoteIndex,
                notesExpected: window.exerciseNoteDetection.notesExpected,
                timingMode: window.exerciseNoteDetection.timingMode
            });
        } else {
            console.error('❌ ExerciseNoteDetection non disponible');
        }
        
        // Vérifier AudioIN
        if (typeof AudioIN !== 'undefined') {
            console.log('✅ AudioIN disponible');
            console.log('📊 AudioIN état:', {
                audioActif_b: AudioIN.audioActif_b,
                ok_b: AudioIN.ok_b,
                freq_actu: AudioIN.freq_actu,
                analyserNode: !!AudioIN.analyserNode
            });
            
            // Vérifier si AudioIN est actif et a des données
            if (AudioIN.audioActif_b && AudioIN.freq_actu) {
                console.log('🎵 AudioIN actif avec fréquence:', AudioIN.freq_actu);
            } else if (AudioIN.audioActif_b) {
                console.log('⚠️ AudioIN actif mais pas de fréquence détectée');
            } else {
                console.log('⚠️ AudioIN inactif');
            }
        } else {
            console.error('❌ AudioIN non disponible');
        }
    }
    
    /**
     * Surveiller les événements d'exercice
     */
    monitorExerciseEvents() {
        const self = this; // Référence à l'instance ExerciseSyncDebug
        
        // Intercepter les appels à startExerciseNoteDetection
        const originalStart = window.startExerciseNoteDetection;
        if (originalStart) {
            window.startExerciseNoteDetection = (exerciseData) => {
                console.log('🎯 DEBUG - startExerciseNoteDetection appelé avec:', exerciseData);
                self.isActive = true;
                self.debugLog.push({
                    timestamp: Date.now(),
                    event: 'startExerciseNoteDetection',
                    data: exerciseData
                });
                return originalStart(exerciseData);
            };
        }
        
        // Intercepter les appels à updateFrequencyDisplay
        if (window.exerciseNoteDetection && window.exerciseNoteDetection.updateFrequencyDisplay) {
            const originalUpdate = window.exerciseNoteDetection.updateFrequencyDisplay;
            window.exerciseNoteDetection.updateFrequencyDisplay = (frequency, expectedNote) => {
                // console.log('🎵 DEBUG - updateFrequencyDisplay appelé:', { frequency, expectedNote });
                self.debugLog.push({
                    timestamp: Date.now(),
                    event: 'updateFrequencyDisplay',
                    frequency,
                    expectedNote
                });
                return originalUpdate.call(window.exerciseNoteDetection, frequency, expectedNote);
            };
        }
        
        // Intercepter les appels à compareAndScoreNote
        if (window.exerciseNoteDetection && window.exerciseNoteDetection.compareAndScoreNote) {
            const originalCompare = window.exerciseNoteDetection.compareAndScoreNote;
            window.exerciseNoteDetection.compareAndScoreNote = function() {
                console.log('🔍 DEBUG - compareAndScoreNote appelé');
                console.log('📊 État actuel:', {
                    currentNoteIndex: this.currentNoteIndex,
                    detectedNotesInWindow: this.detectedNotesInWindow,
                    notesExpected: this.notesExpected
                });
                self.debugLog.push({
                    timestamp: Date.now(),
                    event: 'compareAndScoreNote',
                    currentNoteIndex: this.currentNoteIndex,
                    detectedNotesCount: this.detectedNotesInWindow.length
                });
                // La fonction originale ne retourne rien, donc on ne retourne rien non plus
                originalCompare.call(this);
            };
        }
    }
    
    /**
     * Surveiller l'audio
     */
    monitorAudio() {
        // Vérifier si l'audio fonctionne
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            console.log('✅ getUserMedia disponible');
            
            // Tester l'accès au microphone
            navigator.mediaDevices.getUserMedia({ audio: true })
                .then(stream => {
                    console.log('✅ Accès microphone accordé');
                    this.testAudioProcessing(stream);
                })
                .catch(error => {
                    console.error('❌ Erreur accès microphone:', error);
                });
        } else {
            console.error('❌ getUserMedia non disponible');
        }
        
        // Monitoring en temps réel d'AudioIN
        this.startAudioINMonitoring();
    }
    
    /**
     * Monitoring en temps réel d'AudioIN
     */
    startAudioINMonitoring() {
        const self = this;
        const monitorInterval = setInterval(() => {
            if (!self.isActive) {
                clearInterval(monitorInterval);
                return;
            }
            
            if (typeof AudioIN !== 'undefined' && AudioIN.audioActif_b) {
                if (AudioIN.freq_actu && AudioIN.freq_actu.freq > 0) {
                    console.log('🎵 AudioIN - Fréquence détectée:', AudioIN.freq_actu);
                }
            }
        }, 100); // Vérifier toutes les 100ms
        
        // Arrêter le monitoring après 30 secondes
        setTimeout(() => {
            clearInterval(monitorInterval);
        }, 30000);
    }
    
    /**
     * Tester le traitement audio
     */
    testAudioProcessing(stream) {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.microphone = this.audioContext.createMediaStreamSource(stream);
            
            this.microphone.connect(this.analyser);
            this.analyser.fftSize = 2048;
            
            console.log('✅ Contexte audio créé pour test');
            console.log('📊 Paramètres audio:', {
                sampleRate: this.audioContext.sampleRate,
                fftSize: this.analyser.fftSize,
                frequencyBinCount: this.analyser.frequencyBinCount
            });
            
            // Démarrer l'analyse en temps réel
            this.startRealTimeAnalysis();
            
        } catch (error) {
            console.error('❌ Erreur création contexte audio:', error);
        }
    }
    
    /**
     * Démarrer l'analyse en temps réel
     */
    startRealTimeAnalysis() {
        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        
        const analyze = () => {
            if (!this.isListening) return;
            
            this.analyser.getByteFrequencyData(dataArray);
            
            // Calculer l'amplitude moyenne
            let sum = 0;
            for (let i = 0; i < bufferLength; i++) {
                sum += dataArray[i];
            }
            const average = sum / bufferLength;
            
            // Détecter si il y a du son (LOGS SUPPRIMÉS POUR PERFORMANCE)
            if (average > 10) {
                // console.log('🎵 DEBUG - Son détecté, amplitude:', average);
                
                // Trouver la fréquence dominante
                const dominantFreq = this.findDominantFrequency(dataArray);
                if (dominantFreq > 0) {
                    // console.log('🎵 DEBUG - Fréquence dominante:', dominantFreq, 'Hz');
                }
            }
            
            requestAnimationFrame(analyze);
        };
        
        this.isListening = true;
        analyze();
    }
    
    /**
     * Trouver la fréquence dominante
     */
    findDominantFrequency(dataArray) {
        let maxIndex = 0;
        let maxValue = 0;
        
        for (let i = 0; i < dataArray.length; i++) {
            if (dataArray[i] > maxValue) {
                maxValue = dataArray[i];
                maxIndex = i;
            }
        }
        
        // Convertir l'index en fréquence
        const frequency = maxIndex * this.audioContext.sampleRate / (this.analyser.fftSize * 2);
        return frequency;
    }
    
    /**
     * Arrêter le debug
     */
    stop() {
        this.isListening = false;
        this.isActive = false;
        
        if (this.audioContext) {
            this.audioContext.close();
        }
        
        console.log('🛑 DEBUG - Diagnostic arrêté');
        console.log('📊 Log complet:', this.debugLog);
    }
    
    /**
     * Générer un rapport de diagnostic
     */
    generateReport() {
        const report = {
            timestamp: Date.now(),
            isActive: this.isActive,
            audioContext: !!this.audioContext,
            analyser: !!this.analyser,
            microphone: !!this.microphone,
            debugLog: this.debugLog,
            components: {
                audioManager: !!window.AudioManager,
                exerciseNoteDetection: !!window.exerciseNoteDetection,
                audioIN: !!window.AudioIN
            }
        };
        
        console.log('📊 RAPPORT DE DIAGNOSTIC');
        console.log('========================');
        console.log(JSON.stringify(report, null, 2));
        
        return report;
    }
}

// Initialiser le debug
const exerciseSyncDebug = new ExerciseSyncDebug();

// Exposer globalement
window.exerciseSyncDebug = exerciseSyncDebug;

// Auto-initialisation
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        exerciseSyncDebug.init();
    }, 2000);
});

console.log('🔍 Script de debug de synchronisation des exercices chargé');
