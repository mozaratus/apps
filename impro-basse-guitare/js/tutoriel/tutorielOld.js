/**
 * Tutoriel.js
 * 
 * Ce module gère le tutoriel interactif de l'application.
 * Il crée un overlay avec un canvas qui guide l'utilisateur à travers les différentes fonctionnalités.
 */

const Tutoriel = {
    canvas: null,
    ctx: null,
    currentStep: 0,
    isActive: false,
    originalStatusBoxState: null,
    originalTotaleDivState: null,
    originalParamSetState: null,
    originalIntroChoixState: null,
    closePreventers: [],
    steps: [
      {
        target: '#ridoRightBox .btn.reglage',
        message: 'Cliquez ici pour choisir votre instrument',
        action: function() {
          // console.log('[TUTO] Action étape 0 : affichage bouton réglage');
          // Ne pas ouvrir la fenêtre des instruments ici !
          // Juste préparer l'état, mais ne pas toucher à statusBox
          const totaleDiv = document.querySelector('#totale_div');
          const paramSetSec = document.querySelector('#paramSet_sec');
          if (totaleDiv) {
            Tutoriel.originalTotaleDivState = {
              display: totaleDiv.style.display
            };
            totaleDiv.style.display = 'none';
          }
          if (paramSetSec) {
            Tutoriel.originalParamSetState = {
              display: paramSetSec.style.display
            };
            paramSetSec.style.display = 'none';
          }
          // Pas d'ouverture de statusBox ici !
        },
        highlight: '.selectCase',
        onEnter: () => {
          // console.log('[TUTO] onEnter étape 0');
          const totaleDiv = document.querySelector('#totale_div');
          const paramSetSec = document.querySelector('#paramSet_sec');
          if (totaleDiv) totaleDiv.style.display = 'none';
          if (paramSetSec) paramSetSec.style.display = 'none';
        }
      },
      {
        target: '#statusRightBox',
        message: 'Sélectionnez votre instrument :\n• Basse 4 cordes\n• Basse 5 cordes\n• Guitare',
        action: function() {
          // Forcer l'ouverture de la fenêtre des instruments à cette étape
          const statusBox = document.querySelector('#statusRightBox');
          if (statusBox) {
            statusBox.style.display = 'block';
            statusBox.style.opacity = '1';
            statusBox.style.marginLeft = '0';
            statusBox.style.width = '310px';
            // console.log('[TUTO] Action étape 1 : ouverture forcée de #statusRightBox');
          } else {
            console.warn('[TUTO] Action étape 1 : #statusRightBox introuvable');
          }
          // Redessiner le canvas après ouverture
          setTimeout(() => {
            Tutoriel.drawCurrentStep();
          }, 100);
        },
        highlight: '.selectCase',
        onEnter: () => {
          const totaleDiv = document.querySelector('#totale_div');
          const paramSetSec = document.querySelector('#paramSet_sec');
          if (totaleDiv) {
            totaleDiv.style.display = 'none';
          }
          if (paramSetSec) {
            paramSetSec.style.display = 'none';
          }
          // L'affichage de statusRightBox est géré par l'action de cette étape
        }
      },
      {
        target: '#statusRightBox .gaucheDroite',
        message: 'Choisissez la position gaucher ou droitier',
        action: function() {
          // Fermer la fenêtre des instruments après le choix
          const statusBox = document.querySelector('#statusRightBox');
          if (statusBox) {
            statusBox.style.display = 'none';
            statusBox.style.opacity = '0';
            statusBox.style.marginLeft = '-500px';
            statusBox.style.width = '0px';
            // console.log('[TUTO] Action étape 2 : fermeture de #statusRightBox');
          }
        },
        onEnter: () => {
          const totaleDiv = document.querySelector('#totale_div');
          const paramSetSec = document.querySelector('#paramSet_sec');
          if (totaleDiv) {
            totaleDiv.style.display = 'none';
          }
          if (paramSetSec) {
            paramSetSec.style.display = 'none';
          }
        }
      },
      {
        target: '#paramSet_sec',
        message: 'Réglages audio :\n• Volume piano\n• Volume métronome',
        action: function() {
          // Ouvrir la fenêtre des réglages audio
          const paramSetSec = document.querySelector('#paramSet_sec');
          if (paramSetSec) {
            paramSetSec.style.display = 'block';
            // console.log('[TUTO] Action étape 3 : ouverture de #paramSet_sec');
          }
          // S'assurer que les autres overlays sont fermés
          const statusBox = document.querySelector('#statusRightBox');
          if (statusBox) {
            statusBox.style.display = 'none';
          }
          const totaleDiv = document.querySelector('#totale_div');
          if (totaleDiv) {
            totaleDiv.style.display = 'none';
          }
        },
        highlight: '#paramSet_sec',
        onEnter: () => {
          // Rien de spécial ici, l'action gère l'affichage
        }
      },
      {
        target: '#tonalite',
        message: 'Tonalité',
        action: null
      },
      {
        target: '#plusAcc_btn',
        message: 'Ajouter un accord',
        action: () => {
          document.querySelector('#plusAcc_btn').click();
        }
      },
      {
        target: '#speedPartoche_range',
        message: 'Vitesse de lecture',
        action: null
      },
      {
        target: '#ridoRightBox .btn.audio',
        message: 'Réglages audio',
        action: function() {
          const statusBox = document.querySelector('#statusRightBox');
          const audioBtn = document.querySelector('#ridoRightBox .btn.audio');
          const totaleDiv = document.querySelector('#totale_div');
          const paramSetSec = document.querySelector('#paramSet_sec');
          const introChoix = document.querySelector('#introChoix');
          
          if (statusBox && audioBtn) {
            // Sauvegarder l'état original
            Tutoriel.originalStatusBoxState = {
              display: statusBox.style.display,
              opacity: statusBox.style.opacity,
              marginLeft: statusBox.style.marginLeft,
              width: statusBox.style.width
            };
            
            // Sauvegarder l'état original des éléments
            if (totaleDiv) {
              Tutoriel.originalTotaleDivState = {
                display: totaleDiv.style.display
              };
              totaleDiv.style.display = 'none';
            }
            if (paramSetSec) {
              Tutoriel.originalParamSetState = {
                display: paramSetSec.style.display
              };
              paramSetSec.style.display = 'block';
            }
            if (introChoix) {
              Tutoriel.originalIntroChoixState = {
                display: introChoix.style.display
              };
              introChoix.style.display = 'none';
            }
            
            // Supprimer temporairement tous les gestionnaires d'événements
            const newAudioBtn = audioBtn.cloneNode(true);
            audioBtn.parentNode.replaceChild(newAudioBtn, audioBtn);
            
            // Ajouter notre propre gestionnaire
            newAudioBtn.addEventListener('click', function(e) {
              e.preventDefault();
              e.stopPropagation();
              
              // Forcer l'affichage de la fenêtre
              statusBox.style.display = 'block';
              statusBox.style.opacity = '1';
              statusBox.style.marginLeft = '0';
              statusBox.style.width = '310px';
              
              // S'assurer que les éléments sont dans le bon état
              if (totaleDiv) {
                totaleDiv.style.display = 'none';
              }
              if (paramSetSec) {
                paramSetSec.style.display = 'block';
              }
              if (introChoix) {
                introChoix.style.display = 'none';
              }
              
              // Empêcher la fermeture
              const preventClose = function(e) {
                e.preventDefault();
                e.stopPropagation();
              };
              
              // Ajouter des écouteurs pour empêcher la fermeture
              statusBox.addEventListener('click', preventClose, true);
              document.body.addEventListener('click', preventClose, true);
              
              // Stocker les écouteurs pour les supprimer plus tard
              Tutoriel.closePreventers = [statusBox, document.body];
  
              // Passer à l'étape suivante après un court délai pour laisser la fenêtre s'afficher
              setTimeout(function() {
                Tutoriel.nextStep();
              }, 100);
            });
            
            // Simuler le clic
            newAudioBtn.click();
          }
        },
        manualNext: false
      },
      {
        target: '#statusRightBox',
        message: 'Réglages audio :\n• Volume piano\n• Volume métronome',
        action: null,
        highlight: '#paramSet_sec',
        onEnter: () => {
          const totaleDiv = document.querySelector('#totale_div');
          const paramSetSec = document.querySelector('#paramSet_sec');
          const introChoix = document.querySelector('#introChoix');
          if (totaleDiv) {
            totaleDiv.style.display = 'none';
          }
          if (paramSetSec) {
            paramSetSec.style.display = 'block';
          }
          if (introChoix) {
            introChoix.style.display = 'none';
          }
        }
      }
    ],
  
    init() {
      // console.log('Initialisation du tutoriel...');
      
      // Créer le canvas overlay
      this.canvas = document.createElement('canvas');
      this.canvas.style.position = 'fixed';
      this.canvas.style.top = '0';
      this.canvas.style.left = '0';
      this.canvas.style.width = '100%';
      this.canvas.style.height = '100%';
      this.canvas.style.zIndex = '9999';
      this.canvas.style.display = 'none';
      this.canvas.style.backgroundColor = 'rgba(0, 0, 0, 0.1)';
      this.canvas.style.pointerEvents = 'auto';
      
      // Définir les dimensions du canvas
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
      
      document.body.appendChild(this.canvas);
      this.ctx = this.canvas.getContext('2d');
      
      if (!this.ctx) {
        console.error('Impossible d\'obtenir le contexte 2D du canvas');
        return;
      }
      
      // console.log('Canvas initialisé avec dimensions:', this.canvas.width, 'x', this.canvas.height);
      
      // Ajouter le bouton de démarrage du tutoriel
      this.navButton = document.createElement('button');
      this.navButton.textContent = 'Démarrer le tutoriel';
      this.navButton.style.position = 'fixed';
      this.navButton.style.top = '10px';
      this.navButton.style.right = '10px';
      this.navButton.style.zIndex = '10000';
      this.navButton.style.padding = '10px 20px';
      this.navButton.style.backgroundColor = '#4CAF50';
      this.navButton.style.color = 'white';
      this.navButton.style.border = 'none';
      this.navButton.style.borderRadius = '5px';
      this.navButton.style.cursor = 'pointer';
      
      this.navButton.addEventListener('click', () => {
        if (!this.isActive) {
          this.start();
        } else {
          // Seulement passer à l'étape suivante si le bouton est censé le faire pour cette étape
          // Certaines actions d'étape gèrent elles-mêmes le passage à nextStep
          const currentStepObj = this.steps[this.currentStep];
          if (!currentStepObj.action || currentStepObj.manualNext !== false) { // Ajouter une propriété optionnelle manualNext
               this.nextStep();      
          }
        }
      });
      
      document.body.appendChild(this.navButton);
      
      // Gérer le redimensionnement
      window.addEventListener('resize', () => this.resize());
  
      // Ajouter le style CSS pour la surbrillance
      const style = document.createElement('style');
      style.textContent = `
        .tutorial-highlight {
          background-color: rgba(255, 165, 0, 0.3) !important;
          box-shadow: 0 0 15px rgba(255, 165, 0, 0.8) !important;
          transition: all 0.3s ease;
          border: 2px solid rgba(255, 165, 0, 0.8) !important;
        }
        .tutorial-active {
          pointer-events: none !important;
        }
      `;
      document.head.appendChild(style);
    },
  
    resize() {
      // console.log('Redimensionnement du canvas...');
      if (this.canvas) {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        if (this.isActive) {
          this.drawCurrentStep();
        }
      }
    },
  
    start() {
      // console.log('[TUTO] Démarrage du tutoriel...');
      this.isActive = true;
      this.currentStep = 0;
      this.canvas.style.display = 'block';
      this.navButton.textContent = 'Suivant';
      this.resize();
      const firstStep = this.steps[0];
      if (firstStep.action) {
        // console.log('[TUTO] Exécution de l\'action pour l\'étape initiale (0).');
        firstStep.action();
      }
      this.drawCurrentStep();
    },
  
    stop() {
      // console.log('Arrêt du tutoriel...');
      this.isActive = false;
      this.canvas.style.display = 'none';
      this.navButton.textContent = 'Démarrer le tutoriel';
  
      // Retirer la surbrillance du dernier bouton
      // On retire la surbrillance de tous les éléments highlightés à l'étape courante
      const currentStepObj = this.steps[this.currentStep];
       if (currentStepObj) {
          const targetElement = document.querySelector(currentStepObj.target);
          if(targetElement) targetElement.classList.remove('tutorial-highlight');
           if (currentStepObj.highlight) {
              document.querySelectorAll(currentStepObj.highlight).forEach(el => {
                  el.classList.remove('tutorial-highlight');
              });
          }
       }
  
      // Supprimer les écouteurs qui empêchent la fermeture (utiliser les références stockées)
      const statusBox = document.querySelector('#statusRightBox');
      const body = document.body;
  
      if (statusBox && statusBox._preventCloseListener) {
          statusBox.removeEventListener('click', statusBox._preventCloseListener, true);
          delete statusBox._preventCloseListener;
      }
       if (body && body._preventCloseListener) {
          body.removeEventListener('click', body._preventCloseListener, true);
          delete body._preventCloseListener;
      }
  
  
      // Restaurer l'état original de la fenêtre statusRightBox
      if (statusBox) {
        if (this.originalStatusBoxState) {
          statusBox.style.display = this.originalStatusBoxState.display;
          statusBox.style.opacity = this.originalStatusBoxState.opacity;
          statusBox.style.marginLeft = this.originalStatusBoxState.marginLeft;
          statusBox.style.width = this.originalStatusBoxState.width;
        } else {
          // Fallback si l'état original n'a pas été sauvegardé
          statusBox.style.display = 'none';
          statusBox.style.opacity = '0';
          statusBox.style.marginLeft = '-500px';
          statusBox.style.width = '0px';
        }
      }
  
      // Restaurer l'état original de totale_div
      const totaleDiv = document.querySelector('#totale_div');
      if (totaleDiv && this.originalTotaleDivState) {
        totaleDiv.style.display = this.originalTotaleDivState.display;
      }
  
      // Restaurer l'état original de paramSet_sec
      const paramSetSec = document.querySelector('#paramSet_sec');
      if (paramSetSec && this.originalParamSetState) {
        paramSetSec.style.display = this.originalParamSetState.display;
      }
  
      // Restaurer l'état original de introChoix
      const introChoix = document.querySelector('#introChoix');
      if (introChoix && this.originalIntroChoixState) {
        introChoix.style.display = this.originalIntroChoixState.display;
      }
       // Assurez-vous que le bouton Suivant est visible à la fin
       this.navButton.style.display = 'block';
    },
  
    nextStep() {
      // console.log('[TUTO] Passage à l\'étape suivante... (étape courante :', this.currentStep, ')');
      const previousStepObj = this.steps[this.currentStep];
      if (previousStepObj) {
        const targetElement = document.querySelector(previousStepObj.target);
        if(targetElement) targetElement.classList.remove('tutorial-highlight');
        if (previousStepObj.highlight) {
          document.querySelectorAll(previousStepObj.highlight).forEach(el => {
            el.classList.remove('tutorial-highlight');
          });
        }
      }
      this.currentStep++;
      if (this.currentStep >= this.steps.length) {
        // console.log('[TUTO] Fin du tutoriel (étape', this.currentStep, ')');
        this.stop();
        return;
      }
      // console.log('[TUTO] Nouvelle étape :', this.currentStep, this.steps[this.currentStep]);
      this.drawCurrentStep();
      const currentStepObj = this.steps[this.currentStep];
      if (currentStepObj.action) {
        // console.log('[TUTO] Exécution de l\'action pour l\'étape:', this.currentStep);
        currentStepObj.action();
      }
      this.navButton.textContent = 'Suivant';
      this.navButton.style.display = 'block';
    },
  
    drawCurrentStep() {
      // console.log('[TUTO] *** Dessin de l\'étape courante:', this.currentStep);
      const step = this.steps[this.currentStep];
      // console.log('[TUTO] *** Recherche de l\'élément avec le sélecteur:', step.target);
      if (step.onEnter) {
        // console.log('[TUTO] *** Exécution onEnter pour l\'étape:', this.currentStep);
        step.onEnter();
      }
      const target = document.querySelector(step.target);
      if (!target) {
        console.error('[TUTO] *** Élément cible non trouvé:', step.target);
        this.navButton.style.display = 'block';
        return;
      }
      const rect = target.getBoundingClientRect();
      this.navButton.style.display = 'block';
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.drawDashedBorder();
      target.classList.add('tutorial-highlight');
      if (step.highlight) {
        document.querySelectorAll(step.highlight).forEach(highlightElement => {
          if (highlightElement) highlightElement.classList.add('tutorial-highlight');
        });
      }
      this.drawMessage(rect, step.message);
    },
  
    drawDashedBorder() {
      this.ctx.strokeStyle = 'rgba(255, 165, 0, 0.8)';
      this.ctx.lineWidth = 4; // Bordure plus épaisse
      this.ctx.setLineDash([15, 10]); // Motif de hachure plus espacé
      this.ctx.strokeRect(0, 0, this.canvas.width, this.canvas.height); // Bordure sans padding
      this.ctx.setLineDash([]);
    },
  
    drawMessage(rect, message) {
      // console.log('*** Dessin du message:', message, 'pour l\'élément:', rect);
      
      this.ctx.font = '16px Arial';
      this.ctx.fillStyle = 'rgba(255, 165, 0, 0.8)';
      this.ctx.textAlign = 'left';
      
      // Position du texte
      let textX, textY;
      const lines = message.split('\n');
      const lineHeight = 20;
      const totalHeight = lines.length * lineHeight;
      
      // Positionner le texte
      if (this.currentStep === 1) { // Étape de sélection d'instrument (#statusRightBox)
         // Positionner le texte par rapport au bord droit de la fenêtre des instruments + marge
         // On utilise rect.left et rect.width qui devraient être valides à cette étape grâce à l'attente
         textX = rect.left + rect.width + 20; // 20px de marge à droite de la fenêtre statusBox
         textY = rect.top + 30; // Aligner avec le haut des options (à ajuster si besoin)
  
      } else if (this.currentStep === 2) { // Étape choix gaucher/droitier (cible #statusRightBox .gaucheDroite)
          // Le cadre de texte pour cette étape sera dessiné juste en dessous du premier cadre de l'étape 1, aligné horizontalement.
          // Cependant, si on arrive directement à cette étape (clic sur Suivant), rect sera le BoundingClientRect de .gaucheDroite.
          // On va donc baser le positionnement sur rect de .gaucheDroite, en le plaçant à droite de cet élément.
           textX = rect.left + rect.width + 20; // Marge à droite de l'élément gaucher/droitier
           textY = rect.top + (rect.height - totalHeight) / 2; // Centrer verticalement par rapport à l'élément
  
      } else { // Autres étapes (positionnement standard par rapport au bouton ciblé)
         // Positionner le texte à droite du bouton, plus proche
        textX = rect.right + 10;
        // Ajuster la position verticale pour commencer au niveau des boutons
        textY = rect.top + (rect.height - totalHeight) / 2;
      }
      
      // Si le texte sort à droite de l'écran, le placer à gauche
      const maxWidth = Math.max(...lines.map(line => this.ctx.measureText(line).width));
      if (textX + maxWidth > this.canvas.width - 20) {
         if(this.currentStep === 1 || this.currentStep === 2) { // Si c'est l'étape de sélection instruments ou gaucher/droitier
              // le mettre à gauche de la fenêtre statusBox
             const statusBox = document.querySelector('#statusRightBox');
             if(statusBox) {
                 const statusBoxRect = statusBox.getBoundingClientRect();
                  textX = statusBoxRect.left - maxWidth - 20; // 20px de marge à gauche
             } else { // Fallback si statusBox non trouvé (ne devrait pas arriver à l'étape 1 ou 2)
                 textX = rect.left - maxWidth - 10;
             }
         } else {
             // Pour les autres étapes, le mettre à gauche du bouton ciblé
             textX = rect.left - maxWidth - 10;
         }
      }
       // Si le texte sort à gauche de l'écran (peut arriver si on le met à gauche de statusBox)
      if (textX < 20) {
          textX = 20;
      }
      
      // Ajuster la position verticale si le texte sort en haut ou en bas
      if (textY < 20) {
        textY = 35;
      } else if (textY + totalHeight > this.canvas.height - 20) {
        textY = this.canvas.height - totalHeight - 35;
      }
  
      // Dessiner le fond pour tout le texte
      const textPadding = 10;
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      this.ctx.fillRect(
        textX - textPadding,
        textY - textPadding,
        maxWidth + textPadding * 2,
        totalHeight + textPadding * 2
      );
      
      // Dessiner chaque ligne de texte
      this.ctx.fillStyle = 'rgba(255, 165, 0, 0.8)';
      lines.forEach((line, index) => {
        this.ctx.fillText(line, textX, textY + (index + 1) * lineHeight); 
      });
  
      // Le second cadre pour le choix gaucher/droitier est maintenant une étape distincte (étape 2).
      // On n'a plus besoin de dessiner un second cadre ici dans drawMessage de l'étape 1.
      /*
      // Si nous sommes à l'étape de sélection d'instrument, ajouter un second cadre pour les boutons gaucher/droitier
      if (this.currentStep === 1) {
        const gaucheDroiteElement = document.querySelector('#statusRightBox .gaucheDroite');
        if (gaucheDroiteElement) {
          // console.log('*** Élément gaucher/droitier trouvé pour le second cadre de texte.', gaucheDroiteElement);
          const gaucheDroiteRect = gaucheDroiteElement.getBoundingClientRect();
          // console.log('*** Position de l\'élément gaucher/droitier:', gaucheDroiteRect);
          // On dessine le second cadre seulement si ses dimensions sont valides (ce qui devrait être le cas maintenant avec l'attente)
          if (gaucheDroiteRect.width > 0 && gaucheDroiteRect.height > 0) {
            const secondMessage = 'Choisissez la position gaucher ou droitier';
             const secondLines = secondMessage.split('\n');
             const secondTotalHeight = secondLines.length * lineHeight;
             const secondMaxWidth = Math.max(...secondLines.map(line => this.ctx.measureText(line).width));
  
            // Positionner le second cadre sous le premier et aligné à gauche avec celui-ci
            const secondTextX = textX; // Même X que le premier cadre
            // Positionner verticalement en dessous du premier cadre, avec un petit espace
            const secondTextY = textY + totalHeight + 20; // 20px d'espace entre les cadres
            
             // S'assurer que le second cadre ne sort pas de l'écran
              if (secondTextY < 20) {
                secondTextY = 35;
              } else if (secondTextY + secondTotalHeight > this.canvas.height - 20) {
                secondTextY = this.canvas.height - secondTotalHeight - 35;
              }
  
            // Dessiner le fond pour le second texte
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(
              secondTextX - textPadding,
              secondTextY - textPadding,
              secondMaxWidth + textPadding * 2,
              secondTotalHeight + textPadding * 2 // Utiliser secondTotalHeight
            );
  
            // Dessiner le second texte
            this.ctx.fillStyle = 'rgba(255, 165, 0, 0.8)';
            secondLines.forEach((line, index) => {
               this.ctx.fillText(line, secondTextX, secondTextY + (index + 1) * lineHeight);
             });
  
            // Ajouter la surbrillance sur la zone gaucher/droitier
            gaucheDroiteElement.classList.add('tutorial-highlight');
          } else {
            console.error('*** Impossible d\'obtenir le getBoundingClientRect valide pour l\'élément gaucher/droitier ou dimensions nulles.', gaucheDroiteRect);
          }
        } else {
          console.error('*** Élément gaucher/droitier non trouvé avec le sélecteur #statusRightBox .gaucheDroite');
        }
      }
      */
    },
  
    drawNextButton() {
      // console.log('Dessin du bouton suivant...');
      const buttonWidth = 150;
      const buttonHeight = 40;
      const x = (this.canvas.width - buttonWidth) / 2;
      const y = this.canvas.height - 100;
      
      // Dessiner le bouton
      this.ctx.fillStyle = '#4CAF50';
      this.ctx.fillRect(x, y, buttonWidth, buttonHeight);
      
      // Dessiner le texte
      this.ctx.fillStyle = 'white';
      this.ctx.font = '16px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText('Suivant', x + buttonWidth / 2, y + buttonHeight / 2);
      
      // Ajouter l'écouteur d'événements pour le clic
      this.canvas.onclick = (e) => {
        if (e.offsetX >= x && e.offsetX <= x + buttonWidth &&
            e.offsetY >= y && e.offsetY <= y + buttonHeight) {
          const step = this.steps[this.currentStep];
          if (step.action) {
            step.action();
          }
          this.nextStep();
        }
      };
    }
  };
  
  // Initialiser le tutoriel au chargement de la page
  document.addEventListener('DOMContentLoaded', () => {
    // console.log('DOM chargé, initialisation du tutoriel...');
    Tutoriel.init();
  });