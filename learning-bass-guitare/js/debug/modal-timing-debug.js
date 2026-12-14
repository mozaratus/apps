/**
 * Script de diagnostic pour analyser le timing entre l'affichage de la modale
 * et la comptabilisation du dernier score
 */

class ModalTimingDebug {
    constructor() {
        this.isActive = false;
        this.originalResultShow = null;
        this.originalStop = null;
        this.originalCompareAndScoreNote = null;
        this.lastScoreUpdate = null;
        this.modalShown = false;
    }

    start() {
        if (this.isActive) return;
        
        console.log('🔍 Démarrage diagnostic timing modal');
        this.isActive = true;
        this.modalShown = false;
        
        // Intercepter result_Show
        if (typeof Ihm_glob !== 'undefined' && Ihm_glob.result_Show) {
            this.originalResultShow = Ihm_glob.result_Show;
            Ihm_glob.result_Show = this.interceptResultShow.bind(this);
        }
        
        // Intercepter JoueExo.stop
        if (typeof JoueExo !== 'undefined' && JoueExo.stop) {
            this.originalStop = JoueExo.stop;
            JoueExo.stop = this.interceptStop.bind(this);
        }
        
        // Intercepter compareAndScoreNote
        if (window.exerciseNoteDetection) {
            this.originalCompareAndScoreNote = window.exerciseNoteDetection.compareAndScoreNote.bind(window.exerciseNoteDetection);
            window.exerciseNoteDetection.compareAndScoreNote = this.interceptCompareAndScoreNote.bind(this);
        }
        
        // Surveiller les changements de score
        this.monitorScoreChanges();
    }

    stop() {
        if (!this.isActive) return;
        
        console.log('🛑 Arrêt diagnostic timing modal');
        this.isActive = false;
        
        // Restaurer les fonctions originales
        if (typeof Ihm_glob !== 'undefined' && this.originalResultShow) {
            Ihm_glob.result_Show = this.originalResultShow;
        }
        
        if (typeof JoueExo !== 'undefined' && this.originalStop) {
            JoueExo.stop = this.originalStop;
        }
        
        if (window.exerciseNoteDetection && this.originalCompareAndScoreNote) {
            window.exerciseNoteDetection.compareAndScoreNote = this.originalCompareAndScoreNote;
        }
    }

    interceptResultShow() {
        const timestamp = Date.now();
        console.log(`🎯 MODAL AFFICHÉE à ${timestamp}ms`);
        console.log(`   - Temps depuis dernier score: ${this.lastScoreUpdate ? timestamp - this.lastScoreUpdate : 'N/A'}ms`);
        console.log(`   - Score actuel: ${JoueExo?.notesBienJouees || 0} OK, ${JoueExo?.notesMalJouees || 0} KO`);
        console.log(`   - exerciseNoteDetection actif: ${window.exerciseNoteDetection?.isActive || false}`);
        console.log(`   - currentNoteIndex: ${window.exerciseNoteDetection?.currentNoteIndex || 'N/A'}`);
        
        this.modalShown = true;
        
        // Appeler la fonction originale
        this.originalResultShow();
    }

    interceptStop() {
        const timestamp = Date.now();
        console.log(`🛑 JoueExo.stop() appelé à ${timestamp}ms`);
        console.log(`   - Modal déjà affichée: ${this.modalShown}`);
        console.log(`   - Score actuel: ${JoueExo?.notesBienJouees || 0} OK, ${JoueExo?.notesMalJouees || 0} KO`);
        console.log(`   - exerciseNoteDetection actif: ${window.exerciseNoteDetection?.isActive || false}`);
        
        // Appeler la fonction originale
        this.originalStop();
    }

    interceptCompareAndScoreNote() {
        const timestamp = Date.now();
        this.lastScoreUpdate = timestamp;
        
        // Appeler la fonction originale
        this.originalCompareAndScoreNote.call(window.exerciseNoteDetection);
        
        // console.log(`📊 compareAndScoreNote exécuté à ${timestamp}ms`);
        // console.log(`   - Modal affichée: ${this.modalShown}`);
        // console.log(`   - Score après mise à jour: ${JoueExo?.notesBienJouees || 0} OK, ${JoueExo?.notesMalJouees || 0} KO`);
        // console.log(`   - currentNoteIndex: ${window.exerciseNoteDetection?.currentNoteIndex || 'N/A'}`);
        
        // Vérifier si c'est la dernière note
        if (window.exerciseNoteDetection && window.exerciseNoteDetection.currentNoteIndex >= window.exerciseNoteDetection.notesExpected.length) {
            console.log('🏁 DERNIÈRE NOTE - Vérification finale du timing:');
            this.performFinalTimingCheck();
        }
    }

    monitorScoreChanges() {
        if (typeof JoueExo === 'undefined') return;
        
        let lastBienJouees = JoueExo.notesBienJouees;
        let lastMalJouees = JoueExo.notesMalJouees;
        
        setInterval(() => {
            if (typeof JoueExo === 'undefined') return;
            
            if (JoueExo.notesBienJouees !== lastBienJouees || JoueExo.notesMalJouees !== lastMalJouees) {
                const timestamp = Date.now();
                console.log(`🔄 Score changé à ${timestamp}ms: ${lastBienJouees}→${JoueExo.notesBienJouees} OK, ${lastMalJouees}→${JoueExo.notesMalJouees} KO`);
                console.log(`   - Modal affichée: ${this.modalShown}`);
                
                lastBienJouees = JoueExo.notesBienJouees;
                lastMalJouees = JoueExo.notesMalJouees;
            }
        }, 50);
    }

    performFinalTimingCheck() {
        console.log('🔍 VÉRIFICATION FINALE DU TIMING:');
        
        const totalScore = (JoueExo?.notesBienJouees || 0) + (JoueExo?.notesMalJouees || 0);
        console.log(`   - Total score: ${totalScore}/8`);
        console.log(`   - Modal affichée: ${this.modalShown}`);
        
        if (totalScore < 8 && this.modalShown) {
            console.log('❌ PROBLÈME IDENTIFIÉ: Modal affichée avant que tous les scores soient comptabilisés');
            console.log('   - Solution: Ajouter un délai avant d\'afficher la modal');
        } else if (totalScore === 8) {
            console.log('✅ Score complet avant affichage de la modal');
        }
    }
}

// Instance globale
const modalTimingDebug = new ModalTimingDebug();

// Fonctions globales
window.modalTimingDebug = modalTimingDebug;

/**
 * Démarrer le diagnostic
 */
function startModalTimingDebug() {
    modalTimingDebug.start();
}

/**
 * Arrêter le diagnostic
 */
function stopModalTimingDebug() {
    modalTimingDebug.stop();
}

console.log('🔍 ModalTimingDebug chargé - Utilisez startModalTimingDebug() pour diagnostiquer le timing de la modal');
