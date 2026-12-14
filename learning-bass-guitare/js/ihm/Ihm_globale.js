
function Ihm_glob() { }

Ihm_glob.btnPlay = {};
Ihm_glob.imgBtnPlay = {};
Ihm_glob.tId = 0;
//
Ihm_glob.timerIDReClick = 0;
Ihm_glob.delaiNextClickOk_b = true;
Ihm_glob.isProcessingClick = false;
Ihm_glob.ensureAccordTimeoutId = null;
//
Ihm_glob.init = function () {
    // console.log('🔧 Initialisation de Ihm_glob...'); // LOGS SUPPRIMÉS POUR PERFORMANCE
    
    // CORRECTION : Utiliser le bon sélecteur pour le bouton play/stop
    Ihm_glob.btnPlay = document.querySelector(".nav-play-control");
    // console.log('🔍 btnPlay trouvé:', !!Ihm_glob.btnPlay); // LOGS SUPPRIMÉS POUR PERFORMANCE
    
    Ihm_glob.imgBtnPlay = document.querySelector(".nav-play-control img");
    // console.log('🔍 imgBtnPlay trouvé:', !!Ihm_glob.imgBtnPlay); // LOGS SUPPRIMÉS POUR PERFORMANCE
    
    //
    Ihm_glob.initEvent3Btn();
    // console.log('✅ Ihm_glob initialisé'); // LOGS SUPPRIMÉS POUR PERFORMANCE
}

/**
 * Les 3 boutons de la modal, plus qq boutons...
 */
Ihm_glob.initEvent3Btn = function () {
    // console.log('🔧 Initialisation des événements des boutons...'); // LOGS SUPPRIMÉS POUR PERFORMANCE
    
    // 3Btn
    const btnFermeSeq0 = document.querySelector("#btn_fermeSeq0");
    if (btnFermeSeq0) {
        btnFermeSeq0.addEventListener("click", function (event) {
            // Arrêter le décompte automatique
            Ihm_listeExo.affDiv();
        });
        console.log('✅ Événement attaché à #btn_fermeSeq0');
    } else {
        console.warn('⚠️ #btn_fermeSeq0 non trouvé');
    }
    
    const btnModal = document.querySelector(".btnJoueExo.modal");
    if (btnModal) {
        btnModal.addEventListener("click", function (event) {
            // Fermer la fenêtre 3 boutons puis lancer l'exo
            event.preventDefault();
            event.stopPropagation();
            Ihm_glob.modal3Btn_Hide();
            Ihm_glob.playClick();
        });
        console.log('✅ Événement attaché à .btnJoueExo.modal');
    } else {
        console.warn('⚠️ .btnJoueExo.modal non trouvé');
    }
    
    const btnModal1 = document.querySelector(".btnJoueExo.modal1");
    if (btnModal1) {
        btnModal1.addEventListener("click", function (event) {
            // CORRECTION : Tout arrêter et fermer la fenêtre
            console.log('🛑 Bouton "tout arrêter" cliqué');
            
            // Arrêter le décompte automatique
            Ihm_glob.stopAutoReplay();
            
            // Arrêter l'exercice en cours
            if (JoueExo && JoueExo.play_b) {
                JoueExo.play_b = false;
                JoueExo.stop();
            }
            
            // Masquer la fenêtre les3Btn
            Ihm_glob.modal3Btn_Hide();
            
            // Remettre le bouton play en mode normal
            Ihm_glob.resetPlayButton();
            
            // Masquer les animations
            if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.cercles_arrowHide === 'function') {
                Ihm_Manche.cercles_arrowHide();
            }
        });
        console.log('✅ Événement attaché à .btnJoueExo.modal1');
    } else {
        console.warn('⚠️ .btnJoueExo.modal1 non trouvé');
    }
    
    //++
    const btnArrow = document.querySelector(".btn_fermeSeq.arrow");
    if (btnArrow) {
        btnArrow.addEventListener("click", function (event) {
            Ihm_listeExo.affDiv();
        });
        console.log('✅ Événement attaché à .btn_fermeSeq.arrow');
    } else {
        console.warn('⚠️ .btn_fermeSeq.arrow non trouvé');
    }
    
    // Attendre que le bouton play/stop soit disponible
    const attachPlayStopEvent = () => {
        // CORRECTION : Utiliser le bon sélecteur
        const btnPlayStop = document.querySelector(".nav-play-control");
        console.log('🔍 Recherche du bouton play/stop:', btnPlayStop);
        if (btnPlayStop && btnPlayStop.dataset.playStopBound !== 'true') {
            btnPlayStop.dataset.playStopBound = 'true';
                    btnPlayStop.addEventListener("click", function (event) {
            console.log('🎯 Clic sur le bouton play/stop détecté');
            event.preventDefault();
            event.stopPropagation();
            if(typeof Ihm_glob !== 'undefined' && typeof Ihm_glob.playClick === 'function') {
                Ihm_glob.playClick();
            } else {
                console.error('❌ Ihm_glob.playClick non disponible');
            }
        });
            console.log('✅ Événement attaché à .nav-play-control');
            return true;
        } else if (btnPlayStop) {
            return true;
        } else {
            console.warn('⚠️ .nav-play-control non trouvé, nouvelle tentative dans 100ms');
            return false;
        }
    };
    
    // Essayer immédiatement, puis avec un délai si nécessaire
    if (!attachPlayStopEvent()) {
        setTimeout(() => {
            if (!attachPlayStopEvent()) {
                setTimeout(() => {
                    if (!attachPlayStopEvent()) {
                        setTimeout(attachPlayStopEvent, 1000);
                    }
                }, 500);
            }
        }, 100);
    }
    
    const affGrosseNote = document.querySelector("#affGrosseNotejouee_sec");
    if (affGrosseNote) {
        affGrosseNote.addEventListener("click", function (event) {
            AudioIN.onOff();
        });
        console.log('✅ Événement attaché à #affGrosseNotejouee_sec');
    } else {
        console.warn('⚠️ #affGrosseNotejouee_sec non trouvé');
    }

    // L'alignement des boutons de résultat est géré par le CSS responsive.
}

