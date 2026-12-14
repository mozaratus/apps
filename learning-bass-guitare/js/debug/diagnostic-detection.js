/**
 * Script de diagnostic pour la détection de notes
 */

class DetectionDiagnostic {
    constructor() {
        this.diagnosticResults = [];
    }

    /**
     * Diagnostiquer l'état de la détection
     */
    diagnoseDetectionState() {
        console.log('🔍 Démarrage du diagnostic de détection...');
        
        const results = {
            timestamp: new Date().toISOString(),
            exerciseNoteDetection: this.checkExerciseNoteDetection(),
            ihm_exo: this.checkIhmExo(),
            joueExo: this.checkJoueExo(),
            audioIN: this.checkAudioIN(),
            metronome: this.checkMetronome(),
            recommendations: []
        };
        
        // Analyser les résultats et générer des recommandations
        this.analyzeResults(results);
        
        this.diagnosticResults.push(results);
        return results;
    }

    /**
     * Vérifier l'état de ExerciseNoteDetection
     */
    checkExerciseNoteDetection() {
        const detection = window.exerciseNoteDetection;
        
        if (!detection) {
            return {
                available: false,
                error: 'ExerciseNoteDetection non disponible'
            };
        }

        return {
            available: true,
            isActive: detection.isActive,
            hasStarted: detection.hasStarted,
            currentNoteIndex: detection.currentNoteIndex,
            notesExpected: detection.notesExpected ? detection.notesExpected.length : 0,
            completeSequence: detection.completeSequence ? detection.completeSequence.length : 0,
            score: detection.score,
            exerciseStartTime: detection.exerciseStartTime,
            beatMs: detection.beatMs,
            timingMode: detection.timingMode
        };
    }

    /**
     * Vérifier l'état de Ihm_exo
     */
    checkIhmExo() {
        if (typeof Ihm_exo === 'undefined') {
            return {
                available: false,
                error: 'Ihm_exo non disponible'
            };
        }

        return {
            available: true,
            noteEncours: Ihm_exo.noteEncours,
            exerciseStartTime: Ihm_exo.exerciseStartTime,
            bassPartoche_idx: Ihm_exo.bassPartoche_idx,
            pointeurPartoche_idx: Ihm_exo.pointeurPartoche_idx,
            timerMetroId: Ihm_exo.timerMetroId ? 'actif' : 'inactif'
        };
    }

    /**
     * Vérifier l'état de JoueExo
     */
    checkJoueExo() {
        if (typeof JoueExo === 'undefined') {
            return {
                available: false,
                error: 'JoueExo non disponible'
            };
        }

        return {
            available: true,
            play_b: JoueExo.play_b,
            notesBienJouees: JoueExo.notesBienJouees,
            notesMalJouees: JoueExo.notesMalJouees,
            totalNotesAJouer: JoueExo.totalNotesAJouer,
            accEnCoursDeLecture: JoueExo.accEnCoursDeLecture,
            countRepeat: JoueExo.countRepeat,
            nbRepeat: JoueExo.nbRepeat,
            speedBpm: JoueExo.speedBpm,
            numExo: JoueExo.numExo,
            exoAccENCours_arr: JoueExo.exoAccENCours_arr ? JoueExo.exoAccENCours_arr.length : 0
        };
    }

    /**
     * Vérifier l'état d'AudioIN
     */
    checkAudioIN() {
        if (typeof AudioIN === 'undefined') {
            return {
                available: false,
                error: 'AudioIN non disponible'
            };
        }

        return {
            available: true,
            audioActif_b: AudioIN.audioActif_b,
            freq_actu: AudioIN.freq_actu ? {
                freq: AudioIN.freq_actu.freq,
                amplitude: AudioIN.freq_actu.amplitude
            } : null,
            analyserNode: !!AudioIN.analyserNode
        };
    }

