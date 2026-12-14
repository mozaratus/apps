
var Ihm_exo = {};

Ihm_exo.nuitJour = "nuit";
Ihm_exo.delayBPM = 0;
Ihm_exo.noteEncours = -1; // CORRECTION : Initialiser à -1 pour attendre le bon timing
Ihm_exo.bassPartoche_idx = 0;
Ihm_exo.pianoPartoche_idx = 0;

Ihm_exo.pointeurPartoche_delta = 30;
Ihm_exo.noteExoAJouerStyle = {};
Ihm_exo.clignotageTimer = 0;
Ihm_exo.joueExoFromBassiste_b = false;

/**
 * 
 * On switch et on réaffiche le section.
 * 
 */
Ihm_exo.switchNuitJour = function () {
    document.querySelector("#exoArpege_sec").style.opacity = 0;
    //
    Ihm_exo.nuitJour = Ihm_exo.nuitJour === "jour" ? "nuit" : "jour";
    Ihm_exo.creeHtml();
    Ihm_exo.creeCanvas();
    //
    window.setTimeout(function () {
        document.querySelector("#exoArpege_sec").style.opacity = 1;
    }, 200);
}

/**
 * Créé le code HTML des exercices... version <table></table>
 */
Ihm_exo.creeHtml = function () {
    Ihm_exo.noteExoAJouerStyle = document.querySelector("#noteExoAJouer").style;

}

/**
 * 
 * Créé de petits canvas représentant un exo.
 */