/**
 * Masque la fenêtre modal 3 boutons
 */
Ihm_glob.modal3Btn_Hide = function () {
    const modalDiv = document.querySelector(".modalCadre3Btn_div");
    if (modalDiv) {
        modalDiv.style.display = "none";
        console.log('✅ Modal 3 boutons masquée');
    }
    
    // CORRECTION : Remettre le flag result_Show à false
    Ihm_glob.result_Show.isShowing = false;
    
    // Arrêter le décompte automatique s'il est en cours
    if (Ihm_glob.tId) {
        clearInterval(Ihm_glob.tId);
        Ihm_glob.tId = null;
        console.log('🛑 Décompte automatique arrêté');
    }
}

/**
 * Affiche modalCadre3Btn_div
 * avec décompte play 4321
 */
Ihm_glob.modal3Btn_Show = function () {

    
    // Arrêter un timer existant
    if (Ihm_glob.tId) {
        window.clearInterval(Ihm_glob.tId);
        Ihm_glob.tId = null;
    }
    
    // Afficher la fenêtre
    document.querySelector(".modalCadre3Btn_div").style.display = "block";
    
    // Attacher les événements aux boutons de la modal
    Ihm_glob.attachModal3BtnEvents();
    
    // Initialiser le décompte à 4
    var val = 4;
    document.querySelector(".modalCadre3Btn_div .decompte").innerHTML = val;
    
    function decompte4321() {

        document.querySelector(".modalCadre3Btn_div .decompte").innerHTML = val;
        val--;
        
        if (val < 0) {

            Ihm_glob.modal3Btn_Hide();
            Ihm_glob.playClick();
        }
    }

    // Lancer le décompte toutes les 750ms
    Ihm_glob.tId = window.setInterval(() => {
        // Le décompte doit continuer même si l'exercice n'est pas en cours
        // car c'est justement pour relancer l'exercice
        decompte4321();
    }, 750);

        // CORRECTION : Lancer le décompte automatique pour relancer l'exercice
        // Seulement si l'exercice n'a pas été réussi (plus de 2 fautes) ET qu'il n'est pas déjà en cours de relancement
        // ET que l'exercice est vraiment terminé (toutes les notes ont été jouées)
        // ET que l'exercice a atteint la fin (currentNoteIndex >= 8)
        // ET que l'exercice n'a PAS été réussi (pas de retour automatique à l'accueil)
        // ET que l'utilisateur n'est pas revenu à l'accueil
        // ET que l'exercice n'est PAS en cours de finition (pas de redirection en cours)
        // ET que la section exercice est visible (pas de retour à l'accueil)
        const seqSec = document.getElementById('seq_sec');
        const isExerciseSectionVisible = seqSec && seqSec.style.display !== 'none';
        
        if (typeof JoueExo !== 'undefined' && JoueExo.notesMalJouees >= 2 && !Ihm_glob.isAutoReplaying && 
            JoueExo.notesBienJouees + JoueExo.notesMalJouees >= 8 &&
            typeof window.exerciseNoteDetection !== 'undefined' && window.exerciseNoteDetection.currentNoteIndex >= 8 &&
            !Ihm_glob.result_Show.isShowing && // Ne pas relancer si la modal de fin est affichée
            typeof Menu !== 'undefined' && Menu.pageCourante !== 'accueil_sec' && // Ne pas relancer si on est à l'accueil
            !Ihm_glob.exerciseFinishing && // Ne pas relancer si l'exercice est en cours de finition
            isExerciseSectionVisible) { // Ne pas relancer si la section exercice n'est pas visible
            console.log('🔄 Décompte automatique lancé pour relancer l\'exercice (plus de 2 fautes et exercice terminé)');
            Ihm_glob.isAutoReplaying = true; // Éviter la boucle
            Ihm_glob.startAutoReplay();
        } else {
            console.log('✅ Exercice réussi, relancement déjà en cours, exercice non terminé, pas assez de notes jouées, modal de fin affichée, retour à l\'accueil, exercice en finition, ou section exercice masquée, pas de relancement automatique');
        }
}

