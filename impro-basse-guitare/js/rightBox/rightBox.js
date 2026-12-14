/**
 * RightBox.js
 * 
 * Ce module gère l'interface utilisateur de la boîte de droite de l'application.
 * Il contrôle l'affichage et le comportement des panneaux de réglages et d'audio,
 * ainsi que la sélection des instruments et leurs paramètres.
 * 
 * Variables globales principales :
 * - rightBoxCreateBool : État de création de la boîte
 * - ridoVisuBool : État de visibilité de la boîte
 * - visuActive : Panneau actif
 * - premierPassage : État du premier passage
 * - winActif : Fenêtre active
 * 
 * Fonctions principales :
 * 
 * RightBox.creeHTML()
 * - Appelé par : RightBox.init()
 * - Fonction : Crée la structure HTML de la boîte de droite
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * RightBox.init()
 * - Appelé par : Application principale au démarrage
 * - Fonction : Initialise la boîte de droite
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * RightBox.initEventListeners()
 * - Appelé par : RightBox.init(), RightBox.creeHTML()
 * - Fonction : Initialise tous les écouteurs d'événements
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * RightBox.fermeOuvreRido(qui)
 * - Conservé pour compatibilité (bouton #settingsButton)
 * - Fonction : Gère l'ouverture/fermeture des panneaux de réglages et d'audio
 * - Paramètres : 
 *   - qui : string ('reglage' | 'audio' | 'close')
 * - Retour : Aucun
 * 
 * RightBox.clignoteMenuTop()
 * - Appelé par : RightBox.fermeOuvreRido()
 * - Fonction : Fait clignoter la poignée de la boîte
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * RightBox.estompeMenuTop()
 * - Appelé par : RightBox.fermeOuvreRido()
 * - Fonction : Estompe la poignée de la boîte
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * RightBox.allumeMenuTop()
 * - Appelé par : RightBox.fermeOuvreRido()
 * - Fonction : Allume la poignée de la boîte
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * RightBox.rightBoxCreate()
 * - Appelé par : RightBox.fermeOuvreRido()
 * - Fonction : Initialise la création de la boîte de droite
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * RightBox.razShowBox(event)
 * - Appelé par : Gestionnaire d'événement click sur le body
 * - Fonction : Réinitialise l'affichage de la boîte
 * - Paramètres : 
 *   - event : Event (événement de clic)
 * - Retour : Aucun
 * 
 * RightBox.addListener()
 * - Appelé par : RightBox.fermeOuvreRido()
 * - Fonction : Ajoute les écouteurs d'événements
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * RightBox.removeListener()
 * - Appelé par : RightBox.razShowBox()
 * - Fonction : Supprime les écouteurs d'événements
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * RightBox.showBox()
 * - Appelé par : RightBox.fermeOuvreRido()
 * - Fonction : Affiche la boîte
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * RightBox.hideBox()
 * - Appelé par : RightBox.fermeOuvreRido()
 * - Fonction : Cache la boîte
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * choixInstru(div)
 * - Appelé par : Gestionnaire d'événement click sur les choix d'instruments
 * - Fonction : Gère la sélection d'un instrument
 * - Paramètres : 
 *   - div : HTMLElement (élément cliqué)
 * - Retour : Aucun
 * 
 * choixInstruGD(div)
 * - Appelé par : Gestionnaire d'événement click sur les choix gauche/droite
 * - Fonction : Gère la sélection de la position gauche/droite
 * - Paramètres : 
 *   - div : HTMLElement (élément cliqué)
 * - Retour : Aucun
 * 
 * choixHautBas(leDiv, v)
 * - Appelé par : Gestionnaire d'événement click sur les choix haut/bas
 * - Fonction : Gère la sélection de la position haut/bas
 * - Paramètres : 
 *   - leDiv : HTMLElement (élément cliqué)
 *   - v : string ('haut' | 'bas')
 * - Retour : Aucun
 * 
 * checkSuite()
 * - Appelé par : choixInstru(), choixInstruGD(), choixHautBas()
 * - Fonction : Vérifie et met à jour la suite des paramètres
 * - Paramètres : Aucun
 * - Retour : Aucun
 */

