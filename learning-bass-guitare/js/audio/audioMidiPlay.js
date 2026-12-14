
function AMP() { }


// TRANSPOSITION DÉSACTIVÉE
AMP.trsp_val = 0; // Forcé à 0 pour désactiver la transposition
// TOUTES les utilisations de AMP.trsp_val sont maintenant forcées à 0

AMP.volumeMidi = 5;
AMP.volumeMetronome = .1;
AMP.metroSound = {};
// le bouton déclenche arpège ou accord ou rien.
AMP.choixAccArpARP_b3 = "none";
AMP.errorVolontaire = false;
AMP.instruMonof = {}
AMP.instruBass = {}
AMP.instruPiano = {}
AMP.sfCharge_b = false;

// CORRECTION : Initialisation des variables pour la gestion des notes actives
AMP.activeNotes = new Map(); // Map des notes actives avec leurs timers d'arrêt
AMP.noteCounter = 0; // Compteur unique pour identifier chaque note

//-------------------------
function initChargeSon() {
    // LogManager.debug("Click W");
    try {
        AMP.actx = new (window.AudioContext || window.webkitAudioContext)();
        // IMPORTANT mobile/iOS: resume doit être appelé dans le geste utilisateur
        if (AMP.actx && AMP.actx.state === 'suspended' && typeof AMP.actx.resume === 'function') {
            AMP.actx.resume().catch(() => {});
        }
    } catch (e) {
        console.warn('⚠️ Impossible de créer AudioContext:', e);
    }
    AMP.initSound();
    window.removeEventListener('click', initChargeSon);
}
window.addEventListener('click', initChargeSon);
//-------------------------

/**
 * 
 */
AMP.init = function () {
    AMP.choixAccArpARP_b3 = "none";
    
    // Initialisation immédiate du métronome
    AMP.metroSound = document.querySelector('#metronome_wav');
    console.log('🔧 AMP.init() - metroSound initial:', AMP.metroSound);
    
    // Si pas trouvé immédiatement, réessayer après un délai
    if (!AMP.metroSound) {
        setTimeout(() => {
            AMP.metroSound = document.querySelector('#metronome_wav');
            console.log('🔧 AMP.init() - metroSound après délai:', AMP.metroSound);
            if (AMP.metroSound) {
                console.log('🔧 metroSound tagName:', AMP.metroSound.tagName);
                console.log('🔧 metroSound play function:', typeof AMP.metroSound.play);
            }
        }, 200);
    } else {
        console.log('🔧 metroSound tagName:', AMP.metroSound.tagName);
        console.log('🔧 metroSound play function:', typeof AMP.metroSound.play);
    }
    
    AMP.upDown(0);
    //
    // window.setTimeout(() => {
    //     AMP.initSound();
    // }, 5000);
};

AMP.initSound = function () {
    // AMP.actx = new AudioContext();
    // electric_bass_finger-ogg.js
    //   w Soundfont.instrument(AMP.actx, './soundfont/asset/acoustic_bass-ogg.js');

    AMP.instruBass = new Soundfont.instrument(AMP.actx,
        './soundfont/asset/acoustic_bass-ogg.js');

    AMP.instruPiano = new Soundfont.instrument(AMP.actx,
        './soundfont/asset/acoustic_grand_piano-ogg.js');
    //
    AMP.sonParInstr();
}