/**
 * Affiche modalCadre3Btn_div
 * puis update score
 */
Ihm_glob.result_Show = function (finalScores = null) {
    
    // CORRECTION : Éviter les appels multiples de result_Show
    if (Ihm_glob.result_Show.isShowing) {
        console.log('⚠️ result_Show déjà en cours, réinitialisation du flag');
        Ihm_glob.result_Show.isShowing = false;
    }
    Ihm_glob.result_Show.isShowing = true;
    
    // CORRECTION : Arrêter la détection de notes immédiatement
    if (typeof window.exerciseNoteDetection !== 'undefined') {
        console.log('🛑 Arrêt de la détection de notes dans result_Show');
        try {
            if (typeof window.exerciseNoteDetection.stop === 'function') {
                window.exerciseNoteDetection.stop();
            } else {
                window.exerciseNoteDetection.isActive = false;
                window.exerciseNoteDetection.hasStarted = false;
            }
        } catch (e) {
            console.warn('⚠️ Erreur lors de l\'arrêt de la détection:', e);
            window.exerciseNoteDetection.isActive = false;
            window.exerciseNoteDetection.hasStarted = false;
        }
    }
    
    // CORRECTION : Ajouter un délai pour s'assurer que le dernier score soit comptabilisé
    setTimeout(() => {
        const modalDiv = document.querySelector(".modalCadre3Btn_div");
        if (modalDiv) {
            // CORRECTION : Utiliser style.display pour afficher la fenêtre
            modalDiv.style.display = "block";
            console.log('✅ Fenêtre les3Btns affichée (avec délai)');
            
            // Rebuild the structured result markup instead of reusing legacy score HTML.
            Ihm_score.updateScore();

            // CORRECTION : Mettre à jour les scores dans la modal avec les scores capturés
            if (finalScores) {
                console.log('📊 Mise à jour des scores dans la modal:', finalScores);
                const totalAffiche = Math.max(
                    finalScores.totalNotesAJouer || 0,
                    (finalScores.notesBienJouees || 0) + (finalScores.notesMalJouees || 0)
                );
                
                // Mettre à jour les spans de score dans la modal
                const scoreOkSpan = document.querySelector('.modalWin_div .result .notesBJ');
                const scoreKoSpan = document.querySelector('.modalWin_div .result .notesMalJ');
                const scoreTotalSpans = document.querySelectorAll('.modalWin_div .result .notesTAJ');
                
                if (scoreOkSpan) scoreOkSpan.textContent = finalScores.notesBienJouees;
                if (scoreKoSpan) scoreKoSpan.textContent = finalScores.notesMalJouees;
                scoreTotalSpans.forEach(span => {
                    span.textContent = totalAffiche;
                });
                
                console.log('✅ Scores mis à jour dans la modal');
            } else {
                // CORRECTION : Utiliser les scores de JoueExo au lieu de Ihm_score
                console.log('⚠️ Aucun score fourni, utilisation des scores de JoueExo');
                if (typeof JoueExo !== 'undefined') {
                    const finalScores = {
                        notesBienJouees: JoueExo.notesBienJouees || 0,
                        notesMalJouees: JoueExo.notesMalJouees || 0,
                        totalNotesAJouer: JoueExo.totalNotesAJouer || JoueExo.totalCoupExo || 0
                    };
                    console.log('📊 Scores de JoueExo utilisés dans la modal:', finalScores);
                    const totalAffiche = Math.max(
                        finalScores.totalNotesAJouer,
                        finalScores.notesBienJouees + finalScores.notesMalJouees
                    );
                    
                    // Mettre à jour les spans de score dans la modal
                    const scoreOkSpan = document.querySelector('.modalWin_div .result .notesBJ');
                    const scoreKoSpan = document.querySelector('.modalWin_div .result .notesMalJ');
                    const scoreTotalSpans = document.querySelectorAll('.modalWin_div .result .notesTAJ');
                    
                    if (scoreOkSpan) scoreOkSpan.textContent = finalScores.notesBienJouees;
                    if (scoreKoSpan) scoreKoSpan.textContent = finalScores.notesMalJouees;
                    scoreTotalSpans.forEach(span => {
                        span.textContent = totalAffiche;
                    });
                    
                    console.log('✅ Scores de JoueExo mis à jour dans la modal');
                } else {
                    // Fallback : utiliser Ihm_score.updateScore() si JoueExo n'est pas disponible
                    console.log('⚠️ JoueExo non disponible, utilisation du fallback Ihm_score');
                    Ihm_score.updateScore();
                }
            }
            
            // NOUVEAU : Vérifier si l'exercice est réussi (critère aligné avec la progression)
            const notesMalJouees = finalScores ? finalScores.notesMalJouees : (JoueExo ? JoueExo.notesMalJouees : 0);
            const maxFaults = (typeof Ihm_listeExo !== 'undefined' && typeof Ihm_listeExo.getMaxFaults === 'function' && typeof JoueExo !== 'undefined')
                ? Ihm_listeExo.getMaxFaults(JoueExo.numExo, JoueExo.niveau)
                : 2;
            const isExerciseSuccessful = notesMalJouees <= maxFaults;
            
            console.log(`📊 Évaluation de l'exercice: ${notesMalJouees} fautes (max ${maxFaults}) - ${isExerciseSuccessful ? '✅ RÉUSSI' : '❌ ÉCHOUÉ'}`);

            // Feedback visuel clair : contour vert (ok) / rouge (ko)
            const modalWin = document.querySelector('.modalCadre3Btn_div .modalWin_div');
            if (modalWin) {
                modalWin.classList.remove('result-success', 'result-fail');
                modalWin.classList.add(isExerciseSuccessful ? 'result-success' : 'result-fail');
            }

            // Annuler un éventuel auto-replay précédent
            if (Ihm_glob.autoReplayTimeoutId) {
                clearTimeout(Ihm_glob.autoReplayTimeoutId);
                Ihm_glob.autoReplayTimeoutId = null;
            }
            
            // Auto-replay uniquement si échec. En cas de succès on retourne à l'accueil.
            Ihm_glob.attachModal3BtnEvents({ autoReplay: !isExerciseSuccessful });
            
            if (isExerciseSuccessful) {
                // EXERCICE RÉUSSI : Activer l'exercice suivant et retourner à l'accueil
                console.log('🎉 Exercice réussi - Activation de l\'exercice suivant et retour à l\'accueil');
                
                // CORRECTION : Marquer l'exercice comme en cours de finition pour éviter le relancement
                Ihm_glob.exerciseFinishing = true;

                // Demande d'avis Google Play (module commun « Mes autres apps ») : compte une réussite
                if (window.AutresApps && typeof window.AutresApps.noteSuccess === 'function') {
                    setTimeout(function () { window.AutresApps.noteSuccess(); }, 2500);
                }
                
                // Activer l'exercice suivant via Ihm_listeExo
                if (typeof Ihm_listeExo !== 'undefined' && typeof Ihm_listeExo.checkResult === 'function') {
                    const reussi_o = Ihm_listeExo.checkResult();
                    console.log('✅ Résultat de checkResult:', reussi_o);
                    
                    if (reussi_o && reussi_o._b) {
                        console.log(`🎯 Exercice suivant activé: exercice ${reussi_o.numExoOn}, difficulté ${reussi_o.numDiffOn}`);
                        
                        // Retourner à l'accueil après un délai
                        setTimeout(() => {
                            console.log('🏠 Retour automatique à l\'accueil après exercice réussi');
                            Ihm_glob.modal3Btn_Hide();
                            
                            if (typeof window.backToAccueil === 'function') {
                                window.backToAccueil();
                            } else {
                                // Fallback : retour manuel à l'accueil
                                console.log('🔄 Retour manuel à l\'accueil');
                                const seqSec = document.getElementById('seq_sec');
                                if (seqSec) {
                                    seqSec.style.display = 'none';
                                }
                                if (typeof Ihm_listeExo !== 'undefined' && typeof Ihm_listeExo.affDiv === 'function') {
                                    Ihm_listeExo.affDiv();
                                }
                            }
                            
                            // CORRECTION : Réinitialiser le flag après le retour
                            setTimeout(() => {
                                Ihm_glob.exerciseFinishing = false;
                                console.log('✅ Flag exerciseFinishing réinitialisé');
                            }, 2000); // Augmenter le délai pour éviter le relancement
                        }, 2000); // Délai de 2 secondes pour que l'utilisateur voie le résultat
                    } else {
                        // Critère visuel succès mais progression refusée (cas rare) : ne pas relancer en boucle
                        console.warn('⚠️ Succès visuel mais checkResult non concluant - pas de relance auto');
                        Ihm_glob.exerciseFinishing = false;
                    }
                } else {
                    console.error('❌ Ihm_listeExo.checkResult non disponible');
                    Ihm_glob.exerciseFinishing = false;
                }
            } else {
                // EXERCICE ÉCHOUÉ : Permettre le relancement
                console.log('😔 Exercice échoué - Permettre le relancement');
            }

        } else {
            console.error('❌ modalCadre3Btn_div non trouvé');
        }
        
        // Remettre l'icône en mode play quand l'exercice se termine
        Ihm_glob.resetPlayButton();
        
    }, 200); // Délai de 200ms pour laisser le temps au dernier score d'être comptabilisé
}

