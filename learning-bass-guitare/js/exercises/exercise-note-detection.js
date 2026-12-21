/**
 * Système de détection de notes pour les exercices
 * Compare les notes jouées avec celles attendues et gère la validation
 * NOUVELLE APPROCHE : Écoute continue + comparaison rétrospective
 */

class ExerciseNoteDetection {
    constructor() {
        // Configuration de base
        this._isActive = false;
        this.currentExercise = null;
        this.score = { correct: 0, incorrect: 0, total: 0 };
        this.resultsByIndex = {};
        
        // NOUVELLE APPROCHE : Écoute continue pendant tout l'exercice
        this.continuousListening = false;
        this.allDetectedNotes = []; // Accumulation de toutes les notes détectées
        this.currentNoteStartTime = null; // Quand la note actuelle commence
        this.currentNoteEndTime = null; // Quand la note actuelle se termine
        
        // Configuration de validation
        this.validationThreshold = 0.75;
        this.hasStarted = false;
        this.exerciseStartTime = null;
        
        // Configuration de la séquence
        this.notesExpected = [];
        this.currentNoteIndex = 0;
        
        // Logs pour diagnostic
        this.logComparison = true;
        this.logTiming = true;
        this.debug = true;
        
        // Setter pour isActive avec logging
        Object.defineProperty(this, 'isActive', {
            get: function() {
                return this._isActive;
            },
            set: function(value) {
                if (this._isActive !== value) {
                    console.log(`🔄 isActive changé de ${this._isActive} à ${value}`);
                    if (value === false) {
                        console.log(`⚠️ ATTENTION: isActive devient false - Stack trace:`, new Error().stack);
                    }
                    this._isActive = value;
                }
            }
        });
    }

    /**
     * Démarrer la détection de notes pour un exercice (NOUVELLE APPROCHE)
     */
    start(exerciseData) {
        console.log('🎯 Démarrage détection notes avec NOUVELLE APPROCHE:', exerciseData);
        
        // CRITIQUE : TOUJOURS vider les notes détectées, même pour le même exercice
        // Cela évite l'accumulation excessive qui fausse les comparaisons
        this.allDetectedNotes = [];
        console.log('🧹 allDetectedNotes vidé pour éviter l\'accumulation');
        
        // Réinitialiser complètement l'état (SAUF isActive pour maintenir la continuité)
        // this.isActive = false; // ← SUPPRIMÉ : causait la perte de détection entre exercices
        this.hasStarted = false;
        this.currentNoteIndex = 0;
        // this.allDetectedNotes = []; // ← DÉPLACÉ plus haut pour être plus visible
        this.resultsByIndex = {};
        
        // Réinitialiser les scores
        this.score = { correct: 0, incorrect: 0, total: 0 };
        
        // Réinitialiser les variables globales
        if (typeof JoueExo !== 'undefined') {
            JoueExo.notesBienJouees = 0;
            JoueExo.notesMalJouees = 0;
            JoueExo.totalNotesAJouer = 0;
        }
        
        if (!exerciseData || !exerciseData.notes || !exerciseData.notes.length) {
            console.warn('⚠️ Données d\'exercice invalides');
            return false;
        }

        this.currentExercise = exerciseData;
        this.notesExpected = [...exerciseData.notes]; // Copie des notes attendues
        
        // CORRECTION : Utiliser le nombre de notes réellement générées
        this.totalNotes = this.notesExpected.length;
        this.score.total = this.totalNotes;
        console.log('🎯 Système de détection initialisé avec', this.totalNotes, 'notes (totalCoupExo:', JoueExo.totalCoupExo, ')');
        
        console.log(`🔍 Notes attendues:`, this.notesExpected);
        
        // Activer le système (maintenir l'état actif si déjà en cours)
        if (!this.isActive) {
            this.isActive = true;
            console.log('🔄 isActive activé pour le nouvel exercice');
        } else {
            console.log('✅ isActive déjà actif, maintenu pour la continuité');
        }
        this.hasStarted = true;
        this.exerciseStartTime = Date.now();
        
        // DÉMARRER L'ÉCOUTE CONTINUE
        this.startContinuousListening();
        
        console.log('✅ Système de détection démarré avec écoute continue');
        return true;
    }