// Sauvegarder la fonction originale avant qu'elle soit remplacée
if (!Ihm_exo._originalCreeCanvas) {
    Ihm_exo._originalCreeCanvas = function () {
        // CORRECTION POINT 3 : Fonction pour calculer la priorité d'une note
        // Utilise la même logique que generationArray pour choisir les positions
        function getNotePriority(noteString, corde, fret) {
            let priority = 0;
            
            // Priorité 1: cordes graves (E, A) pour les notes graves
            const noteBase = noteString.replace(/\d+/, ''); // Enlever l'octave
            const cordeName = Manche.nomCordes_arr[corde];
            
            // Priorité pour les notes graves sur cordes graves
            if ((noteBase === 'E' || noteBase === 'A') && (cordeName === 'E' || cordeName === 'A')) {
                priority += 100;
            }
            // Priorité pour les notes aiguës sur cordes aiguës
            else if ((noteBase === 'D' || noteBase === 'G') && (cordeName === 'D' || cordeName === 'G')) {
                priority += 80;
            }
            
            // Priorité 2: position la plus proche du sillet (fret bas)
            priority += (20 - fret); // Plus le fret est bas, plus la priorité est haute
            
            // Priorité 3: corde la plus grave (index bas)
            priority += (Manche.nbCordes - corde);
            
            return priority;
        }
    var marge_cnvX = 17, marge_cnvY = 6;
    // les exos
    for (let numExo = 1; numExo < JoueExo.exoAccENCours_arr.length; numExo++) {
        // les notes de l'exo
        var min = 100;
        var max = 0;
        
        // CORRECTION : Remplir fretUsed_arr avec les frettes réellement choisies (exoAccENCours_arr)
		if (!JoueExo.fretUsed_arr[numExo] || JoueExo.fretUsed_arr[numExo].length === 0) {
			// S'assurer que les données d'exo sont générées
			if (!JoueExo.exoAccENCours_arr[numExo] || JoueExo.exoAccENCours_arr[numExo].length === 0) {
				if (typeof JoueExo.generationArray === 'function') {
					JoueExo.generationArray();
				}
			}
			JoueExo.fretUsed_arr[numExo] = [];
			const posArr = JoueExo.exoAccENCours_arr[numExo] || [];
			if (posArr.length) {
				for (let t = 0; t < posArr.length; t++) {
					const p = posArr[t];
					if (p && Number.isInteger(p.fret)) {
						if (!JoueExo.fretUsed_arr[numExo].includes(p.fret)) {
							JoueExo.fretUsed_arr[numExo].push(p.fret);
						}
					}
				}
			}
			// Fallback: si toujours vide, scanner les notes sources comme avant
			if (JoueExo.fretUsed_arr[numExo].length === 0) {
				const sourceNotesCount = JoueExo.exoS[numExo].notes_arr.length;
				for (let t = 0; t < sourceNotesCount; t++) {
					const noteString = JoueExo.exoS[numExo].notes_arr[t];
					let noteFound = false;
					for (let corde = 0; corde < Manche.nbCordes && !noteFound; corde++) {
						for (let fret = 0; fret < Manche.nbFrettes && !noteFound; fret++) {
							if (Manche.frette_corde_notes_arr && 
								Manche.frette_corde_notes_arr[fret] && 
								Manche.frette_corde_notes_arr[fret][corde] &&
								Manche.frette_corde_notes_arr[fret][corde].noteOctave === noteString) {
								JoueExo.fretUsed_arr[numExo].push(fret);
								noteFound = true;
								break;
							}
						}
					}
				}
			}
		}
        
        // Calculer min et max
        for (var cf = 0; cf < JoueExo.fretUsed_arr[numExo].length; cf++) {
            var v = JoueExo.fretUsed_arr[numExo][cf];
            max = max < v ? v : max;
            min = min > v ? v : min;
        }

        try {
            var placeNumber = 10;
            var UnP5 = 1.2;
            // init infos Canvas
            var _canv = document.querySelector("canvas[class='visuAcc_" + numExo + "']");
            if (!_canv) {
                console.warn(`⚠️ Canvas visuAcc_${numExo} non trouvé, exercice ${numExo} ignoré`);
                return;
            }
            var ctx = _canv.getContext("2d");
            ctx.clearRect(0, 0, _canv.width, _canv.height);

            ctx.lineWidth = 1;

            ctx.strokeStyle = "#ccc"; // f et c
            ctx.fillStyle = "#F00";

            var x, y, c, f = 0;
            var oldX = 0;
            var oldY = 0;
            var oldX_lines = 0;  // Variables séparées pour les lignes
            var oldY_lines = 0;
            var pasX = (_canv.width - 3 * marge_cnvX) / (max - min);
            var pasY = ((_canv.height - placeNumber) - 2 * marge_cnvY) / (Manche.nbCordes - 1);

            ctx.beginPath();
            ctx.fillStyle = "#000";
            if (Manche.sens !== "left") {
                ctx.arc(-13, (_canv.height - placeNumber) / 2, (_canv.height - placeNumber) / 2, 0, Math.PI * 2);
            } else {
                ctx.arc(_canv.width + 13, (_canv.height - placeNumber) / 2, (_canv.height - placeNumber) / 2, 0, Math.PI * 2);
            }
            ctx.fill();
            //
            ctx.fillStyle = "#FFF";
            ctx.font = '8px serif';

            // dessin frettes
            for (let ff = -1; ff <= max - min + 1; ff++) {
                x = ff * pasX + 1.5 * marge_cnvX;
                // les frettes
                ctx.lineWidth = 1;
                ctx.strokeStyle = "#AA0"; // f et c
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, (_canv.height - placeNumber)); // - marge_cnvY);
                ctx.stroke();

                // numério des cases 3, 5, 7
                if (min + ff === 3 || min + ff === 5 || min + ff === 7) {
                    if (Manche.sens !== "left") {
                        x = _canv.width - (ff * pasX + UnP5 * marge_cnvX);
                    } else {
                        x = ff * pasX + UnP5 * marge_cnvX - 5;
                    }
                    ctx.fillText(min + ff, x, _canv.height - 2);
                }
            }
            ctx.fillStyle = "#F00";
            // dessin cordes  
            for (cc = 0; cc < Manche.nbCordes; cc++) {
                // les cordes
                y = cc * pasY + marge_cnvY;
                if (Manche.grosseCordeEnHaut_b) {
                    ctx.lineWidth = (Manche.nbCordes - cc);
                } else {
                    ctx.lineWidth = (1 * cc) + 1;
                }
                ctx.strokeStyle = "#330"; // f et c
                if (ctx.lineWidth > 4) {
                    ctx.lineWidth = 4;
                }
                if (ctx.lineWidth === 1) {
                    ctx.lineWidth = 2;
                }
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(_canv.width, y);
                ctx.stroke();
            }


            //raz
            x = 0;
            y = 0;
            ctx.lineWidth = 1;
            ctx.strokeStyle = "#FFF";

            // CORRECTION : Utiliser directement les positions calculées du manche
            // les traits entre les notes (lignes de liaison)
            const posArr = JoueExo.exoAccENCours_arr[numExo] || [];
            const totalPos = posArr.length;
            console.log(`🎯 Exercice ${numExo} (${JoueExo.exoS[numExo].nom}): ${totalPos} positions calculées`);

            for (let t = 0; t < totalPos; t++) {
                const pos = posArr[t];
                if (!pos || typeof pos.corde !== 'number' || typeof pos.fret !== 'number') {
                    continue;
                }
                c = pos.corde;
                f = Math.max(0, pos.fret - min);

                if (Manche.sens !== "left") {
                    x = _canv.width - (f * pasX + UnP5 * marge_cnvX);
                } else {
                    x = f * pasX + UnP5 * marge_cnvX;
                }
                y = c * pasY + marge_cnvY;

                if (oldX_lines) {
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(oldX_lines, oldY_lines);
                    ctx.stroke();
                }
                oldX_lines = x;
                oldY_lines = y;
            }

            // les points... doigts...
            console.log(`🎯 Dessin des points pour exercice ${numExo}: ${totalPos} positions`);
            for (let t = 0; t < totalPos; t++) {
                const pos = posArr[t];
                if (!pos || typeof pos.corde !== 'number' || typeof pos.fret !== 'number') {
                    continue;
                }
                c = pos.corde;
                f = Math.max(0, pos.fret - min);

                if (Manche.sens !== "left") {
                    x = _canv.width - (f * pasX + UnP5 * marge_cnvX);
                } else {
                    x = f * pasX + UnP5 * marge_cnvX;
                }
                y = c * pasY + marge_cnvY;

                // Dessiner le point à la position actuelle (x, y)
                ctx.beginPath();
                // Conserver la convention visuelle existante
                if (t === 1) {
                    ctx.fillStyle = "#FFF";
                    ctx.arc(x, y, (marge_cnvY + 4) / 2, 0, Math.PI * 2);
                } else {
                    ctx.arc(x, y, (marge_cnvY + 2) / 2, 0, Math.PI * 2);
                }
                ctx.fill();

                ctx.fillStyle = "#F00";
                oldX = x;
                oldY = y;
            }
            //
            oldX = 0;
            oldY = 0;

        } catch (e) {
            console.error("?? : %o", e);
        }
    }
    };
}

// Définir la fonction publique qui utilise la fonction originale
Ihm_exo.creeCanvas = function () {
    if (Ihm_exo._originalCreeCanvas) {
        return Ihm_exo._originalCreeCanvas.call(this);
    }
};

/**
 * Met à jour tous les miniCadres (canvas des exos)
 * À appeler après le chargement complet des données et du DOM
 */
Ihm_exo.updateMiniCadres = function () {
    // Vérifier que les canvas existent avant de dessiner
    const canvasExists = document.querySelector('canvas[class*="visuAcc_"]');
    if (!canvasExists) {
        // Silencieux - les canvas seront créés plus tard
        return;
    }
    
    // CORRECTION : Régénérer les données avant de redessiner
    if (typeof JoueExo !== 'undefined' && typeof JoueExo.generationArray === 'function') {
        JoueExo.generationArray();
    }
    
    Ihm_exo.creeCanvas();
};

