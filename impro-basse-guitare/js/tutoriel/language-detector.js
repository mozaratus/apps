/**
 * language-detector.js
 * Détection avancée de la langue pour l'APK Cordova
 */

(function () {
  window.LanguageDetector = {
    
    // Langues supportées par l'application
    supportedLanguages: ['fr', 'en', 'it', 'de', 'es', 'zh', 'hi', 'ar'],
    
    // Mappage des codes de langue Android vers nos codes
    androidLanguageMap: {
      'fr-FR': 'fr', 'fr-CA': 'fr', 'fr-BE': 'fr', 'fr-CH': 'fr', 'fr-LU': 'fr',
      'en-US': 'en', 'en-GB': 'en', 'en-CA': 'en', 'en-AU': 'en', 'en-NZ': 'en',
      'it-IT': 'it', 'it-CH': 'it',
      'de-DE': 'de', 'de-AT': 'de', 'de-CH': 'de', 'de-LU': 'de',
      'es-ES': 'es', 'es-MX': 'es', 'es-AR': 'es', 'es-CO': 'es', 'es-PE': 'es',
      'zh-CN': 'zh', 'zh-TW': 'zh', 'zh-HK': 'zh',
      'hi-IN': 'hi',
      'ar-SA': 'ar', 'ar-EG': 'ar', 'ar-MA': 'ar', 'ar-DZ': 'ar'
    },

    /**
     * Détecte la langue du système de manière avancée
     */
    detectSystemLanguage: function () {
      console.log('[LANG] Début de la détection de langue...');
      
      // Méthode 1: Cordova Device Plugin (si disponible)
      if (typeof cordova !== 'undefined' && cordova.exec) {
        this.detectViaCordova();
        return;
      }
      
      // Méthode 2: Navigator API
      this.detectViaNavigator();
    },

    /**
     * Détection via Cordova Device Plugin
     */
    detectViaCordova: function () {
      if (typeof cordova !== 'undefined' && cordova.exec) {
        // Essayer d'obtenir la langue via le plugin Device
        if (typeof device !== 'undefined' && device.locale) {
          const detectedLang = this.mapLanguageCode(device.locale);
          if (detectedLang) {
            console.log(`[LANG] Langue détectée via Cordova Device: ${device.locale} -> ${detectedLang}`);
            return detectedLang;
          }
        }
        
        // Essayer via cordova.file.locale
        if (cordova.file && cordova.file.locale) {
          const detectedLang = this.mapLanguageCode(cordova.file.locale);
          if (detectedLang) {
            console.log(`[LANG] Langue détectée via Cordova File: ${cordova.file.locale} -> ${detectedLang}`);
            return detectedLang;
          }
        }
      }
      
      return null;
    },

    /**
     * Détection via Navigator API
     */
    detectViaNavigator: function () {
      // Essayer navigator.language
      if (navigator.language) {
        const detectedLang = this.mapLanguageCode(navigator.language);
        if (detectedLang) {
          console.log(`[LANG] Langue détectée via navigator.language: ${navigator.language} -> ${detectedLang}`);
          return detectedLang;
        }
      }
      
      // Essayer navigator.languages
      if (navigator.languages && navigator.languages.length > 0) {
        for (let i = 0; i < navigator.languages.length; i++) {
          const detectedLang = this.mapLanguageCode(navigator.languages[i]);
          if (detectedLang) {
            console.log(`[LANG] Langue détectée via navigator.languages[${i}]: ${navigator.languages[i]} -> ${detectedLang}`);
            return detectedLang;
          }
        }
      }
      
      // Essayer navigator.userLanguage (IE)
      if (navigator.userLanguage) {
        const detectedLang = this.mapLanguageCode(navigator.userLanguage);
        if (detectedLang) {
          console.log(`[LANG] Langue détectée via navigator.userLanguage: ${navigator.userLanguage} -> ${detectedLang}`);
          return detectedLang;
        }
      }
      
      // Essayer navigator.browserLanguage (IE)
      if (navigator.browserLanguage) {
        const detectedLang = this.mapLanguageCode(navigator.browserLanguage);
        if (detectedLang) {
          console.log(`[LANG] Langue détectée via navigator.browserLanguage: ${navigator.browserLanguage} -> ${detectedLang}`);
          return detectedLang;
        }
      }
      
      // Aucune langue détectée
      console.log('[LANG] Aucune langue détectée via Navigator');
      return null;
    },

    /**
     * Mappe un code de langue vers nos codes supportés
     */
    mapLanguageCode: function (languageCode) {
      if (!languageCode) return null;
      
      // Normaliser le code de langue
      const normalizedCode = languageCode.toLowerCase().trim();
      
      // Vérifier d'abord dans notre mappage Android
      if (this.androidLanguageMap[normalizedCode]) {
        return this.androidLanguageMap[normalizedCode];
      }
      
      // Extraire le code de langue principal (avant le tiret)
      const primaryCode = normalizedCode.split('-')[0];
      
      // Vérifier si c'est une langue supportée
      if (this.supportedLanguages.includes(primaryCode)) {
        return primaryCode;
      }
      
      return null;
    },

    /**
     * Définit la langue détectée
     */
    setLanguage: function (languageCode, saveToStorage = true) {
      if (!this.supportedLanguages.includes(languageCode)) {
        console.warn(`[LANG] Langue non supportée: ${languageCode}, utilisation du français`);
        languageCode = 'fr';
      }
      
      // Sauvegarder dans localStorage seulement si demandé
      if (saveToStorage) {
        try {
          localStorage.setItem('app_language', languageCode);
          // Synchroniser aussi avec l'ancienne clé pour compatibilité
          localStorage.setItem('tutoriel_lang', languageCode);
          console.log(`[LANG] Langue sauvegardée: ${languageCode}`);
        } catch (e) {
          console.warn('[LANG] Impossible de sauvegarder la langue:', e);
        }
      } else {
        console.log(`[LANG] Langue appliquée (sans sauvegarde): ${languageCode}`);
      }
      
      try { document.documentElement.lang = languageCode; } catch (e) {}

      // Appliquer la langue au tutoriel si disponible
      if (typeof TutorielTextes !== 'undefined') {
        TutorielTextes.setLang(languageCode);
        console.log(`[LANG] Langue appliquée au tutoriel: ${languageCode}`);
      }
      
      // Déclencher un événement personnalisé
      const event = new CustomEvent('languageDetected', {
        detail: { language: languageCode }
      });
      document.dispatchEvent(event);
    },

    /** Langue choisie par le joueur dans les paramètres (null : on suit celle du téléphone) */
    getChosenLanguage: function () {
      try {
        const choisie = localStorage.getItem('improBasseGuitare_langueChoisie');
        return this.supportedLanguages.includes(choisie) ? choisie : null;
      } catch (e) {
        return null;
      }
    },

    chooseLanguage: function (languageCode) {
      try {
        localStorage.setItem('improBasseGuitare_langueChoisie', languageCode);
      } catch (e) {
        console.warn('[LANG] Impossible de sauvegarder la langue choisie:', e);
      }
      this.setLanguage(languageCode);
    },

    /**
     * Récupère la langue sauvegardée
     */
    getSavedLanguage: function () {
      try {
        const savedLang = localStorage.getItem('improBasseGuitare_app_language') || localStorage.getItem('app_language');
        if (savedLang && this.supportedLanguages.includes(savedLang)) {
          return savedLang;
        }
      } catch (e) {
        console.warn('[LANG] Impossible de récupérer la langue sauvegardée:', e);
      }
      return null;
    },

    /**
     * Initialise la détection de langue
     */
    init: function () {
      console.log('[LANG] Initialisation du détecteur de langue...');
      
      // Détecter automatiquement la langue du système
      this.detectSystemLanguage();
      
      // Démarrer la surveillance des changements de langue
      this.startLanguageMonitoring();
    },

    /**
     * Force la redétection de la langue
     */
    redetect: function () {
      console.log('[LANG] Redétection de la langue...');
      this.detectSystemLanguage();
    },

    /**
     * Démarrer la surveillance des changements de langue
     */
    startLanguageMonitoring: function () {
      console.log('[LANG] Démarrage de la surveillance des changements de langue...');
      
      // Stocker la langue actuelle pour comparaison
      this.currentSystemLanguage = navigator.language || 'fr';
      
      // Vérifier périodiquement si la langue a changé
      setInterval(() => {
        this.checkLanguageChange();
      }, 2000); // Vérifier toutes les 2 secondes
      
      // Écouter les événements de focus (quand l'utilisateur revient sur l'app)
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
          console.log('[LANG] Application redevenue visible, vérification de la langue...');
          this.checkLanguageChange();
        }
      });
      
      // Écouter les événements de focus sur mobile
      window.addEventListener('focus', () => {
        console.log('[LANG] Fenêtre focalisée, vérification de la langue...');
        this.checkLanguageChange();
      });
    },

    /**
     * Vérifier si la langue du système a changé
     */
    checkLanguageChange: function () {
      const newSystemLanguage = navigator.language || 'fr';
      
      if (this.currentSystemLanguage !== newSystemLanguage) {
        console.log(`[LANG] Changement de langue détecté: ${this.currentSystemLanguage} -> ${newSystemLanguage}`);
        this.currentSystemLanguage = newSystemLanguage;
        
        // Redétecter et appliquer la nouvelle langue (sans écraser le localStorage)
        this.detectSystemLanguage(false);
      }
    },

    /**
     * Détecte la langue du système de manière avancée (version améliorée)
     */
    detectSystemLanguage: function (saveToStorage = true) {
      console.log('[LANG] Début de la détection de langue...');

      // Langue choisie dans les paramètres : elle passe avant celle du téléphone
      const choisie = this.getChosenLanguage();
      if (choisie) {
        this.setLanguage(choisie, saveToStorage);
        return;
      }
      
      let detectedLang = null;
      
      // Méthode 1: Cordova Device Plugin (si disponible)
      if (typeof cordova !== 'undefined' && cordova.exec) {
        detectedLang = this.detectViaCordova();
        if (detectedLang) {
          this.setLanguage(detectedLang, saveToStorage);
          return;
        }
      }
      
      // Méthode 2: Navigator API
      detectedLang = this.detectViaNavigator();
      if (detectedLang) {
        this.setLanguage(detectedLang, saveToStorage);
        return;
      }
      
      // Fallback vers le français
      console.log('[LANG] Aucune langue détectée, utilisation du français par défaut');
      this.setLanguage('fr', saveToStorage);
    },
  };

  // Initialisation automatique quand le DOM est prêt
  document.addEventListener('DOMContentLoaded', function () {
    LanguageDetector.init();
  });

  // Initialisation quand Cordova est prêt
  document.addEventListener('deviceready', function () {
    console.log('[LANG] Device ready, redétection de la langue...');
    LanguageDetector.redetect();
  }, false);

})(); 