    /**
     * NOUVEAU : Démarrer l'écoute continue pendant tout l'exercice
     */
    startContinuousListening() {
        if (!this.isActive) {
            console.log('⚠️ startContinuousListening ignoré - exercice non actif');
            return;
        }

        console.log('🎤 Démarrage de l\'écoute continue pendant tout l\'exercice');
        this.continuousListening = true;
        
        // Démarrer la surveillance continue des fréquences IMMÉDIATEMENT
        console.log('🎵 Démarrage de monitorFrequencies()');
        this.monitorFrequencies();
        
        // Vérifier que monitorFrequencies s'est bien lancé
                setTimeout(() => {
            if (this.continuousListening && this.isActive) {
                console.log('✅ monitorFrequencies() fonctionne correctement');
        } else {
                console.log('❌ monitorFrequencies() ne fonctionne pas');
            }
        }, 100);
    }

    /**
     * NOUVEAU : Surveiller les fréquences en continu
     */
    monitorFrequencies() {
        if (!this.continuousListening || !this.isActive) {
            console.log('⚠️ monitorFrequencies arrêté - écoute non active');
            console.log(`   - continuousListening: ${this.continuousListening}`);
            console.log(`   - isActive: ${this.isActive}`);
            return;
        }
        
        // Vérifier si AudioIN est disponible et actif
        if (typeof AudioIN !== 'undefined' && AudioIN.audioActif_b && AudioIN.freq_actu) {
            const freq = AudioIN.freq_actu.freq;
            const amplitude = AudioIN.freq_actu.amplitude;
            
            // Seulement traiter si une fréquence valide est détectée
            if (freq > 0 && amplitude > -100) { // Seuil d'amplitude pour éviter le bruit
                const detectedNote = this.frequencyToNote(freq);
                
                if (detectedNote) {
                    const timestamp = Date.now();
                    const noteData = {
                        note: detectedNote,
                        frequency: freq,
                        amplitude: amplitude,
                        timestamp: timestamp
                    };
                    
                    // Ajouter à l'accumulation continue
                    this.allDetectedNotes.push(noteData);
                    
                    // Afficher la note détectée dans l'interface
                    this.displayDetectedNote(detectedNote, freq, amplitude);
                }
            }
        } else {
            // Log pour diagnostiquer pourquoi AudioIN n'est pas disponible
            if (typeof AudioIN === 'undefined') {
                console.log('⚠️ AudioIN non défini dans monitorFrequencies');
            } else if (!AudioIN.audioActif_b) {
                console.log('⚠️ AudioIN.audioActif_b = false dans monitorFrequencies');
            } else if (!AudioIN.freq_actu) {
                console.log('⚠️ AudioIN.freq_actu non disponible dans monitorFrequencies');
            }
        }
        
        // Continuer la surveillance
        requestAnimationFrame(() => this.monitorFrequencies());
    }

    /**
     * NOUVEAU : Afficher la note détectée dans l'interface
     */
    displayDetectedNote(noteName, frequency, amplitude) {
        try {
        const h1Element = document.getElementById('affGrosseNotejouee_h1');
        if (h1Element) {
                // CORRECTION : Afficher la note de l'utilisateur et la note à jouer côte à côte
                const currentNoteIndex = this.currentNoteIndex;
                const expectedNote = this.notesExpected[currentNoteIndex];
                
                if (expectedNote) {
                    // Format: "NoteUtilisateur / NoteAttendue"
                    h1Element.textContent = `${noteName} / ${expectedNote}`;
                } else {
                    // Si pas de note attendue, afficher juste la note détectée
                    h1Element.textContent = noteName;
                }
                
                h1Element.style.color = '#00ff00'; // Vert pour les notes détectées
                
                // Afficher aussi la fréquence
                const freqElement = document.getElementById('affFreq_sec');
                if (freqElement) {
                    freqElement.textContent = `${Math.round(frequency)}Hz`;
                }
            } else {
                console.warn('⚠️ Élément affGrosseNotejouee_h1 non trouvé');
            }
        } catch (error) {
            console.warn('⚠️ Erreur affichage note détectée:', error);
        }
    }