Ihm_exo.partoche2Exo = function (p) {

}

Ihm_exo.Acc2Exo = function (p) {
    document.querySelector('#btn_exo_a').click();
    /*
fdtal: "A#"
numMode: 4
    */
    LogManager.debug("partoche %o", Partoche.partoche_arr[p]);
}

/**
 * Joue ou stop l'exo.
 */
Ihm_exo.joueExoClick = function () {
    console.log('🎯 joueExoClick appelé');
    
    // Arrêter l'exercice en cours si nécessaire
    if (JoueExo.play_b && Ihm_exo.noteEncours > 0) {
        console.log('🛑 Arrêt de l\'exercice en cours');
        JoueExo.stop();
        
        // Arrêter le timer unifié s'il est actif
        if (Ihm_exo.unifiedTimerId) {
            clearInterval(Ihm_exo.unifiedTimerId);
            Ihm_exo.unifiedTimerId = null;
        }
    } else {
        console.log('🎯 Démarrage d\'un nouvel exercice avec logique unifiée');
        
        // Initialiser les variables
        JoueExo.play_b = false;
        Ihm_exo.bassPartoche_idx = 0;
        Ihm_exo.noteEncours = -1;
        
        // Arrêter tous les timers existants
        if (Partoche.timerMetroId) {
            clearInterval(Partoche.timerMetroId);
            Partoche.timerMetroId = null;
        }
        
        if (Ihm_exo.unifiedTimerId) {
            clearInterval(Ihm_exo.unifiedTimerId);
            Ihm_exo.unifiedTimerId = null;
        }
        
        // Masquer le modal de décompte
        const modal = document.querySelector(".modalDecompte4");
        if (modal) {
            modal.style.display = "none";
        }
        
        // CORRECTION : S'assurer que la flèche est visible au démarrage de l'exercice
        if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.cerclesPos_arrow === 'function') {
            setTimeout(() => {
                Ihm_Manche.cerclesPos_arrow();
            }, 100);
        }
        
        //
        // Changer l'icône du bouton play en stop
        if (typeof Ihm_glob !== 'undefined') {
            Ihm_glob.imgBtnPlay = document.querySelector(".btnJoueExo.playStop a img");
            if (Ihm_glob.imgBtnPlay) {
                Ihm_glob.imgBtnPlay.src = "img/icone/stop.svg";
                console.log('✅ Icône du bouton changée en stop');
            }
        }

        Ihm_score.show()

        // !!! Doit être réglé avant de jouer l'exo
        console.log('🔍 [AUDIO] AudioIN.audioActif_b:', AudioIN.audioActif_b);
        if (!AudioIN.audioActif_b) { // && !Tablette.mobile_b) {
            //    LogManager.debug("AudioIN.audioActif_b : " + AudioIN.audioActif_b);
            console.log('🎤 [AUDIO] Activation du microphone AudioIN.on()');
            AudioIN.on();
        } else {
            console.log('🎤 [AUDIO] Microphone déjà actif');
        }

        // CORRECTION : Le tableau est déjà construit avec toutes les notes (8 notes)
        JoueExo.totalNotesAccExo = JoueExo.exoAccENCours_arr[JoueExo.numExo].length;
        JoueExo.totalNotesAJouer = JoueExo.totalNotesAccExo; // Le tableau contient déjà toutes les notes

        Ihm_score.unpdateTotalAJ();
        Ihm_score.updateScore();
        //

        Ihm_exo.BPMnbBeat = -1;
        // CORRECTION : Réinitialiser bassPartoche_idx
        Ihm_exo.bassPartoche_idx = 0;
        // CORRECTION : Réinitialiser noteEncours à -1 pour un nouvel exercice (condition pour démarrer la détection)
        Ihm_exo.noteEncours = -1;
        // CORRECTION : Marquer l'exercice comme non terminé
        Ihm_exo.exerciseFinished = false;
        
        // CORRECTION : Tableau de 8 notes construit, plus de répétitions pendant l'exécution
        JoueExo.countRepeat = 0;
        console.log('📋 Tableau de ' + JoueExo.totalNotesAccExo + ' notes construit (source × ' + JoueExo.nbRepeat + ')');
        
        // LOG : Afficher l'ordre des notes dans l'exercice
        const exoNotes = JoueExo.exoAccENCours_arr[JoueExo.numExo];
        console.log('📋 Ordre des notes dans l\'exercice: ' + exoNotes.map((note, idx) => 
            'Note' + (idx+1) + '(fret=' + note.fret + ',corde=' + note.corde + ')'
        ).join(' '));
        
        // La détection sera démarrée plus tard (exactement à la fin du décompte)

        // nombres de croches avant le départ. Décompte.
        // Alignement: démarrer exactement après 4 temps (compte basé sur la croche)
        // 4 temps = 8 croches → offset de -8 croches pour que la première note tombe pile
        Ihm_exo.pointeurPartoche_idx = -8 * Ihm_exo.pointeurPartoche_delta;
        console.log('🎯 Pointeur initial: ' + Ihm_exo.pointeurPartoche_idx);

        //
        // construction de scoreBass_arr qui contient tout l'exo, 30, 90, 120, 210...
        //
        var scoreBass_arr = [];
        scoreBass_arr.push(0);
        var scorePiano_arr = [];
        scorePiano_arr.push(0);
        var old_v = 0;
        // CORRECTION : Construire scoreBass_arr pour une seule séquence de 8 notes
        var nbNotesTraitees = 0;
        
        console.log('🔧 Construction scoreBass_arr:');
        console.log('   - totalNotesAccExo:', JoueExo.totalNotesAccExo);
        console.log('   - rythmeBass_arr:', RythmSolf.rythmeBass_arr[RythmSolf.arrIndex]);
        console.log('   - arrIndex:', RythmSolf.arrIndex);
        
        // CORRECTION : Utiliser directement le pattern rythmique sélectionné
        const pattern = RythmSolf.rythmeBass_arr[RythmSolf.arrIndex];
        console.log('   - Pattern utilisé:', pattern);
        
        // Traiter toutes les notes de l'exercice (8 notes)
        while (nbNotesTraitees < JoueExo.totalNotesAccExo) {
            // notes basse
            for (let index = 0; index < pattern.length; index++) {
                if (nbNotesTraitees === JoueExo.totalNotesAccExo) {
                    break;
                }
                nbNotesTraitees++;
                //
                var v = pattern[index];
                v += old_v;
                scoreBass_arr.push(v);
                old_v = v;
                
                console.log(`   - Beat ${nbNotesTraitees}: ${v} (pattern[${index}]=${pattern[index]})`);
            }
        }
        
        console.log('📋 scoreBass_arr final:', scoreBass_arr);
        // CORRECTION : Ne pas initialiser la détection automatiquement
        // La détection sera démarrée seulement après le clic sur play
        console.log('📋 Détection de notes prête (sera démarrée après clic sur play)');
        
        // CORRECTION : Initialiser l'instrument audio préventivement
        if (typeof AMP !== 'undefined' && typeof AMP.sonParInstr === 'function') {
            AMP.sonParInstr();
        }
        //
        //======================================================= Timer
        //
        // Afficher la flèche (première -> deuxième note) AVANT le décompte
        try {
            if (typeof Ihm_Manche !== 'undefined' && Ihm_Manche.posNotePourFl_arr && Ihm_Manche.posNotePourFl_arr.length >= 2) {
                const mancheRect = document.querySelector('#manche_sec').getBoundingClientRect();
                const el0 = Ihm_Manche.posNotePourFl_arr[0];
                const el1 = Ihm_Manche.posNotePourFl_arr[1];
                if (el0 && el1 && Ihm_Manche.flc_ctx && Ihm_Manche.flc) {
                    const x0 = el0.x - mancheRect.x;
                    const y0 = el0.y - mancheRect.y;
                    const x1 = el1.x - mancheRect.x;
                    const y1 = el1.y - mancheRect.y;
                    Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);
                    Ihm_Manche.flc_ctx.strokeStyle = 'hsla(0, 20%, 100%, .7)';
                    Ihm_Manche.flc_ctx.beginPath();
                    Ihm_Manche.canvas_arrow(Ihm_Manche.flc_ctx, x0, y0, x1, y1);
                    Ihm_Manche.flc_ctx.stroke();
                }
            }
        } catch(_e) {}

        // Le décompte d'entrée n'est plus lancé immédiatement ici.
        // Il sera déclenché sur le premier tick du métronome pour garantir
        // des intervalles réguliers entre 4 → 3 → 2 → 1.
        
        // NOUVELLE LOGIQUE : Utiliser le timer unifié
        console.log('🎯 Démarrage avec logique unifiée');
        
        // Marquer l'exercice comme démarré
        JoueExo.play_b = true;
        
        // Afficher l'animation du manche
        Ihm_exo.noteExoAJouerStyle.display = "block";
        
        // Démarrer l'exercice avec la nouvelle logique
        Ihm_exo.startExerciseUnified();
                // CORRECTION : Incrémenter pointeurPartoche_idx normalement pendant le décompte
                if (Decompte.pos !== 1000) {
                    Ihm_exo.pointeurPartoche_idx += Ihm_exo.pointeurPartoche_delta;
                }
                //Ihm_exo.BPMCrocheNbBeat++;

                Ihm_exo.BPMnbBeat++;
                // rythme maxi Croche, et BPM à la noire...
                if (!(Ihm_exo.BPMnbBeat % 2)) {
                    AMP.metronome_fx();
                    // CORRECTION : Animer le solfège en synchronisation directe avec le changement de notes
                    if (typeof RythmSolf !== 'undefined' && Array.isArray(RythmSolf.rythmeBass_arr) && typeof RythmSolf.arrIndex === 'number') {
                        try {
                            // CORRECTION : Utiliser bassPartoche_idx pour l'animation (synchronisé avec l'exercice)
                            const diff = (typeof JoueExo !== 'undefined' && typeof JoueExo.numDiff === 'number') ? JoueExo.numDiff : 0;
                            let beatIndex;
                            
                            // CORRECTION : Utiliser bassPartoche_idx pour la synchronisation avec l'exercice
                            // CORRECTION : Utiliser bassPartoche_idx pour l'animation (progression du métronome)
                            if (typeof Ihm_exo.bassPartoche_idx === 'undefined' || Ihm_exo.bassPartoche_idx < 0) {
                                beatIndex = 0;
                            } else {
                                // CORRECTION : Utiliser bassPartoche_idx pour l'animation du solfège
                                // Cela garantit que l'animation suit le rythme du métronome
                                beatIndex = Ihm_exo.bassPartoche_idx;
                            }
                            console.log(`🎵 Animation solfège: bassPartoche_idx=${Ihm_exo.bassPartoche_idx}, beatIndex=${beatIndex}, diff=${diff}`);
                            RythmSolf.positionnePointeur(beatIndex);
                        } catch(e) {
                            console.log(`❌ Erreur animation solfège:`, e);
                        }
                    }
                    // CORRECTION : Déclencher le décompte depuis le timer métronome (une seule fois)
                    if (Decompte.pos === 0 && !Ihm_exo.decompteStarted) {
                        // Premier tick: démarrer le décompte
                        Ihm_exo.decompteStarted = true;
                        Decompte.go();
                        console.log('🎯 Décompte démarré depuis le timer métronome');
                    } else if (Decompte.pos > 0 && Decompte.pos <= 4 && Ihm_exo.decompteStarted) {
                        // Continuer le décompte
                        Decompte.go();
                    }
                }

                // CORRECTION : Gérer le timing du démarrage de l'exercice
                if (Decompte.pos === 1000 && (Ihm_exo.noteEncours === -1 || Ihm_exo.noteEncours === 0)) {
                    // Démarrer immédiatement à la fin du décompte
                    console.log('🎯 Décompte terminé, démarrage immédiat de l\'exercice');
                    
                    // CORRECTION : Réinitialiser les index et le pointeur pour aligner avec scoreBass_arr[0] = 0
                    Ihm_exo.pointeurPartoche_idx = 0;
                    Ihm_exo.bassPartoche_idx = 0;
                    Ihm_exo.noteEncours = 0;
                    
                    // CORRECTION : Réinitialiser le flag de décompte pour le prochain exercice
                    Ihm_exo.decompteStarted = false;
                    console.log('🎯 [TIMING] noteEncours: 0 (démarrage)');

                    // Démarrer la détection de notes EXACTEMENT maintenant
                    // SUPPRIMÉ : La détection se lance trop tôt et évalue toutes les notes comme incorrectes
                    // Elle sera démarrée seulement quand l'utilisateur joue réellement une note
                    
                    // Démarrer la détection de notes à la fin du décompte
                    try {
                        if (typeof startExerciseNoteDetection === 'function') {
                            const bpm = (typeof JoueExo !== 'undefined' && JoueExo.speedBpm) ? JoueExo.speedBpm : 60;
                            const crocheMs = (typeof Ihm_exo !== 'undefined' && Ihm_exo.delayBPMCroche) ? Ihm_exo.delayBPMCroche : Math.round(60000 / (bpm * 2));
                            
                            // Construire rhythmMs selon la version (difficulté)
                            const rhythmMs = (function(){
                                const arr = [];
                                const noteCount = Math.min(JoueExo.totalNotesAccExo, 8); // 8 notes max
                                const diff = (typeof JoueExo !== 'undefined' && typeof JoueExo.numDiff === 'number') ? JoueExo.numDiff : 0;
                                console.log('🎯 Construction rhythmMs (mapping v1/v2 automatique):');
                                console.log('   - diff:', diff);
                                console.log('   - crocheMs:', crocheMs);
                                if (diff === 0 || diff === 1) {
                                    let cumulativeCroches = 0;
                                    for (let i = 1; i <= noteCount; i++) {
                                        const stepCroches = (diff === 0)
                                            ? 2 // v1: noire
                                            : (i % 2 === 1 ? 2 : 1); // v2: noire, puis croche, etc.
                                        const value = cumulativeCroches * crocheMs;
                                        arr.push(value);
                                        console.log(`   - Note ${i}: offset ${cumulativeCroches} croches → ${value}ms`);
                                        cumulativeCroches += stepCroches;
                                    }
                                    console.log('🎯 rhythmMs (v1/v2) final:', arr);
                                    return arr;
                                }
                                // Fallback: logique existante basée sur scoreBass_arr
                                console.log('   - Fallback scoreBass_arr (diff autre)');
                                for (let i = 1; i <= noteCount; i++) {
                                    const value = i * crocheMs * 2; // 2 croches par note par défaut
                                    arr.push(value);
                                }
                                console.log('🎯 rhythmMs (fallback) final:', arr);
                                return arr;
                            })();
                            
                            const baseNotes = JoueExo.exoAccENCours_arr[JoueExo.numExo].map(step => step.note);
                            const startAtMs = Date.now();
                            console.log('🎯 Démarrage détection aligné fin décompte');
                            startExerciseNoteDetection({ notes: baseNotes, bpm, crocheMs, rhythmMs, startAtMs });
                        }
                    } catch(error) {
                        console.error('❌ Erreur démarrage détection (fin décompte):', error);
                    }
                } else if (Ihm_exo.noteEncours >= 0 && Decompte.pos === 1000 && Ihm_exo.bassPartoche_idx >= 0) {
                    console.log('🎯 [DEBUG] Conditions remplies pour démarrer l\'exercice:');
                    console.log('   - noteEncours:', Ihm_exo.noteEncours);
                    console.log('   - Decompte.pos:', Decompte.pos);
                    console.log('   - bassPartoche_idx:', Ihm_exo.bassPartoche_idx);
                    // DEBUG : Ajouter des logs pour comprendre pourquoi l'exercice ne démarre pas
                    // console.log('🎯 Timer métronome - Conditions remplies:');
                    // console.log('   - noteEncours:', Ihm_exo.noteEncours);
                    // console.log('   - Decompte.pos:', Decompte.pos);
                    // console.log('   - bassPartoche_idx:', Ihm_exo.bassPartoche_idx);
                    // console.log('   - scoreBass_arr.length:', scoreBass_arr.length);
                    
                    // CORRECTION : Vérifier si l'exercice a commencé depuis trop longtemps sans progression
                    const now = Date.now();
                    if (!Ihm_exo.lastNoteTime) {
                        Ihm_exo.lastNoteTime = now;
                    }
                    
                    // CORRECTION : Réduire le timeout et améliorer la logique
                    // Si aucune note n'a été jouée depuis plus de 1 seconde ET qu'on est au début de l'exercice
                    if (now - Ihm_exo.lastNoteTime > 1000 && Ihm_exo.noteEncours === 0) {
                        // console.log('⚠️ Aucune progression depuis 1s au début, forçage du démarrage');
                        if (typeof JoueExo !== 'undefined' && typeof JoueExo.joueExoEtapeParEtape === 'function') {
                            JoueExo.joueExoEtapeParEtape();
                            Ihm_exo.lastNoteTime = now;
                        }
                        return;
                    }
                    
                    // LOG : Afficher quand une note est jouée dans le timer (LOGS SUPPRIMÉS POUR PERFORMANCE)
                    // clog.exercise('⏰ Timer joue note: noteEncours=' + Ihm_exo.noteEncours + ' countRepeat=' + JoueExo.countRepeat + ' bassPartoche_idx=' + Ihm_exo.bassPartoche_idx + ' pointeurPartoche_idx=' + Ihm_exo.pointeurPartoche_idx, 'timer');

                    // DIAGNOSTIC : Vérifier pourquoi l'exercice s'arrête (LOGS SUPPRIMÉS POUR PERFORMANCE)
                    if (Ihm_exo.bassPartoche_idx >= scoreBass_arr.length) {
                        // console.log('🛑 Exercice arrêté - bassPartoche_idx:' + Ihm_exo.bassPartoche_idx + ' scoreBass_arr.length:' + scoreBass_arr.length);
                        // clog.exercise('🛑 Exercice arrêté - bassPartoche_idx:' + Ihm_exo.bassPartoche_idx + ' scoreBass_arr.length:' + scoreBass_arr.length + ' noteEncours:' + Ihm_exo.noteEncours + ' countRepeat:' + JoueExo.countRepeat, 'end');
                        // CORRECTION : Ne pas arrêter ici, laisser joueExoEtapeParEtape gérer la fin
                        // JoueExo.stop();
                        // return;
                    }
                    
                    // CORRECTION : Synchroniser avec le système de détection de notes
                    if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.bassPartoche_idx !== 'undefined') {
                        // Synchroniser l'index de la note en cours avec le système de détection
                        if (typeof window.exerciseNoteDetection !== 'undefined' && window.exerciseNoteDetection.isActive) {
                            const expectedIndex = Ihm_exo.bassPartoche_idx % JoueExo.exoAccENCours_arr[JoueExo.numExo].length;
                            console.log(`🔍 [SYNC] Vérification synchronisation: currentNoteIndex=${window.exerciseNoteDetection.currentNoteIndex}, expectedIndex=${expectedIndex}, bassPartoche_idx=${Ihm_exo.bassPartoche_idx}`);
                            if (window.exerciseNoteDetection.currentNoteIndex !== expectedIndex) {
                                console.log(`🔄 Synchronisation index: ${window.exerciseNoteDetection.currentNoteIndex} → ${expectedIndex}`);
                                window.exerciseNoteDetection.currentNoteIndex = expectedIndex;
                            }
                            
                            // NOUVEAU : Synchroniser le timing avec le métronome
                            if (typeof window.exerciseNoteDetection.syncWithMetronome === 'function') {
                                window.exerciseNoteDetection.syncWithMetronome();
                            }
                        }
                    }
                    
                    // CORRECTION : Jouer les notes selon le pattern rythmique
                    // Vérifier que l'exercice n'est pas déjà terminé
                    if (Decompte.pos === 1000 && Ihm_exo.bassPartoche_idx < scoreBass_arr.length - 1 && !Ihm_exo.exerciseFinished) {
                        const pattern = RythmSolf.rythmeBass_arr[RythmSolf.arrIndex];
                        const beatInPattern = Ihm_exo.bassPartoche_idx % pattern.length;
                        const rhythmValue = pattern[beatInPattern];
                        
                        // CORRECTION : Vérifier si assez de temps s'est écoulé depuis la dernière note
                        const timeSinceLastNote = now - (Ihm_exo.lastNoteTime || 0);
                        // Pour la première note, démarrer immédiatement (pas de délai)
                        const requiredDelay = (Ihm_exo.bassPartoche_idx === 0) ? 0 : rhythmValue * 10;
                        
                        // DEBUG : Afficher les valeurs de timing
                        console.log('🎯 [TIMING] Vérification timing:');
                        console.log('   - bassPartoche_idx:', Ihm_exo.bassPartoche_idx);
                        console.log('   - beatInPattern:', beatInPattern);
                        console.log('   - rhythmValue:', rhythmValue);
                        console.log('   - timeSinceLastNote:', timeSinceLastNote, 'ms');
                        console.log('   - requiredDelay:', requiredDelay, 'ms');
                        console.log('   - condition:', timeSinceLastNote >= requiredDelay);
                        
                        if (timeSinceLastNote >= requiredDelay) {
                            console.log('🎯 [TIMER] Note jouée à ' + Date.now() + 'ms:');
                            console.log('   - bassPartoche_idx:', Ihm_exo.bassPartoche_idx);
                            console.log('   - beatInPattern:', beatInPattern);
                            console.log('   - rhythmValue:', rhythmValue);
                            console.log('   - timeSinceLastNote:', timeSinceLastNote, 'ms');
                            console.log('   - requiredDelay:', requiredDelay, 'ms');
                            
                            if (typeof JoueExo !== 'undefined' && typeof JoueExo.joueExoEtapeParEtape === 'function') {
                                JoueExo.joueExoEtapeParEtape();
                                Ihm_exo.lastNoteTime = now;
                                Ihm_exo.bassPartoche_idx++;
                                console.log('   - bassPartoche_idx incrémenté à:', Ihm_exo.bassPartoche_idx);
                            }
                        }
                    }

                } else {
                    // DEBUG : Ajouter des logs pour comprendre pourquoi les conditions ne sont pas remplies
                    // if (Ihm_exo.noteEncours < -1) {
                    //     console.log('⚠️ Timer métronome - noteEncours trop petit:', Ihm_exo.noteEncours);
                    // }
                    // if (Decompte.pos !== 1000) {
                    //     console.log('⚠️ Timer métronome - Decompte.pos pas à 1000:', Decompte.pos);
                    // }
                }
                //
                // JoueExo.vueMetre(true);
                //

                // CORRECTION : Vérifier d'abord si c'est la dernière note, puis incrémenter pointeurPartoche_idx
                if (Ihm_exo.bassPartoche_idx >= scoreBass_arr.length - 1) {
                    // CORRECTION : Arrêter après la dernière note et afficher la modale
                    console.log('🎯 [FIN] Dernière note jouée, arrêt du timer');
                    if (Partoche.timerMetroId) {
                        clearInterval(Partoche.timerMetroId);
                        Partoche.timerMetroId = null;
                    }
                    
                    // CORRECTION : Appeler finishExercise pour afficher la modale
                    if (typeof window.exerciseNoteDetection !== 'undefined' && typeof window.exerciseNoteDetection.finishExercise === 'function') {
                        console.log('🎯 [FIN] Appel de finishExercise() pour afficher la modale');
                        Ihm_exo.exerciseFinished = true; // Marquer l'exercice comme terminé
                        // CORRECTION : Arrêter complètement le timer pour empêcher le relancement
                        if (Partoche.timerMetroId) {
                            clearInterval(Partoche.timerMetroId);
                            Partoche.timerMetroId = null;
                            console.log('🎯 [FIN] Timer arrêté définitivement');
                        }
                        // CORRECTION : Ne pas appeler finishExercise si la détection n'est pas active
                        if (window.exerciseNoteDetection.isActive) {
                            window.exerciseNoteDetection.finishExercise();
                            console.log('🎯 [FIN] finishExercise() appelée - vérifier si la modale s\'affiche');
                        } else {
                            console.log('🎯 [FIN] Détection inactive, modal non affichée');
                        }
                    } else {
                        console.warn('⚠️ exerciseNoteDetection.finishExercise() non disponible');
                    }
                    return;
                }
                