/**
 * Attache les événements aux boutons de la modal 3 boutons
 */
Ihm_glob.attachModal3BtnEvents = function (options = {}) {
    const autoReplay = options.autoReplay !== false;
    console.log('🔧 Attachement des événements aux boutons de la modal (autoReplay=' + autoReplay + ')');
    
    // Vérifier que backToAccueil est disponible
    console.log('🔍 Vérification de backToAccueil:');
    console.log('   - typeof window.backToAccueil:', typeof window.backToAccueil);
    console.log('   - window.backToAccueil:', window.backToAccueil);
    
    // Bouton retour (flèche)
    const btnRetour = document.querySelector('#btn_fermeSeq0');
    if (btnRetour) {
        console.log('✅ Bouton retour trouvé:', btnRetour);
        console.log('   - Classes:', btnRetour.className);
        console.log('   - Style pointer-events:', btnRetour.style.pointerEvents);
        
        // CORRECTION : Supprimer tous les événements existants et en ajouter de nouveaux
        const newBtnRetour = btnRetour.cloneNode(true);
        btnRetour.parentNode.replaceChild(newBtnRetour, btnRetour);
        
        newBtnRetour.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('🎯 Clic sur bouton retour de la modal');
            Ihm_glob.result_Show.isShowing = false;
            Ihm_glob.modal3Btn_Hide();
            if (typeof window.backToAccueil === 'function') {
                console.log('✅ Appel de backToAccueil()');
                window.backToAccueil();
            } else {
                console.error('❌ Fonction backToAccueil non disponible');
                // Fallback : essayer de revenir à l'accueil manuellement
                console.log('🔄 Tentative de retour manuel à l\'accueil');
                const seqSec = document.getElementById('seq_sec');
                if (seqSec) {
                    seqSec.style.display = 'none';
                    console.log('✅ Section exercice masquée');
                }
                if (typeof Ihm_listeExo !== 'undefined' && typeof Ihm_listeExo.affDiv === 'function') {
                    Ihm_listeExo.affDiv();
                    console.log('✅ Liste des exercices affichée');
                }
            }
        });
    } else {
        console.error('❌ Bouton retour #btn_fermeSeq0 non trouvé');
    }
    
    // Bouton play avec décompte
    const btnPlay = document.querySelector('.modalCadre3Btn_div .btnJoueExo.modal');
    if (btnPlay) {
        console.log('✅ Bouton play trouvé:', btnPlay);
        
        // CORRECTION : Supprimer tous les événements existants et en ajouter de nouveaux
        const newBtnPlay = btnPlay.cloneNode(true);
        btnPlay.parentNode.replaceChild(newBtnPlay, btnPlay);
        
        // Décompte automatique sur le bouton du milieu (uniquement si demandé, ex: échec)
        const decompteElement = newBtnPlay.querySelector('.decompte');
        if (autoReplay) {
            Ihm_glob.startAutoReplayWithCountdown(newBtnPlay);
        } else if (decompteElement) {
            if (Ihm_glob.autoReplayTimeoutId) {
                clearTimeout(Ihm_glob.autoReplayTimeoutId);
                Ihm_glob.autoReplayTimeoutId = null;
            }
            decompteElement.textContent = '';
        }
        
        newBtnPlay.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('🎯 Clic sur bouton play de la modal');
            Ihm_glob.result_Show.isShowing = false;
            Ihm_glob.modal3Btn_Hide();
            
            // CORRECTION : Réinitialiser complètement l'exercice avant de relancer
            try {
                // Arrêter l'exercice en cours
                if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.stopExo === 'function') {
                    Ihm_exo.stopExo();
                }
                
                // Réinitialiser JoueExo
                if (typeof JoueExo !== 'undefined') {
                    JoueExo.play_b = false;
                    JoueExo.notesBienJouees = 0;
                    JoueExo.notesMalJouees = 0;
                    JoueExo.countRepeat = 0;
                }
                
                // CORRECTION : Réinitialiser les scores de la détection de notes
                if (typeof window.exerciseNoteDetection !== 'undefined' && typeof window.exerciseNoteDetection.resetScores === 'function') {
                    window.exerciseNoteDetection.resetScores();
                    console.log('✅ Scores de détection réinitialisés');
                }
                
                // CORRECTION : Réinitialiser le flag de result_Show pour permettre un nouvel affichage
                Ihm_glob.result_Show.isShowing = false;
                
                // Relancer l'exercice
                setTimeout(() => {
                    if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.joueExoClick === 'function') {
                        Ihm_exo.joueExoClick();
                    }
                }, 100);
                
            } catch (error) {
                console.error('❌ Erreur lors du relancement:', error);
            }
        });
    } else {
        console.error('❌ Bouton play non trouvé');
    }
    
    // Bouton stop
    const btnStop = document.querySelector('.modalCadre3Btn_div .btnJoueExo.modal1');
    if (btnStop) {
        console.log('✅ Bouton stop trouvé:', btnStop);
        
        // CORRECTION : Supprimer tous les événements existants et en ajouter de nouveaux
        const newBtnStop = btnStop.cloneNode(true);
        btnStop.parentNode.replaceChild(newBtnStop, btnStop);
        
        newBtnStop.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('🎯 Clic sur bouton stop de la modal');
            
            // ARRÊT COMPLET : Arrêter tous les systèmes
            console.log('🛑 Arrêt complet de l\'exercice via modal');
            
            // 1. Arrêter le décompte automatique AVANT TOUT
            if (Ihm_glob.autoReplayTimeoutId) {
                clearTimeout(Ihm_glob.autoReplayTimeoutId);
                Ihm_glob.autoReplayTimeoutId = null;
                console.log('✅ Décompte automatique arrêté');
            }
            
            // 2. Arrêter l'exercice principal
            if (JoueExo && JoueExo.play_b) {
                JoueExo.play_b = false;
                console.log('✅ JoueExo.play_b mis à false');
            }
            
            // 3. Arrêter le système de détection
            if (typeof exerciseNoteDetection !== 'undefined' && exerciseNoteDetection.isActive) {
                exerciseNoteDetection.stop();
                console.log('✅ Système de détection arrêté');
            }
            
            // 4. Arrêter tous les timers
            if (typeof Ihm_exo !== 'undefined' && Ihm_exo.unifiedTimerId) {
                clearInterval(Ihm_exo.unifiedTimerId);
                Ihm_exo.unifiedTimerId = null;
                console.log('✅ Timer unifié arrêté');
            }
            
            if (typeof Partoche !== 'undefined' && Partoche.timerMetroId) {
                clearInterval(Partoche.timerMetroId);
                Partoche.timerMetroId = null;
                console.log('✅ Timer métronome arrêté');
            }
            
            // 5. Masquer la modal
            Ihm_glob.result_Show.isShowing = false;
            Ihm_glob.modal3Btn_Hide();
            
            // 6. Réinitialiser le flag de result_Show
            Ihm_glob.result_Show.isShowing = false;
            Ihm_glob.exerciseFinishing = false;
            
            // 7. Remettre le bouton play en mode normal
            Ihm_glob.resetPlayButton();
            
            console.log('✅ Arrêt complet terminé');
        });
    } else {
        console.error('❌ Bouton stop non trouvé');
    }
}

