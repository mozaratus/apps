/**
 * index.js
 * 
 * Ce module est le point d'entrée principal de l'application Cordova.
 * Il gère l'initialisation de l'application et les événements liés au cycle
 * de vie de l'application mobile.
 * 
 * Variables globales principales :
 * - app : Objet principal de l'application
 * 
 * Fonctions principales :
 * 
 * app.initialize()
 * - Appelé par : Chargement de l'application
 * - Fonction : Initialise l'application et les écouteurs d'événements
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * app.onDeviceReady()
 * - Appelé par : Événement deviceready
 * - Fonction : Gère l'initialisation après le chargement de l'appareil
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * app.receivedEvent(id)
 * - Appelé par : app.onDeviceReady()
 * - Fonction : Gère les événements reçus
 * - Paramètres : 
 *   - id : string (identifiant de l'événement)
 * - Retour : Aucun
 */
var app = {
  // Application Constructor
  initialize: function () {
    document.addEventListener('deviceready', this.onDeviceReady.bind(this), false);
  },

  // deviceready Event Handler
  //
  // Bind any cordova events here. Common events are:
  // 'pause', 'resume', etc.
  onDeviceReady: function () {
    // Configuration de la barre de statut pour éviter le chevauchement
    if (typeof StatusBar !== 'undefined') {
      StatusBar.overlaysWebView(false);
      StatusBar.backgroundColorByHexString('#1e3c72');
      StatusBar.styleLightContent();
      
      // Obtenir la hauteur de la barre de statut
      const statusBarHeight = StatusBar.isVisible ? StatusBar.height : 0;
      console.log('📏 Hauteur barre de statut:', statusBarHeight + 'px');
      
      // Appliquer la hauteur via CSS
      if (statusBarHeight > 0) {
        document.documentElement.style.setProperty('--status-bar-height', statusBarHeight + 'px');
        document.documentElement.style.setProperty('--safe-area-top', statusBarHeight + 'px');
        console.log('✅ Variables CSS mises à jour avec hauteur:', statusBarHeight + 'px');
      }
      
      console.log('✅ Barre de statut configurée');
    } else {
      console.log('⚠️ Plugin StatusBar non disponible');
      // Fallback : utiliser une valeur par défaut
      const defaultHeight = 24; // Hauteur typique sur Android
      document.documentElement.style.setProperty('--status-bar-height', defaultHeight + 'px');
      document.documentElement.style.setProperty('--safe-area-top', defaultHeight + 'px');
      console.log('🔄 Utilisation de la hauteur par défaut:', defaultHeight + 'px');
    }
    
    if (typeof AndroidFullScreen !== 'undefined') {   // Fullscreen plugin exists ?
      function errorFunction(error) { console.error(error); }
      AndroidFullScreen.isSupported(AndroidFullScreen.immersiveMode, errorFunction);
    }
    //
    this.receivedEvent('deviceready');
  },
  // Update DOM on a Received Event
  receivedEvent: function (id) {
    init_IHM();

  }
};

app.initialize();