AMP.ensureAudioReady = function (forceReload) {
    try {
        if (!AMP.actx) {
            AMP.actx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (AMP.actx && AMP.actx.state === 'suspended' && typeof AMP.actx.resume === 'function') {
            AMP.actx.resume().catch(() => {});
        }
        // Si instrument absent, le charger
        if (!AMP.instruMonof && typeof AMP.sonParInstr === 'function') {
            AMP.sonParInstr(!!forceReload);
            return;
        }
        // Si instrument factice, retenter un chargement (une fois)
        if (!forceReload && AMP.instruMonof && typeof AMP.instruMonof.then === 'function' && !AMP._reloadTried) {
            AMP.instruMonof.then((inst) => {
                if (inst && inst._fake && !AMP._reloadTried) {
                    AMP._reloadTried = true;
                    console.warn('⚠️ Instrument factice détecté - rechargement');
                    AMP.sfCharge_b = false;
                    AMP.instruMonof = null;
                    if (typeof AMP.sonParInstr === 'function') AMP.sonParInstr(true);
                }
            }).catch(() => {
                if (!AMP._reloadTried) {
                    AMP._reloadTried = true;
                    AMP.sfCharge_b = false;
                    AMP.instruMonof = null;
                    if (typeof AMP.sonParInstr === 'function') AMP.sonParInstr(true);
                }
            });
        }
    } catch (e) {
        console.warn('⚠️ ensureAudioReady error:', e);
    }
};
AMP.sonParInstr = function (force) {
    LogManager.debug("Attribue soudFont : sonParInstr");

    // S'assurer que l'AudioContext est initialisé
    if (!AMP.actx) {
        console.warn('⚠️ AudioContext non initialisé - création en cours...');
        try {
            AMP.actx = new (window.AudioContext || window.webkitAudioContext)();
            console.log('✅ AudioContext créé');
        } catch (error) {
            console.error('❌ Erreur lors de la création de l\'AudioContext:', error);
            return;
        }
    }

    // Si déjà chargé (instrument prêt), ne rien refaire sauf si force / instrument factice
    if (!force && AMP.sfCharge_b && AMP.instruMonof) {
        // si l'instrument précédent est factice, on autorise une tentative de rechargement
        try {
            if (typeof AMP.instruMonof.then === 'function') {
                AMP.instruMonof.then((inst) => {
                    if (inst && inst._fake && !AMP._reloadTried) {
                        AMP._reloadTried = true;
                        console.warn('⚠️ Instrument factice détecté - tentative de rechargement');
                        AMP.sfCharge_b = false;
                        AMP.instruMonof = null;
                        AMP.sonParInstr(true);
                    }
                }).catch(() => {
                    if (!AMP._reloadTried) {
                        AMP._reloadTried = true;
                        AMP.sfCharge_b = false;
                        AMP.instruMonof = null;
                        AMP.sonParInstr(true);
                    }
                });
            }
        } catch (_e) {}
        return;
    }

    // CORRECTION : Réduire le délai d'initialisation
    if (!AMP.sfCharge_b) {
        window.setTimeout(() => {
            fx();
        }, 100); // Réduit de 5000ms à 100ms
    } else {
        fx();
    }

    function fx() {
        LogManager.debug("Load soudFont FX");

        // Vérifier que l'AudioContext est prêt
        if (!AMP.actx) {
            console.error('❌ AudioContext non disponible');
            return;
        }
        if (AMP.actx.state === 'suspended') {
            console.warn('⚠️ AudioContext suspendu - réactivation...');
            if (typeof AMP.actx.resume === 'function') {
                AMP.actx.resume().then(() => {
                    console.log('✅ AudioContext réactivé');
                    AMP.sfCharge_b = true;
                    loadInstruments();
                }).catch(error => {
                    console.error('❌ Erreur lors de la réactivation de l\'AudioContext:', error);
                    // tenter quand même le chargement (certains navigateurs jouent malgré l'état)
                    AMP.sfCharge_b = true;
                    loadInstruments();
                });
            }
            return;
        }

        AMP.sfCharge_b = true;
        loadInstruments();
    }
    
    function loadInstruments() {
        try {
            let instrumentPath = '';
            let remoteName = 'acoustic_bass';

            switch (Manche.nomInstrument) {
                case "choixIns_B4":
                case "choixIns_B5":
                case "choixIns_B6":
                    instrumentPath = './soundfont/asset/acoustic_bass-ogg.js';
                    remoteName = 'acoustic_bass';
                    console.log('✅ Instrument bass sélectionné');
                    break;
                case "choixIns_G":
                    instrumentPath = './soundfont/asset/acoustic_guitar_nylon-ogg.js';
                    remoteName = 'acoustic_guitar_nylon';
                    console.log('✅ Instrument guitare sélectionné');
                    break;
                case "choixIns_V":
                    instrumentPath = './soundfont/asset/viola-ogg.js';
                    remoteName = 'viola';
                    console.log('✅ Instrument violon sélectionné');
                    break;
                case "choixIns_Bj":
                    instrumentPath = './soundfont/asset/banjo-ogg.js';
                    remoteName = 'banjo';
                    console.log('✅ Instrument banjo sélectionné');
                    break;
                default:
                    console.warn("⚠️ Instrument non reconnu: " + Manche.nomInstrument);
                    instrumentPath = './soundfont/asset/acoustic_bass-ogg.js';
                    remoteName = 'acoustic_bass';
                    console.log('✅ Instrument par défaut (bass) sélectionné');
            }

            const withTimeout = (promise, ms, label) => {
                let timer;
                return Promise.race([
                    Promise.resolve(promise),
                    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout ' + label)), ms); })
                ]).finally(() => clearTimeout(timer));
            };

            const loadLocal = () => {
                const p = Soundfont.instrument(AMP.actx, instrumentPath);
                return withTimeout((p && typeof p.then === 'function') ? p : Promise.resolve(p), 8000, 'local');
            };
            const loadRemote = () => {
                const p = Soundfont.instrument(AMP.actx, remoteName);
                return withTimeout((p && typeof p.then === 'function') ? p : Promise.resolve(p), 12000, 'remote');
            };

            AMP.instruReady = false;
            AMP._instrumentName = remoteName;
            AMP.instruMonof = loadLocal().then(function(inst) {
                AMP.instruReady = true;
                console.log('✅ Instrument local chargé:', instrumentPath);
                return inst;
            }).catch(function(err) {
                console.warn('⚠️ Échec chargement instrument local, fallback distant:', err);
                return loadRemote().then(function(inst) {
                    AMP.instruReady = true;
                    console.log('✅ Instrument distant chargé:', remoteName);
                    return inst;
                });
            }).catch(function(err2) {
                console.error('❌ Échec chargement instrument (local+distant):', err2);
                AMP.instruReady = false;
                return {
                    _fake: true,
                    play: (note) => {
                        console.warn('🔇 Instrument factice - note non jouée:', note);
                        return { stop: () => {} };
                    },
                    stop: () => {}
                };
            });

        } catch (error) {
            console.error('❌ Erreur lors du chargement de l\'instrument:', error);
            AMP.instruReady = false;
            AMP.instruMonof = Promise.resolve({
                _fake: true,
                play: (note) => {
                    console.warn('🔇 Instrument factice - note non jouée:', note);
                    return { stop: () => {} };
                },
                stop: () => {}
            });
        }
    }
}
//---------------------------- IHM
//
AMP.upDown = function (v) {
            // TRANSPOSITION DÉSACTIVÉE
        // AMP.trsp_val += v;
        // if (AMP.trsp_val < 0) {
        //     AMP.trsp_val = 0;
        // }
        // if (AMP.trsp_val > 60) {
        //     AMP.trsp_val = 60;
        // }
    //upDwn_span.innerHTML = AMP.trsp_val;
};


AMP.metronome_fx = function () {
    console.log('🎵 AMP.metronome_fx() appelé');
    
    const metronomeAudio = document.getElementById('metronome_wav');
    if (!metronomeAudio) {
        console.warn('⚠️ Élément métronome non trouvé');
        return;
    }
    
    // Réinitialiser et jouer directement
    metronomeAudio.currentTime = 0;
    // Unifier la source du volume: préférer 'volumeMetronome' (moderne), sinon fallback 'volume-metronome', sinon AMP.volumeMetronome
    let volStr = localStorage.getItem('volumeMetronome');
    if (volStr === null || volStr === undefined) {
        volStr = localStorage.getItem('volume-metronome');
    }
    let vol = 0.5; // défaut
    if (volStr !== null && volStr !== undefined) {
        const parsed = parseInt(volStr);
        if (!isNaN(parsed)) {
            vol = Math.max(0, Math.min(1, parsed / 100));
        }
    } else if (typeof AMP.volumeMetronome === 'number') {
        vol = Math.max(0, Math.min(1, AMP.volumeMetronome));
    }
    // Forcer un minimum audible si à fond très faible
    metronomeAudio.volume = vol;
    
    console.log('✅ Tentative de jouer métronome, volume:', metronomeAudio.volume);
    
    // Jouer directement sans Promise
    try {
        metronomeAudio.play();
        console.log('✅ Métronome.play() appelé');
    } catch (error) {
        console.warn('⚠️ Erreur métronome.play():', error);
    }
};

// if (playPromise !== null){
//     playPromise.catch(() => { media.play(); })
// }

//---------------------------------
// Appelé parle bouton sur l'IHM
//
AMP.playPartocheIHM = function () {
    LogManager.debug("Play/Stop partoche : " + Partoche.lecturePartoche_b);
    //    var btn = document.querySelector("#playStop_btn");
    Partoche.dureeMetronome = Ihm_exo.delayBPM; // Math.round(Partoche.speedPartoche / 4);

    if (!Partoche.lecturePartoche_b) {
        // btn.innerHTML = " &#11200 ";
        // btn.style.backgroundColor = "#C40";
        Partoche.lecturePartoche_b = true;
        AMP.playPartoche();
        // Ihm_exo.joueExoClick();
    } else {
        // btn.innerHTML = " &#10148 ";
        // btn.style.backgroundColor = "#0C4";
        AMP.stopPartoche();
        Partoche.lecturePartoche_b = false;
        Ihm_glob.stopClick();
    }

};

AMP.playPartoche = function () {
    AudioIN.on();

    // metronome = partoche / 4
    var nbTour = 0;
    var premPass = true;
    Decompte.pos = 0;


    // Prépare la partition globale
    var scorePiano_arr = [];
    scorePiano_arr.push(0);
    var old_v = 0;
    // nb Repeat
    for (let loop = 0; loop < JoueExo.nbRepeat; loop++) {
        var nbNotesTraitees = 0;

        // prendre toutes les notes
        while (nbNotesTraitees < JoueExo.totalNotesSeq) {
            // Acc piano
            if (Menu.pageCourante === 'seq_sec' && nbNotesTraitees !== JoueExo.totalNotesSeq) {
                for (let index = 0; index < RythmSolf.rythmeSeq_arr[RythmSolf.arrIndex].length; index++) {
                    var v = RythmSolf.rythmeSeq_arr[RythmSolf.arrIndex][index];
                    v += old_v;
                    scorePiano_arr.push(v);
                    old_v = v;
                    nbNotesTraitees++;
                }
            }
        }
    }
    scorePiano_arr.slice(0, -1);

    LogManager.debug("RythmSolf.rythmeSeq_arr %o", RythmSolf.rythmeSeq_arr);
    LogManager.debug("scorePiano_arr %o", scorePiano_arr + " length " + scorePiano_arr.length);

    function checkNoteOk() {
        var userError_b = true;
        // if bonne note jouée
        for (var nj = 0; nj < Manche.noteJouee_arr.length; nj++) {
            if (Manche.noteJouee_arr[nj].note === Partoche.partoche_arr[Partoche.accEnCoursDeLecture].fdtal) {
                userError_b = false;
                break;
            }
        }
        // Si la détection d'exercice en temps réel est active, laisser le module dédié compter
        if (window.exerciseNoteDetection && exerciseNoteDetection.isActive) {
            // Ne rien compter ici pour éviter le double comptage
        } else {
            if (userError_b) {
                JoueExo.notesMalJouees++;
            } else {
                JoueExo.notesBienJouees++;
            }
            Ihm_score.updateAffScore();
        }
        Manche.noteJouee_arr = [];
    }

    Ihm_exo.pointeurPartoche_idx = -Ihm_exo.pointeurPartoche_delta;
    //
    // ----------------------------  TIMER INTERVAL Métronome
    //
    Partoche.timerMetroId = setInterval(() => {
        // Ihm_exo.pianoPartoche_idx 4 Ihm_exo.pointeurPartoche_idx 210
        // Ihm_exo.pianoPartoche_idx 5 Ihm_exo.pointeurPartoche_idx 240

        LogManager.debug("Ihm_exo.pianoPartoche_idx " + Ihm_exo.pianoPartoche_idx + " Ihm_exo.pointeurPartoche_idx " + Ihm_exo.pointeurPartoche_idx);

        AMP.metronome_fx();

        // 4 premierpassage pour le décompte
        if (premPass) {
            // 1,2,3,4
            if (Decompte.pos > 2) {
                // pour le coup prochain on passe.
                premPass = false;
                // CORRECTION : Ne pas appeler Decompte.stop() ici pour éviter la boucle infinie
                // Decompte.stop() sera appelé par le TimerManager après le décompte
                console.log('🎯 Décompte terminé, passage à l\'exercice');
            }
            Decompte.go();
        } else {
            // if (nbTour >= 4) {
            Ihm_exo.pointeurPartoche_idx += Ihm_exo.pointeurPartoche_delta;

            // fini ?
            if (Ihm_exo.pianoPartoche_idx < scorePiano_arr.length - 1) {
                // Accord à jouer maintenant ?
                if (scorePiano_arr[Ihm_exo.pianoPartoche_idx] == Ihm_exo.pointeurPartoche_idx) {
                    // toujours pas fini ?

                    // if (Partoche.accEnCoursDeLecture < Partoche.partoche_arr.length) {
                    LogManager.debug("on joue l'accord : " + Partoche.accEnCoursDeLecture);
                    Partoche.speedAnimProgress =
                        scorePiano_arr[Ihm_exo.pianoPartoche_idx + 1] - scorePiano_arr[Ihm_exo.pianoPartoche_idx];

                    if (!Partoche.speedAnimProgress) {
                        Partoche.speedAnimProgress = 0;
                    }
                    checkNoteOk();
                    AMP.litPartitionLoop();

                    Partoche.accEnCoursDeLecture++;
                    // loop
                    if (Partoche.accEnCoursDeLecture >= Partoche.partoche_arr.length) {
                        Partoche.accEnCoursDeLecture = 0;
                    }
                    RythmSolf.positionnePointeur(Partoche.accEnCoursDeLecture);
                    //}
                    Ihm_exo.pianoPartoche_idx++;
                }
            } else {
                LogManager.debug("\nfin exo Seq");

                Ihm_listeExo.checkResult();

                AMP.stopPartoche();
            }
        }
        nbTour++;
    }, Partoche.dureeMetronome);
};


AMP.stopPartoche = function () {
    LogManager.debug("Stop partoche");

    clearInterval(Partoche.timerMetroId);
    //
    // Résultat
    if (Partoche.ecouteResult_arr.length > Partoche.accEnCoursDeLecture / 20) {
        // exo suivant accessible
        LogManager.debug("\npartoche réussie");
        var numL = [JoueExo.numExo - 1] * Ihm_listeExo.maxExoPL + JoueExo.numDiff;
        var vPrct = Math.round(Partoche.ecouteResult_arr.length / Partoche.accEnCoursDeLecture) * 100;
        if (vPrct > Ihm_listeExo.niveauEtPb_arr[numL].prct) {
            // Nouveau Prct
            Ihm_listeExo.niveauEtPb_arr[numL].prct = vPrct;
        }
        //
        Ihm_listeExo.valMiniPassage = Ihm_listeExo.nivPassage_arr[Ihm_listeExo.niveauEtPb_arr[numL].niv];

        LogManager.debug("SEQ  :: Prct / miniPassage = " + vPrct + " / " + Ihm_listeExo.valMiniPassage);

        // passage au niveau supérieur ?
        if (vPrct >= Ihm_listeExo.valMiniPassage) {
            // niveau suivant
            Ihm_listeExo.niveauEtPb_arr[numL].niv++;

            // dernier niveau ?
            if (Ihm_listeExo.niveauEtPb_arr[numL].niv > Ihm_listeExo.maxExoPL) {
                // on est au max.
                Ihm_listeExo.niveauEtPb_arr[numL].niv = Ihm_listeExo.maxExoPL;
            } else {
                Ihm_listeExo.niveauEtPb_arr[numL].prct = 1;
            }

            var numSuivant = numL + 1;

            // allume exo suivant
            if (Ihm_listeExo.niveauEtPb_arr[numSuivant].prct === "0") {
                Ihm_listeExo.niveauEtPb_arr[numSuivant].prct = 1;
            }

            var btn = document.querySelector(".numExDiff_" + JoueExo.numExo + "_" + 0);
            btn.style.borderColor = "#F00";
            btn.classList.remove("inActifBtn"); //.add("actifBtn");
            //
            Ihm_listeExo.setCookiesBHPBar();

            // SUPPRIMÉ: Régénération HTML inutile après un exercice réussi
            // Ihm_listeExo.genereHTML();

        } else {
            LogManager.debug("partoche pas réussie");
        }
    }

    //
    Partoche.ecouteStop();
    RythmSolf.positionnePointeur(0);
    Decompte.stop();
    //
    //
    //LogManager.debug("Partoche.accEnCoursDeLecture " + Partoche.accEnCoursDeLecture);
    var acc = document.querySelector("#partoche_div .accMemo:nth-child(" +
        (Partoche.accEnCoursDeLecture) + ")");
    try {
        acc.style.borderColor = "#666";
    } catch (e) { }
    //
    var progress = document.querySelector("#partoche_div .accMemo:nth-child(" + (Partoche.accEnCoursDeLecture) + ") .progress");
    //progress.style.transitionDuration = "0.1s";
    try {
        progress.style.width = "0%";
    } catch (e) { }

    //progress.style.transitionDuration = "2s";
    //
    Ihm_exo.pianoPartoche_idx = 0;
    Partoche.accEnCoursDeLecture = 0;
    Partoche.lecturePartoche_b = false;
    Ihm_score.raz();
};



//--------------------------------
/***
 * appel en boucle pour la lecture de la partition
 * 
 * 
 *
 */
AMP.litPartitionLoop = function () {
    var acc = null;
    var progress = null, progress0 = null;

    // style update
    if (Partoche.accEnCoursDeLecture === 0) {
        // on annule le dernier
        acc = document.querySelector("#partoche_div .accMemo:nth-child(" + (Partoche.partoche_arr.length) + ")");
        acc.style.borderColor = "#666";
        // progress0 = document.querySelector("#partoche_div .accMemo:nth-child(" + (Partoche.partoche_arr.length) + ") .progress");
        // progress0.style.transitionDuration = "0ms";
        // // maj style tempo
        // window.setTimeout(function () {
        //     progress0.style.width = "0%";
        //     window.setTimeout(function () {
        //         progress0.style.transitionDuration = Partoche.speedPartoche + "ms";
        //     }, 20);
        // }, 20);

    } else {
        // on annule le précédent
        acc = document.querySelector("#partoche_div .accMemo:nth-child(" + (Partoche.accEnCoursDeLecture) + ")");
        acc.style.borderColor = "#666";
        // progress0 = document.querySelector("#partoche_div .accMemo:nth-child(" + (Partoche.accEnCoursDeLecture) + ") .progress");
        // progress0.style.transitionDuration = "0ms";
        // // maj style tempo
        // window.setTimeout(function () {
        //     progress0.style.width = "0%";
        //     window.setTimeout(function () {
        //         progress0.style.transitionDuration = Partoche.speedPartoche + "ms";
        //     }, 20);
        // }, 20);
    }

    progress = document.querySelector("#partoche_div .accMemo:nth-child(" + (Partoche.accEnCoursDeLecture + 1) + ") .progress");

    // LogManager.debug("Partoche.speedAnimProgress : " + Partoche.speedAnimProgress);
    // var s = Math.round((Partoche.speedAnimProgress / 30) * 1000);
    // LogManager.debug("s : " + s);
    var duree = (Partoche.speedAnimProgress / 60) * JoueExo.speedBpm / 10;
    // LogManager.debug("duree : " + duree);

    // progress.style.transitionDuration = Math.round(duree * 100) + "ms";
    // progress.style.width = "100%";

    acc = document.querySelector("#partoche_div .accMemo:nth-child(" + (Partoche.accEnCoursDeLecture + 1) + ")");
    acc.style.borderColor = "#FFF";

    //
    AMP.joueAccord_P(Partoche.accEnCoursDeLecture, duree);

    Ihm_Manche.majManche(Partoche.partoche_arr[Partoche.accEnCoursDeLecture].fdtal, Partoche.partoche_arr[Partoche.accEnCoursDeLecture].numMode)

};

//-----------------------------------------------
// click sur le bouton de choix d'un accord
//
AMP.joueLAccord = function (notes_arr) {
    //DebugBox.addHtml("MIDI ::: AMP.joueLAccord");
    var acc_trsp = AMP.transposage(Manche.noteSelect, notes_arr);

    var hauteur_acc = [];
    // note (C) to valeur Midi (12)
    for (var i = 0; i < acc_trsp.length; i++) {
        hauteur_acc[i] = Manche.nomNotesDiese_arr.indexOf(acc_trsp[i]) + AMP.trsp_val + 24;
    }
    AMP.joueUnAccord_P(hauteur_acc);
};

//-----------------------------------------------
// click sur le bouton Accord, dans la partoche. :: peut-être dans un séquence. (_P : Partoche)
//
AMP.joueAccord_P = function (p, duree) {
    //DebugBox.addHtml("MIDI ::: AMP.joueAccordP");
    var acc_trsp;
    if (Partoche.partoche_arr[p]) {
        acc_trsp = AMP.transposage(Partoche.partoche_arr[p].fdtal, Partoche.typeAcc_arr[Partoche.partoche_arr[p].numMode].notes_arr);
    } else {
        acc_trsp = AMP.transposage(Partoche.partocheArpeche_arr[p].fdtal, Partoche.typeAcc_arr[Partoche.partocheArpeche_arr[p].numMode].notes_arr);
    }
    var hauteur_acc = [];
    // note (C) to valeur Midi (12)
    for (var i = 0; i < acc_trsp.length; i++) {
        hauteur_acc[i] = Manche.nomNotesDiese_arr.indexOf(acc_trsp[i]) + AMP.trsp_val + 24;
    }
    //LogManager.debug("Acc_P : %o", hauteur_acc);
    AMP.joueUnAccord_P(hauteur_acc, duree)
};

//-------------------------------------- MIDI
// Joue l'accord
AMP.joueUnAccord_P = function (acc_arr, duree) {
    var duree = duree ? duree : 1.75;
    for (let n = 0; n < acc_arr.length; n++) {
        AMP.instruPiano.then(function (piano) {
            piano.play(acc_arr[n])
                .stop(AMP.actx.currentTime + duree);
        });
    }
};

//------------------------------------------------------
// Appelé parle bouton du MEnu
//
AMP.joueArPege_I = function (p, speed) {
    // LogManager.debug("p : " + p);
    var acc_trsp = AMP.transposage(Manche.noteSelect, Partoche.typeAcc_arr[p].notes_arr);
    AMP.joueAccordNoteANote(acc_trsp, speed)
};

//------------------------------------------------------
// Appelé parle bouton dans la partoche ARPEGE
//
AMP.joueArPege_P = function (p, speed) {
    //DebugBox.addHtml("MIDI ::: AMP.joueArPege_P");
    var acc_trsp;

    if (Partoche.partoche_arr[p]) {
        acc_trsp = AMP.transposage(Partoche.partoche_arr[p].fdtal, Partoche.typeAcc_arr[Partoche.partoche_arr[p].numMode].notes_arr);
    } else {
        acc_trsp = AMP.transposage(Partoche.partocheArpeche_arr[p].fdtal, Partoche.typeAcc_arr[Partoche.partocheArpeche_arr[p].numMode].notes_arr);
    }

    AMP.joueAccordNoteANote(acc_trsp, speed)
};

//---------------------------------- 
// Mini séquenceur
//
AMP.joueAccordNoteANote = function (acc_arr, speed) {
    //DebugBox.addHtml("MIDI ::: AMP.joueAccordNoteANote");

    // LogManager.debug("acc_arr.length : " + acc_arr.length);

    var numNoteAccJouee = 0;
    var delaiEntreChaqueNoteDelAccord = speed;
    var oldHauteur = -1;
    //
    // on joue une à une les notes de l'accord

    hauteurNote = Manche.nomNotesDiese_arr.indexOf(acc_arr[numNoteAccJouee]) + AMP.trsp_val;
    AMP.sonAccMidi(hauteurNote);
    // LogManager.debug("joue(" + numNoteAccJouee + ") : " + hauteurNote);

    numNoteAccJouee++;
    oldHauteur = hauteurNote;

    window.setTimeout(function () {
        hauteurNote = Manche.nomNotesDiese_arr.indexOf(acc_arr[numNoteAccJouee]) + AMP.trsp_val;
        if (hauteurNote < oldHauteur) {
            hauteurNote += 12;
        }
        AMP.sonAccMidi(hauteurNote);
        //  LogManager.debug("joue(" + numNoteAccJouee + ") : " + hauteurNote);
        numNoteAccJouee++;
        oldHauteur = hauteurNote;

        window.setTimeout(function () {
            hauteurNote = Manche.nomNotesDiese_arr.indexOf(acc_arr[numNoteAccJouee]) + AMP.trsp_val;
            if (hauteurNote < oldHauteur) {
                hauteurNote += 12;
            }
            AMP.sonAccMidi(hauteurNote);
            // LogManager.debug("joue(" + numNoteAccJouee + ") : " + hauteurNote);
            numNoteAccJouee++;
            oldHauteur = hauteurNote;

            if (numNoteAccJouee < acc_arr.length) {
                window.setTimeout(function () {
                    hauteurNote = Manche.nomNotesDiese_arr.indexOf(acc_arr[numNoteAccJouee]) + AMP.trsp_val;
                    if (hauteurNote < oldHauteur) {
                        hauteurNote += 12;
                    }
                    AMP.sonAccMidi(hauteurNote);
                    //    LogManager.debug("joue(" + numNoteAccJouee + ") : " + hauteurNote);
                    numNoteAccJouee++;
                    oldHauteur = hauteurNote;

                    if (numNoteAccJouee < acc_arr.length) {
                        window.setTimeout(function () {
                            hauteurNote = Manche.nomNotesDiese_arr.indexOf(acc_arr[numNoteAccJouee]) + AMP.trsp_val;
                            if (hauteurNote < oldHauteur) {
                                hauteurNote += 12;
                            }
                            AMP.sonAccMidi(hauteurNote);
                            //       LogManager.debug("joue(" + numNoteAccJouee + ") : " + hauteurNote);
                            numNoteAccJouee++;
                            oldHauteur = hauteurNote;

                            if (numNoteAccJouee < acc_arr.length) {
                                alert(" 6 notes ?");
                            }

                        }, delaiEntreChaqueNoteDelAccord);
                    }

                }, delaiEntreChaqueNoteDelAccord);
            }

        }, delaiEntreChaqueNoteDelAccord);
    }, delaiEntreChaqueNoteDelAccord);

};

//------------------------------------------------ MIDI
// Joue une NOTE.
AMP.sonAccMidi = function (hauteurNote) {
    //DebugBox.addHtml("MIDI ::: AMP.sonAccMidi");
    // var delay = 0; // play one note every quarter second
    var note = hauteurNote + AMP.trsp_val; // the MIDI note
    // var velocity = 60; // how hard the note hits
    // play the note
    // MIDI.setVolume(0, AMP.volumeMidi);
    // MIDI.noteOn(0, note, velocity, delay);
    // MIDI.noteOff(0, note, delay + 4.75);

    AMP.instruPiano.then(function (piano) {
        piano.play(note, AMP.actx.currentTime, { gain: AMP.volumeMidi }).stop(AMP.actx.currentTime + 4.75);
    })
};

// idem précédent, sauf velocitiy et delay...
AMP.joueUneNote = function (hauteurNote) {
    var note = hauteurNote + AMP.trsp_val;
    let outGain = (typeof AudioIN !== 'undefined' && typeof AudioIN.volumeOut === 'number') ? AudioIN.volumeOut : 0.5;
    if (outGain > 1.5) outGain = Math.max(0, Math.min(1, outGain / 10));
    outGain = Math.max(0, Math.min(1, outGain));

    try {
        if (AMP.actx && AMP.actx.state === 'suspended' && typeof AMP.actx.resume === 'function') {
            AMP.actx.resume().catch(() => {});
        }
    } catch (_e) {}
    
    // Vérifier si l'instrument est initialisé
    if (!AMP.instruMonof || typeof AMP.instruMonof.then !== 'function') {
        console.warn('⚠️ AMP.instruMonof non initialisé - initialisation en cours...');
        
        // Initialiser l'instrument si nécessaire
        if (typeof AMP.sonParInstr === 'function') {
            AMP.sonParInstr();
        }
        
        // Attendre un peu et réessayer
        setTimeout(() => {
            if (AMP.instruMonof && typeof AMP.instruMonof.then === 'function') {
                AMP.instruMonof.then(function (bass) {
                    bass.play(note, AMP.actx.currentTime, { gain: outGain }).stop(AMP.actx.currentTime + .75);
                });
            } else {
                console.error('❌ Impossible d\'initialiser AMP.instruMonof');
            }
        }, 1000);
        return;
    }
    
    // AMP.instruBass
    AMP.instruMonof.then(function (bass) {
        bass.play(note, AMP.actx.currentTime, { gain: outGain }).stop(AMP.actx.currentTime + .75);
    })
};


AMP.joueUneNoteDuree = function (hauteurNote, duree) {
    var note = hauteurNote + AMP.trsp_val;
    const durationSeconds = Math.max(0, duree) / 1000;
    // Gain de sortie (0..1). Compat: anciennes valeurs 0..10 / 8.
    let outGain = (typeof AudioIN !== 'undefined' && typeof AudioIN.volumeOut === 'number') ? AudioIN.volumeOut : 0.5;
    if (outGain > 1.5) outGain = Math.max(0, Math.min(1, outGain / 10));
    outGain = Math.max(0, Math.min(1, outGain));

    if (typeof AMP.ensureAudioReady === 'function') {
        AMP.ensureAudioReady();
    } else {
        try {
            if (!AMP.actx) AMP.actx = new (window.AudioContext || window.webkitAudioContext)();
            if (AMP.actx.state === 'suspended' && typeof AMP.actx.resume === 'function') AMP.actx.resume().catch(() => {});
        } catch (_e) {}
    }

    const playNow = function (bass) {
        if (!bass || bass._fake || typeof bass.play !== 'function') {
            console.warn('🔇 Instrument factice/invalide - note ignorée', { note, ready: AMP.instruReady, fake: !!(bass && bass._fake) });
            // Dernière tentative: recharger puis retenter une fois
            if (!AMP._retryReload) {
                AMP._retryReload = true;
                try { AMP.sfCharge_b = false; AMP.instruMonof = null; if (typeof AMP.sonParInstr === 'function') AMP.sonParInstr(true); } catch (_e) {}
            }
            return;
        }
        try {
            const player = bass.play(note, AMP.actx.currentTime, { gain: outGain });
            if (player && typeof player.stop === 'function') player.stop(AMP.actx.currentTime + durationSeconds);
            if (typeof AMP._noteLogCount !== 'number') AMP._noteLogCount = 0;
            if (AMP._noteLogCount < 12) {
                AMP._noteLogCount++;
                console.log('🎵 Note exo jouée:', note, 'gain:', outGain, 'dur(s):', +durationSeconds.toFixed(3), 'actx:', AMP.actx && AMP.actx.state);
            }
        } catch (error) {
            console.warn('⚠️ Erreur lecture note exo:', error, { note, outGain });
        }
    };

    if (!AMP.instruMonof || typeof AMP.instruMonof.then !== 'function') {
        console.warn('⚠️ AMP.instruMonof absent - init + retry', { note, actx: AMP.actx && AMP.actx.state });
        try { if (typeof AMP.sonParInstr === 'function') AMP.sonParInstr(); } catch (_e) {}
        setTimeout(() => {
            if (AMP.instruMonof && typeof AMP.instruMonof.then === 'function') {
                AMP.instruMonof.then(playNow).catch((e) => console.error('❌ Erreur chargement instrument:', e));
            } else {
                console.error('❌ Instrument toujours indisponible, note ignorée:', note);
            }
        }, 200);
        return;
    }

    AMP.instruMonof.then(playNow).catch(function(error) {
        console.warn('⚠️ Erreur accès instrument:', error);
    });
};

AMP.joueUneNoteMp3 = function (hauteurNote) {
    ////DebugBox.addHtml("MP3 ::: AMP.joueUneNoteMp3");
    try {
        var sonAJouer = eval(Manche.ddd[hauteurNote] + "_mp3");
        sonAJouer.volume = AudioIN.volumeOut;
        sonAJouer.currentTime = 0;
        sonAJouer.play();
    } catch (e) {
        LogManager.debug("MP3 ::: AMP.joueUneNoteMp3 : %o", e);
    }

};

/**
* 
* Appelé au clic sur une note (isolée) de la partoche
* 
* note : "C"...
*/
AMP.joueUneNoteNote = function (note) {

    hauteurNote = Manche.nomNotesDiese_arr.indexOf(note) + AMP.trsp_val;

    AMP.joueUneNote(hauteurNote);
};



// TRANSPOSITION DÉSACTIVÉE
AMP.transposage = function (noteDeRef, accRef) {
    // LogManager.debug("TRANSPOSITION DÉSACTIVÉE - noteDeRef : " + noteDeRef + " accRef : " + accRef);
    // Retourner directement l'accord sans transposition
    return [...accRef];
};