/**
 * Remet le bouton play en mode play
 */
Ihm_glob.resetPlayButton = function () {
    // CORRECTION : S'assurer que l'icône est remise en play
    const imgBtnPlay = document.querySelector(".nav-play-control img");
    if (imgBtnPlay) {
        imgBtnPlay.src = "img/icone/play.svg";
        Ihm_glob.imgBtnPlay = imgBtnPlay;
        console.log('✅ Bouton play remis en mode normal');
    }
    
    // S'assurer que l'exercice est arrêté
    JoueExo.play_b = false;
}

/**
 * Démarre le décompte automatique (4→3→2→1) dans le bouton Play de la modale,
 * puis relance l'exercice. Indépendant du décompte d'entrée (Decompte 1→2→3→4).
 */
Ihm_glob.startAutoReplayWithCountdown = function (button) {
    console.log('🔄 Démarrage du décompte (4→3→2→1) sur le bouton Play');

    // Protéger contre plusieurs timers
    if (Ihm_glob.tId) {
        clearInterval(Ihm_glob.tId);
        Ihm_glob.tId = null;
    }

    // Réinitialiser les scores pour le relancement
    if (typeof JoueExo !== 'undefined') {
        JoueExo.notesBienJouees = 0;
        JoueExo.notesMalJouees = 0;
    }
    if (typeof window.exerciseNoteDetection !== 'undefined' && typeof window.exerciseNoteDetection.resetScores === 'function') {
        try { window.exerciseNoteDetection.resetScores(); } catch(_) {}
    }

    // Élément d'affichage du décompte dans la modale
    const decompteElement = button ? button.querySelector('.decompte') : document.querySelector('.modalCadre3Btn_div .decompte');
    if (!decompteElement) {
        console.warn('⚠️ Élément .decompte du bouton modal introuvable');
        return;
    }

    // RESTAURÉ : Décompte de 4 secondes avant le relancement automatique
    console.log('🔄 Décompte de 4 secondes avant relancement automatique');
    
    // Afficher le décompte dans la modale
    let countdown = 4;
    
    const updateCountdown = () => {
        if (countdown > 0) {
            decompteElement.textContent = countdown;
            countdown--;
            Ihm_glob.autoReplayTimeoutId = setTimeout(updateCountdown, 1000);
        } else {
            // Relancer l'exercice après 4 secondes
            console.log('🔄 Relancement automatique après décompte de 4 secondes');
            // Réinitialiser le décompte d'entrée pour forcer l'affichage 4→1 au relancement
            try {
                if (typeof Decompte !== 'undefined' && typeof Decompte.reset === 'function') {
                    Decompte.reset();
                } else if (typeof Decompte !== 'undefined') {
                    Decompte.pos = 0;
                    Decompte.countdownValue = 4;
                }
            } catch (e) {
                console.warn('⚠️ Impossible de réinitialiser Decompte:', e);
            }

            // S'assurer que le flag de décompte de l'exo sera relancé
            try {
                if (typeof Ihm_exo !== 'undefined') {
                    Ihm_exo.decompteStarted = false;
                }
            } catch (_) {}

            Ihm_glob.modal3Btn_Hide();
            setTimeout(() => {
                Ihm_glob.playClick();
            }, 100);
        }
    };
    
    updateCountdown();
}

