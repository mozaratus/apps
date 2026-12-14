
var sombre = "#666";
var clair = "#fff";

function Ihm_ChIC() { }

function swapGaucherDroitier(bool) {
    if (bool) {
        Manche.sens = "right";
    } else {
        Manche.sens = "left";
    }
}

Ihm_ChIC.allumeIhm_HautBas = function () {
    Manche.grosseCordeEnHaut_b = false;
    localStorage.setItem('choixHautBas', 'Bas');
    localStorage.setItem('selectedPosition', 'Bas');
}

// Nouvelle méthode pour mettre à jour l'interface de la modale
Ihm_ChIC.updateModalInterface = function(hb) {
    // Mettre à jour les cartes de position dans la nouvelle modale
    const positionCards = document.querySelectorAll('.position-card');
    if (positionCards.length > 0) {
        positionCards.forEach(card => {
            card.classList.remove('selected');
        });
        
        // Sélectionner la bonne carte
        const targetPosition = hb === "haut" ? "Haut" : "Bas";
        const targetCard = document.querySelector(`.position-card[data-position="${targetPosition}"]`);
        if (targetCard) {
            targetCard.classList.add('selected');
        }
    }
    
    // Mettre à jour localStorage
    localStorage.setItem('choixHautBas', targetPosition);
}

Ihm_ChIC.permuteHautBas = function (hb) {
    //    LogManager.debug("leDiv " + hb + " select");

    Ihm_ChIC.allumeIhm_HautBas(hb);
    Ihm_ChIC.swap4_5C(Manche.nomInstrument);
}