Ihm_exo.clignoteStartCercleVert = function () {
    Ihm_exo.noteExoAJouerStyle.display = "block";
    var op = 0;
    Ihm_exo.clignotageTimer = window.setInterval(() => {

        // LogManager.debug(op);
        Ihm_exo.noteExoAJouerStyle.opacity = op;
        op = op === 0 ? 1 : 0;
    }, 500);
}
//
Ihm_exo.clignoteStopCercleVert = function () {
    Ihm_exo.noteExoAJouerStyle.opacity = 1;
    window.clearInterval(Ihm_exo.clignotageTimer);
}


//--------------------------------------
// affiche Accord TXT
Ihm_exo.posAccTxt = function () {

    // C2
    var a = JoueExo.exoS[JoueExo.numExo].notes_arr[0];
    // C
    var noteRef = a.substr(0, a.length - 1);
    AccordJoue_h1.innerHTML = noteRef + " " + JoueExo.exoS[JoueExo.numExo].nom;

    // var f = JoueExo.exoAccENCours_arr[JoueExo.numExo][0].fret;
    // var x = 0;

    // LogManager.debug("Manche.sens : " + Manche.sens);
    // LogManager.debug("Manche.frette_arr : "
    //     + visuArr(Manche.frette_arr) + "[" + (Manche.frette_arr.length - f) + "]");

    // if (Manche.sens !== "left") {
    //     affAccordJoue_sec.style.right = "auto";

    //     x = (Manche.frette_arr[Manche.frette_arr.length - f].posX - 150) + "px";
    //     affAccordJoue_sec.style.left = x;
    // } else {
    //     // droitier
    //     affAccordJoue_sec.style.left = "auto";

    //     x = Manche.width - (Manche.frette_arr[f].posX + 40) + "px";

    //     affAccordJoue_sec.style.right = x;
    // }
}

