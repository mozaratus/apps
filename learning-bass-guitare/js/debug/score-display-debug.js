/**
 * Script de diagnostic pour le problème de décompte des notes
 * Vérifie pourquoi l'utilisateur ne voit que 7 évaluations au lieu de 8
 */

class ScoreDisplayDebug {
    constructor() {
        this.isActive = false;
        this.originalCompareAndScoreNote = null;
        this.originalUpdateAffScore = null;
        this.noteCounts = {
            processed: 0,
            correct: 0,
            incorrect: 0,
            displayed: 0
        };
    }

    start() {
        if (this.isActive) return;
        
        console.log('🔍 Démarrage diagnostic affichage score');
        this.isActive = true;
        
        // Intercepter compareAndScoreNote
        if (window.exerciseNoteDetection) {
            this.originalCompareAndScoreNote = window.exerciseNoteDetection.compareAndScoreNote.bind(window.exerciseNoteDetection);
            window.exerciseNoteDetection.compareAndScoreNote = this.interceptCompareAndScoreNote.bind(this);
        }
        
        // Intercepter updateAffScore
        if (typeof Ihm_score !== 'undefined' && Ihm_score.updateAffScore) {
            this.originalUpdateAffScore = Ihm_score.updateAffScore;
            Ihm_score.updateAffScore = this.interceptUpdateAffScore.bind(this);
        }
        
        // Surveiller les changements de JoueExo
        this.monitorJoueExoChanges();
        
        // Vérifier l'état initial
        this.checkInitialState();
    }

    stop() {
        if (!this.isActive) return;
        
        console.log('🛑 Arrêt diagnostic affichage score');
        this.isActive = false;
        
        // Restaurer les fonctions originales
        if (window.exerciseNoteDetection && this.originalCompareAndScoreNote) {
            window.exerciseNoteDetection.compareAndScoreNote = this.originalCompareAndScoreNote;
        }
        
        if (typeof Ihm_score !== 'undefined' && this.originalUpdateAffScore) {
            Ihm_score.updateAffScore = this.originalUpdateAffScore;
        }
    }

    interceptCompareAndScoreNote() {
        const self = this;
        const originalThis = window.exerciseNoteDetection;
        
        // Appeler la fonction originale
        this.originalCompareAndScoreNote.call(originalThis);
        
        // Analyser après l'appel
        this.noteCounts.processed++;
        
        // Vérifier si c'est la dernière note
        if (originalThis.currentNoteIndex >= originalThis.notesExpected.length) {
            console.log('🏁 DERNIÈRE NOTE DÉTECTÉE - Vérification finale:');
            this.performFinalCheck();
        }
    }

    interceptUpdateAffScore() {
        // Appeler la fonction originale
        this.originalUpdateAffScore();
        
        // Analyser l'affichage
        this.noteCounts.displayed++;
        
        const correctElement = document.querySelector('.scoreJoueur .notesBJ');
        const incorrectElement = document.querySelector('.scoreJoueur .notesMalJ');
        const totalElement = document.querySelector('.scoreJoueur .notesTAJ');
        
        // console.log(`📱 Affichage score mis à jour (${this.noteCounts.displayed}):`);
        // console.log(`   - Affiché: ${correctElement?.textContent || 'N/A'} OK, ${incorrectElement?.textContent || 'N/A'} KO, Total: ${totalElement?.textContent || 'N/A'}`);
        // console.log(`   - JoueExo: ${JoueExo?.notesBienJouees || 0} OK, ${JoueExo?.notesMalJouees || 0} KO, Total: ${JoueExo?.totalNotesAJouer || 0}`);
    }

    monitorJoueExoChanges() {
        if (typeof JoueExo === 'undefined') return;
        
        // Surveiller les changements de notesBienJouees
        let originalNotesBienJouees = JoueExo.notesBienJouees;
        let originalNotesMalJouees = JoueExo.notesMalJouees;
        
        setInterval(() => {
            if (typeof JoueExo === 'undefined') return;
            
            if (JoueExo.notesBienJouees !== originalNotesBienJouees) {
                // console.log(`🔄 JoueExo.notesBienJouees changé: ${originalNotesBienJouees} → ${JoueExo.notesBienJouees}`);
                originalNotesBienJouees = JoueExo.notesBienJouees;
            }
            
            if (JoueExo.notesMalJouees !== originalNotesMalJouees) {
                // console.log(`🔄 JoueExo.notesMalJouees changé: ${originalNotesMalJouees} → ${JoueExo.notesMalJouees}`);
                originalNotesMalJouees = JoueExo.notesMalJouees;
            }
        }, 100);
    }

    checkInitialState() {
        console.log('🔍 État initial:');
        console.log(`   - exerciseNoteDetection: ${window.exerciseNoteDetection ? 'Présent' : 'Absent'}`);
        console.log(`   - JoueExo: ${typeof JoueExo !== 'undefined' ? 'Présent' : 'Absent'}`);
        console.log(`   - Ihm_score: ${typeof Ihm_score !== 'undefined' ? 'Présent' : 'Absent'}`);
        
        if (window.exerciseNoteDetection) {
            console.log(`   - Notes attendues: ${window.exerciseNoteDetection.notesExpected?.length || 0}`);
            console.log(`   - Score interne: ${JSON.stringify(window.exerciseNoteDetection.score)}`);
        }
        
        if (typeof JoueExo !== 'undefined') {
            console.log(`   - JoueExo.score: ${JoueExo.notesBienJouees} OK, ${JoueExo.notesMalJouees} KO, Total: ${JoueExo.totalNotesAJouer}`);
        }
    }