    /**
     * NOUVEAU : Comparaison rétrospective quand on passe à la note suivante
     * Cette méthode est appelée depuis Ihm_exos.js quand on change de note
     */
    comparePreviousNote() {
        if (!this.isActive) {
            console.log('⚠️ comparePreviousNote ignoré - exercice non actif');
            return;
        }
        
        // Vérifier si on a une note précédente à comparer
        if (this.currentNoteIndex <= 0) {
            console.log('⚠️ comparePreviousNote ignoré - pas de note précédente à comparer');
            return;
        }
        
        const previousNoteIndex = this.currentNoteIndex - 1;
        if (Object.prototype.hasOwnProperty.call(this.resultsByIndex, previousNoteIndex)) {
            console.log(`⚠️ Note ${previousNoteIndex + 1} déjà comparée, résultat conservé`);
            return;
        }

        const expectedNote = this.notesExpected[previousNoteIndex];
        if (typeof expectedNote !== 'string' || expectedNote.length === 0) {
            console.error(`❌ Note attendue indisponible pour l’index ${previousNoteIndex}`);
            return;
        }
        
        console.log(`🔍 Comparaison rétrospective pour note ${previousNoteIndex + 1}: ${expectedNote}`);
        
        // Trouver les notes détectées pendant la période de la note précédente
        const notesInWindow = this.getNotesInTimeWindow(previousNoteIndex);
        
        console.log(`🔍 Notes détectées dans la fenêtre:`, notesInWindow);
        
        // NOUVEAU : Afficher clairement la comparaison
        console.log(`🎯 COMPARAISON DÉTAILLÉE:`);
        console.log(`   📝 Note de l'exercice: ${expectedNote}`);
        console.log(`   🎵 Notes jouées par l'utilisateur:`, notesInWindow.map(n => `${n.note} (${Math.round(n.frequency)}Hz)`).join(', ') || 'Aucune note détectée');
        console.log(`   📊 Total notes détectées dans l'exercice: ${this.allDetectedNotes.length}`);
        
        // Décision (voir evaluerFenetre) : la bonne note doit être tenue un minimum
        // et dominer la fenêtre, pas seulement apparaître une fois au milieu d'autres.
        const verdict = this.evaluerFenetre(notesInWindow, expectedNote);
        let isCorrect = verdict.ok;
        let bestMatch = verdict.exemple;
        console.log(`   📏 Tenue ${verdict.tenueMs} ms (mini ${verdict.tenueMini} ms), part ${Math.round(verdict.part * 100)} % (mini ${Math.round(verdict.partMini * 100)} %), mode ${verdict.mode}`);
        
        // NOUVEAU : Afficher le résultat de la comparaison
        console.log(`🎯 RÉSULTAT DE LA COMPARAISON:`);
        if (isCorrect) {
            console.log(`   ✅ CORRECT: ${bestMatch.note} = ${expectedNote}`);
            console.log(`   🎵 Fréquence détectée: ${Math.round(bestMatch.frequency)}Hz`);
            console.log(`   📊 Amplitude: ${bestMatch.amplitude}`);
        } else {
            console.log(`   ❌ INCORRECT: attendue ${expectedNote}`);
            if (notesInWindow.length > 0) {
                console.log(`   🎵 Notes détectées mais incorrectes:`, notesInWindow.map(n => `${n.note} (${Math.round(n.frequency)}Hz)`).join(', '));
            } else {
                console.log(`   🎵 Aucune note détectée dans la fenêtre de temps`);
            }
        }
        
        // Mettre à jour le score
        if (isCorrect) {
            this.score.correct++;
            if (typeof JoueExo !== 'undefined') {
                JoueExo.notesBienJouees = (JoueExo.notesBienJouees || 0) + 1;
            }
            this.resultsByIndex[previousNoteIndex] = true;
            console.log(`✅ Note ${previousNoteIndex + 1} correcte: ${bestMatch.note} = ${expectedNote}`);
        } else {
            this.score.incorrect++;
            if (typeof JoueExo !== 'undefined') {
                JoueExo.notesMalJouees = (JoueExo.notesMalJouees || 0) + 1;
            }
            this.resultsByIndex[previousNoteIndex] = false;
            console.log(`❌ Note ${previousNoteIndex + 1} incorrecte: attendue ${expectedNote}, détectée: ${notesInWindow.map(n => n.note).join(', ') || 'rien'}`);
        }
        
        // Mettre à jour l'affichage
        this.updateResultBorder(isCorrect);
        this.updateScoreDisplay();
        
        // Mettre à jour les variables globales
        if (typeof JoueExo !== 'undefined') {
            JoueExo.notesBienJouees = this.score.correct;
            JoueExo.notesMalJouees = this.score.incorrect;
            JoueExo.totalNotesAJouer = this.score.total;
        }
        
        // Mettre à jour l'affichage du score
        if (typeof Ihm_score !== 'undefined' && typeof Ihm_score.updateAffScore === 'function') {
            Ihm_score.updateAffScore();
        }
        
        // NOUVEAU : Afficher toutes les notes détectées pendant l'exercice
        console.log(`📊 RÉSUMÉ DÉTECTION:`);
//        console.log(`   🎵 Toutes les notes détectées:`, this.allDetectedNotes.map(n => `${n.note} (${Math.round(n.frequency)}Hz à ${n.timestamp})`));
        console.log(`   📈 Score actuel: ${this.score.correct}/${this.score.total} correctes`);
    }