    /**
     * Vérifier l'état du métronome
     */
    checkMetronome() {
        const metronomeState = {
            ihm_exo_timer: typeof Ihm_exo !== 'undefined' && Ihm_exo.timerMetroId ? 'actif' : 'inactif',
            partoche_timer: typeof Partoche !== 'undefined' && Partoche.timerMetroId ? 'actif' : 'inactif',
            decompte: typeof Decompte !== 'undefined' ? {
                pos: Decompte.pos,
                tempsDecompte: Decompte.tempsDecompte
            } : null
        };

        return metronomeState;
    }

    /**
     * Analyser les résultats et générer des recommandations
     */
    analyzeResults(results) {
        const recommendations = [];

        // Vérifier si ExerciseNoteDetection est actif
        if (results.exerciseNoteDetection.available && !results.exerciseNoteDetection.isActive) {
            recommendations.push({
                type: 'error',
                message: 'ExerciseNoteDetection n\'est pas actif',
                action: 'Vérifier que startExerciseNoteDetection() a été appelé'
            });
        }

        // Vérifier si JoueExo.play_b est true
        if (results.joueExo.available && !results.joueExo.play_b) {
            recommendations.push({
                type: 'warning',
                message: 'JoueExo.play_b est false',
                action: 'L\'exercice n\'est pas en cours de lecture'
            });
        }

        // Vérifier si AudioIN est actif
        if (results.audioIN.available && !results.audioIN.audioActif_b) {
            recommendations.push({
                type: 'error',
                message: 'AudioIN n\'est pas actif',
                action: 'Activer le microphone'
            });
        }

        // Vérifier si les timers métronome sont actifs
        if (results.metronome.ihm_exo_timer === 'actif' || results.metronome.partoche_timer === 'actif') {
            recommendations.push({
                type: 'info',
                message: 'Timers métronome actifs',
                action: 'Normal si l\'exercice est en cours'
            });
        }

        // Vérifier la cohérence des données
        if (results.exerciseNoteDetection.available && results.joueExo.available) {
            const expectedNotes = results.exerciseNoteDetection.notesExpected;
            const totalNotes = results.joueExo.totalNotesAJouer;
            
            if (expectedNotes !== totalNotes) {
                recommendations.push({
                    type: 'warning',
                    message: `Incohérence dans le nombre de notes: ${expectedNotes} vs ${totalNotes}`,
                    action: 'Vérifier la configuration de l\'exercice'
                });
            }
        }

        results.recommendations = recommendations;
    }

    /**
     * Afficher le diagnostic dans la console
     */
    displayDiagnostic(results) {
        console.log('🔍 === DIAGNOSTIC DÉTECTION DE NOTES ===');
        console.log('📅 Timestamp:', results.timestamp);
        
        console.log('\n🎯 ExerciseNoteDetection:');
        if (results.exerciseNoteDetection.available) {
            console.log('  ✅ Disponible');
            console.log('  - isActive:', results.exerciseNoteDetection.isActive);
            console.log('  - hasStarted:', results.exerciseNoteDetection.hasStarted);
            console.log('  - currentNoteIndex:', results.exerciseNoteDetection.currentNoteIndex);
            console.log('  - notesExpected:', results.exerciseNoteDetection.notesExpected);
            console.log('  - completeSequence:', results.exerciseNoteDetection.completeSequence);
            console.log('  - score:', results.exerciseNoteDetection.score);
        } else {
            console.log('  ❌ Non disponible:', results.exerciseNoteDetection.error);
        }

        console.log('\n🎵 JoueExo:');
        if (results.joueExo.available) {
            console.log('  ✅ Disponible');
            console.log('  - play_b:', results.joueExo.play_b);
            console.log('  - notesBienJouees:', results.joueExo.notesBienJouees);
            console.log('  - notesMalJouees:', results.joueExo.notesMalJouees);
            console.log('  - totalNotesAJouer:', results.joueExo.totalNotesAJouer);
            console.log('  - nbRepeat:', results.joueExo.nbRepeat);
            console.log('  - speedBpm:', results.joueExo.speedBpm);
        } else {
            console.log('  ❌ Non disponible:', results.joueExo.error);
        }

        console.log('\n🎤 AudioIN:');
        if (results.audioIN.available) {
            console.log('  ✅ Disponible');
            console.log('  - audioActif_b:', results.audioIN.audioActif_b);
            console.log('  - freq_actu:', results.audioIN.freq_actu);
            console.log('  - analyserNode:', results.audioIN.analyserNode);
        } else {
            console.log('  ❌ Non disponible:', results.audioIN.error);
        }

        console.log('\n⏰ Métronome:');
        console.log('  - Ihm_exo timer:', results.metronome.ihm_exo_timer);
        console.log('  - Partoche timer:', results.metronome.partoche_timer);
        console.log('  - Décompte:', results.metronome.decompte);

        if (results.recommendations.length > 0) {
            console.log('\n💡 Recommandations:');
            results.recommendations.forEach((rec, index) => {
                const icon = rec.type === 'error' ? '❌' : rec.type === 'warning' ? '⚠️' : 'ℹ️';
                console.log(`  ${index + 1}. ${icon} ${rec.message}`);
                console.log(`     Action: ${rec.action}`);
            });
        }

        console.log('\n🔍 === FIN DIAGNOSTIC ===');
    }