/**
 * 
 */
function RightBox() { }

var choixInstru_o = {
  "choixIns_B4": "Basse 4 Cordes",
  "choixIns_B5": "Basse 5 Cordes",
  "choixIns_B6": "Basse 6 Cordes",
  "choixIns_G": "Guitare",
  "choixIns_V": "Violon",
  "choixIns_Bj": "Banjo"
};

//
RightBox.rightBoxCreateBool = false;
//
RightBox.ridoVisuBool = false;
RightBox.visuActive = '';
RightBox.premierPassage = true;
RightBox.winActif = "";

var tailleIcone = 32;
RightBox.clignoteMenuTopTId = 0;
RightBox.btnReglage = null;
RightBox.btnAudio = null;
RightBox.btnDebgg = null;
RightBox.topBoxMax = 290;
RightBox.topBoxMin = 54;
RightBox.ridoRightBoxStyle = {}
RightBox.instruGd_win = null;
// margeIcone = marge RightBox
var margeIcone = 10 // 2 * 5
/**
 * Crée les <div> html : 
 * la colonne à droite...
 */

RightBox.creeHTML = function () {
  // L'ancien panneau coulissant est remplacé par la modale #settingsModal.
  // Les cartes d'instruments et les deux curseurs audio sont définis dans index.html
  // avec le même aspect que learningStrings.
  RightBox.instruGd_win = document.querySelector("#settingsModalContent");
  RightBox.ridoRightBoxStyle = document.querySelector("#ridoRightBox").style;
}

RightBox.init = function () {
  // // console.log("\nRightBox.init");
  RightBox.creeHTML();

  // var encoursAffNoteJoue_b = false;
  RightBox.initEventListeners();
};

// Ajout de la fonction utilitaire addListenerMulti
function addListenerMulti(el, events, fn) {
  events.split(' ').forEach(event => el.addEventListener(event, fn));
}

// Centralisation des gestionnaires d'événements pour RightBox
RightBox.initEventListeners = function() {
  // Un seul bouton de réglages, comme #settingsButton dans learningStrings.
  const settingsBtn = document.querySelector("#settingsButton");
  if (settingsBtn) {
    settingsBtn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();

      const now = Date.now();
      if (now - RightBox.lastClickTime < RightBox.clickDelay) return;
      RightBox.lastClickTime = now;

      if (window.SettingsModal) {
        window.SettingsModal.open('instruments');
      }
    });
  }

  // Gestionnaire pour les sliders de volume
  const midiVol = document.querySelector("#range_midiVol");
  if (midiVol) {
    addListenerMulti(midiVol, 'input change mousemove keydown', function(event) {
      event.stopPropagation();
      var v = 1 * this.value;
      AMP.volumeMidi = v / 10;
      this.nextSibling.nextSibling.innerHTML = v + "%";
    });
  }

  const bassVol = document.querySelector("#range_BassVol");
  if (bassVol) {
    addListenerMulti(bassVol, 'change mousemove onkeydown', function(event) {
      event.stopPropagation();
      var v = 1 * this.value;
      AudioIN.volumeOut = v / 10;
      this.nextSibling.nextSibling.innerHTML = v + "%";
    });
  }

  const metronomeVol = document.querySelector("#range_metronomeVol");
  if (metronomeVol) {
    addListenerMulti(metronomeVol, 'input change mousemove keydown', function(event) {
      event.stopPropagation();
      var v = 1 * this.value;
      // Ce curseur règle désormais le volume général de la batterie (le clic du métronome n'est plus joué)
      if (window.Batterie && typeof Batterie.setMaster === 'function') { Batterie.setMaster(v); return; }
      AMP.volumeMetronome = v / 100;
      this.nextSibling.nextSibling.innerHTML = v + "%";
    });
  }

  // Les cartes d'instruments, de main et de position portent leur propre
  // gestionnaire onclick (selectInstrument / selectHandedness / selectPosition)
  // défini dans modal-settings.js.
};

//
RightBox.clignoteMenuTop = function () {
  // Désactivé pour garder la poignée toujours visible
  return;
}

