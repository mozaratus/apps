/**
 * steps.js
 * Contient toutes les étapes du tutoriel
 */

(function () {
  if (typeof TutorielTextes === 'undefined') {
    console.error('TutorielTextes n\'est pas défini. Assurez-vous que textes.js est chargé avant steps.js');
    return;
  }

  window.TutorielSteps = {
    steps: [
      // Étape 1
      {
        target: '#settingsButton',
        message: function() { return TutorielTextes.getText(0, 'message'); },
        action: function () {
          const reglageBtn = document.querySelector('#settingsButton');
          if (reglageBtn) {
            reglageBtn.style.display = 'flex';
            reglageBtn.style.opacity = '1';
          }
          const totaleDiv = document.querySelector('#totale_div');
          if (totaleDiv) {
            Tutoriel.originalTotaleDivState = {
              display: totaleDiv.style.display
            };
            totaleDiv.style.display = 'none';
          }
        },
        highlight: '#settingsButton',
        onEnter: () => {
          // console.log('[TUTO][Étape 0] onEnter');
          const reglageBtn = document.querySelector('#settingsButton');
          if (reglageBtn) {
            reglageBtn.style.display = 'flex';
            reglageBtn.style.opacity = '1';
          }
          const totaleDiv = document.querySelector('#totale_div');
          if (totaleDiv) totaleDiv.style.display = 'none';
        }
      },
      // Étape 2
      {
        target: '#settingsModal .instrument-grid',
        message: function() { return TutorielTextes.getText(1, 'message'); },
        action: function () {
          if (window.SettingsModal) SettingsModal.open('instruments');
          setTimeout(() => {
            Tutoriel.drawCurrentStep();
          }, 100);
        },
        highlight: '#settingsModal .instrument-grid'
        ,
        onEnter: () => {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) {
            tutorialMessageBox.style.textAlign = 'left';
          }
        }
      },
      // Étape 3 - Gaucher / Droitier
      {
        target: '#settingsModal .options-row',
        message: function() { return TutorielTextes.getText(2, 'message'); },
        action: function () {
          if (window.SettingsModal) SettingsModal.open('instruments');
        },
        highlight: '#choixGD_Droite, #choixGD_Gauche',
        onEnter: () => {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) {
            tutorialMessageBox.style.textAlign = 'center';
          }
        }
      },
      // Étape 4 - Audio (même fenêtre, autre onglet)
      {
        target: '#settingsModal #audio-tab',
        message: function() { return TutorielTextes.getText(3, 'message'); },
        action: function () {
          if (window.SettingsModal) SettingsModal.open('audio');
          setTimeout(() => {
            Tutoriel.drawCurrentStep();
          }, 100);
        },
        onEnter: () => {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) {
            tutorialMessageBox.style.textAlign = 'left';
          }
        },
        highlight: '#settingsModal #audio-tab'
      },
      // Étape 5 - Batterie (même fenêtre, onglet Batterie)
      {
        _tutoId: 'batterie',
        target: '#settingsModal #batterie-tab',
        message: function() { return TutorielTextes.getBatterie(); },
        action: function () {
          if (window.SettingsModal) SettingsModal.open('batterie');
          setTimeout(() => {
            Tutoriel.drawCurrentStep();
          }, 100);
        },
        onEnter: () => {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) {
            tutorialMessageBox.style.textAlign = 'left';
          }
        },
        highlight: '#settingsModal #batterie-tab'
      },
      // Étape 6 - Tonalité
      {
        _tutoId: 'tonalite',
        target: '#tonalite',
        message: function() { return TutorielTextes.getText(4, 'message'); },
        action: function () {
          if (window.SettingsModal) SettingsModal.close();
          const totaleDiv = document.querySelector('#totale_div');
          if (totaleDiv) {
            totaleDiv.style.display = Tutoriel.originalTotaleDivState.display;
          }
        },
        onEnter: () => {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) {
            tutorialMessageBox.style.textAlign = 'center';
          }
          // Pendant cette étape, les notes de la gamme s'allument/s'éteignent
          // toutes les secondes pour montrer ce que fait le bouton Tonalité.
          if (window.Tutoriel) Tutoriel.startTonaliteBlink();
        },
        highlight: '#tonalite'
      },


      // Étape 6 - Note / position (double-clic sur une note éclairée)
      {
        _tutoId: 'notePosition',
        target: '#manche_sec',
        highlight: '#manche_sec',
        message: function() { return TutorielTextes.getText(5, 'message'); },
        action: function () {
          // Réinitialiser la cible (le tuto peut être relancé)
          this.target = '#manche_sec';
          this.highlight = '#manche_sec';
          // S'assurer que le manche est visible et qu'un accord est affiché
          const totaleDiv = document.querySelector('#totale_div');
          if (totaleDiv) totaleDiv.style.display = 'block';
          if (typeof Ihm_Manche !== 'undefined' && Ihm_Manche.majManche && typeof Partoche !== 'undefined' && Partoche.partoche_arr && Partoche.partoche_arr.length > 0) {
            const acc = Partoche.partoche_arr[0];
            Ihm_Manche.majManche(acc.fdtal, acc.numMode, 0);
          }
        },
        onEnter: function () {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) {
            tutorialMessageBox.style.textAlign = 'center';
          }
          // Cibler une tierce (intervalle 3) allumée sur le manche pour l'indication
          this.target = '#manche_sec';
          this.highlight = '#manche_sec';
          try {
            const noteEls = Array.from(document.querySelectorAll("[id^='noteAcc_']"));
            const tierce = noteEls.find(el => {
              if (getComputedStyle(el).opacity === '0') return false;
              const nom = el.querySelector('.nomNote');
              // en mode intervalle la tierce affiche "3"
              return nom && nom.textContent.trim() === '3';
            });
            if (tierce) {
              const m = tierce.id.match(/^noteAcc_(\d+)_(\d+)$/);
              if (m) {
                const selector = '#note_' + m[1] + '_' + m[2];
                this.target = selector;
                this.highlight = selector;
              }
            }
          } catch (e) { /* fallback: manche entier */ }
          // Alterne nom de note / position dans l'accord, comme la tonalité clignote
          if (window.Tutoriel) Tutoriel.startNoteNameBlink();
        }
      },

      // Étape 7 (déplacement d'accord)
      {
        target: '#lesAccMemo .accMemo:first-child',
        message: function() { return TutorielTextes.getText(6, 'message'); },
        action: () => {
          console.log('[TUTO][Étape 7] Action : mise en évidence de l\'accord pour le déplacement');
          const popup = document.getElementById('choixRyhtmeNoteP_div');
          if (popup) popup.style.display = 'none';
          const accord = document.querySelector('#lesAccMemo .accMemo:first-child');
          if (accord) {
            accord.style.opacity = '1';
          }
        },
        highlight: '#lesAccMemo .accMemo:first-child',
        onEnter: () => {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) tutorialMessageBox.style.textAlign = 'center';
        }
      },

      // Étape 8 (rythme par accord)
      {
        target: '#lesAccMemo .accMemo:first-child .rythmeAccord',
        message: function() { return TutorielTextes.getText(7, 'message'); },
        action: () => {
          console.log('[TUTO][Étape 8] Action : mise en évidence du rythme de l\'accord');
          const popup = document.getElementById('choixRyhtmeNoteP_div');
          if (popup) popup.style.display = 'none';

          const rythmeAccord = document.querySelector('#lesAccMemo .accMemo:first-child .rythmeAccord');
          if (rythmeAccord) {
            rythmeAccord.style.border = '2px solid #fff';
            rythmeAccord.style.opacity = '1';
            rythmeAccord.style.backgroundColor = 'rgba(45, 82, 202, 0.35)';
            rythmeAccord.style.borderRadius = '6px';
          }
        },
        highlight: '#lesAccMemo .accMemo:first-child .rythmeAccord',
      },



      // Étape 9 (édition accord)
      {
        target: '#lesAccMemo .accMemo:first-child .btnEdit.cliclic',
        highlight: '#lesAccMemo .accMemo:first-child .btnEdit.cliclic',
        message: function() { return TutorielTextes.getText(8, 'message'); },
        action: () => {
          console.log('[TUTO][Étape 9] Action : mise en évidence du bouton d\'édition de l\'accord');

          const popup = document.getElementById('choixRyhtmeNoteP_div');
          if (popup) {
            popup.style.display = 'none';
          }
          const btnEdit = document.querySelector('#lesAccMemo .accMemo:first-child .btnEdit.cliclic');
          if (btnEdit) {
            btnEdit.style.border = '5px solid #0f0';
            btnEdit.style.opacity = '1';
            btnEdit.style.backgroundColor = '#2d52ca !important';
          }
        },
        onEnter: () => {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) {
            tutorialMessageBox.style.textAlign = 'center';
          }
        },
      },

      // Étape 10 (cadre édition accord)
      // on affiche : cadreMenuCreeAccP_div 
      {
        target: '#cadreMenuCreeAccP_div',
        message: function() { return TutorielTextes.getText(9, 'message'); },
        action: () => {
          const btnEdit = document.querySelector('#lesAccMemo .accMemo:first-child .btnEdit.cliclic');
          if (btnEdit) {
            btnEdit.click();
          }
        },
        highlight: '#cadreMenuCreeAccP_div',
        onEnter: () => {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) {
            tutorialMessageBox.style.textAlign = 'center';
          }
        },
      },

      // Étape 11
      {
        target: '#speedPartoche_range',
        message: function() { return TutorielTextes.getText(10, 'message'); },
        action: function () {
          const btnEdit = document.querySelector('#lesAccMemo .accMemo:first-child .btnEdit.cliclic');
          if (btnEdit) {
            btnEdit.style.opacity = '0.3';
            btnEdit.style.backgroundColor = '#2d52ca';
            btnEdit.style.border = '1px solid #ccc';
          }

          const cadreSpeedPlay_div = document.querySelector('#cadreSpeedPlay_div');
          if (cadreSpeedPlay_div) {
            cadreSpeedPlay_div.style.display = 'block';
            cadreSpeedPlay_div.style.opacity = '1';
          }

          const btnPlay = document.querySelector('#cadreSpeedPlay_div .btnJoueExo');
          if (btnPlay) btnPlay.style.display = 'block';

          const btnTrspUp = document.querySelector('#cadreSpeedPlay_div .btnTranspUp');
          if (btnTrspUp) btnTrspUp.style.display = 'block';

          const btnTrspDwn = document.querySelector('#cadreSpeedPlay_div .btnTranspDwn');
          if (btnTrspDwn) btnTrspDwn.style.display = 'block';

          const ihmPlay = document.querySelector('.ihmPlay');
          if (ihmPlay) ihmPlay.style.display = 'block';

          const duree = document.querySelector('.dureeP_div');
          if (duree) duree.style.display = 'block';

          const cadreMenuCreeAccP_div = document.querySelector('#cadreMenuCreeAccP_div');
          if (cadreMenuCreeAccP_div) cadreMenuCreeAccP_div.style.display = 'block';

          const disquette = document.querySelector('#disquette');
          if (disquette) disquette.style.display = 'block';

          const manche_sec = document.querySelector('#manche_sec');
          if (manche_sec && Tutoriel.positionTopManche) {
            manche_sec.style.top = Tutoriel.positionTopManche;
          }

          // Fermer le menu d'accord
          if (typeof Ihm_PianoAcc_Bouton !== 'undefined' && Ihm_PianoAcc_Bouton.hideCadre) {
            Ihm_PianoAcc_Bouton.hideCadre();
          }
          // Remettre le manche à sa place (sélectionner le premier accord)
          if (typeof Ihm_Manche !== 'undefined' && Ihm_Manche.majManche && typeof Partoche !== 'undefined' && Partoche.partoche_arr && Partoche.partoche_arr.length > 0) {
            const acc = Partoche.partoche_arr[0];
            Ihm_Manche.majManche(acc.fdtal, acc.numMode, 0);
          }
        },
        onEnter: () => {
          const choixRyhtmeNoteP_div = document.querySelector('#choixRyhtmeNoteP_div');
          if (choixRyhtmeNoteP_div) {
            choixRyhtmeNoteP_div.style.display = 'none';
          }
          const speedSpan = document.querySelector('#speedPartoche_range');
          if (speedSpan) speedSpan.style.display = 'block';
        },

        highlight: '#speedPartoche_range'

      },
      // Étape 12
      {
        target: '.btnJoueExo.playStop',
        message: function() { return TutorielTextes.getText(11, 'message'); },
        action: null,
        highlight: '.btnJoueExo.playStop',
        onEnter: () => {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) {
            tutorialMessageBox.style.textAlign = 'left';
          }
        }
      },
      // Étape 13
      {
        target: '.octave-controls',
        message: function() { return TutorielTextes.getText(12, 'message'); },
        action: null,
        highlight: '.octave-controls',
        onEnter: () => {
          const totaleDiv = document.querySelector('#totale_div');
          if (totaleDiv) totaleDiv.style.display = 'block';
          if (window.SettingsModal) SettingsModal.close();
        }
      },
      // Étape 14
      {
        target: '#disquette',
        message: function() { return TutorielTextes.getText(13, 'message'); },
        action: null,
        highlight: '#disquette',
        onEnter: () => {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) {
            tutorialMessageBox.style.textAlign = 'center';
          }
        }
      },
      // Étape 15 : nouvelle partition vierge
      {
        target: '#newPartition',
        message: function() { return TutorielTextes.getText(14, 'message'); },
        action: function () {
          // afficher la sauvegarde
          const nuages = document.querySelector('#nuages');
          nuages.style.display = 'block';
          const sauvegarde_sec = document.querySelector('#sauvegarde_sec');
          sauvegarde_sec.style.display = 'block';
        },
        highlight: '#newPartition',
        onEnter: () => {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) {
            tutorialMessageBox.style.textAlign = 'center';
          }
        }
      },
      // Étape 16 : enregistrer le morceau actuel sous un nouveau nom
      {
        target: '#storageUp',
        message: function() { return TutorielTextes.getText(15, 'message'); },
        action: null,
        highlight: '#storageUp',
        onEnter: () => {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) {
            tutorialMessageBox.style.textAlign = 'center';
          }
        }
      },
      // Étape 15 : réinitialiser les 3 morceaux par défaut
      {
        target: '#resetPresetsBtn',
        message: function() { return TutorielTextes.getText(16, 'message'); },
        action: null,
        highlight: '#resetPresetsBtn',
        onEnter: () => {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) {
            tutorialMessageBox.style.textAlign = 'center';
          }
        }
      },
      // Étape 16 : export/import
      {
        target: '#readFile4Sql',
        message: function() { return TutorielTextes.getText(17, 'message'); },
        action: null,
        highlight: '#readFile4Sql, #dataSql2txtFile',
        onEnter: () => {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) {
            tutorialMessageBox.style.textAlign = 'center';
          }
        }
      },

      // Étape 17 : Edition / suppression des partitions personnelles
      {
        target: '#listeLoadP_div',
        message: function() { return TutorielTextes.getText(18, 'message'); },
        action: () => {
          document.querySelectorAll("div[id^='FLoadP_']:not(.preset-item) .btnEditP.cliclic, div[id^='FLoadP_']:not(.preset-item) .btnDelP.cliclic").forEach(btn => {
            btn.style.opacity = '1';
          });
        },

        highlight: '#listeLoadP_div',
        onEnter: () => {
          const tutorialMessageBox = document.querySelector('#tutorialMessageBox');
          if (tutorialMessageBox) {
            tutorialMessageBox.style.textAlign = 'center';
          }
        }
      },

      // Étape 17
      // Fin
      {
        target: null,
        message: null,
        action: () => {
          const sauvegarde_sec = document.querySelector('#sauvegarde_sec');
          if (sauvegarde_sec) sauvegarde_sec.style.display = 'none';
          const tutorialOverlay = document.querySelector('#tutorialOverlay');
          if (tutorialOverlay) tutorialOverlay.style.display = 'none';
          //
          const btnEdit = document.querySelector('#FLoadP_1 .btnEditP.cliclic');
          if (btnEdit) btnEdit.style.opacity = '.4';
          const btnDelP = document.querySelector('#FLoadP_1 .btnDelP.cliclic');
          if (btnDelP) btnDelP.style.opacity = '.4';
          // Sauvegarder l'info de fin de tutoriel
          try {
            localStorage.setItem('tutoFini', '1');
            const verification = localStorage.getItem('tutoFini');
            // console.log('[TUTO] FIN Tutoriel terminé, tutoFini écrit dans localStorage. Vérification:', verification);
          } catch (e) {
            console.error('[TUTO] Erreur lors de l\'accès au localStorage:', e);
          }
        },

        highlight: null,
        onEnter: () => { }
      }
    ]
  };
})(); 