    /**
     * Exécuter le diagnostic complet
     */
    runDiagnostic() {
        const results = this.diagnoseDetectionState();
        this.displayDiagnostic(results);
        return results;
    }

    /**
     * Surveiller l'état en continu
     */
    startMonitoring(intervalMs = 2000) {
        console.log(`🔍 Démarrage surveillance continue (intervalle: ${intervalMs}ms)`);
        
        this.monitoringInterval = setInterval(() => {
            const results = this.diagnoseDetectionState();
            
            // Afficher seulement les changements importants
            const lastResults = this.diagnosticResults[this.diagnosticResults.length - 2];
            if (lastResults) {
                const changes = this.detectChanges(lastResults, results);
                if (changes.length > 0) {
                    console.log('🔄 Changements détectés:', changes);
                }
            }
        }, intervalMs);
        
        return this.monitoringInterval;
    }

    /**
     * Arrêter la surveillance
     */
    stopMonitoring() {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = null;
            console.log('⏹️ Surveillance arrêtée');
        }
    }

    /**
     * Détecter les changements entre deux diagnostics
     */
    detectChanges(previous, current) {
        const changes = [];
        
        // Comparer isActive
        if (previous.exerciseNoteDetection.isActive !== current.exerciseNoteDetection.isActive) {
            changes.push(`isActive: ${previous.exerciseNoteDetection.isActive} → ${current.exerciseNoteDetection.isActive}`);
        }
        
        // Comparer play_b
        if (previous.joueExo.play_b !== current.joueExo.play_b) {
            changes.push(`play_b: ${previous.joueExo.play_b} → ${current.joueExo.play_b}`);
        }
        
        // Comparer currentNoteIndex
        if (previous.exerciseNoteDetection.currentNoteIndex !== current.exerciseNoteDetection.currentNoteIndex) {
            changes.push(`currentNoteIndex: ${previous.exerciseNoteDetection.currentNoteIndex} → ${current.exerciseNoteDetection.currentNoteIndex}`);
        }
        
        return changes;
    }
}

// Fonctions globales
window.detectionDiagnostic = new DetectionDiagnostic();

/**
 * Fonction globale pour exécuter le diagnostic
 */
function runDetectionDiagnostic() {
    return window.detectionDiagnostic.runDiagnostic();
}

/**
 * Fonction globale pour démarrer la surveillance
 */
function startDetectionMonitoring(intervalMs = 2000) {
    return window.detectionDiagnostic.startMonitoring(intervalMs);
}

/**
 * Fonction globale pour arrêter la surveillance
 */
function stopDetectionMonitoring() {
    return window.detectionDiagnostic.stopMonitoring();
}

// Export des fonctions
window.runDetectionDiagnostic = runDetectionDiagnostic;
window.startDetectionMonitoring = startDetectionMonitoring;
window.stopDetectionMonitoring = stopDetectionMonitoring;

console.log('🔍 Diagnostic de détection disponible. Utilisez runDetectionDiagnostic() pour diagnostiquer.');