// Alias pour compatibilité
Ihm_glob.startAutoReplay = Ihm_glob.startAutoReplayWithCountdown;

/******************************************************************
 * 
 * Bouton play/stop de l'IHM
 * 
 */
Ihm_glob.playClick = function () {
    // NOUVEAU : Logs détaillés pour diagnostiquer le problème de décompte
    console.log('🔍 [PLAYCLICK-DEBUG] playClick() appelé');
    console.log('🔍 [PLAYCLICK-DEBUG] isAutoReplaying:', Ihm_glob.isAutoReplaying);
    console.log('🔍 [PLAYCLICK-DEBUG] isProcessingClick:', Ihm_glob.isProcessingClick);
    
    // CORRECTION : Vérifier si on est déjà en mode "stop" (exercice en cours)
    const imgBtnPlay = document.querySelector(".nav-play-control img");
    console.log('🔍 [PLAYCLICK-DEBUG] imgBtnPlay trouvé:', !!imgBtnPlay);
    if (imgBtnPlay) {
        console.log('🔍 [PLAYCLICK-DEBUG] src du bouton:', imgBtnPlay.src);
        console.log('🔍 [PLAYCLICK-DEBUG] contient stop.svg:', imgBtnPlay.src && imgBtnPlay.src.includes('stop.svg'));
    }
    
    // CORRECTION : Capturer isAutoReplaying AVANT toute autre logique
    const wasAutoReplaying = Ihm_glob.isAutoReplaying;

    if (Ihm_exo.listenPreviewActive) {
        Ihm_exo.stopExo();
        return;
    }

    if (Ihm_exo.listenTransitionTimeoutId) {
        clearTimeout(Ihm_exo.listenTransitionTimeoutId);
        Ihm_exo.listenTransitionTimeoutId = null;
    }

    if (Ihm_exo.skipListenPreviewOnce) {
        Ihm_exo.skipListenPreviewOnce = false;
    } else if (
        imgBtnPlay &&
        imgBtnPlay.src &&
        imgBtnPlay.src.includes('play.svg') &&
        !wasAutoReplaying &&
        typeof Ihm_exo.shouldShowListenPreview === 'function' &&
        Ihm_exo.shouldShowListenPreview()
    ) {
        if (Ihm_exo.startListenPreview()) {
            return;
        }
    }
    
    // CORRECTION : Ne pas arrêter l'exercice si c'est un relancement automatique
    if (imgBtnPlay && imgBtnPlay.src && imgBtnPlay.src.includes('stop.svg') && !wasAutoReplaying) {
        Ihm_exo.stopExo();
        return;
    }

    // CORRECTION : Éviter les clics multiples
    if (Ihm_glob.isProcessingClick) {
        console.log('⚠️ Clic ignoré - traitement en cours');
        console.log('🔍 [PLAYCLICK-DEBUG] CAUSE PROBLÈME: Clic ignoré car traitement en cours');
        return;
    }
    Ihm_glob.isProcessingClick = true;

    // try {
    //     window.clearTimeout(Ihm_glob.timerIDReClick);
    // } catch (error) { }

    // Ihm_glob.timerIDReClick = window.setTimeout(() => {
    //     Ihm_glob.delaiNextClickOk_b = true;
    // }, 500);

    // CORRECTION : Démarrer directement l'exercice
            console.log('🎯 Démarrage de l\'exercice');

    // IMPORTANT (mobile/iOS): débloquer l'audio dans le geste utilisateur (clic Play)
    try {
        if (typeof AMP !== 'undefined') {
            if (!AMP.actx && typeof AMP.initSound === 'function') AMP.initSound();
            if (AMP.actx && AMP.actx.state === 'suspended' && typeof AMP.actx.resume === 'function') {
                AMP.actx.resume().catch(() => {});
            }
            if (typeof AMP.sonParInstr === 'function' && !AMP.instruMonof) {
                AMP.sonParInstr();
            }
        }
    } catch (_e) {}
    
    // CORRECTION : Réinitialiser le flag de relancement automatique APRÈS avoir vérifié s'il faut arrêter
    Ihm_glob.isAutoReplaying = false;
    console.log('🔍 [PLAYCLICK-DEBUG] isAutoReplaying remis à false (était:', wasAutoReplaying, ')');
    
    // CORRECTION : Changer l'icône en stop immédiatement
    if (imgBtnPlay) {
        imgBtnPlay.src = "img/icone/stop.svg";
        Ihm_glob.imgBtnPlay = imgBtnPlay;
                    console.log('✅ Icône changée en stop');
        } else {
            console.error('❌ Img bouton play non trouvée');
        }
    
                        // CORRECTION : Ne pas remettre Decompte.pos à 0 ici car cela cause une boucle
                    // Le décompte sera réinitialisé naturellement par Decompte.go()
                    if (typeof Decompte !== 'undefined') {
                        console.log('🔍 [PLAYCLICK-DEBUG] Decompte.pos actuel:', Decompte.pos);
                        // Ne pas remettre à 0 ici
                    }
    
    // Masquer le modal de décompte s'il est visible
    const modal = document.querySelector(".modalDecompte4");
    if (modal) {
        modal.style.display = "none";
    }
    
    // Démarrer l'exercice
    Ihm_score.raz();
    
    // CORRECTION : Forcer la visibilité de affAccordJoue_sec au démarrage
    if (Ihm_glob.ensureAccordTimeoutId) {
        clearTimeout(Ihm_glob.ensureAccordTimeoutId);
    }
    Ihm_glob.ensureAccordTimeoutId = setTimeout(() => {
        Ihm_glob.ensureAccordTimeoutId = null;
        if (window.exerciseNoteDetection && typeof window.exerciseNoteDetection.ensureAccordJoueVisible === 'function') {
            window.exerciseNoteDetection.ensureAccordJoueVisible();
        }
    }, 200);
    
    console.log('🎯 Menu.pageCourante:', Menu.pageCourante);
    switch (Menu.pageCourante) {
        case 'exoArpege_sec':
            console.log('🎯 Lancement de l\'exercice via Ihm_exo.joueExoClick()');
            Ihm_exo.joueExoClick();
            break;
        case 'seq_sec':
            console.log('🎯 Lancement de l\'exercice via AMP.playPartocheIHM()');
            window.clearInterval(Ihm_listeExo.departCercleTimer);
            Ihm_exo.noteExoAJouerStyle.display = "none";
            AMP.playPartocheIHM();
            break;
        default:
            console.error("❌ Page courante non gérée:", Menu.pageCourante);
            // Essayer de lancer l'exercice même si la page n'est pas reconnue
            if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.joueExoClick === 'function') {
                console.log('🎯 Tentative de lancement via Ihm_exo.joueExoClick()');
                Ihm_exo.joueExoClick();
            } else if (typeof AMP !== 'undefined' && typeof AMP.playPartocheIHM === 'function') {
                console.log('🎯 Tentative de lancement via AMP.playPartocheIHM()');
                AMP.playPartocheIHM();
            } else {
                console.error("❌ Aucune méthode de lancement disponible");
            }
            break;
    }
    
    // Libérer le flag après un délai pour permettre les clics suivants
    setTimeout(() => {
        Ihm_glob.isProcessingClick = false;
        console.log('🔍 [PLAYCLICK-DEBUG] isProcessingClick remis à false');
    }, 1000);
}

/**
 * Arrête le décompte automatique et masque la fenêtre
 */
Ihm_glob.stopAutoReplay = function () {
    console.log('🛑 Arrêt du décompte automatique');
    
    // Arrêter le timer de décompte
    if (Ihm_glob.tId) {
        window.clearInterval(Ihm_glob.tId);
        Ihm_glob.tId = null;
    }
    
    // Remettre le décompte à 4 dans le bouton
    const decompteElement = document.querySelector(".modalCadre3Btn_div .decompte");
    if (decompteElement) {
        decompteElement.innerHTML = "4";
    }
    
    // Masquer la fenêtre
    Ihm_glob.modal3Btn_Hide();
    
    // Remettre le bouton play en mode normal
    Ihm_glob.resetPlayButton();
    
    // S'assurer que l'exercice est arrêté
    if (JoueExo && JoueExo.play_b) {
        JoueExo.play_b = false;
        console.log('✅ Exercice arrêté');
    }
}

/**
 * Cache la fenêtre et remet le bouton play.
 */
Ihm_glob.stopClick = function () {
    Ihm_glob.modal3Btn_Hide();
    Ihm_glob.resetPlayButton();
}

