/**
 * ui.js
 * Gestion de l'interface utilisateur du tutoriel
 */

window.TutorielUI = {
  init: function() {
    // console.log('[TUTO UI] Initialisation de l\'interface...');
    this.createHighlightBox();
    this.createMessageBox();
    this.createNextButton();
  },

  createHighlightBox: function() {
    // console.log('[TUTO UI] Création de la boîte de surbrillance...');
    const highlightBox = document.createElement('div');
    highlightBox.id = 'tutorialHighlightBox';
    highlightBox.style.position = 'fixed';
    highlightBox.style.zIndex = '9999';
    highlightBox.style.border = '2px dashed #FFD700';
    highlightBox.style.backgroundColor = 'rgba(255, 215, 0, 0.1)';
    highlightBox.style.display = 'none';
    highlightBox.style.pointerEvents = 'none';
    highlightBox.style.transition = 'all 0.3s ease';
    
    // Animation de clignotement
    const style = document.createElement('style');
    style.textContent = `
      @keyframes blink {
        0% { opacity: 1; }
        50% { opacity: 0.5; }
        100% { opacity: 1; }
      }
      #tutorialHighlightBox {
        animation: blink 1s infinite;
      }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(highlightBox);
    // console.log('[TUTO UI] Boîte de surbrillance créée et ajoutée au DOM');
  },

  createMessageBox: function() {
    // console.log('[TUTO UI] Création de la boîte de message...');
    const messageBox = document.createElement('div');
    messageBox.id = 'tutorialMessageBox';
    messageBox.style.position = 'fixed';
    messageBox.style.zIndex = '10000';
    messageBox.style.backgroundColor = 'white';
    messageBox.style.padding = '20px';
    messageBox.style.borderRadius = '8px';
    messageBox.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
    messageBox.style.maxWidth = '400px';
    messageBox.style.display = 'none';
    messageBox.style.fontFamily = 'Arial, sans-serif';
    messageBox.style.fontSize = '16px';
    messageBox.style.lineHeight = '1.5';
    messageBox.style.color = '#333';
    messageBox.style.pointerEvents = 'none';
    
    document.body.appendChild(messageBox);
    // console.log('[TUTO UI] Boîte de message créée et ajoutée au DOM');
  },

  createNextButton: function() {
    // console.log('[TUTO UI] Création du bouton suivant...');
    const nextButton = document.createElement('button');
    nextButton.id = 'tutorialNextBtn';
    nextButton.textContent = `${TutorielTextes.getText('next', 'button')} (1/${Tutoriel.steps.length})`;
    nextButton.style.position = 'fixed';
    nextButton.style.bottom = '20px';
    nextButton.style.right = '20px';
    nextButton.style.zIndex = '10001';
    nextButton.style.padding = '12px 24px';
    nextButton.style.backgroundColor = '#4CAF50';
    nextButton.style.color = 'white';
    nextButton.style.border = 'none';
    nextButton.style.borderRadius = '5px';
    nextButton.style.cursor = 'pointer';
    nextButton.style.fontSize = '16px';
    nextButton.style.fontWeight = 'bold';
    nextButton.style.boxShadow = '0 2px 5px rgba(0,0,0,0.2)';
    nextButton.style.transition = 'all 0.3s ease';
    
    nextButton.addEventListener('click', function() {
      // console.log('[TUTO] Clic sur le bouton Suivant');
      Tutoriel.nextStep();
    });
    
    document.body.appendChild(nextButton);
    // console.log('[TUTO UI] Bouton suivant créé et ajouté au DOM');
  },

  updateNextButton: function(currentStep, totalSteps) {
    const nextButton = document.querySelector('#tutorialNextBtn');
    if (nextButton) {
      nextButton.textContent = `${TutorielTextes.getText('next', 'button')} (${currentStep + 1}/${totalSteps})`;
    }
  },

  highlightElement: function(element) {
    if (!element) {
      // console.log('[TUTO UI] Pas d\'élément à surligner');
      return;
    }
    
    const highlightBox = document.querySelector('#tutorialHighlightBox');
    if (!highlightBox) {
      // console.log('[TUTO UI] Boîte de surbrillance non trouvée');
      return;
    }

    const rect = element.getBoundingClientRect();
    // console.log('[TUTO UI] Position de l\'élément:', rect);
    
    // Positionner et dimensionner la boîte de surbrillance
    highlightBox.style.left = `${rect.left - 5}px`;
    highlightBox.style.top = `${rect.top - 5}px`;
    highlightBox.style.width = `${rect.width + 10}px`;
    highlightBox.style.height = `${rect.height + 10}px`;
    highlightBox.style.display = 'block';
    // console.log('[TUTO UI] Boîte de surbrillance positionnée et affichée');
  },

  drawMessage: function(message, rect) {
    // console.log('[TUTO UI] Affichage du message:', message);
    const messageBox = document.querySelector('#tutorialMessageBox');
    if (!messageBox) {
      // console.log('[TUTO UI] Boîte de message non trouvée');
      return;
    }

    // Positionner la boîte de message
    const padding = 20;
    let x = rect.right + padding;
    let y = rect.top;

    // Vérifier si la boîte dépasse à droite
    if (x + 400 > window.innerWidth) {
      x = rect.left - 400 - padding;
    }

    // Vérifier si la boîte dépasse en bas
    if (y + messageBox.offsetHeight > window.innerHeight) {
      y = window.innerHeight - messageBox.offsetHeight - padding;
    }

    // Appliquer la position
    messageBox.style.left = `${x}px`;
    messageBox.style.top = `${y}px`;

    // Formater le message
    const formattedMessage = message.split('\n').map(line => {
      if (line.startsWith('•')) {
        return `<div style="margin-left: 20px; margin-top: 5px;">${line}</div>`;
      }
      return `<div style="margin-top: 10px;">${line}</div>`;
    }).join('');

    // Mettre à jour le contenu
    messageBox.innerHTML = formattedMessage;
    messageBox.style.display = 'block';
    // console.log('[TUTO UI] Message affiché dans la boîte');
  },

  removeHighlight: function() {
    const highlightBox = document.querySelector('#tutorialHighlightBox');
    if (highlightBox) {
      highlightBox.style.display = 'none';
    }
  },

  cleanup: function() {
    // console.log('[TUTO UI] Nettoyage de l\'interface...');
    const elements = [
      '#tutorialMessageBox',
      '#tutorialHighlightBox',
      '#tutorialNextBtn'
    ];
    
    elements.forEach(selector => {
      const element = document.querySelector(selector);
      if (element) {
        element.remove();
        // console.log(`[TUTO UI] Élément ${selector} supprimé`);
      }
    });
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TutorielUI;
} 