/**
 * Arrête proprement l'exercice en cours
 */
Ihm_exo.stopExo = function () {
    
    
    // Arrêter le métronome
    if (Partoche.timerMetroId) {
        clearInterval(Partoche.timerMetroId);
        Partoche.timerMetroId = null;
    }
    
    // Arrêter le clignotage
    if (Ihm_exo.clignotageTimer) {
        window.clearInterval(Ihm_exo.clignotageTimer);
        Ihm_exo.clignotageTimer = null;
    }
    
    // Masquer la note à jouer
    if (Ihm_exo.noteExoAJouerStyle) {
        Ihm_exo.noteExoAJouerStyle.display = "none";
    }
    
    // Réinitialiser les indices
    Ihm_exo.bassPartoche_idx = 0;
    Ihm_exo.noteEncours = -1;
    Ihm_exo.pointeurPartoche_idx = 0;
    
    // Arrêter l'exercice dans JoueExo
    if (JoueExo && typeof JoueExo.stop === 'function') {
        JoueExo.stop();
    }
    
    
}

// ============================================================
// NOUVELLE LOGIQUE : Timer unifié avec tableau complet
// Basée sur startExo.txt - Un seul timer, un seul tableau
// ============================================================

/**
 * Crée le tableau complet avec décompte + exercice
 * @returns {Array} Tableau des temps [0, 60, 120, 180, 240, 270, 330, 360, ...]
 */
