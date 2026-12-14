/**
 * Debug Structure Exercice - Analyse de la structure de l'exercice
 * 
 * Ce script va analyser la structure de l'exercice pour comprendre
 * pourquoi la modal affiche "3 OK et 1 KO / 8" au lieu du score réel
 */

class ExerciseStructureDebug {
    constructor() {
        this.isActive = false;
        this.analysisResults = {};
    }

    start() {
        if (this.isActive) return;
        
        console.log('🔍 === DÉBUT ANALYSE STRUCTURE EXERCICE ===');
        this.isActive = true;
        
        this.analyzeExerciseStructure();
        this.analyzeScoreCalculation();
        this.analyzeModalDisplay();
        
        console.log('✅ Analyse structure exercice terminée');
    }

    analyzeExerciseStructure() {
        console.log('📋 === ANALYSE STRUCTURE EXERCICE ===');
        
        if (typeof JoueExo === 'undefined') {
            console.log('❌ JoueExo non disponible');
            return;
        }

        // Analyser la structure de l'exercice
        const exoData = {
            numExo: JoueExo.numExo,
            nbRepeat: JoueExo.nbRepeat,
            countRepeat: JoueExo.countRepeat,
            totalNotesAccExo: JoueExo.totalNotesAccExo,
            totalNotesAJouer: JoueExo.totalNotesAJouer,
            notesBienJouees: JoueExo.notesBienJouees,
            notesMalJouees: JoueExo.notesMalJouees
        };

        console.log('📊 Données JoueExo:', exoData);

        // Analyser exoAccENCours_arr
        if (JoueExo.exoAccENCours_arr && JoueExo.exoAccENCours_arr[JoueExo.numExo]) {
            const exoNotes = JoueExo.exoAccENCours_arr[JoueExo.numExo];
            console.log(`📝 Exercice ${JoueExo.numExo}: ${exoNotes.length} notes`);
            
            exoNotes.forEach((note, index) => {
                console.log(`   Note ${index}: ${note.note} (fret: ${note.fret}, corde: ${note.corde})`);
            });

            // Calculer le total attendu
            const expectedTotal = exoNotes.length * JoueExo.nbRepeat;
            console.log(`🎯 Total attendu: ${exoNotes.length} notes × ${JoueExo.nbRepeat} répétitions = ${expectedTotal}`);
            
            this.analysisResults.exerciseStructure = {
                notesInSequence: exoNotes.length,
                nbRepeat: JoueExo.nbRepeat,
                expectedTotal: expectedTotal,
                actualTotal: JoueExo.totalNotesAJouer
            };
        } else {
            console.log('❌ exoAccENCours_arr non disponible');
        }

        // Analyser Ihm_exo
        if (typeof Ihm_exo !== 'undefined') {
            const ihmData = {
                noteEncours: Ihm_exo.noteEncours,
                bassPartoche_idx: Ihm_exo.bassPartoche_idx,
                pointeurPartoche_idx: Ihm_exo.pointeurPartoche_idx
            };
            console.log('📊 Données Ihm_exo:', ihmData);
        }
    }