RightBox.estompeMenuTop = function () {
  // Désactivé pour garder la poignée toujours visible
  return;
}

RightBox.allumeMenuTop = function () {
  // Désactivé pour garder la poignée toujours visible
  return;
}

RightBox.rightBoxCreate = function () {
  RightBox.rightBoxCreateBool = true;

  // La fenêtre de réglage est maintenant #settingsModal : on ne touche plus
  // aux styles des éléments de la page.
  RightBox.instruGd_win = document.getElementById("settingsModalContent");
  RightBox.paramSet_sec = document.getElementById("paramSet_sec");
  RightBox.choixInstru = document.getElementById("choixInstru");

  RightBox.btnReglage = document.querySelector("#settingsButton");
  RightBox.btnAudio = null;
};
RightBox.razShowBox = function (event) {
  if (event && event.target && (
    event.target.closest('#settingsModal') ||
    event.target.closest('#settingsButton')
  )) {
    return;
  }
  
  if (RightBox.ridoVisuBool) {
    RightBox.fermeOuvreRido("close");
    RightBox.removeListener();
  }
};
RightBox.addListener = function () {
  // debugBox.innerHTML += "Event body addListener<br/>";
  document.querySelector("body").addEventListener("click", RightBox.razShowBox);
}
RightBox.removeListener = function () {
  // debugBox.innerHTML += "Event body removeListener STOP<br/>";
  document.querySelector("body").removeEventListener("click", RightBox.razShowBox);
}

/**
 * 
 */

RightBox.showBox = function () {

  window.setTimeout(() => {
    RightBox.ridoRightBoxStyle.opacity = 1;
  }, 200);
  RightBox.instruGd_win.style.display = "block";
}
RightBox.hideBox = function () {
  window.setTimeout(() => {
    RightBox.instruGd_win.style.display = "none";
  }, 200);
  RightBox.instruGd_win.style.opacity = 0;
}
//
/**
 * Ancien panneau coulissant : conservé pour compatibilité uniquement.
 * Les boutons ouvrent désormais #settingsModal et ne masquent plus
 * aucun élément de la page (seq_sec, titreP, tonalite, manche_sec, ...).
 */
RightBox.fermeOuvreRido = function (qui) {
  RightBox.winActif = qui || '';
  RightBox.ridoVisuBool = false;
  RightBox.visuActive = '';
};

//-----------------------------------------------------------
// Les paramètres utilisateur
//
var choixInstruGD_o = {
  "choixGD_Gauche": "Gaucher",
  "choixGD_Droite": "Droitier"
};
var choixInstrument = null;
var choixGD = null;

RightBox.allumeCaseInstrument = function (div) {
  document.querySelectorAll('div[id^="choixIns_"]').forEach(element => {
    element.classList.remove('selectCase');
    element.classList.add("unSelectCase");
  });

  // on active celle du div cliqué (en conservant ses classes de carte).
  div.classList.remove('unSelectCase');
  div.classList.add('selectCase');
  choixInstrument = div.id;
}

function choixInstru(div) {
  RightBox.allumeCaseInstrument(div);
  // on efface toutes les class
  checkSuite();
  if (typeof setCookies === 'function') setCookies();
}

RightBox.choixGaucheDroite = function () {
  // Synchronise l'affichage avec l'état réel (sans inverser le sens).
  updateChoixGD();
  choixGD = (Manche.sens === "left") ? "choixGD_Gauche" : "choixGD_Droite";
}

/**
 * Les deux boutons G / D
 * 
 * @param {balise} div 
 */
function allumeCaseGaucheDroite(div) {
  document.querySelectorAll('div[id^="choixGD_"]').forEach(element => {
    element.classList.remove('selectCase');
    element.classList.add("unSelectCase");
  });

  // on active celle du div cliqué (en conservant ses classes de carte).
  div.classList.remove('unSelectCase');
  div.classList.add('selectCase');
  choixGD = div.id;
  // Convention du projet (noms HTML historiques inversés par rapport aux libellés) :
  // choixGD_Gauche (libellé "Droitier") => sens "left"  (rosas à droite)
  // choixGD_Droite (libellé "Gaucher") => sens "right" (miroir)
  if (choixGD === "choixGD_Gauche") {
    Manche.sens = 'left';
  } else {
    Manche.sens = 'right';
  }
}