    /**
     * Mode de validation :
     *  - « normale » (par défaut) : la note attendue doit être tenue au moins
     *    150 ms d'affilée (ou 20 % du temps de la note si le tempo est rapide)
     *    ET représenter au moins 35 % des instants où une note est entendue.
     *    Une erreur d'octave reste acceptée.
     *  - « souple » : ancien comportement (la note apparaît au moins une fois).
     * localStorage.setItem('coach_validation', 'souple') pour revenir à l'ancien mode.
     */
    getMode() {
        try {
            const m = localStorage.getItem('coach_validation');
            if (m === 'souple' || m === 'normale') return m;
        } catch (_e) { /* stockage indisponible */ }
        return 'normale';
    }

    evaluerFenetre(notesInWindow, expectedNote) {
        const mode = this.getMode();
        const duree = (this.currentNoteEndTime && this.currentNoteStartTime)
            ? this.currentNoteEndTime - this.currentNoteStartTime : 1000;
        const tenueMini = Math.round(Math.min(150, duree * 0.2));
        const partMini = 0.35;
        const entendues = (notesInWindow || []).filter(n => n && n.note && n.frequency > 0);
        let bonnes = 0, tenue = 0, debutSerie = null, precedent = null, exemple = null;
        for (const n of entendues) {
            if (this.isNoteMatch(n.note, expectedNote)) {
                bonnes++;
                if (!exemple) exemple = n;
                if (debutSerie === null) debutSerie = n.timestamp;
                // une série continue tant que les instants se suivent (trou < 120 ms)
                if (precedent !== null && n.timestamp - precedent > 120) debutSerie = n.timestamp;
                tenue = Math.max(tenue, n.timestamp - debutSerie + 16);
                precedent = n.timestamp;
            } else {
                debutSerie = null;
                precedent = null;
            }
        }
        const part = entendues.length ? bonnes / entendues.length : 0;
        const ok = mode === 'souple'
            ? bonnes > 0
            : (tenue >= tenueMini && part >= partMini);
        return { ok, exemple, tenueMs: tenue, tenueMini, part, partMini, mode };
    }

    /**
     * NOUVEAU : Obtenir les notes détectées dans la fenêtre de temps d'une note
     */
    getNotesInTimeWindow(noteIndex) {
        if (!this.currentNoteStartTime || !this.currentNoteEndTime) {
            console.log('⚠️ Fenêtre de temps non définie pour la note', noteIndex);
            return [];
        }
        
        const startTime = this.currentNoteStartTime;
        const endTime = this.currentNoteEndTime;
        
        return this.allDetectedNotes.filter(note => 
            note.timestamp >= startTime && note.timestamp <= endTime
        );
    }

    /**
     * NOUVEAU : Comparaison flexible des notes (accepte les octaves et enharmoniques)
     */
    isNoteMatch(detectedNote, expectedNote) {
        // CORRECTION : Vérifier que les paramètres ne sont pas undefined
        if (!detectedNote || !expectedNote) {
            console.warn('⚠️ isNoteMatch: paramètres manquants', { detectedNote, expectedNote });
            return false;
        }
        
        // Extraire la note de base (sans octave) et normaliser les enharmoniques (bémols -> dièses)
        const enharmonics = {
            Db: 'C#', Eb: 'D#', Fb: 'E', Gb: 'F#', Ab: 'G#', Bb: 'A#', Cb: 'B',
            'E#': 'F', 'B#': 'C'
        };
        const normalizeBase = (n) => {
            const base = String(n).trim().replace(/-?\d+$/, '');
            return enharmonics[base] || base;
        };
        
        return normalizeBase(detectedNote) === normalizeBase(expectedNote);
    }

    /**
     * NOUVEAU : Définir la fenêtre de temps pour la note actuelle
     */
    setCurrentNoteTimeWindow(startTime, endTime) {
        this.currentNoteStartTime = startTime;
        this.currentNoteEndTime = endTime;
        console.log(`⏰ Fenêtre de temps définie: ${startTime} - ${endTime}`);
    }

    /**
     * Arrêter la détection
     */
    stop() {
        console.log('🛑 Arrêt du système de détection');
        this.isActive = false;
        this.continuousListening = false;
        this.hasStarted = false;
        
        // CORRECTION : Mettre à jour JoueExo avec les scores finaux
        if (typeof JoueExo !== 'undefined') {
            JoueExo.notesBienJouees = this.score.correct;
            JoueExo.notesMalJouees = this.score.incorrect;
            JoueExo.totalNotesAJouer = this.score.total;
            console.log(`📊 Scores finaux mis à jour dans JoueExo: ${this.score.correct}/${this.score.total} correctes`);
        }
        
        // Nettoyer les données
        this.allDetectedNotes = [];
        this.currentNoteIndex = 0;
        this.resultsByIndex = {};
    }