Ihm_exo.createCompleteTimeline = function() {
    console.log('🎯 Création du tableau complet (décompte + exercice)');
    
    const timeline = [];
    let currentTime = 0;
    
    // 1. Décompte : 4, 3, 2, 1 (4 temps de croche)
    console.log('📋 Ajout du décompte:');
    for (let i = 0; i < 4; i++) {
        timeline.push(currentTime);
        console.log(`   - Position ${i}: ${currentTime}ms (décompte ${4-i})`);
        currentTime += 60; // 2 croches = 1 temps
    }
    
    // 2. Exercice : Pattern rythmique selon la difficulté
    console.log('📋 Ajout de l\'exercice:');
    const pattern = RythmSolf.rythmeBass_arr[RythmSolf.arrIndex];
    console.log(`   - Pattern utilisé: [${pattern.join(', ')}]`);
    
    for (let i = 0; i < JoueExo.totalNotesAccExo; i++) {
        const beatInPattern = i % pattern.length;
        const rhythmValue = pattern[beatInPattern];
        
        timeline.push(currentTime);
        console.log(`   - Note ${i+1}: ${currentTime}ms (${rhythmValue === 60 ? 'noire' : 'croche'})`);
        
        currentTime += rhythmValue;
    }
    
    console.log('📋 Tableau complet:', timeline);
    return timeline;
};