    analyzeScoreCalculation() {
        console.log('📊 === ANALYSE CALCUL SCORE ===');
        
        if (typeof JoueExo === 'undefined') {
            console.log('❌ JoueExo non disponible');
            return;
        }

        // Analyser les scores actuels
        const currentScores = {
            notesBienJouees: JoueExo.notesBienJouees,
            notesMalJouees: JoueExo.notesMalJouees,
            totalNotesAJouer: JoueExo.totalNotesAJouer,
            totalProcessed: JoueExo.notesBienJouees + JoueExo.notesMalJouees
        };

        console.log('📊 Scores actuels:', currentScores);

        // Analyser exerciseNoteDetection si disponible
        if (typeof window.exerciseNoteDetection !== 'undefined') {
            const detectionData = {
                isActive: window.exerciseNoteDetection.isActive,
                hasStarted: window.exerciseNoteDetection.hasStarted,
                currentNoteIndex: window.exerciseNoteDetection.currentNoteIndex,
                score: window.exerciseNoteDetection.score,
                resultsByIndex: window.exerciseNoteDetection.resultsByIndex,
                notesExpected: window.exerciseNoteDetection.notesExpected,
                completeSequence: window.exerciseNoteDetection.completeSequence
            };

            console.log('📊 Données exerciseNoteDetection:', detectionData);

            // Analyser resultsByIndex
            if (detectionData.resultsByIndex) {
                console.log('📋 Analyse resultsByIndex:');
                Object.keys(detectionData.resultsByIndex).forEach(index => {
                    const result = detectionData.resultsByIndex[index];
                    const expectedNote = detectionData.notesExpected ? detectionData.notesExpected[index] : 'N/A';
                    console.log(`   Index ${index}: ${result ? 'OK' : 'KO'} (attendu: ${expectedNote})`);
                });
            }

            this.analysisResults.scoreCalculation = {
                detectionScores: detectionData.score,
                resultsByIndex: detectionData.resultsByIndex,
                currentNoteIndex: detectionData.currentNoteIndex
            };
        } else {
            console.log('⚠️ exerciseNoteDetection non disponible');
        }

        // Vérifier la cohérence
        const joueExoTotal = JoueExo.notesBienJouees + JoueExo.notesMalJouees;
        const expectedTotal = JoueExo.totalNotesAJouer;
        
        console.log(`🔍 Cohérence: ${joueExoTotal}/${expectedTotal} notes traitées`);
        
        if (joueExoTotal !== expectedTotal) {
            console.log(`⚠️ INCOHÉRENCE: ${joueExoTotal} notes traitées mais ${expectedTotal} attendues`);
        }
    }

    analyzeModalDisplay() {
        console.log('🎯 === ANALYSE AFFICHAGE MODAL ===');
        
        // Analyser la modal actuelle
        const modalResult = document.querySelector(".modalWin_div .result");
        if (modalResult) {
            const modalContent = modalResult.innerHTML;
            console.log('📱 Contenu modal:', modalContent);
            
            // Extraire les scores de la modal
            const okMatch = modalContent.match(/notesBJ[^>]*>([^<]+)/);
            const koMatch = modalContent.match(/notesMalJ[^>]*>([^<]+)/);
            
            if (okMatch && koMatch) {
                const modalOK = parseInt(okMatch[1]) || 0;
                const modalKO = parseInt(koMatch[1]) || 0;
                
                console.log(`📊 Scores modal: ${modalOK} OK, ${modalKO} KO`);
                
                // Comparer avec JoueExo
                if (typeof JoueExo !== 'undefined') {
                    const joueExoOK = JoueExo.notesBienJouees;
                    const joueExoKO = JoueExo.notesMalJouees;
                    
                    console.log(`📊 Scores JoueExo: ${joueExoOK} OK, ${joueExoKO} KO`);
                    
                    if (modalOK !== joueExoOK || modalKO !== joueExoKO) {
                        console.log(`❌ INCOHÉRENCE MODAL: Modal (${modalOK}/${modalKO}) ≠ JoueExo (${joueExoOK}/${joueExoKO})`);
                    } else {
                        console.log('✅ Modal cohérente avec JoueExo');
                    }
                }
            }
        } else {
            console.log('⚠️ Modal non trouvée');
        }

        // Analyser Ihm_score
        if (typeof Ihm_score !== 'undefined') {
            console.log('📊 Ihm_score disponible');
            
            // Vérifier les spans de score
            const noteBJSpan = document.querySelector('.scoreJoueur .notesBJ');
            const noteMalSpan = document.querySelector('.scoreJoueur .notesMalJ');
            
            if (noteBJSpan && noteMalSpan) {
                const spanOK = parseInt(noteBJSpan.textContent) || 0;
                const spanKO = parseInt(noteMalSpan.textContent) || 0;
                
                console.log(`📊 Spans score: ${spanOK} OK, ${spanKO} KO`);
            }
        }
    }