    /**
     * Mettre à jour la bordure de résultat (vert/rouge)
     */
    updateResultBorder(isCorrect) {
        try {
            const element = document.getElementById('affGrosseNotejouee_sec');
            if (element) {
                element.classList.remove('note-result--correct', 'note-result--incorrect', 'listening');
                
                if (isCorrect) {
                    element.classList.add('note-result--correct');
                    console.log('✅ Bordure verte affichée');
                } else {
                    element.classList.add('note-result--incorrect');
                    console.log('❌ Bordure rouge affichée');
                }
                
                element.style.display = 'none';
                element.offsetHeight;
                element.style.display = '';
            }
        } catch (error) {
            console.warn('⚠️ Erreur mise à jour bordure:', error);
        }
    }

    /**
     * Mettre à jour l'affichage du score
     */
    updateScoreDisplay() {
        console.log(`📊 Score mis à jour: ${this.score.correct}/${this.score.total} correctes`);
    }

    /**
     * Convertir une fréquence en note (utilise AudioIN.noteFromPitch)
     */
    frequencyToNote(frequency) {
        // Utiliser AudioIN.noteFromPitch qui existe
        if (typeof AudioIN !== 'undefined' && typeof AudioIN.noteFromPitch === 'function') {
            const noteInfo = AudioIN.noteFromPitch(frequency);
            return noteInfo.nom;
        }
        
        // Fallback: utiliser AudioManager.frequencyToNote
        if (typeof AudioManager !== 'undefined' && typeof AudioManager.frequencyToNote === 'function') {
            const noteInfo = AudioManager.frequencyToNote(frequency);
            return noteInfo.name;
        }
        
        // Fallback: méthode locale simple
        const A4 = (typeof window !== 'undefined' && window.LS_REF_A4) ? window.LS_REF_A4 : 440;
        const A4_INDEX = 69;
        if (!frequency || frequency <= 0) return null;
        
        const noteNumber = Math.round(12 * Math.log2(frequency / A4) + A4_INDEX);
        const noteNames = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
        const noteIndex = ((noteNumber % 12) + 12) % 12;
        const octave = Math.floor(noteNumber / 12) - 1;
        const noteName = noteNames[noteIndex] + octave;
        
        return noteName;
    }

    /**
     * Obtenir le temps de début de l'exercice
     */
    getExerciseStartTime() {
        if (typeof Ihm_exo !== 'undefined' && Ihm_exo.exerciseStartTime) {
            return Ihm_exo.exerciseStartTime;
        }
        if (typeof JoueExo !== 'undefined' && JoueExo.exerciseStartTime) {
            return JoueExo.exerciseStartTime;
        }
        return this.exerciseStartTime || Date.now();
    }

    /**
     * Réinitialise proprement l'état pour un nouvel exercice
     */
    resetForNewExercise(exoId, level, expectedNotes) {
        try {
            console.log(`🔄 resetForNewExercise → exo=${exoId}, level=${level}, notes=${expectedNotes ? expectedNotes.length : 0}`);
            this.allDetectedNotes = [];
            this.resultsByIndex = {};
            this.score = { correct: 0, incorrect: 0, total: 0 };
            this.currentNoteIndex = 0;
            this.exerciseStartTime = Date.now();
            this.notesExpected = Array.isArray(expectedNotes) ? expectedNotes.slice() : [];
            
            // CORRECTION : Maintenir isActive pour éviter la perte de détection
            if (!this.isActive) {
                this.isActive = true;
                console.log('🔄 isActive réactivé dans resetForNewExercise');
            } else {
                console.log('✅ isActive maintenu actif dans resetForNewExercise');
            }
            
            this.hasStarted = false; // sera armé au countdown end
        } catch (e) {
            console.warn('⚠️ resetForNewExercise error:', e.message);
        }
    }
}

// Instance globale
const exerciseNoteDetection = new ExerciseNoteDetection();

// Fonctions globales pour intégration
window.exerciseNoteDetection = exerciseNoteDetection;

/**
 * Démarrer la détection pour un exercice
 */
function startExerciseNoteDetection(exerciseData) {
    return exerciseNoteDetection.start(exerciseData);
}

/**
 * Arrêter la détection
 */
function stopExerciseNoteDetection() {
    return exerciseNoteDetection.stop();
}



