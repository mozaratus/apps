/**
 * Gestionnaire d'instruments - Version propre
 * ==========================================
 * 
 * Gère les changements d'instruments et la mise à jour du manche/miniCadres
 * Sans dépendances à rightBox
 */

(function() {
    'use strict';
    
    console.log('🎸 InstrumentManager chargé');
    
    // Violon et banjo retirés le 16/12/2026 : un ancien choix enregistré repasse en basse 4 cordes
    try {
        var ancienChoix = localStorage.getItem('choixInstrument');
        if (ancienChoix === 'choixIns_V' || ancienChoix === 'choixIns_Bj') {
            localStorage.setItem('choixInstrument', 'choixIns_B4');
            localStorage.setItem('selectedInstrument', 'B4');
        }
    } catch (e) {}

    // Configuration des instruments
    const INSTRUMENTS_CONFIG = {
        'B4': {
            name: 'Basse 4 Cordes',
            nbCordes: 4,
            nomCordes_arr: ['E', 'A', 'D', 'G'],
            nomCordesValMidi_arr: [16, 21, 26, 31]
        },
        'B5': {
            name: 'Basse 5 Cordes',
            nbCordes: 5,
            nomCordes_arr: ['B', 'E', 'A', 'D', 'G'],
            nomCordesValMidi_arr: [11, 16, 21, 26, 31]
        },
        'B6': {
            name: 'Basse 6 Cordes',
            nbCordes: 6,
            nomCordes_arr: ['B', 'E', 'A', 'D', 'G', 'C'],
            nomCordesValMidi_arr: [11, 16, 21, 26, 31, 36]
        },
        'G': {
            name: 'Guitare',
            nbCordes: 6,
            nomCordes_arr: ['E', 'A', 'D', 'G', 'B', 'E'],
            nomCordesValMidi_arr: [40, 45, 50, 55, 59, 64]
        }
    };
    
    /**
     * Change l'instrument et met à jour le manche/miniCadres
     * @param {string} instrument - Code de l'instrument (B4, B5, etc.)
     */
    function changeInstrument(instrument) {
        console.log('🎸 Changement d\'instrument vers:', instrument);
        
        // Vérifier que l'instrument existe
        if (!INSTRUMENTS_CONFIG[instrument]) {
            console.error('❌ Instrument non reconnu:', instrument);
            return;
        }
        
        const config = INSTRUMENTS_CONFIG[instrument];
        
        // Mettre à jour Manche si disponible
        if (typeof Manche !== 'undefined') {
            Manche.nbCordes = config.nbCordes;
            Manche.nomCordes_arr = config.nomCordes_arr;
            Manche.nomCordesValMidi_arr = config.nomCordesValMidi_arr;
            Manche.nomInstrument = 'choixIns_' + instrument;
            
            console.log('✅ Manche mis à jour:', {
                nbCordes: Manche.nbCordes,
                nomCordes: Manche.nomCordes_arr,
                nomInstrument: Manche.nomInstrument
            });
        }
        
        // Synchroniser avec Ihm_Manche si disponible
        if (typeof Ihm_Manche !== 'undefined') {
            // Forcer la mise à jour des paramètres
            if (typeof Manche !== 'undefined') {
                // Appliquer les paramètres actuels
                const currentHandedness = localStorage.getItem('choixGD') || 'Droite';
                const currentPosition = 'Bas';
                
                Manche.sens = currentHandedness === 'Gauche' ? 'right' : 'left';
                Manche.grosseCordeEnHaut_b = false;
                localStorage.setItem('choixHautBas', currentPosition);
                localStorage.setItem('selectedPosition', currentPosition);
                
                console.log('✅ Paramètres synchronisés:', {
                    sens: Manche.sens,
                    grosseCordeEnHaut_b: Manche.grosseCordeEnHaut_b
                });
            }
        }
        
        // Sauvegarder dans localStorage
        localStorage.setItem('choixInstrument', 'choixIns_' + instrument);
        localStorage.setItem('selectedInstrument', instrument);
        
        // Générer les notes après la configuration de l'instrument
        if (typeof Ihm_ChoixInstruCordes !== 'undefined' && typeof Ihm_ChoixInstruCordes.generateNotes === 'function') {
            Ihm_ChoixInstruCordes.generateNotes('choixIns_' + instrument);
            console.log('✅ Ihm_ChoixInstruCordes.generateNotes() appelé');
            
            // Attendre que les notes soient générées, puis générer les exercices
            // Ne pas appeler generationArray ici. Il sera déclenché au bon moment dans le flux exercice
            // et évitera les doublons et relances inutiles.
        } else {
            console.warn('⚠️ Ihm_ChoixInstruCordes ou generateNotes non disponible (instrument-manager)');
        }
        
        // Redessiner le manche
        redrawManche();

        // Liste d'exercices propre à la guitare (js/exercises/exos-guitare.js)
        if (typeof JoueExo !== 'undefined' && typeof JoueExo.appliquerListeInstrument === 'function') {
            try { JoueExo.appliquerListeInstrument(instrument, true); } catch (e) { /* liste inchangée */ }
        }
        
        // 🎯 RÉGÉNÉRER les données des miniCadres pour le nouveau nombre de cordes
        if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.updateMiniCadres === 'function') {
            console.log('🔧 Mise à jour des miniCadres pour', config.nbCordes, 'cordes...');
            Ihm_exo.updateMiniCadres();
        } else {
            console.warn('⚠️ Ihm_exo.updateMiniCadres non disponible');
        }
        
        console.log('✅ Instrument changé avec succès:', config.name);
    }
    
    /**
     * Met à jour les miniCadres
     */
    function updateMiniCadres() {
        console.log('🖼️ Mise à jour des miniCadres...');
        
        // Utiliser une seule des deux voies, priorité à updateMiniCadres
        if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.updateMiniCadres === 'function') {
            Ihm_exo.updateMiniCadres();
            console.log('✅ Ihm_exo.updateMiniCadres() appelé');
        } else if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.creeCanvas === 'function') {
            // Fallback seulement si updateMiniCadres n'existe pas
            Ihm_exo.creeCanvas();
            console.log('✅ Ihm_exo.creeCanvas() appelé (fallback)');
        } else {
            console.warn('⚠️ Ihm_exo non disponible pour mise à jour miniCadres');
        }
    }
    
    /**
     * Redessine le manche
     */
    function redrawManche() {
        console.log('🎸 Redessinage du manche...');
        
        // Forcer un redessinage complet du manche
        if (typeof reDessineManche === 'function') {
            reDessineManche();
            console.log('✅ reDessineManche() appelé');
        } else if (typeof Manche !== 'undefined' && typeof Manche.redessine === 'function') {
            Manche.redessine();
            console.log('✅ Manche.redessine() appelé');
        } else {
            console.warn('⚠️ Fonction de redessinage du manche non disponible');
        }
        
        // Forcer aussi un redessinage via Ihm_Manche si disponible
        if (typeof Ihm_Manche !== 'undefined') {
            // Vider le contenu existant
            var cordeFretDiams = document.querySelector(Ihm_Manche.div_cordeFretDiams);
            var notesDiv = document.querySelector(Ihm_Manche.div_notes);
            var notesAccDiv = document.querySelector(Ihm_Manche.div_accNotes);
            
            if (cordeFretDiams) {
                cordeFretDiams.innerHTML = '';
            }
            if (notesDiv) {
                notesDiv.innerHTML = '';
            }
            if (notesAccDiv) {
                notesAccDiv.innerHTML = '';
            }
            
            // Redessiner les frettes
            if (typeof Ihm_Manche.dessinFrettes === 'function') {
                Ihm_Manche.dessinFrettes();
                console.log('✅ Ihm_Manche.dessinFrettes() appelé');
            }
            
            // Redessiner les cordes
            if (typeof Ihm_Manche.dessinCordes === 'function') {
                Ihm_Manche.dessinCordes();
                console.log('✅ Ihm_Manche.dessinCordes() appelé');
            }
            
            // Générer les notes si elles ne sont pas encore créées
            if (typeof Ihm_ChoixInstruCordes !== 'undefined' && typeof Ihm_ChoixInstruCordes.generateNotes === 'function') {
                const currentInstrument = localStorage.getItem('choixInstrument') || 'choixIns_B4';
                Ihm_ChoixInstruCordes.generateNotes(currentInstrument);
                console.log('✅ Ihm_ChoixInstruCordes.generateNotes() appelé pour redessinage');
            }
            
            // Recréer les notes
            if (typeof Ihm_Manche.creeNotesEtAcc === 'function') {
                Ihm_Manche.creeNotesEtAcc();
                console.log('✅ Ihm_Manche.creeNotesEtAcc() appelé');
            }
        }
        
        console.log('✅ Redessinage du manche terminé');
    }
    
    /**
     * Change la main dominante (Gauche/Droite)
     * @param {string} handedness - 'Gauche' ou 'Droite'
     */
    function changeHandedness(handedness) {
        console.log('🤚 Changement de main dominante vers:', handedness);
        
        // Mettre à jour Manche si disponible
        if (typeof Manche !== 'undefined') {
            Manche.sens = handedness === 'Gauche' ? 'right' : 'left';
            console.log('✅ Manche.sens mis à jour:', Manche.sens);
        }
        
        // Sauvegarder dans localStorage
        localStorage.setItem('choixGD', handedness);
        localStorage.setItem('selectedHandedness', handedness);
        document.documentElement.dataset.handedness = handedness;
        
        // Mettre à jour les miniCadres
        updateMiniCadres();
        
        // Redessiner le manche
        redrawManche();
        
        console.log('✅ Main dominante changée avec succès');
    }
    
    /**
     * Change la position (Haut/Bas)
     * @param {string} position - 'Haut' ou 'Bas'
     */
    function changePosition() {
        const position = 'Bas';
        console.log('📏 Position fixe des cordes:', position);
        
        if (typeof Manche !== 'undefined') {
            Manche.grosseCordeEnHaut_b = false;
        }
        
        // Sauvegarder dans localStorage
        localStorage.setItem('choixHautBas', position);
        localStorage.setItem('selectedPosition', position);
        
        // Mettre à jour les miniCadres
        updateMiniCadres();
        
        // Redessiner le manche
        redrawManche();
        
        console.log('✅ Position changée avec succès');
    }
    
    // Exposer les fonctions globalement
    window.InstrumentManager = {
        changeInstrument: changeInstrument,
        changeHandedness: changeHandedness,
        changePosition: changePosition,
        updateMiniCadres: updateMiniCadres,
        redrawManche: redrawManche
    };
    
    console.log('✅ InstrumentManager initialisé');
    
})(); 