/**
 * Démarre l'exercice avec la nouvelle logique unifiée
 */
Ihm_exo.startExerciseUnified = function() {
    console.log('🚀 Démarrage exercice avec logique unifiée');
    
    // Créer le tableau complet
    const completeTimeline = Ihm_exo.createCompleteTimeline();
    Ihm_exo.completeTimeline = completeTimeline;
    
    // Initialiser les variables
    Ihm_exo.refTimer = 0;
    Ihm_exo.currentTimelineIndex = 0;
    Ihm_exo.exerciseStarted = false;
    
    // Masquer l'ancien modal de décompte
    const modal = document.querySelector(".modalDecompte4");
    if (modal) {
        modal.style.display = "none";
    }
    
    // Démarrer le timer unifié
    const crocheMs = Ihm_exo.delayBPMCroche; // Vitesse croche
    console.log(`⏰ Timer unifié démarré - vitesse croche: ${crocheMs}ms`);
    
    Ihm_exo.unifiedTimerId = setInterval(() => {
        Ihm_exo.refTimer += 30; // Incrémenter de 30 (une croche)
        
        // Vérifier si on doit déclencher une action
        const nextTime = completeTimeline[Ihm_exo.currentTimelineIndex];
        
        if (Ihm_exo.refTimer >= nextTime) {
            console.log(`🎯 Timer ${Ihm_exo.refTimer}ms - Action à l'index ${Ihm_exo.currentTimelineIndex}`);
            
            // Déterminer le type d'action
            if (Ihm_exo.currentTimelineIndex < 4) {
                // DÉCOMPTE
                Ihm_exo.handleCountdown(Ihm_exo.currentTimelineIndex);
            } else {
                // EXERCICE
                Ihm_exo.handleExerciseNote(Ihm_exo.currentTimelineIndex - 4);
            }
            
            Ihm_exo.currentTimelineIndex++;
            
            // Vérifier si c'est la fin
            if (Ihm_exo.currentTimelineIndex >= completeTimeline.length) {
                console.log('🏁 Fin de l\'exercice atteinte');
                Ihm_exo.finishExercise();
                return;
            }
        }
        
    }, crocheMs);
};