    performFinalCheck() {
        console.log('🔍 VÉRIFICATION FINALE DU SCORE:');
        
        // Vérifier le score interne
        if (window.exerciseNoteDetection) {
            const internalScore = window.exerciseNoteDetection.score;
            console.log(`   - Score interne: ${internalScore.correct} OK + ${internalScore.incorrect} KO = ${internalScore.correct + internalScore.incorrect}/${internalScore.total}`);
            console.log(`   - currentNoteIndex: ${window.exerciseNoteDetection.currentNoteIndex}`);
            console.log(`   - notesExpected.length: ${window.exerciseNoteDetection.notesExpected.length}`);
            console.log(`   - resultsByIndex:`, window.exerciseNoteDetection.resultsByIndex);
        }
        
        // Vérifier JoueExo
        if (typeof JoueExo !== 'undefined') {
            const totalJoueExo = JoueExo.notesBienJouees + JoueExo.notesMalJouees;
            console.log(`   - JoueExo: ${JoueExo.notesBienJouees} OK + ${JoueExo.notesMalJouees} KO = ${totalJoueExo}/${JoueExo.totalNotesAJouer}`);
        }
        
        // Vérifier l'affichage
        const correctElement = document.querySelector('.scoreJoueur .notesBJ');
        const incorrectElement = document.querySelector('.scoreJoueur .notesMalJ');
        const totalElement = document.querySelector('.scoreJoueur .notesTAJ');
        
        if (correctElement && incorrectElement && totalElement) {
            const displayedCorrect = parseInt(correctElement.textContent) || 0;
            const displayedIncorrect = parseInt(incorrectElement.textContent) || 0;
            const displayedTotal = parseInt(totalElement.textContent) || 0;
            const totalDisplayed = displayedCorrect + displayedIncorrect;
            
            // console.log(`   - Affichage: ${displayedCorrect} OK + ${displayedIncorrect} KO = ${totalDisplayed}/${displayedTotal}`);
            
            // Identifier le problème
            if (totalDisplayed !== 8) {
                console.log(`❌ PROBLÈME IDENTIFIÉ: Affichage montre ${totalDisplayed} notes au lieu de 8`);
                
                if (typeof JoueExo !== 'undefined' && (JoueExo.notesBienJouees + JoueExo.notesMalJouees) === 8) {
                    console.log(`   - JoueExo a bien 8 notes, problème dans l'affichage`);
                    console.log(`   - Forcer la mise à jour de l'affichage...`);
                    if (typeof Ihm_score !== 'undefined' && typeof Ihm_score.updateAffScore === 'function') {
                        Ihm_score.updateAffScore();
                        console.log(`   - Affichage mis à jour`);
                    }
                } else if (window.exerciseNoteDetection && (window.exerciseNoteDetection.score.correct + window.exerciseNoteDetection.score.incorrect) === 8) {
                    console.log(`   - Score interne a bien 8 notes, problème dans JoueExo`);
                    console.log(`   - Synchroniser JoueExo avec le score interne...`);
                    if (typeof JoueExo !== 'undefined') {
                        JoueExo.notesBienJouees = window.exerciseNoteDetection.score.correct;
                        JoueExo.notesMalJouees = window.exerciseNoteDetection.score.incorrect;
                        JoueExo.totalNotesAJouer = window.exerciseNoteDetection.score.total;
                        console.log(`   - JoueExo synchronisé`);
                    }
                } else {
                    console.log(`   - Problème dans le traitement des notes`);
                    console.log(`   - Vérifier si toutes les notes ont été traitées...`);
                    
                    // Vérifier si toutes les notes ont été traitées
                    if (window.exerciseNoteDetection) {
                        const processedCount = Object.keys(window.exerciseNoteDetection.resultsByIndex).length;
                        console.log(`   - Notes traitées: ${processedCount}/${window.exerciseNoteDetection.notesExpected.length}`);
                        
                        if (processedCount < window.exerciseNoteDetection.notesExpected.length) {
                            console.log(`   - MANQUE ${window.exerciseNoteDetection.notesExpected.length - processedCount} NOTES`);
                            console.log(`   - Indices manquants:`, 
                                Array.from({length: window.exerciseNoteDetection.notesExpected.length}, (_, i) => i)
                                    .filter(i => window.exerciseNoteDetection.resultsByIndex[i] === undefined)
                            );
                        }
                    }
                }
            } else {
                console.log(`✅ Affichage correct: 8 notes affichées`);
            }
        }
    }
}

// Instance globale
const scoreDisplayDebug = new ScoreDisplayDebug();

// Fonctions globales
window.scoreDisplayDebug = scoreDisplayDebug;

/**
 * Démarrer le diagnostic
 */
function startScoreDisplayDebug() {
    scoreDisplayDebug.start();
}

/**
 * Arrêter le diagnostic
 */
function stopScoreDisplayDebug() {
    scoreDisplayDebug.stop();
}

console.log('🔍 ScoreDisplayDebug chargé - Utilisez startScoreDisplayDebug() pour diagnostiquer le problème de décompte');