//-------------------------------------------- EVENT CLICK 
Ihm_ChIC.swap4_5C = function (_typeInstrument) {
    Manche.nomInstrument = _typeInstrument;

    switch (Manche.nomInstrument) {
        case "choixIns_B4":
            Manche.nbCordes = 4;
            if (Manche.grosseCordeEnHaut_b) {
                Manche.nomCordes_arr = ["E", "A", "D", "G"];
                Manche.nomCordesVal_arr = [4, 9, 2, 7];
                Manche.nomCordesValMidi_arr = [16, 21, 26, 31];
            } else {
                Manche.nomCordes_arr = ["G", "D", "A", "E"];
                Manche.nomCordesVal_arr = [7, 2, 9, 4];
                Manche.nomCordesValMidi_arr = [31, 26, 21, 16];
            }
            break;

        case "choixIns_B5":
            Manche.nbCordes = 5;
            if (Manche.grosseCordeEnHaut_b) {
                Manche.nomCordes_arr = ["B", "E", "A", "D", "G"];
                Manche.nomCordesVal_arr = [11, 4, 9, 2, 7];
                Manche.nomCordesValMidi_arr = [11, 16, 21, 26, 31]; // + 12  ou + 24
            } else {
                Manche.nomCordes_arr = ["G", "D", "A", "E", "B"];
                Manche.nomCordesVal_arr = [7, 2, 9, 4, 11];
                Manche.nomCordesValMidi_arr = [31, 26, 21, 16, 11]; // + 12  ou + 24
            }
            break;
        case "choixIns_B6":
            Manche.nbCordes = 6;
            //Manche.nomInstrument = "Basse";
            if (Manche.grosseCordeEnHaut_b) {
                Manche.nomCordes_arr = ["B", "E", "A", "D", "G", "C"];
                Manche.nomCordesVal_arr = [11, 4, 9, 2, 7, 0];
                Manche.nomCordesValMidi_arr = [11, 16, 21, 26, 31, 36];
            } else {
                Manche.nomCordes_arr = ["C", "G", "D", "A", "E", "B"];
                Manche.nomCordesVal_arr = [0, 7, 2, 9, 4, 11];
                Manche.nomCordesValMidi_arr = [36, 31, 26, 21, 16, 11];
            }
            break;

        case "choixIns_G":
            Manche.nbCordes = 6;
            // Manche.nomInstrument = "Guitare";
            if (Manche.grosseCordeEnHaut_b) {
                Manche.nomCordes_arr = ["E", "A", "D", "G", "B", "E"];
                Manche.nomCordesVal_arr = [4, 9, 2, 7, 11, 16];
                Manche.nomCordesValMidi_arr = [28, 33, 38, 43, 47, 52];
                // Manche.nomCordesValMidi_arr = [40, 45, 50, 55, 59, 64];
            } else {
                Manche.nomCordes_arr = ["E", "B", "G", "D", "A", "E"];
                Manche.nomCordesVal_arr = [16, 11, 7, 2, 9, 4];
                Manche.nomCordesValMidi_arr = [52, 47, 43, 38, 33, 28];
            }
            break;

        case "choixIns_V":
            // Violon
            Manche.nbCordes = 4;
            if (Manche.grosseCordeEnHaut_b) {
                Manche.nomCordes_arr = ["E", "A", "D", "G"];
                Manche.nomCordesVal_arr = [4, 9, 2, 7];
                Manche.nomCordesValMidi_arr = [52, 57, 62, 67];
            } else {
                Manche.nomCordes_arr = ["G", "D", "A", "E"];
                Manche.nomCordesVal_arr = [7, 2, 9, 4];
                Manche.nomCordesValMidi_arr = [67, 62, 57, 52];
            }
            break;

        case "choixIns_Bj":
            // Banjo
            Manche.nbCordes = 5;
            if (Manche.grosseCordeEnHaut_b) {
                Manche.nomCordes_arr = ["D", "G", "B", "D", "G"];
                Manche.nomCordesVal_arr = [2, 7, 11, 2, 7];
                Manche.nomCordesValMidi_arr = [26, 31, 35, 38, 43];
            } else {
                Manche.nomCordes_arr = ["G", "D", "B", "G", "D"];
                Manche.nomCordesVal_arr = [7, 2, 11, 7, 2];
                Manche.nomCordesValMidi_arr = [43, 38, 35, 31, 26];
            }
            break;

        default:
            console.warn("Type d'instrument non reconnu:", _typeInstrument);
            break;
    }

    // on réinitialise le tableau de toutes les notes et fréquences
    Manche.frette_corde_notes_arr = [];
    //
    for (var f = 0; f < Manche.nbFrettes; f++) {
        Manche.frette_corde_notes_arr[f] = [];
        //
        for (var c = 0; c < Manche.nbCordes; c++) {
            // frequence
            var indexFreq = Manche.nomCordesValMidi_arr[c] + f;
            var freqVal = Manche.freq_all_arr[indexFreq];
            // nom de la corde + nombre de case
            var noteVal = Manche.nomCordesVal_arr[c] + f;
            var noteVal12 = Manche.nomNotesDieseVal_arr[noteVal % 12];
            // Octave de la note
            var octaveNote = Math.floor(indexFreq / 12);
            // Midi
            var valMidi = Manche.nomCordesValMidi_arr[c] + f;
            // note : "G"...
            var note = Manche.nomNotesDiese_arr[noteVal12];
            //
            Manche.frette_corde_notes_arr[f][c] = {};
            Manche.frette_corde_notes_arr[f][c].note = note;
            Manche.frette_corde_notes_arr[f][c].freq = freqVal;
            Manche.frette_corde_notes_arr[f][c].noteVal = noteVal;
            Manche.frette_corde_notes_arr[f][c].noteMidi = valMidi;
            Manche.frette_corde_notes_arr[f][c].noteOctave = note + octaveNote;
        }
    }
    
    console.log('✅ Notes du manche générées pour', _typeInstrument);
    
    // Générer les exercices maintenant que les notes sont prêtes (debounce)
    // Retarder l'appel pour s'assurer que JoueExo est complètement initialisé
    if (Ihm_ChIC._genArrTimer) {
        clearTimeout(Ihm_ChIC._genArrTimer);
    }
    // Ne plus appeler generationArray ici. Il sera appelé lors de la préparation d'un exercice.
    Ihm_ChIC._genArrTimer = setTimeout(() => {}, 0);
    
    // Mettre à jour l'affichage du manche
    if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.calcPosDoigt === 'function') {
        Ihm_Manche.calcPosDoigt();
    }
    
    // Redessiner le manche si nécessaire
    if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.dessineManche === 'function') {
        Ihm_Manche.dessineManche();
    }
    
    // Gestion des instruments spéciaux
    if (_typeInstrument === "choixIns_V") {
        // fret-less
        console.log("Instrument fret-less:", _typeInstrument);
        
        document.querySelectorAll("div[id^='frette_']").forEach(function (elem) {
            elem.style.opacity = 0;
        });
    } else {
        document.querySelectorAll("div[id^='frette_']").forEach(function (elem) {
            elem.style.opacity = 1;
        });
    }
}