    generateReport() {
        console.log('📋 === RAPPORT D\'ANALYSE ===');
        
        const report = {
            timestamp: new Date().toISOString(),
            exerciseStructure: this.analysisResults.exerciseStructure,
            scoreCalculation: this.analysisResults.scoreCalculation,
            summary: this.generateSummary()
        };

        console.log('📄 Rapport complet:', report);
        return report;
    }

    generateSummary() {
        const summary = {
            problem: 'Modal affiche "3 OK et 1 KO / 8" au lieu du score réel',
            possibleCauses: []
        };

        // Analyser les causes possibles
        if (this.analysisResults.exerciseStructure) {
            const structure = this.analysisResults.exerciseStructure;
            
            if (structure.expectedTotal !== structure.actualTotal) {
                summary.possibleCauses.push(`Incohérence total: attendu ${structure.expectedTotal}, réel ${structure.actualTotal}`);
            }
            
            if (structure.notesInSequence === 4 && structure.nbRepeat === 2) {
                summary.possibleCauses.push('Exercice avec 4 notes × 2 répétitions = 8 total, mais seulement 4 notes traitées');
            }
        }

        if (this.analysisResults.scoreCalculation) {
            const calc = this.analysisResults.scoreCalculation;
            
            if (calc.currentNoteIndex !== undefined && calc.currentNoteIndex < 8) {
                summary.possibleCauses.push(`Progression incomplète: currentNoteIndex = ${calc.currentNoteIndex} < 8`);
            }
            
            if (calc.resultsByIndex) {
                const processedCount = Object.keys(calc.resultsByIndex).length;
                if (processedCount < 8) {
                    summary.possibleCauses.push(`Notes traitées: ${processedCount}/8`);
                }
            }
        }

        return summary;
    }

    // Méthode pour forcer la mise à jour de la modal
    forceModalUpdate() {
        console.log('🔄 Forçage mise à jour modal');
        
        if (typeof Ihm_score !== 'undefined' && typeof Ihm_score.updateScore === 'function') {
            Ihm_score.updateScore();
            console.log('✅ Modal mise à jour via Ihm_score.updateScore()');
        } else {
            console.log('❌ Ihm_score.updateScore() non disponible');
        }
    }

    // Méthode pour simuler l'affichage de la modal
    simulateModalDisplay() {
        console.log('🎯 Simulation affichage modal');
        
        if (typeof Ihm_glob !== 'undefined' && typeof Ihm_glob.result_Show === 'function') {
            const finalScores = {
                notesBienJouees: JoueExo?.notesBienJouees || 0,
                notesMalJouees: JoueExo?.notesMalJouees || 0,
                totalNotesAJouer: JoueExo?.totalNotesAJouer || 0
            };
            
            console.log('📊 Scores passés à la modal:', finalScores);
            Ihm_glob.result_Show(finalScores);
        } else {
            console.log('❌ Ihm_glob.result_Show() non disponible');
        }
    }
}

// Instance globale
window.exerciseStructureDebug = new ExerciseStructureDebug();

// Commandes de debug disponibles dans la console
window.debugExerciseStructure = {
    start: () => window.exerciseStructureDebug.start(),
    report: () => window.exerciseStructureDebug.generateReport(),
    forceUpdate: () => window.exerciseStructureDebug.forceModalUpdate(),
    simulateModal: () => window.exerciseStructureDebug.simulateModalDisplay()
};

console.log('🔧 Debug Structure Exercice chargé. Utilisez:');
console.log('   debugExerciseStructure.start() - Analyser la structure');
console.log('   debugExerciseStructure.report() - Générer un rapport');
console.log('   debugExerciseStructure.forceUpdate() - Forcer mise à jour modal');
console.log('   debugExerciseStructure.simulateModal() - Simuler affichage modal');