/**
 * Gère le décompte (4, 3, 2, 1)
 */
Ihm_exo.handleCountdown = function(countdownIndex) {
    const countdownValue = 4 - countdownIndex;
    console.log(`🔢 Décompte: ${countdownValue}`);
    
    // Afficher le modal de décompte
    const modal = document.querySelector(".modalDecompte4");
    if (modal) {
        modal.style.display = "block";
        
        // Masquer tous les chiffres
        document.querySelectorAll(".modalDecompte4 span[class^='sp']").forEach(elem => {
            elem.style.display = "none";
        });
        
        // Afficher le bon chiffre
        const spElement = document.querySelector(`.modalDecompte4 .sp${countdownIndex + 1}`);
        if (spElement) {
            spElement.style.display = "block";
            console.log(`✅ Chiffre ${countdownValue} affiché`);
        }
    }
    
    // Jouer le son métronome
    if (typeof AMP !== 'undefined' && AMP.metronome_fx) {
        AMP.metronome_fx();
    }
    
    // Si c'est le dernier décompte, préparer l'exercice
    if (countdownIndex === 3) {
        console.log('🎯 Décompte terminé, exercice prêt');
        Ihm_exo.exerciseStarted = true;
        
        // Masquer le modal de décompte
        if (modal) {
            modal.style.display = "none";
        }
        
        // Afficher la première note à jouer
        Ihm_exo.showNextNote(0);
    }
};

/**
 * Gère une note de l'exercice
 */
Ihm_exo.handleExerciseNote = function(noteIndex) {
    console.log(`🎵 Note ${noteIndex + 1} de l'exercice`);
    
    // Jouer le son métronome
    if (typeof AMP !== 'undefined' && AMP.metronome_fx) {
        AMP.metronome_fx();
    }
    
    // Animer le solfège
    if (typeof RythmSolf !== 'undefined' && RythmSolf.positionnePointeur) {
        RythmSolf.positionnePointeur(noteIndex);
    }
    
    // Afficher la note suivante à jouer
    Ihm_exo.showNextNote(noteIndex);
    
    // Mettre à jour les variables de progression
    Ihm_exo.bassPartoche_idx = noteIndex;
    Ihm_exo.noteEncours = noteIndex;
};

/**
 * Affiche la note suivante à jouer
 */
Ihm_exo.showNextNote = function(noteIndex) {
    const h1Element = document.getElementById('affGrosseNotejouee_h1');
    if (h1Element && noteIndex < JoueExo.exoAccENCours_arr[JoueExo.numExo].length) {
        const note = JoueExo.exoAccENCours_arr[JoueExo.numExo][noteIndex];
        h1Element.textContent = `Jouez : ${note.note}`;
        h1Element.style.color = '#ffff00';
        console.log(`📝 Affichage note à jouer: ${note.note}`);
    }
};

/**
 * Termine l'exercice
 */
Ihm_exo.finishExercise = function() {
    console.log('🏁 Fin de l\'exercice');
    
    // Arrêter le timer
    if (Ihm_exo.unifiedTimerId) {
        clearInterval(Ihm_exo.unifiedTimerId);
        Ihm_exo.unifiedTimerId = null;
    }
    
    // Afficher la modal de fin
    if (typeof Ihm_glob !== 'undefined' && Ihm_glob.result_Show) {
        Ihm_glob.result_Show();
    }
};

// ============================================================
// ANCIENNE LOGIQUE (COMMENTÉE)
// ============================================================

/*
// ANCIENNE LOGIQUE - À SUPPRIMER APRÈS TESTS
Ihm_exo.joueExoClick = function () {
    // ... ancien code commenté ...
};

// ANCIENNE LOGIQUE - À SUPPRIMER APRÈS TESTS
Partoche.timerMetroId = setInterval(() => {
    // ... ancien code commenté ...
}, Ihm_exo.delayBPMCroche);
*/



