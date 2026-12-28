/**
 * Tutoriel.js
 * Module principal du tutoriel
 */

(function () {
  // Vérifier que les dépendances sont disponibles
  if (typeof TutorielTextes === 'undefined') {
    console.error('TutorielTextes n\'est pas défini. Assurez-vous que textes.js est chargé avant Tutoriel.js');
    return;
  }
  if (typeof TutorielSteps === 'undefined') {
    console.error('TutorielSteps n\'est pas défini. Assurez-vous que steps.js est chargé avant Tutoriel.js');
    return;
  }

  window.Tutoriel = {
    canvas: null,
    ctx: null,
    currentStep: 0,
    nbTour: 0,
    isActive: false,
    originalStatusBoxState: null,
    originalTotaleDivState: null,
    originalParamSetState: null,
    originalIntroChoixState: null,
    closePreventers: [],
    steps: TutorielSteps.steps,
    highlightBox: null,
    messageBox: null,
    navButton: null,
    closeButton: null,
    overlay: null,
    startButton: null,
    activeTimeouts: [],
    savedInlineStyles: {},
    tonaliteBlinkInterval: null,
    noteNameBlinkInterval: null,
    // Audit design du 16/12/2026 : tuto rapide (4 étapes) puis choix « Commencer à jouer » / « Voir le tuto complet »
    mode: 'quick',
    quickEndBox: null,

    getQuickSteps() {
      const montrerJeu = () => {
        if (window.SettingsModal && typeof SettingsModal.close === 'function') SettingsModal.close();
        const totaleDiv = document.querySelector('#totale_div');
        if (totaleDiv && totaleDiv.style.display === 'none') totaleDiv.style.display = '';
      };
      return [
        { target: '#disquette', highlight: '#disquette', message: () => TutorielTextes.getQuick('morceau'), action: montrerJeu, onEnter: montrerJeu },
        { target: 'button.btnJoueExo', highlight: 'button.btnJoueExo', message: () => TutorielTextes.getQuick('lecture'), action: montrerJeu, onEnter: montrerJeu },
        { target: '#manche_sec', highlight: '#manche_sec', message: () => TutorielTextes.getQuick('notes'), action: montrerJeu, onEnter: montrerJeu },
        {
          target: '#settingsModal #audio-tab .volume-controls',
          highlight: '#settingsModal #audio-tab .volume-controls',
          message: () => TutorielTextes.getQuick('volumes'),
          action: () => {
            if (window.SettingsModal) SettingsModal.open('audio');
            setTimeout(() => {
              Tutoriel.drawCurrentStep();
              // La bulle ne doit pas cacher les curseurs : sous le bloc s'il y a la place, sinon au-dessus
              const box = document.querySelector('#tutorialMessageBox');
              const zone = document.querySelector('#settingsModal #audio-tab .volume-controls');
              if (!box || !zone) return;
              const r = zone.getBoundingClientRect();
              const h = box.offsetHeight;
              const top = (r.bottom + 12 + h <= window.innerHeight) ? r.bottom + 12 : Math.max(8, r.top - h - 12);
              box.style.top = top + 'px';
              box.style.bottom = 'auto';
            }, 150);
          }
        },
        { target: null, message: null, action: null, highlight: null }
      ];
    },

    showQuickEnd() {
      this.hideQuickEnd();
      if (window.SettingsModal && typeof SettingsModal.close === 'function') SettingsModal.close();
      const box = document.createElement('div');
      box.id = 'tutorialQuickEnd';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'tutorialQuickEndTitle');
      const titre = document.createElement('p');
      titre.id = 'tutorialQuickEndTitle';
      titre.className = 'tqe-titre';
      titre.textContent = TutorielTextes.getQuick('fin');
      const jouer = document.createElement('button');
      jouer.type = 'button';
      jouer.className = 'tqe-jouer';
      jouer.textContent = TutorielTextes.getQuick('jouer');
      jouer.addEventListener('click', () => {
        this.hideQuickEnd();
        // « Commencer à jouer » lance le morceau, comme le bouton ▶
        if (!document.body.classList.contains('is-playing')) {
          const play = document.querySelector('button.btnJoueExo');
          if (play) play.click();
        }
      });
      const complet = document.createElement('button');
      complet.type = 'button';
      complet.className = 'tqe-complet';
      complet.textContent = TutorielTextes.getQuick('complet');
      complet.addEventListener('click', () => {
        this.hideQuickEnd();
        this.start('full');
      });
      const boutons = document.createElement('div');
      boutons.className = 'tqe-boutons';
      boutons.appendChild(jouer);
      boutons.appendChild(complet);
      box.appendChild(titre);
      box.appendChild(boutons);
      document.body.appendChild(box);
      this.quickEndBox = box;
      jouer.focus();
    },

    hideQuickEnd() {
      if (this.quickEndBox) {
        this.quickEndBox.remove();
        this.quickEndBox = null;
      }
    },

    // Étape Tonalité : allume/éteint les notes de la gamme chaque seconde.
    startTonaliteBlink: function () {
      this.stopTonaliteBlink();
      if (typeof Ihm_Manche === 'undefined' || !Ihm_Manche.afficheGamme || !Ihm_Manche.cacheToutes_Gamme_Notes) return;

      // On ne touche pas à Partoche.showGamme_b : le clic utilisateur réel garde
      // son comportement normal après le tutoriel.
      if (typeof Partoche !== 'undefined') Partoche.showGamme_b = false;
      let visible = false;
      this.tonaliteBlinkInterval = window.setInterval(() => {
        const step = this.steps[this.currentStep];
        if (!this.isActive || !step || step._tutoId !== 'tonalite') {
          this.stopTonaliteBlink();
          return;
        }
        if (visible) {
          Ihm_Manche.cacheToutes_Gamme_Notes();
          const tonalite = document.querySelector('#tonalite');
          if (tonalite) tonalite.style.color = '#ddd';
        } else {
          Ihm_Manche.afficheGamme();
          const tonalite = document.querySelector('#tonalite');
          if (tonalite) tonalite.style.color = '#ff0';
        }
        visible = !visible;
      }, 1000);
    },

    stopTonaliteBlink: function () {
      if (this.tonaliteBlinkInterval !== null) {
        window.clearInterval(this.tonaliteBlinkInterval);
        this.tonaliteBlinkInterval = null;
      }
      if (typeof Ihm_Manche !== 'undefined' && Ihm_Manche.cacheToutes_Gamme_Notes) {
        Ihm_Manche.cacheToutes_Gamme_Notes();
      }
      const tonalite = document.querySelector('#tonalite');
      if (tonalite) tonalite.style.color = '#ddd';
      if (typeof Partoche !== 'undefined') Partoche.showGamme_b = false;
    },

    // Étape note/position : alterne nom de note et position (intervalle) sur le manche.
    startNoteNameBlink: function () {
      this.stopNoteNameBlink();
      if (typeof Manche === 'undefined' || !Manche.afficheAccord) return;

      let showNames = false;
      const apply = () => {
        Manche.afficheNomNote_b = showNames;
        if (Manche.accAffiche_arr && Manche.accAffiche_arr.mode) {
          Manche.afficheAccord(Manche.accAffiche_arr);
        }
      };
      // Affiche d'abord les positions, puis alterne
      apply();
      this.noteNameBlinkInterval = window.setInterval(() => {
        const step = this.steps[this.currentStep];
        if (!this.isActive || !step || step._tutoId !== 'notePosition') {
          this.stopNoteNameBlink();
          return;
        }
        showNames = !showNames;
        apply();
      }, 1400);
    },

    stopNoteNameBlink: function () {
      if (this.noteNameBlinkInterval !== null) {
        window.clearInterval(this.noteNameBlinkInterval);
        this.noteNameBlinkInterval = null;
      }
      // Rétablir l'affichage par position (comportement par défaut)
      if (typeof Manche !== 'undefined') {
        Manche.afficheNomNote_b = false;
        if (Manche.accAffiche_arr && Manche.accAffiche_arr.mode && typeof Manche.afficheAccord === 'function') {
          Manche.afficheAccord(Manche.accAffiche_arr);
        }
      }
    },

    addTimeout(fn, delay) {
      const id = setTimeout(() => {
        this.activeTimeouts = this.activeTimeouts.filter(t => t !== id);
        fn();
      }, delay);
      this.activeTimeouts.push(id);
      return id;
    },

    clearAllTimeouts() {
      if (this.activeTimeouts) {
        this.activeTimeouts.forEach(id => clearTimeout(id));
        this.activeTimeouts = [];
      }
    },

    // Les étapes du tutoriel modifient des styles inline (display, opacity...).
    // On les mémorise avant le départ pour restaurer l'IHM exactement à la sortie,
    // sans décaler le bandeau #ridoRightBox (réglage / audio / tonalité).
    saveInlineStyles() {
      this.savedInlineStyles = {};
      [
        '#totale_div',
        '#paramSet_sec',
        '#settingsModal',
        '#settingsButton',
        '#tonalite'
      ].forEach(selector => {
        const element = document.querySelector(selector);
        if (element) {
          this.savedInlineStyles[selector] = element.getAttribute('style') || '';
        }
      });
    },

    restoreInlineStyles() {
      Object.keys(this.savedInlineStyles).forEach(selector => {
        const element = document.querySelector(selector);
        if (!element) return;
        const style = this.savedInlineStyles[selector];
        if (style) {
          element.setAttribute('style', style);
        } else {
          element.removeAttribute('style');
        }
      });
      this.savedInlineStyles = {};
    },

    getTotalSteps() {
      if (!this.steps || this.steps.length === 0) return 0;
      const lastStep = this.steps[this.steps.length - 1];
      return (lastStep && lastStep.target === null) ? this.steps.length - 1 : this.steps.length;
    },

    init() {

      // Créer la div de superposition
      this.overlay = document.createElement('div');
      this.overlay.id = 'tutorialOverlay';
      this.overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        border: 1px solid #00ff00;
        z-index: 9998;
        pointer-events: auto;
        display: none;
      `;
      document.body.appendChild(this.overlay);

      // Créer la boîte de surbrillance
      this.highlightBox = document.createElement('div');
      this.highlightBox.id = 'tutorialHighlightBox';
      this.highlightBox.style.cssText = `
        position: fixed;
        border: 2px solid #00ff00;
        background-color: rgba(0, 255, 0, 0.1);
        z-index: 9999;
        pointer-events: none;
        display: none;
      `;
      document.body.appendChild(this.highlightBox);

      // Créer la boîte de message
      this.messageBox = document.createElement('div');
      this.messageBox.id = 'tutorialMessageBox';
      this.messageBox.style.cssText = `
        position: fixed;
        background-color: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 15px;
        border-radius: 5px;
        max-width: 300px;
        z-index: 10001;
        pointer-events: none;
        display: none;
      `;
      document.body.appendChild(this.messageBox);

      // Créer le bouton de démarrage
      this.startButton = document.createElement('button');
      this.startButton.id = 'tutorialStartButton';
      this.startButton.textContent = TutorielTextes.getText('start', 'button');
      this.startButton.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 5px 10px;
        background-color: #4CAF50;
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        z-index: 10001;
      `;
      this.startButton.addEventListener('click', () => {
        // 1re fois : tuto rapide. Ensuite : tuto complet, avec toutes les étapes.
        let dejaVu = false;
        try { dejaVu = localStorage.getItem('impro_tutoRapideVu') === '1'; } catch (e) {}
        if (!dejaVu) {
          try { localStorage.setItem('impro_tutoRapideVu', '1'); } catch (e) {}
        }
        this.start(dejaVu ? 'full' : 'quick');
        this.startButton.style.display = 'none';
      });
      document.body.appendChild(this.startButton);
      if (window.TutorielTextes && typeof TutorielTextes.applyControlTooltips === 'function') {
        TutorielTextes.applyControlTooltips();
      }
      // Cacher le bouton de démarrage si le tuto a déjà été parcouru
      const tutoFini = localStorage.getItem('improBasseGuitare_tutoFini') || localStorage.getItem('tutoFini');
      if (tutoFini === '1') {
        this.startButton.innerHTML = '?';
      }

      // Créer le bouton de navigation
      this.navButton = document.createElement('button');
      this.navButton.id = 'tutorialNavButton';
      this.navButton.textContent = TutorielTextes.getText('next', 'button');
      this.navButton.style.cssText = `
        position: fixed;
        top: 20px;
        right: 68px;
        padding: 10px 18px;
        background-color: #4CAF50;
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        z-index: 10001;
        display: none;
        font-family: Arial, sans-serif;
        font-size: 14px;
        transition: background-color 0.3s ease;
      `;
      document.body.appendChild(this.navButton);

      // Ajouter l'écouteur d'événements pour le bouton de navigation
      this.navButton.addEventListener('click', () => {
        this.nextStep();
      });

      // Créer le bouton de fermeture/arrêt du tutoriel (croix)
      this.closeButton = document.createElement('button');
      this.closeButton.id = 'tutorialCloseButton';
      this.closeButton.setAttribute('aria-label', TutorielTextes.getText('stopTutorial', 'button'));
      this.closeButton.innerHTML = '&times;';
      this.closeButton.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        width: 38px;
        height: 38px;
        padding: 0;
        background-color: #f44336;
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        z-index: 10001;
        font-size: 24px;
        font-weight: bold;
        line-height: 1;
        text-align: center;
        display: none;
        align-items: center;
        justify-content: center;
        transition: background-color 0.3s ease;
      `;
      this.closeButton.addEventListener('click', () => {
        this.stop();
      });
      document.body.appendChild(this.closeButton);

      // Initialiser les étapes
      this.steps = TutorielSteps.steps;
      this.currentStep = 0;
      this.isActive = false;
      setTimeout(() => {
        const manche_sec = document.querySelector('#manche_sec');
        if (manche_sec) {
          this.positionTopManche = document.querySelector('#manche_sec').style.top;
        }
      }, 1000);
    },

    drawCurrentStep() {
      if (!this.isActive) return;
      const step = this.steps[this.currentStep];
      const stepIndex = this.currentStep;
      if (!step) return;

      const totalSteps = this.getTotalSteps();
      // Mettre à jour le texte du bouton suivant
      if (this.currentStep + 1 >= totalSteps) {
        this.navButton.textContent = `${TutorielTextes.getText('finish', 'button')} (${this.currentStep + 1}/${totalSteps})`;
      } else {
        this.navButton.textContent = `${TutorielTextes.getText('next', 'button')} (${this.currentStep + 1}/${totalSteps})`;
      }

      // Cas particulier : menu d'édition d'accord (s'ouvre avec animation/positionnement)
      if (step.target === '#cadreMenuCreeAccP_div') {
        let lastRect = null;
        let stableCount = 0;

        const waitForMenuPosition = () => {
          if (!this.isActive || this.currentStep !== stepIndex) return;
          const menuAccord = document.querySelector('#cadreMenuCreeAccP_div');
          if (!menuAccord) return;
          const menuRect = menuAccord.getBoundingClientRect();
          if (menuRect.height < 50 || menuRect.top < 0) {
            this.addTimeout(waitForMenuPosition, 50);
            return;
          }
          // Vérifier la stabilité de la position et de la taille
          if (
            lastRect &&
            menuRect.top === lastRect.top &&
            menuRect.left === lastRect.left &&
            menuRect.width === lastRect.width &&
            menuRect.height === lastRect.height
          ) {
            stableCount++;
          } else {
            stableCount = 0;
          }
          lastRect = menuRect;
          if (stableCount < 2) {
            this.addTimeout(waitForMenuPosition, 50);
            return;
          }
          if (!this.isActive || this.currentStep !== stepIndex) return;
          // Positionner la surbrillance
          this.highlightBox.style.display = 'block';
          this.highlightBox.style.top = `${menuRect.top}px`;
          this.highlightBox.style.left = `${menuRect.left}px`;
          this.highlightBox.style.width = `${menuRect.width}px`;
          this.highlightBox.style.height = `${menuRect.height}px`;
          // Positionner le message juste en dessous, centré
          this.messageBox.textContent = typeof step.message === 'function' ? step.message() : step.message;
          this.positionMessageBelow(menuRect, 'center');
        };
        waitForMenuPosition();
        return;
      }

      // Cas particulier : curseur vitesse
      if (step.target === '#speedPartoche_range') {
        const waitForRange = () => {
          if (!this.isActive || this.currentStep !== stepIndex) return;
          const range = document.querySelector('#speedPartoche_range');
          if (!range) return;
          const rect = range.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) {
            this.addTimeout(waitForRange, 50);
            return;
          }
          if (!this.isActive || this.currentStep !== stepIndex) return;
          this.highlightBox.style.display = 'block';
          this.highlightBox.style.top = `${rect.top}px`;
          this.highlightBox.style.left = `${rect.left}px`;
          this.highlightBox.style.width = `${rect.width}px`;
          this.highlightBox.style.height = `${rect.height}px`;
          // Message sous le slider, centré et clampé dans l'écran
          this.messageBox.textContent = typeof step.message === 'function' ? step.message() : step.message;
          this.positionMessageBelow(rect, 'center');
        };
        waitForRange();
        return;
      }

      // Cas particulier : step boutons play / transpose
      if (step.target === '.btnJoueExo.playStop') {
        const playBtn = document.querySelector('.btnJoueExo.playStop');
        const upBtn = document.querySelector('.btnTranspUp');
        const downBtn = document.querySelector('.btnTranspDwn');
        if (!playBtn || !upBtn || !downBtn) return;

        const playRect = playBtn.getBoundingClientRect();
        const upRect = upBtn.getBoundingClientRect();
        const downRect = downBtn.getBoundingClientRect();

        const top = Math.min(playRect.top, upRect.top, downRect.top);
        const left = Math.min(playRect.left, upRect.left, downRect.left);
        const right = Math.max(playRect.right, upRect.right, downRect.right);
        const bottom = Math.max(playRect.bottom, upRect.bottom, downRect.bottom);

        this.highlightBox.style.display = 'block';
        this.highlightBox.style.top = `${top}px`;
        this.highlightBox.style.left = `${left}px`;
        this.highlightBox.style.width = `${right - left}px`;
        this.highlightBox.style.height = `${bottom - top}px`;

        // Positionner le message sous les boutons play / transposition
        this.messageBox.textContent = typeof this.steps[this.currentStep].message === 'function' ? this.steps[this.currentStep].message() : this.steps[this.currentStep].message;
        this.positionMessageBelow({ left, top, width: right - left, height: bottom - top, right, bottom }, 'left');
        return;
      }

      // Cas particulier : step octave-controls
      if (step.target === '.octave-controls') {
        const octaveControls = document.querySelector('.octave-controls');
        if (!octaveControls) return;

        const rect = octaveControls.getBoundingClientRect();

        this.highlightBox.style.display = 'block';
        this.highlightBox.style.top = `${rect.top}px`;
        this.highlightBox.style.left = `${rect.left}px`;
        this.highlightBox.style.width = `${rect.width}px`;
        this.highlightBox.style.height = `${rect.height}px`;

        // Message sous les boutons d'octave
        this.messageBox.textContent = typeof this.steps[this.currentStep].message === 'function' ? this.steps[this.currentStep].message() : this.steps[this.currentStep].message;
        this.positionMessageBelow(rect, 'left');
        return;
      }

      // Cas particulier : disquette - message sous le bouton
      if (step.target === '#disquette') {
        const disquette = document.querySelector('#disquette');
        if (!disquette) return;
        const rect = disquette.getBoundingClientRect();
        this.highlightBox.style.display = 'block';
        this.highlightBox.style.top = `${rect.top}px`;
        this.highlightBox.style.left = `${rect.left}px`;
        this.highlightBox.style.width = `${rect.width}px`;
        this.highlightBox.style.height = `${rect.height}px`;
        this.messageBox.textContent = typeof step.message === 'function' ? step.message() : step.message;
        this.positionMessageBelow(rect, 'center');
        return;
      }

      // Cas particulier : rythme par accord - surligner la zone complète (traits) et pas juste le petit bouton
      if (step.target === '.rythmeAccord') {
        const row = document.querySelector('.accMemo .rythmeAccordRow') || document.querySelector('.rythmeAccordRow') || document.querySelector('.rythmeAccord');
        if (!row) return;
        const rect = row.getBoundingClientRect();
        const pad = 4;
        this.highlightBox.style.display = 'block';
        this.highlightBox.style.top = `${Math.max(0, rect.top - pad)}px`;
        this.highlightBox.style.left = `${Math.max(0, rect.left - pad)}px`;
        this.highlightBox.style.width = `${rect.width + pad * 2}px`;
        this.highlightBox.style.height = `${rect.height + pad * 2}px`;
        this.messageBox.textContent = typeof step.message === 'function' ? step.message() : step.message;
        this.positionMessageBelow({ left: rect.left - pad, top: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2, right: rect.right + pad, bottom: rect.bottom + pad }, 'center');
        return;
      }

      // Cas particulier : nouvelle partition
      if (step.target === '#newPartition') {
        const waitForNewPartition = () => {
          if (!this.isActive || this.currentStep !== stepIndex) return;
          const newPartition = document.querySelector('#newPartition');
          if (!newPartition) {
            this.addTimeout(waitForNewPartition, 50);
            return;
          }
          const rect = newPartition.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) {
            this.addTimeout(waitForNewPartition, 50);
            return;
          }
          if (!this.isActive || this.currentStep !== stepIndex) return;
          this.highlightBox.style.display = 'block';
          this.highlightBox.style.top = `${rect.top}px`;
          this.highlightBox.style.left = `${rect.left}px`;
          this.highlightBox.style.width = `${rect.width}px`;
          this.highlightBox.style.height = `${rect.height}px`;
          this.messageBox.textContent = typeof step.message === 'function' ? step.message() : step.message;
          this.positionMessageBelow(rect, 'center');
        };
        waitForNewPartition();
        return;
      }

      // Cas particulier : export/import
      if (step.target === '#readFile4Sql') {
        const btn1 = document.querySelector('#readFile4Sql');
        const btn2 = document.querySelector('#dataSql2txtFile');
        if (!btn1 || !btn2) return;

        const rect1 = btn1.getBoundingClientRect();
        const rect2 = btn2.getBoundingClientRect();

        const top = Math.min(rect1.top, rect2.top);
        const left = Math.min(rect1.left, rect2.left);
        const right = Math.max(rect1.right, rect2.right);
        const bottom = Math.max(rect1.bottom, rect2.bottom);

        this.highlightBox.style.display = 'block';
        this.highlightBox.style.top = `${top}px`;
        this.highlightBox.style.left = `${left}px`;
        this.highlightBox.style.width = `${right - left}px`;
        this.highlightBox.style.height = `${bottom - top}px`;

        this.messageBox.textContent = typeof step.message === 'function' ? step.message() : step.message;
        this.positionMessageBelow({ left, top, width: right - left, height: bottom - top, right, bottom }, 'center');
        return;
      }

      // Cas particulier : édition/suppression partition
      if (step.target === '#FLoadP_1 .btnEditP.cliclic') {
        const btnDel = document.querySelector('#FLoadP_1 .btnDelP.cliclic');
        const btnEdit = document.querySelector('#FLoadP_1 .btnEditP.cliclic');
        if (!btnDel || !btnEdit) return;

        const rectDel = btnDel.getBoundingClientRect();
        const rectEdit = btnEdit.getBoundingClientRect();

        const top = Math.min(rectDel.top, rectEdit.top);
        const left = Math.min(rectDel.left, rectEdit.left);
        const right = Math.max(rectDel.right, rectEdit.right);
        const bottom = Math.max(rectDel.bottom, rectEdit.bottom);

        this.highlightBox.style.display = 'block';
        this.highlightBox.style.top = `${top}px`;
        this.highlightBox.style.left = `${left}px`;
        this.highlightBox.style.width = `${right - left}px`;
        this.highlightBox.style.height = `${bottom - top}px`;

        this.messageBox.textContent = typeof step.message === 'function' ? step.message() : step.message;
        this.positionMessageBelow({ left, top, width: right - left, height: bottom - top, right, bottom }, 'center');
        return;
      }

      // Cas d'étape sans cible (étape finale technique)
      if (!step.target) {
        this.stop();
        return;
      }

      const target = document.querySelector(step.target);
      if (!target) {
        console.error('[TUTO] *** Élément cible non trouvé:', step.target);
        return;
      }

      if (step.onEnter) {
        step.onEnter();
      }

      // Mettre à jour le message
      this.updateMessage(step.message);

      // Mettre à jour la position et la taille de la surbrillance
      const rect = target.getBoundingClientRect();
      this.highlightBox.style.display = 'block';
      this.highlightBox.style.top = `${rect.top}px`;
      this.highlightBox.style.left = `${rect.left}px`;
      this.highlightBox.style.width = `${rect.width}px`;
      this.highlightBox.style.height = `${rect.height}px`;

      // Ajouter la classe de surbrillance à l'élément cible
      target.classList.add('tutorial-highlight');

      // Ajouter la classe de surbrillance aux éléments supplémentaires si spécifiés
      if (step.highlight) {
        document.querySelectorAll(step.highlight).forEach(highlightElement => {
          if (highlightElement) highlightElement.classList.add('tutorial-highlight');
        });
      }
    },

    // Boutons utilisables pendant le tutoriel (ou devant la question de fin du tuto rapide).
    boutonsPermis() {
      if (this.quickEndBox) return Array.from(this.quickEndBox.querySelectorAll('button'));
      return this.isActive ? [this.navButton, this.closeButton] : null;
    },

    // Le reste de l'interface ne répond ni au doigt, ni à la souris, ni au clavier.
    // Les clics simulés par les étapes (isTrusted = false) passent.
    bloqueInterface(e) {
      const permis = this.boutonsPermis();
      if (!permis || !e.isTrusted) return;
      if (e.type === 'keydown' && e.key === 'Tab') {
        // la touche Tab tourne entre les boutons du tutoriel
        const i = permis.indexOf(document.activeElement);
        const n = permis.length;
        permis[e.shiftKey ? (i <= 0 ? n - 1 : i - 1) : (i + 1) % n].focus();
      } else if (permis.some(b => b.contains(e.target))) {
        return;
      }
      if (e.cancelable) e.preventDefault();
      e.stopImmediatePropagation();
    },

    start(mode) {
      // Un morceau en cours de lecture s'arrête : ses boutons ne seront plus accessibles
      if (document.body.classList.contains('is-playing')) Ihm_glob.playClick();
      this.clearAllTimeouts();
      this.hideQuickEnd();
      this.mode = mode === 'full' ? 'full' : 'quick';
      this.steps = this.mode === 'full' ? TutorielSteps.steps : this.getQuickSteps();
      // Au piano : ni gaucher / droitier, ni double-clic sur une note du manche
      if (document.body.classList.contains('instru-piano')) {
        this.steps = this.steps.filter(etape => ['mains', 'notePosition'].indexOf(etape._tutoId) < 0);
      }

      // S'assurer qu'aucune fenêtre de paramètres / modale n'est ouverte avant de lancer le tuto
      if (window.SettingsModal && typeof SettingsModal.close === 'function') {
        SettingsModal.close();
      } else {
        const settingsModalEl = document.getElementById('settingsModal');
        if (settingsModalEl) settingsModalEl.style.display = 'none';
      }
      const sauvegarde_sec = document.querySelector('#sauvegarde_sec');
      if (sauvegarde_sec) sauvegarde_sec.style.display = 'none';
      const nuages = document.querySelector('#nuages');
      if (nuages) nuages.style.display = 'none';
      const popup = document.getElementById('choixRyhtmeNoteP_div');
      if (popup) popup.style.display = 'none';

      this.saveInlineStyles();
      this.currentStep = 0;
      this.isActive = true;
      this.overlay.style.display = 'block';
      this.highlightBox.style.display = 'block';
      this.navButton.style.display = 'block';
      this.closeButton.style.display = 'flex';
      // Tuto rapide : la croix devient un bouton « Passer » bien visible, à gauche
      document.body.classList.toggle('tuto-rapide', this.mode === 'quick');
      if (this.mode === 'quick') {
        this.closeButton.textContent = TutorielTextes.getQuick('passer');
      } else {
        this.closeButton.innerHTML = '&times;';
      }
      this.startButton.style.display = 'none';

      // Pendant le tutoriel, on bloque les clics dans la modale de paramètres
      document.body.classList.add('tutorial-active');
      const settingsModal = document.getElementById('settingsModal');
      if (settingsModal) {
        settingsModal.style.pointerEvents = 'none';
      }

      const totalSteps = this.getTotalSteps();
      this.navButton.textContent = `${TutorielTextes.getText('next', 'button')} (1/${totalSteps})`;

      // Exécuter l'action de la première étape si elle existe
      const firstStep = this.steps[0];
      if (firstStep && firstStep.action) {
        firstStep.action();
      }

      // Attendre un peu avant de dessiner la première étape
      this.addTimeout(() => {
        if (this.isActive) {
          this.drawCurrentStep();
        }
      }, 100);
    },

    stop() {
      this.isActive = false;
      this.stopTonaliteBlink();
      this.stopNoteNameBlink();
      this.clearAllTimeouts();
      this.currentStep = 0;
      this.overlay.style.display = 'none';
      this.highlightBox.style.display = 'none';
      this.messageBox.style.display = 'none';
      this.navButton.style.display = 'none';
      this.closeButton.style.display = 'none';
      this.closeButton.innerHTML = '&times;';
      document.body.classList.remove('tuto-rapide');
      document.body.classList.remove('tutorial-active');

      const tutoFini = localStorage.getItem('improBasseGuitare_tutoFini') || localStorage.getItem('tutoFini');
      if (tutoFini === '1') {
        this.startButton.innerHTML = '?';
      } else {
        this.startButton.textContent = TutorielTextes.getText('start', 'button');
      }
      this.startButton.style.display = 'block';

      document.querySelectorAll('.tutorial-highlight').forEach(el => {
        el.classList.remove('tutorial-highlight');
      });

      // Restaurer les états originaux
      this.restoreOriginalStates();
      this.restoreInlineStyles();

      // Réinitialiser le texte du bouton
      this.navButton.textContent = TutorielTextes.getText('next', 'button');
      this.steps = TutorielSteps.steps;
    },

    restoreOriginalStates: function () {
      const settingsModal = document.querySelector('#settingsModal');
      const totaleDiv = document.querySelector('#totale_div');
      const paramSetSec = document.querySelector('#paramSet_sec');
      const introChoix = document.querySelector('#introChoix');

      if (settingsModal) {
        settingsModal.style.display = 'none';
        settingsModal.style.pointerEvents = '';
      }

      if (totaleDiv) {
        if (this.originalTotaleDivState && this.originalTotaleDivState.display) {
          totaleDiv.style.display = this.originalTotaleDivState.display;
        } else {
          totaleDiv.style.display = 'block';
        }
      }

      if (paramSetSec) {
        if (this.originalParamSetState && this.originalParamSetState.display) {
          paramSetSec.style.display = this.originalParamSetState.display;
        } else {
          paramSetSec.style.display = 'block';
        }
      }

      if (introChoix && this.originalIntroChoixState) {
        introChoix.style.display = this.originalIntroChoixState.display;
      }

      // Fermer le menu d'accord s'il a été ouvert par le tutoriel
      if (typeof Ihm_PianoAcc_Bouton !== 'undefined' && Ihm_PianoAcc_Bouton.hideCadre) {
        Ihm_PianoAcc_Bouton.hideCadre();
      }

      // Fermer la popup choix de rythme note si ouverte
      const choixRyhtmeNoteP_div = document.querySelector('#choixRyhtmeNoteP_div');
      if (choixRyhtmeNoteP_div) {
        choixRyhtmeNoteP_div.style.display = 'none';
      }

      // Fermer la section sauvegarde et nuages si ouverts
      const sauvegarde_sec = document.querySelector('#sauvegarde_sec');
      if (sauvegarde_sec) {
        sauvegarde_sec.style.display = 'none';
      }
      const nuages = document.querySelector('#nuages');
      if (nuages) {
        nuages.style.display = 'none';
      }

      // Nettoyer les styles injectés dans les boutons d'accord
      const rythmeAccord = document.querySelector('#lesAccMemo .accMemo:first-child .rythmeAccord');
      if (rythmeAccord) {
        rythmeAccord.style.border = '';
        rythmeAccord.style.backgroundColor = '';
        rythmeAccord.style.opacity = '';
        rythmeAccord.style.borderRadius = '';
      }
      const dureeAccord = document.querySelector('#lesAccMemo .accMemo:first-child .dureeAccord');
      if (dureeAccord) {
        dureeAccord.style.border = '';
        dureeAccord.style.backgroundColor = '';
        dureeAccord.style.opacity = '';
      }
      const btnEdit = document.querySelector('#lesAccMemo .accMemo:first-child .btnEdit.cliclic');
      if (btnEdit) {
        btnEdit.style.border = '';
        btnEdit.style.backgroundColor = '';
        btnEdit.style.opacity = '';
      }
    },

    // Positionne la boîte de message sous l'élément cible, centrée, et la
    // maintient dans l'écran. Si la place manque en dessous, elle passe au-dessus.
    positionMessageBelow: function (rect, textAlign) {
      this.messageBox.style.display = 'block';
      if (textAlign) this.messageBox.style.textAlign = textAlign;

      const margin = 10;
      // Ne jamais dépasser la largeur de l'écran (utile sur petits téléphones).
      this.messageBox.style.maxWidth = `${Math.min(300, window.innerWidth - margin * 2)}px`;
      const msgWidth = this.messageBox.offsetWidth || 300;
      const msgHeight = this.messageBox.offsetHeight || 0;

      // Centrage horizontal sous l'élément, ramené dans les limites de l'écran.
      let left = rect.left + rect.width / 2 - msgWidth / 2;
      left = Math.max(margin, Math.min(left, window.innerWidth - msgWidth - margin));

      // Placement sous l'élément, avec bascule au-dessus si nécessaire.
      let top = rect.bottom + margin;
      if (msgHeight && top + msgHeight > window.innerHeight - margin) {
        const above = rect.top - msgHeight - margin;
        top = above >= margin ? above : Math.max(margin, window.innerHeight - msgHeight - margin);
      }

      this.messageBox.style.left = `${left}px`;
      this.messageBox.style.top = `${top}px`;
    },

    updateMessage: function (message) {
      // Mettre à jour le contenu du message
      this.messageBox.textContent = typeof message === 'function' ? message() : message;

      // Positionner le message sous l'élément cible (comportement par défaut)
      const targetEl = document.querySelector(this.steps[this.currentStep].target);
      if (!targetEl) return;
      this.positionMessageBelow(targetEl.getBoundingClientRect());
    },

    nextStep() {
      this.clearAllTimeouts();
      // Les animations de démonstration sont propres à certaines étapes.
      this.stopTonaliteBlink();
      this.stopNoteNameBlink();

      // Nettoyer la surbrillance de l'étape précédente
      const previousStep = this.steps[this.currentStep];
      if (previousStep) {
        if (previousStep.target) {
          const target = document.querySelector(previousStep.target);
          if (target) target.classList.remove('tutorial-highlight');
        }
        if (previousStep.highlight) {
          document.querySelectorAll(previousStep.highlight).forEach(el => {
            if (el) el.classList.remove('tutorial-highlight');
          });
        }
      }

      const totalSteps = this.getTotalSteps();

      // Si on est à la dernière étape visible (ou au-delà), on termine le tutoriel
      if (this.currentStep >= totalSteps - 1) {
        // Exécuter l'action de la dernière étape si elle existe (ex: étape 16 "Fin")
        const lastStep = this.steps[this.steps.length - 1];
        if (lastStep && lastStep.action) {
          try {
            lastStep.action();
          } catch (e) {
            console.error('[TUTO] Erreur action finale:', e);
          }
        }
        try {
          localStorage.setItem('improBasseGuitare_tutoFini', '1');
          localStorage.removeItem('tutoFini');
        } catch (e) {}

        const finRapide = this.mode === 'quick';
        this.stop();
        if (finRapide) this.showQuickEnd();
        return;
      }

      // Passer à l'étape suivante
      this.currentStep++;

      // Exécuter l'action de la nouvelle étape si elle existe
      const currentStep = this.steps[this.currentStep];
      if (currentStep && currentStep.action) {
        currentStep.action();
      }

      // Laisser le DOM se mettre à jour (ouverture modale, switch tab, etc.)
      this.addTimeout(() => {
        if (this.isActive) this.drawCurrentStep();
      }, 120);
    }
  };

  // Initialiser le tutoriel quand le DOM est chargé
  document.addEventListener('DOMContentLoaded', function () {
    Tutoriel.init();
    ['pointerdown', 'mousedown', 'touchstart', 'click', 'dblclick', 'contextmenu', 'wheel', 'keydown'].forEach(function (type) {
      window.addEventListener(type, function (e) { Tutoriel.bloqueInterface(e); }, { capture: true, passive: false });
    });
  });
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Tutoriel;
} 