/**
 * MAJ bouton choix G/D
 */
function updateChoixGD() {
  document.querySelectorAll('div[id^="choixGD_"]').forEach(element => {
    element.classList.remove('selectCase');
    element.classList.add("unSelectCase");
  });

  // sens "left" = droitier => carte choixGD_Gauche ; sens "right" = gaucher => carte choixGD_Droite
  var selected = document.querySelector(Manche.sens === 'left' ? "#choixGD_Gauche" : "#choixGD_Droite");
  if (selected) {
    selected.classList.remove('unSelectCase');
    selected.classList.add('selectCase');
  }
}


function choixInstruGD(div) {
  allumeCaseGaucheDroite(div);
  //
  // JoueExo.raz();
  // JoueExo.generationArray();
  //
  checkSuite();
  if (typeof setCookies === 'function') setCookies();
}

function choixHautBas(leDiv, v) {
  document.querySelectorAll('#choix_hautBas_div_B, #choix_hautBas_div_H').forEach(element => {
    element.classList.remove('selectCase');
    element.classList.add('unSelectCase');
  });
  leDiv.classList.remove('unSelectCase');
  leDiv.classList.add('selectCase');
  Ihm_ChIC.permuteHautBas(v);
  //
  // JoueExo.raz();
  // JoueExo.generationArray();
  //
  checkSuite();
}

/**
 * Style, class choix instrument
 * 
 * @param {balise} id : le bouton du choix de l'instrument 
 */
function updateChoixInstru(id) {
  document.querySelectorAll('div[id^="choixIns_"]').forEach(element => {
    element.classList.remove('selectCase');
    element.classList.add("unSelectCase");
  });
  var selected = document.querySelector("#" + Manche.nomInstrument);
  if (selected) {
    selected.classList.remove('unSelectCase');
    selected.classList.add('selectCase');
  }
}

function checkSuite() {

  if (!choixInstrument) {
    choixInstrument = Manche.nomInstrument;
    var instrumentCard = document.getElementById(choixInstrument);
    if (instrumentCard) RightBox.allumeCaseInstrument(instrumentCard);
  }

  if (!choixGD) {
    // Convention: sens "left" = droitier, sens "right" = gaucher
    choixGD = Manche.sens === "left" ? "choixGD_Gauche" : "choixGD_Droite";
    var handCard = document.getElementById(choixGD);
    if (handCard) allumeCaseGaucheDroite(handCard);
  }

  // Haut Bas (option retirée de l'UI) : toujours grosse corde en bas
  Manche.grosseCordeEnHaut_b = false;
  Ihm_ChIC.allumeIhm_HautBas("bas");


  if (choixInstrument && choixGD) {
    var instru = eval("choixInstru_o." + choixInstrument);

    // IDs historiques: choixGD_Gauche = carte "Droitier", choixGD_Droite = carte "Gaucher"
    if (choixGD === "choixGD_Droite") {
      Manche.sens = 'right'; // gaucher
    } else {
      Manche.sens = 'left';  // droitier
    }

    switch (instru) {
      case "Basse 4 Cordes":
        Ihm_ChIC.swap4_5C("choixIns_B4");
        break;
      case "Basse 5 Cordes":
        Ihm_ChIC.swap4_5C("choixIns_B5");
        break;
      case "Basse 6 Cordes":
        Ihm_ChIC.swap4_5C("choixIns_B6");
        break;
      case "Guitare":
        Ihm_ChIC.swap4_5C("choixIns_G");
        break;
      case "Violon":
        Ihm_ChIC.swap4_5C("choixIns_V");
        break;
      case "Banjo":
        Ihm_ChIC.swap4_5C("choixIns_Bj");
        break;
    }

    // 
    //Ihm_exo.creeCanvas();
    //
    // reDessineManche();
  }
}

RightBox.lesEvents = function () {
  // Cette fonction est maintenant vide car tout est géré dans initEventListeners
};

RightBox.lastClickTime = 0;
RightBox.clickDelay = 300;