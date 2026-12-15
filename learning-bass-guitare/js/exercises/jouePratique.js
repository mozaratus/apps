/**
 * 🎼 MODE PRATIQUE COMPLET - Remplace entièrement joueExo pour le niveau 3
 * 
 * Ce module gère TOUT en mode pratique :
 * - Interface utilisateur (boutons, manche, solfège)
 * - Lecture des accords au piano
 * - Gestion des timers et boucles
 * - Aucune interférence avec joueExo
 */

const JouePratique = {
  // Configuration
  isPratiqueActive: false, // 🎯 RENOMMÉ : Plus spécifique au mode pratique
  isPratiqueEnPause: false, // 🎯 RENOMMÉ : Plus spécifique au mode pratique
  isPratiqueStopped: false, // 🎯 NOUVEAU : Distingue "arrêté" de "jamais démarré"
  currentAccordIndex: 0,
  partoche: [],
  nbRepetitions: 4,
  tableauAccords: [],
  timerId: null,
  timerDecompteId: null, // 🎯 NOUVEAU : Timer spécifique pour le décompte
  
  // Éléments IHM
  elements: {
    boutonsAccords: null,
    manche: null,
    solfege: null,
    bpm: null
  },
  
  // 🎯 BPM dédié pour la pratique (plus lent que les exos)
  // 👀 Le manche passe à l'accord suivant N temps AVANT le changement d'accord (aperçu)
  avanceManche: 1,
  timerPreviewId: null,
  _cercleDejaPlace: false,
  
  bpmPratique: 70, // Repli si PratiqueControls est absent (le tempo se règle dans #navPratiqueControls)
  
  /**
   * 🚀 Démarre le mode pratique complet
   */
  start(exoData) {
    console.log('🎼 MODE PRATIQUE COMPLET - Démarrage avec:', exoData);
    
    if (JoueExo.niveau !== 3) {
      console.warn('⚠️ Mode pratique demandé pour un niveau non-3:', JoueExo.niveau);
      return;
    }
    
    // Initialiser l'état
    this.isPratiqueActive = true;
    this.isPratiqueEnPause = false;
    this.isPratiqueStopped = false; // 🎯 Réinitialiser le flag d'arrêt
    this.currentAccordIndex = 0;
    this._dernierAccordManche = null;
    
    // Contrôles de tempo / rythme (doivent être prêts AVANT la création du tableau d'accords)
    if (window.PratiqueControls && typeof PratiqueControls.init === 'function') {
      PratiqueControls.init();
    }
    
    // Récupérer la partoche
    if (exoData && exoData.partoche && exoData.partoche.length > 0) {
      this.partoche = exoData.partoche;
      console.log('🎹 Partoche chargée:', this.partoche);
      this.creerTableauAccords();
    } else {
      console.error('❌ Pas de partoche disponible');
      return;
    }
    
    // 🎯 DÉSACTIVER COMPLÈTEMENT JOUEEXO
    this.desactiverJoueExo();
    
    // 🎯 CONFIGURER L'INTERFACE PRATIQUE
    this.configurerInterface();
    
    // 🎯 AFFICHER LES BOUTONS D'ACCORDS
    this.creerBoutonsAccords();
    
    // 🎯 INITIALISER IMMÉDIATEMENT LE MANCHE AVEC LE PREMIER ACCORD
    if (this.partoche.length > 0) {
      console.log('🎯 Initialisation immédiate du manche avec le premier accord');
      this.mettreAJourManche(this.partoche[0]);
      this._dernierAccordManche = 0;
      this.allumerBoutonAccord(0);
    }
    
    console.log('⏰ Mode pratique prêt - Accords programmés pour APRÈS le décompte');
  },
  
  /**
   * 🚫 Désactive complètement joueExo
   */
  desactiverJoueExo() {
    try {
      console.log('🔍 [DESACTIVER] Début de la désactivation de JoueExo');
      
      // Vider les tableaux d'exercice
      if (typeof JoueExo !== 'undefined') {
        JoueExo.exoAccENCours_arr = [];
        JoueExo.exoAccENCours_current = [];
        JoueExo.notesBienJouees = 0;
        JoueExo.notesMalJouees = 0;
        console.log('🔒 JoueExo complètement désactivé');
      } else {
        console.warn('⚠️ JoueExo non défini');
      }
      
      // Désactiver la détection des notes
      if (typeof exerciseNoteDetection !== 'undefined') {
        exerciseNoteDetection.isActive = false;
        console.log('🎤 Détection des notes désactivée');
      } else {
        console.warn('⚠️ exerciseNoteDetection non défini');
      }
      
      // Arrêter tous les timers de joueExo
      if (typeof JoueExo !== 'undefined' && JoueExo.timerId) {
        clearTimeout(JoueExo.timerId);
        JoueExo.timerId = null;
        console.log('⏰ Timers JoueExo arrêtés');
      }
      
      // 🎯 INTERCEPTER ET BLOQUER LE LANCEMENT DE JOUEEXO
      this.intercepterJoueExo();
      
      console.log('🔍 [DESACTIVER] Fin de la désactivation de JoueExo');
      
    } catch (error) {
      console.warn('⚠️ Erreur lors de la désactivation de JoueExo:', error);
    }
  },
  
  /**
   * 🚫 Intercepte et bloque le lancement de joueExo
   */
  intercepterJoueExo() {
    try {
      console.log('🔍 [INTERCEPTER] Début de l\'interception de JoueExo');
      
      // Sauvegarder les fonctions originales
      if (typeof JoueExo !== 'undefined') {
        if (!JoueExo._originalGenerationArray) {
          JoueExo._originalGenerationArray = JoueExo.generationArray;
          console.log('🔍 [INTERCEPTER] Sauvegarde de JoueExo.generationArray');
        }
        if (!JoueExo._originalStart) {
          JoueExo._originalStart = JoueExo.start;
          console.log('🔍 [INTERCEPTER] Sauvegarde de JoueExo.start');
        }
        
        // Remplacer par des fonctions vides
        JoueExo.generationArray = function() {
          console.log('🚫 JoueExo.generationArray() BLOQUÉ en mode pratique');
          return false;
        };
        
        JoueExo.start = function() {
          console.log('🚫 JoueExo.start() BLOQUÉ en mode pratique');
          return false;
        };
        
        console.log('🔒 Fonctions JoueExo interceptées et bloquées');
      } else {
        console.warn('⚠️ JoueExo non défini pour l\'interception');
      }
      
      // Bloquer aussi les timers métronome
      if (typeof Ihm_exos !== 'undefined') {
        if (!Ihm_exos._originalTimer) {
          Ihm_exos._originalTimer = Ihm_exos.timer;
          console.log('🔍 [INTERCEPTER] Sauvegarde de Ihm_exos.timer');
        }
        
        Ihm_exos.timer = function() {
          console.log('🚫 Timer métronome BLOQUÉ en mode pratique');
          return false;
        };
        
        console.log('🔒 Timer métronome intercepté et bloqué');
      } else {
        console.warn('⚠️ Ihm_exos non défini pour l\'interception');
      }
      
      // 🎯 BLOQUER COMPLÈTEMENT IHM_GLOB.PLAYCLICK EN MODE PRATIQUE
      if (typeof Ihm_glob !== 'undefined') {
        if (!Ihm_glob._originalPlayClick) {
          Ihm_glob._originalPlayClick = Ihm_glob.playClick;
          console.log('🔍 [INTERCEPTER] Sauvegarde de Ihm_glob.playClick');
        }
        
        Ihm_glob.playClick = function() {
          console.log('🚫 Ihm_glob.playClick() BLOQUÉ en mode pratique');
          return false;
        };
        
        console.log('🔒 Ihm_glob.playClick intercepté et bloqué');
      } else {
        console.warn('⚠️ Ihm_glob non défini pour l\'interception');
      }
      
      console.log('🔍 [INTERCEPTER] Fin de l\'interception de JoueExo');
      
    } catch (error) {
      console.warn('⚠️ Erreur lors de l\'interception de JoueExo:', error);
    }
  },
  
  /**
   * 🎨 Configure l'interface pratique
   */
  configurerInterface() {
    try {
      console.log('🔍 [CONFIGURER] Début de la configuration de l\'interface');
      
      // 🖥️ BASCULER #topExo EN MODE PRATIQUE
      // Seuls le bouton retour, le bouton play/stop et le bloc pratique restent visibles.
      this.activerModePratiqueVisuel();

      // 🎯 MASQUER COMPLÈTEMENT la flèche en mode pratique
      try {
        // Le cercle tournant (.flecheCercleCan) reste utilisable : il indique la fondamentale
        // de l'accord. On le remet à zéro ici ; il sera posé par mettreAJourManche().
        this.masquerCercleFondamentale();
        
        // 🎯 Masquer aussi tous les éléments de flèche (SAUF le bouton retour)
        const toutesFleches = document.querySelectorAll('[class*="fleche"], [class*="arrow"]');
        toutesFleches.forEach(fleche => {
          // 🚫 NE PAS MASQUER le bouton retour
          if (!fleche.classList.contains('nav-close-btn') && !fleche.classList.contains('flecheCercleCan')) {
            fleche.style.display = 'none';
            fleche.style.visibility = 'hidden';
            fleche.style.opacity = '0';
          }
        });
        console.log(`✅ ${toutesFleches.length} éléments de flèche masqués (bouton retour préservé)`);
        
              // 🎯 PROTÉGER le bouton retour pour qu'il reste visible
      const boutonRetour = document.querySelector('.btn_fermeSeq.arrow.btnDel.cliclic.nav-close-btn');
      if (boutonRetour) {
        // 🚫 EMPÊCHER qu'il soit caché
        boutonRetour.style.display = '';
        boutonRetour.style.visibility = 'visible';
        boutonRetour.style.opacity = '1';
        console.log('🎯 Bouton retour protégé et visible en mode pratique');
        
        // 🎯 INTERCEPTER le clic pour masquer les boutons d'accords
        if (!boutonRetour._originalOnClick) {
          boutonRetour._originalOnClick = boutonRetour.onclick;
        }
        
        boutonRetour.onclick = (event) => {
          console.log('🎯 Bouton retour cliqué - sortie complète du mode pratique');
          
          // 🎯 SORTIR COMPLÈTEMENT du mode pratique
          this.sortirPratique();
          
          // 🎯 APPELER la fonction originale
          if (boutonRetour._originalOnClick) {
            boutonRetour._originalOnClick.call(boutonRetour, event);
          }
        };
        
        console.log('🎯 Bouton retour intercepté pour masquer les boutons d\'accords');
      }
      } catch (error) {
        console.warn('⚠️ Erreur lors du masquage des flèches:', error.message);
      }
      
      // Masquer les éléments non désirés (hors #topExo, qui est géré par la
      // classe .is-pratique : ne pas poser de style inline pour pouvoir
      // restaurer proprement les autres modes)
      const elementsAMasquer = [
        '#ridoRightBox'
      ];
      
      elementsAMasquer.forEach(selector => {
        const element = document.querySelector(selector);
        if (element) {
          element.style.display = 'none';
          console.log(`🎯 ${selector} masqué`);
        } else {
          console.warn(`⚠️ Élément ${selector} non trouvé`);
        }
      });
      
      // Masquer Ihm_score
      if (typeof Ihm_score !== 'undefined' && typeof Ihm_score.hide === 'function') {
        Ihm_score.hide();
        console.log('🎯 Ihm_score masqué');
      } else {
        console.warn('⚠️ Ihm_score.hide non disponible');
      }
      
      // 🎯 INTERCEPTER LE BOUTON PLAY/STOP EXISTANT DE JOUEEXO
      this.intercepterBoutonPlayStop();
      
      // 🎯 INTERCEPTER LA NAVIGATION GLOBALE pour masquer les boutons
      this.intercepterNavigationGlobale();
      
      // Configurer le manche
      if (typeof Ihm_Manche !== 'undefined') {
        Ihm_Manche.modeNoteCouleur = 1;
        console.log('🎯 Manche configuré pour la pratique');
      } else {
        console.warn('⚠️ Ihm_Manche non défini');
      }
      
      // 🎯 CORRECTION : DUPLIQUER LA LOGIQUE D'EXO POUR RYTHMSOLF
      console.log('🎯 [SOLFEGE] Duplication de la logique d\'exo pour RythmSolf');
      
      if (typeof RythmSolf !== 'undefined') {
        // 🎯 DUPLIQUER EXACTEMENT la logique des exos
        // 1. Configurer l'index (comme dans ihm_listeExo.js)
        const rIndex = 2; // Index pour croche, noire pointée, croche, noire pointée
        RythmSolf.arrIndex = rIndex;
        console.log('🎯 [SOLFEGE] RythmSolf.arrIndex configuré:', rIndex);
        
        // 2. Créer le HTML (comme dans ihm_listeExo.js)
        RythmSolf.creeHtml();
        console.log('🎯 [SOLFEGE] RythmSolf.creeHtml() appelé');
        
        // 🎯 CORRECTION : Forcer l'initialisation de nbNote
        if (RythmSolf.rythmeBass_arr && RythmSolf.rythmeBass_arr[rIndex]) {
          RythmSolf.nbNote = RythmSolf.rythmeBass_arr[rIndex].length;
          console.log('🎯 [SOLFEGE] RythmSolf.nbNote forcé à:', RythmSolf.nbNote);
        }
        
        // 3. Afficher (comme dans ihm_listeExo.js)
        RythmSolf.show();
        console.log('🎯 [SOLFEGE] RythmSolf.show() appelé');
        
        console.log('✅ Solfège configuré avec la logique d\'exo');
      } else {
        console.warn('⚠️ [SOLFEGE] RythmSolf non défini');
      }
      
      // 🎯 CORRECTION : Supprimer le texte "Mode Pratique" du BPM
      const bpm_h2 = document.querySelector('#bpm_h2');
      if (bpm_h2) {
        const bpmValue = JoueExo.speedBpm || 120;
        bpm_h2.innerHTML = `${bpmValue} Bpm`; // 🎯 SUPPRIMER "(Mode Pratique)"
        console.log(`🎯 BPM configuré pour la pratique: ${bpmValue}`);
      } else {
        console.warn('⚠️ Élément #bpm_h2 non trouvé');
      }
      
      // Mettre à jour le menu
      if (typeof Menu !== 'undefined') {
        Menu.pageCourante = "exoArpege_sec";
        Menu.update();
        Menu.affExoArpege();
        console.log('🎯 Menu configuré pour la pratique');
      } else {
        console.warn('⚠️ Menu non défini');
      }
      
      console.log('🔍 [CONFIGURER] Fin de la configuration de l\'interface');
      
    } catch (error) {
      console.error('❌ Erreur lors de la configuration de l\'interface:', error);
    }
  },
  
  /**
   * 🎯 Intercepte la navigation globale pour masquer les boutons d'accords
   */
  intercepterNavigationGlobale() {
    try {
      console.log('🔍 [INTERCEPTER_NAVIGATION] Début de l\'interception de la navigation globale');
      
      // 🎯 INTERCEPTER SEULEMENT LE BOUTON RETOUR (moins agressif)
      document.addEventListener('click', (event) => {
        const target = event.target.closest('[onclick*="backToAccueil"]');
        if (target && this.isPratiqueActive) {
          console.log('🎯 Bouton retour cliqué - masquage des boutons d\'accords');
          this.masquerPartout();
          
          // 🎯 DÉSACTIVER le mode pratique car on sort vers l'accueil
          this.isPratiqueActive = false;
          console.log('🎯 Mode pratique désactivé lors du retour à l\'accueil');
        }
      });
      
      // 🎯 INTERCEPTER LES CHANGEMENTS DE PAGE (DÉSACTIVÉ TEMPORAIREMENT)
      // const observer = new MutationObserver((mutations) => {
      //   mutations.forEach((mutation) => {
      //     if (mutation.type === 'childList' && this.isPratiqueActive) {
      //       // Vérifier si on a changé de page
      //       const nouvellePage = document.querySelector('#listeExos_div, #exoArpege_sec, #seq_sec');
      //       if (nouvellePage && nouvellePage.style.display !== 'none') {
      //         console.log('🎯 Changement de page détecté - masquage des boutons d\'accords');
      //         this.masquerPartout();
      //       }
      //     }
      //   });
      // });
      
      // observer.observe(document.body, { childList: true, subtree: true });
      
      console.log('✅ Navigation globale interceptée pour masquer les boutons d\'accords (MutationObserver désactivé)');
      
    } catch (error) {
      console.warn('⚠️ Erreur lors de l\'interception de la navigation:', error);
    }
  },

  /**
   * 🎯 Intercepte le bouton play/stop existant de joueExo
   */
  intercepterBoutonPlayStop() {
    try {
      console.log('🔍 [INTERCEPTER_BOUTON] Début de l\'interception du bouton play/stop');
      
      // 🎯 CHERCHER LE BOUTON PLAY/STOP EXISTANT DE JOUEEXO
      // Utiliser la classe exacte de joueExo
      const boutonPlayStop = document.querySelector('.nav-play-control');
      
      if (boutonPlayStop) {
        console.log('🎯 Bouton play/stop existant trouvé:', boutonPlayStop);
        console.log('🔍 [INTERCEPTER_BOUTON] onclick actuel:', boutonPlayStop.onclick);
        
        // Sauvegarder l'événement onclick original
        if (!boutonPlayStop._originalOnClick) {
          boutonPlayStop._originalOnClick = boutonPlayStop.onclick;
          console.log('🔍 [INTERCEPTER_BOUTON] onclick original sauvegardé');
        }
        
        // 🎯 CORRECTION : Le bouton play doit alterner entre pause et reprise !
        boutonPlayStop.onclick = (event) => {
          console.log('🔍 [INTERCEPTER_BOUTON] Gestionnaire personnalisé appelé');
          event.preventDefault();
          event.stopPropagation();
          
          // 🎯 CORRECTION : Logique simplifiée pour éviter la superposition
          if (this.timerId && !this.isPratiqueEnPause) {
            // Pratique en cours → faire pause
            console.log('⏸️ Bouton play/stop cliqué - PAUSE du mode pratique');
            this.pause();
            // 🎯 FORCER le changement d'icône vers PLAY
            this.changerIconeBouton(boutonPlayStop, 'play');
          } else if (this.isPratiqueEnPause) {
            // Pratique en pause → reprendre
            console.log('▶️ Bouton play/stop cliqué - REPRISE du mode pratique');
            this.resume();
            // 🎯 FORCER le changement d'icône vers STOP
            this.changerIconeBouton(boutonPlayStop, 'stop');
          } else if (!this.timerId && !this.isPratiqueEnPause && !this.isPratiqueStopped) {
            // Aucune pratique en cours ET jamais arrêtée → lancer
            console.log('🚀 Bouton play/stop cliqué - PREMIER LANCEMENT de l\'exercice pratique');
            this.lancerExercicePratique();
            // 🎯 FORCER le changement d'icône vers STOP
            this.changerIconeBouton(boutonPlayStop, 'stop');
          } else if (this.isPratiqueStopped) {
            // Pratique arrêtée → ne rien faire (rester arrêté)
            console.log('🛑 Bouton play/stop cliqué - Pratique arrêtée, aucun action');
            // Ne pas changer l'icône, rester en mode STOP
          } else {
            console.log('⚠️ État incohérent détecté, redémarrage de la pratique');
            this.stop(); // Arrêter complètement
            setTimeout(() => {
              this.lancerExercicePratique(); // Relancer après un délai
            }, 100);
          }
        };
        
        console.log('✅ Bouton play/stop intercepté pour le mode pratique');
      } else {
        console.warn('⚠️ Bouton .nav-play-control non trouvé - mode pratique sans contrôle');
        
        // 🎯 ESSAYER D'AUTRES SÉLECTEURS
        const boutonsAlternatifs = document.querySelectorAll('button[onclick*="play"], button[onclick*="stop"], .play-button, .stop-button');
        if (boutonsAlternatifs.length > 0) {
          const boutonAlt = boutonsAlternatifs[0];
          console.log('🎯 Bouton alternatif trouvé:', boutonAlt);
          
          // Intercepter ce bouton
          if (!boutonAlt._originalOnClick) {
            boutonAlt._originalOnClick = boutonAlt.onclick;
          }
          
          boutonAlt.onclick = (event) => {
            event.preventDefault();
            event.stopPropagation();
            
            if (this.isActive) {
              console.log('⏸️ Bouton alternatif cliqué - PAUSE du mode pratique');
              this.pause();
            } else {
              console.log('▶️ Bouton alternatif cliqué - LANCEMENT de l\'exercice pratique');
              this.lancerExercicePratique();
            }
          };
          
          console.log('✅ Bouton alternatif intercepté pour le mode pratique');
        }
      }
      
      console.log('🔍 [INTERCEPTER_BOUTON] Fin de l\'interception du bouton play/stop');
      
    } catch (error) {
      console.warn('⚠️ Erreur lors de l\'interception du bouton play/stop:', error);
    }
  },
  
  /**
   * 🎵 Affiche les accords de l'exercice dans la barre #topExo
   *
   * Les accords ne sont plus affichés dans un conteneur flottant qui recouvre
   * l'écran : ils sont intégrés dans #navPratique, lui-même dans #topExo.
   */
  creerBoutonsAccords() {
    try {
      console.log('🔍 [CREER_BOUTONS] Début de la création des accords dans #topExo');

      const conteneur = document.getElementById('navPratiqueAccords');
      if (!conteneur) {
        console.warn('⚠️ Conteneur #navPratiqueAccords non trouvé - accords non affichés');
        return;
      }

      // Supprimer les anciens accords
      conteneur.innerHTML = '';

      this.partoche.forEach((accord, index) => {
        const typeAccord = Partoche.typeAcc_arr[accord.numMode];
        const modeAccord = typeAccord ? typeAccord.mode : '';
        const nomAccord = (accord.fdtal + ' ' + modeAccord).trim();

        // 🎨 CLASSE SELON LE TYPE D'ACCORD (basé sur ImproBasseGuitare_apk)
        let classeType = 'accord-majeur'; // Par défaut

        // 🎯 DÉTECTION PRÉCISE DU TYPE D'ACCORD
        if (modeAccord.includes('dim') || modeAccord.includes('°')) {
          classeType = 'accord-diminue';
        } else if (modeAccord.includes('aug') || modeAccord.includes('+')) {
          classeType = 'accord-augmente';
        } else if (modeAccord.includes('sus2')) {
          classeType = 'accord-sus2';
        } else if (modeAccord.includes('sus4')) {
          classeType = 'accord-sus4';
        } else if (modeAccord === 'M7' || modeAccord === 'Maj7') {
          classeType = 'accord-majeur-septieme';
        } else if (modeAccord === 'm7' || modeAccord.includes('m7/') || modeAccord.includes('min7')) {
          classeType = 'accord-mineur-septieme';
        } else if (modeAccord.includes('7')) {
          classeType = 'accord-septieme';
        } else if (modeAccord === 'min' || modeAccord === 'm' || modeAccord.includes('min') || modeAccord.endsWith(' m')) {
          classeType = 'accord-mineur';
        } else if (modeAccord.includes('5') && modeAccord.length <= 2) {
          classeType = 'accord-power';
        }

        const bouton = document.createElement('div');
        bouton.className = 'partoche-accord-btn inactive ' + classeType;
        bouton.id = 'partoche_' + index;
        bouton.dataset.p = String(index);
        bouton.setAttribute('role', 'listitem');
        bouton.setAttribute('aria-label', (window.LanguageManager && window.LanguageManager.get('chordAria', 'practice', { n: index + 1, total: this.partoche.length, name: nomAccord })) || nomAccord);
        bouton.title = nomAccord;

        const racine = document.createElement('span');
        racine.className = 'chord-root';
        racine.textContent = accord.fdtal;

        const mode = document.createElement('span');
        mode.className = 'chord-mode';
        mode.textContent = modeAccord;

        bouton.appendChild(racine);
        bouton.appendChild(mode);
        conteneur.appendChild(bouton);
      });

      // La barre pratique prend le dessus sur les autres éléments de #topExo
      this.activerModePratiqueVisuel();

      console.log(`✅ ${this.partoche.length} accords affichés dans #topExo`);
      console.log('🔍 [CREER_BOUTONS] Fin de la création des accords');

    } catch (error) {
      console.error('❌ Erreur lors de la création des accords:', error);
    }
  },

  /**
   * 🖥️ Active la barre « étape pratique » dans #topExo.
   *
   * Seuls le bouton retour, le bouton play/stop et le bloc pratique restent
   * visibles ; tous les autres enfants de #topExo sont masqués par le CSS
   * (#topExo.is-pratique).
   */
  activerModePratiqueVisuel() {
    const topExo = document.getElementById('topExo');
    const navPratique = document.getElementById('navPratique');

    if (topExo) {
      topExo.classList.add('is-pratique');
    } else {
      console.warn('⚠️ #topExo non trouvé - barre pratique non appliquée');
    }

    if (navPratique) {
      navPratique.setAttribute('aria-hidden', 'false');
    }
  },

  /**
   * 🖥️ Retire la barre « étape pratique » et restaure les autres éléments
   * de #topExo (solfège, accord joué, doigté, score, note).
   */
  retirerModePratiqueVisuel() {
    const topExo = document.getElementById('topExo');
    const navPratique = document.getElementById('navPratique');
    const accords = document.getElementById('navPratiqueAccords');

    if (topExo) {
      topExo.classList.remove('is-pratique');
    }

    if (navPratique) {
      navPratique.setAttribute('aria-hidden', 'true');
    }

    if (accords) {
      accords.innerHTML = '';
    }

    if (window.PratiqueControls && typeof PratiqueControls.reset === 'function') {
      PratiqueControls.reset();
    }

    // Ihm_score.hide() masque le cadre via la classe .hidden : on la retire
    // pour que le score réapparaisse dans les autres modes.
    const cadreScore = document.getElementById('cadreAffScore_div');
    if (cadreScore) {
      cadreScore.classList.remove('hidden');
    }
  },
  
  /**
   * 🎯 Crée le tableau d'accords pour la lecture séquentielle.
   *
   * 4 accords en 4/4 : chaque accord occupe UNE mesure de 4 temps, découpée en
   * « coups » selon le rythme choisi dans #navPratiqueControls (ex. noire,
   * blanche, noire = 1 + 2 + 1 temps). L'accord est rejoué à chaque coup.
   */
  creerTableauAccords() {
    this.tableauAccords = [];

    const beats = (window.PratiqueControls && typeof PratiqueControls.getBeats === 'function')
      ? PratiqueControls.getBeats()
      : [1, 2, 1]; // repli : noire, blanche, noire

    const mesure = beats.reduce((a, b) => a + b, 0); // 4 temps en 4/4

    this.partoche.forEach((accord, accordIndex) => {
      let debut = 0; // position du coup dans la mesure, en temps
      beats.forEach((duree, coupIndex) => {
        this.tableauAccords.push({
          accord: accord,
          accordIndex: accordIndex,
          coupIndex: coupIndex,
          totalCoups: beats.length,
          beats: duree, // durée du coup, en temps (noire = 1)
          debut: debut, // début du coup dans la mesure, en temps
          mesure: mesure // longueur de la mesure, en temps
        });
        debut += duree;
      });
    });

    console.log(`🎼 Tableau d'accords: ${this.tableauAccords.length} coups (${this.partoche.length} accords × [${beats.join(', ')}] temps)`);
  },

  /**
   * 🔁 Appelé quand l'utilisateur change de rythme (PratiqueControls).
   * Reconstruit le tableau sans changer d'accord : le coup en cours se termine
   * normalement, puis on enchaîne sur l'accord suivant avec le nouveau rythme.
   */
  surChangementRythme() {
    if (!this.partoche || this.partoche.length === 0) return;

    const courant = this.tableauAccords[this.currentAccordIndex];
    this.creerTableauAccords();
    if (!courant) return;

    const memeAccord = [];
    this.tableauAccords.forEach((entry, i) => {
      if (entry.accordIndex === courant.accordIndex) memeAccord.push(i);
    });
    if (memeAccord.length === 0) return;

    // En lecture : on se place sur le dernier coup de l'accord (prochainAccord() passera au suivant).
    // À l'arrêt / en pause : on se place sur le premier coup, pour repartir de l'accord courant.
    this.currentAccordIndex = this.timerId ? memeAccord[memeAccord.length - 1] : memeAccord[0];
  },

  /**
   * 🚀 Démarre la lecture des accords APRÈS le décompte
   */
  demarrerLectureAccords() {
    console.log('🔍 [DEMARRER_LECTURE] Début de demarrerLectureAccords');
    
    if (!this.isPratiqueActive) {
      console.warn('⚠️ Mode pratique non actif, impossible de démarrer la lecture');
      return;
    }
    
    console.log('🎯 DÉCOMPTE TERMINÉ - Démarrage de la lecture des accords');
    this.demarrerBoucleAccords();
    
    console.log('🔍 [DEMARRER_LECTURE] Fin de demarrerLectureAccords');
  },
  
  /**
   * 🔄 Joue le coup courant puis programme le suivant
   */
  demarrerBoucleAccords() {
    if (!this.isPratiqueActive) {
      console.warn('⚠️ Mode pratique non actif, impossible de démarrer la boucle');
      return;
    }

    const entry = this.tableauAccords[this.currentAccordIndex];
    if (!entry) {
      console.error('❌ Entrée non trouvée à l\'index:', this.currentAccordIndex);
      return;
    }

    // Jouer l'accord au piano (à chaque coup du rythme)
    this.jouerAccord(entry.accord);

    // Durée du coup selon le tempo CHOISI (lu à chaque coup : le curseur agit en direct)
    const dureeMs = this.calculerDureeAccord(entry.beats);

    // 🥁 Batterie (js/batterie.js) : programme les coups de batterie de ce coup d'accord
    if (window.Batterie && typeof Batterie.surCoup === 'function') {
      try { Batterie.surCoup(entry, dureeMs, this.partoche.length); } catch (e) { console.warn('⚠️ Batterie:', e); }
    }

    // Manche : seulement quand l'accord change (inutile de le redessiner à chaque coup)
    if (this._dernierAccordManche !== entry.accordIndex) {
      this.mettreAJourManche(entry.accord);
      this._dernierAccordManche = entry.accordIndex;
    }

    // Accord allumé + trait du coup en cours allumé dans le pictogramme du rythme
    this.allumerBoutonAccord(entry.accordIndex);
    if (window.PratiqueControls && typeof PratiqueControls.setActiveHit === 'function') {
      PratiqueControls.setActiveHit(entry.coupIndex);
    }

    this.timerId = setTimeout(() => {
      this.prochainAccord();
    }, dureeMs);

    // 👀 Aperçu : le manche montre l'accord SUIVANT 'avanceManche' temps avant qu'il ne sonne.
    // On cherche le coup de la mesure qui contient cet instant, et on programme l'aperçu.
    this.annulerPreview();
    if (this.partoche.length > 1) {
      const instantApercu = entry.mesure - this.avanceManche; // en temps, depuis le début de la mesure
      const delaiTemps = instantApercu - entry.debut;         // en temps, depuis le début de CE coup
      if (delaiTemps >= 0 && delaiTemps < entry.beats) {
        const msParTemps = dureeMs / entry.beats;
        const suivant = (entry.accordIndex + 1) % this.partoche.length;
        this.timerPreviewId = setTimeout(() => {
          this.timerPreviewId = null;
          this.previsualiserAccord(suivant);
        }, delaiTemps * msParTemps);
      }
    }
  },

  /**
   * 👀 Affiche sur le manche (notes + cercle tournant) l'accord à venir.
   */
  previsualiserAccord(accordIndex) {
    if (!this.isPratiqueActive || this.isPratiqueEnPause) return;
    if (this._dernierAccordManche === accordIndex) return;
    const accord = this.partoche[accordIndex];
    if (!accord) return;
    this.mettreAJourManche(accord);
    this._dernierAccordManche = accordIndex;
  },

  /**
   * ⏹️ Annule l'aperçu programmé (pause, arrêt, changement de coup).
   */
  annulerPreview() {
    if (this.timerPreviewId) {
      clearTimeout(this.timerPreviewId);
      this.timerPreviewId = null;
    }
  },

  /**
   * ⏱️ Durée d'un coup en millisecondes : nombre de temps × durée d'un temps.
   * Le tempo vient du curseur de #navPratiqueControls (repli : bpmPratique).
   */
  calculerDureeAccord(beats) {
    const bpm = (window.PratiqueControls && typeof PratiqueControls.getBpm === 'function')
      ? PratiqueControls.getBpm()
      : this.bpmPratique;
    return beats * (60 / (bpm || this.bpmPratique)) * 1000;
  },

  /**
   * 🎵 Retourne le nom du rythme
   */
  getNomRythme(rythme) {
    switch (rythme) {
      case 1: return "Croche";
      case 2: return "Noire";
      default: return "Noire";
    }
  },
  
  /**
   * 🎯 Met à jour le manche avec les notes de l'accord actuel
   */
  mettreAJourManche(accord) {
    try {
      console.log('🔍 [METTRE_A_JOUR_MANCHE] Début de la mise à jour du manche');
      console.log(`🎯 Mise à jour du manche pour l'accord: ${accord.fdtal}${Partoche.typeAcc_arr[accord.numMode].mode}`);
      console.log(`🔍 Debug accord:`, accord);
      console.log(`🔍 Partoche.typeAcc_arr disponible:`, typeof Partoche.typeAcc_arr !== 'undefined');
      console.log(`🔍 accord.numMode:`, accord.numMode);
      console.log(`🔍 Partoche.typeAcc_arr[${accord.numMode}]:`, Partoche.typeAcc_arr ? Partoche.typeAcc_arr[accord.numMode] : 'undefined');
      
      // Récupérer les notes de l'accord
      if (Partoche.typeAcc_arr && Partoche.typeAcc_arr[accord.numMode]) {
        const notesAccord = Partoche.typeAcc_arr[accord.numMode].notes_arr;
        console.log(`🔍 Notes de l'accord:`, notesAccord);
        console.log(`🔍 accord.numMode: ${accord.numMode}, typeAcc_arr.length: ${Partoche.typeAcc_arr.length}`);
        
        // 🎯 VÉRIFICATION DE SÉCURITÉ
        if (accord.numMode < 0 || accord.numMode >= Partoche.typeAcc_arr.length) {
          console.error(`❌ numMode ${accord.numMode} hors limites [0, ${Partoche.typeAcc_arr.length - 1}]`);
          return;
        }
        
        // Créer un tableau d'exercice pour le manche
        const exoAccord = [];
        notesAccord.forEach((note, index) => {
          // Calculer la position sur le manche selon la fondamentale
          const fondamentale = accord.fdtal;
          const fondamentaleIndex = Manche.nomNotesDiese_arr.indexOf(fondamentale);
          const noteIndex = Manche.nomNotesDiese_arr.indexOf(note);
          
          console.log(`🔍 Note ${index}: ${note}, fondamentale: ${fondamentale}, fondamentaleIndex: ${fondamentaleIndex}, noteIndex: ${noteIndex}`);
          
          if (fondamentaleIndex >= 0 && noteIndex >= 0) {
            const transposition = fondamentaleIndex - 0; // 0 = C
            const hauteurNote = noteIndex + transposition;
            
            // Ajouter la note à l'exercice
            exoAccord.push({
              note: note,
              hauteur: hauteurNote,
              corde: index % 4, // Répartir sur 4 cordes
              fret: Math.floor(hauteurNote / 12) * 12 + (hauteurNote % 12)
            });
            
            console.log(`✅ Note ${note} ajoutée: hauteur=${hauteurNote}, corde=${index % 4}, fret=${Math.floor(hauteurNote / 12) * 12 + (hauteurNote % 12)}`);
          } else {
            console.warn(`⚠️ Impossible de calculer la position pour la note ${note}`);
          }
        });
        
        console.log(`🔍 Tableau d'exercice créé:`, exoAccord);
        
        // Mettre à jour le manche avec ces notes
        if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.majManche === 'function') {
          console.log(`🔍 Appel de Ihm_Manche.majManche avec ${exoAccord.length} notes`);
          
          // 🎯 CORRECTION : Créer un objet compatible avec Ihm_Manche.majManche
          const exoData = {
            notes_arr: exoAccord,
            typeExo: 1, // Type accord
            rythme: 1,  // Rythme de base
            partoche: this.partoche,
            // 🎯 AJOUTER LES PROPRIÉTÉS MANQUANTES
            numExo: JoueExo.numExo || 1,
            niveau: JoueExo.niveau || 0,
            exoAccENCours_arr: [exoAccord], // Tableau avec les notes de l'accord
            exoAccENCours_current: exoAccord
          };
          
          try {
            // 🎯 CORRECTION : Ihm_Manche.majManche attend (note, numMode, partoche), pas un objet
            Ihm_Manche.majManche(accord.fdtal, accord.numMode, this.partoche);
            console.log(`✅ Manche mis à jour avec ${exoAccord.length} notes de l'accord`);
          } catch (error) {
            console.warn(`⚠️ Erreur lors de la mise à jour du manche:`, error.message);
          }
        } else {
          console.warn(`⚠️ Ihm_Manche.majManche non disponible`);
        }
        
        // Redessiner le manche
        if (typeof reDessineManche === 'function') {
          console.log(`🔍 Appel de reDessineManche()`);
          reDessineManche();
          console.log('✅ Manche redessiné');
        } else {
          console.warn(`⚠️ reDessineManche non disponible`);
        }
        
        // 🎯 Cercle tournant sur la fondamentale du nouvel accord
        this.positionnerCercleFondamentale(accord);
        
      } else {
        console.error(`❌ Partoche.typeAcc_arr[${accord.numMode}] non disponible`);
        console.error(`❌ Partoche.typeAcc_arr:`, Partoche.typeAcc_arr);
        console.error(`❌ accord.numMode:`, accord.numMode);
        
        // 🎯 ESSAYER DE TROUVER UNE SOLUTION ALTERNATIVE
        if (Partoche.typeAcc_arr && Partoche.typeAcc_arr.length > 0) {
          console.log(`🔍 Partoche.typeAcc_arr contient ${Partoche.typeAcc_arr.length} éléments`);
          console.log(`🔍 Éléments disponibles:`, Partoche.typeAcc_arr.map((type, index) => `${index}: ${type.mode}`));
        }
      }
      
      console.log('🔍 [METTRE_A_JOUR_MANCHE] Fin de la mise à jour du manche');
      
    } catch (error) {
      console.error('❌ Erreur lors de la mise à jour du manche:', error);
      console.error('❌ Stack trace:', error.stack);
    }
  },
  
  /**
   * 🎯 Pose le cercle tournant (.flecheCercleCan, comme dans les exercices) sur la
   * fondamentale de l'accord.
   *
   * Plusieurs cases du manche portent la fondamentale : on choisit la plus GRAVE
   * parmi celles réellement affichées (à hauteur égale, la plus proche du sillet).
   */
  positionnerCercleFondamentale(accord) {
    try {
      if (!accord || typeof Ihm_Manche === 'undefined' ||
          typeof Ihm_Manche.positionneCercleFleches !== 'function' ||
          typeof Manche === 'undefined' || !Manche.frette_corde_notes_arr) {
        return;
      }

      let meilleur = null;
      for (let f = 0; f < Manche.nbFrettes; f++) {
        const ligne = Manche.frette_corde_notes_arr[f];
        if (!ligne) continue;
        for (let c = 0; c < Manche.nbCordes; c++) {
          const cellule = ligne[c];
          if (!cellule || cellule.note !== accord.fdtal) continue;

          // La case doit être affichée (note de l'accord visible sur le manche)
          const element = document.querySelector('#noteAcc_' + f + '_' + c);
          if (!element || parseFloat(element.style.opacity) < 0.5) continue;

          if (!meilleur || cellule.noteMidi < meilleur.midi ||
              (cellule.noteMidi === meilleur.midi && f < meilleur.f)) {
            meilleur = { f: f, c: c, midi: cellule.noteMidi };
          }
        }
      }

      if (!meilleur) {
        console.warn('⚠️ Fondamentale ' + accord.fdtal + ' introuvable sur le manche affiché');
        return;
      }

      Ihm_Manche.positionneCercleFleches(meilleur.f, meilleur.c, 'noteAcc');

      // Petit glissement d'un accord à l'autre (activé après la 1re pose,
      // sinon le cercle traverserait l'écran depuis sa position de repos).
      const cercle = document.querySelector('.flecheCercleCan');
      if (cercle && !this._cercleDejaPlace) {
        this._cercleDejaPlace = true;
        requestAnimationFrame(() => cercle.classList.add('cercle-glisse'));
      }
    } catch (error) {
      console.warn('⚠️ Erreur lors du placement du cercle sur la fondamentale:', error);
    }
  },

  /**
   * 🫥 Remet le cercle tournant au repos (hors écran, sans animation).
   */
  masquerCercleFondamentale() {
    const cercle = document.querySelector('.flecheCercleCan');
    if (cercle) {
      cercle.classList.remove('tourneCerclesFleches', 'cercle-glisse');
      cercle.style.left = '';
      cercle.style.top = '';
      cercle.style.right = '';
    }
    this._cercleDejaPlace = false;
  },

  /**
   * 🎵 Met à jour le solfège avec le rythme de l'accord
   */
  mettreAJourSolfage(accord, rythme) {
    try {
      console.log('🔍 [METTRE_A_JOUR_SOLFAGE] Début de la mise à jour du solfège');
      console.log(`🎵 Mise à jour du solfège pour le rythme: ${this.getNomRythme(rythme)}`);
      
      if (typeof RythmSolf !== 'undefined') {
        // 🎯 CHANGER LE RYTHME SELON LE PATTERN
        let rythmeIndex = 0;
        
        if (rythme === 1) rythmeIndex = 0; // Croche
        else if (rythme === 2) rythmeIndex = 1; // Noire
        
        // 🎯 METTRE À JOUR L'INDEX SANS RECRÉER LE HTML
        RythmSolf.arrIndex = rythmeIndex;
        
        // 🎯 NE PAS APPELER creeHtml() - juste mettre à jour l'affichage
        if (typeof RythmSolf.show === 'function') {
          RythmSolf.show();
          
          // 🎯 AJOUTER L'ANIMATION DU SOLFÈGE (logique d'exo)
          if (typeof RythmSolf.positionnePointeur === 'function') {
            RythmSolf.positionnePointeur(rythmeIndex);
            console.log(`🎵 Solfège animé vers la position ${rythmeIndex}`);
          }
        }
        
        console.log(`✅ Solfège mis à jour avec le rythme ${rythmeIndex} (${this.getNomRythme(rythme)})`);
      } else {
        console.warn('⚠️ RythmSolf non défini');
      }
      
      console.log('🔍 [METTRE_A_JOUR_SOLFAGE] Fin de la mise à jour du solfège');
      
    } catch (error) {
      console.warn('⚠️ Erreur lors de la mise à jour du solfège:', error);
    }
  },
  
  /**
   * 🎹 Joue un accord au piano
   */
  jouerAccord(accord) {
    try {
      console.log('🔍 [JOUER_ACCORD] Début de la lecture de l\'accord');
      
      const fondamentale = accord.fdtal;
      const modeIndex = accord.numMode;
      
      console.log(`🎹 Accord: ${fondamentale}${Partoche.typeAcc_arr[modeIndex].mode}`);
      
      if (Partoche.typeAcc_arr && Partoche.typeAcc_arr[modeIndex]) {
        const notesAccord = Partoche.typeAcc_arr[modeIndex].notes_arr;
        const hauteurAcc = [];
        
        if (typeof Manche !== 'undefined' && Manche.nomNotesDiese_arr) {
          for (let j = 0; j < notesAccord.length; j++) {
            const noteIndex = Manche.nomNotesDiese_arr.indexOf(notesAccord[j]);
            if (noteIndex >= 0) {
              const fondamentaleIndex = Manche.nomNotesDiese_arr.indexOf(fondamentale);
              const transposition = fondamentaleIndex - 0;
              // 🎯 OCTAVE PLUS HAUTE : +48 pour piano (2 octaves plus haut)
              hauteurAcc.push(noteIndex + transposition + 48);
            }
          }
          
          // Jouer l'accord au piano
          if (typeof AMP !== 'undefined' && typeof AMP.joueUnAccord_P === 'function') {
            AMP.joueUnAccord_P(hauteurAcc, 2.0);
            console.log(`✅ Accord ${fondamentale}${Partoche.typeAcc_arr[modeIndex].mode} joué au piano (octave +2)`);
          } else {
            console.warn('⚠️ AMP.joueUnAccord_P non disponible');
          }
        } else {
          console.warn('⚠️ Manche.nomNotesDiese_arr non disponible');
        }
      } else {
        console.warn('⚠️ Partoche.typeAcc_arr[modeIndex] non disponible');
      }
      
      console.log('🔍 [JOUER_ACCORD] Fin de la lecture de l\'accord');
      
    } catch (error) {
      console.warn('⚠️ Erreur lors de la lecture de l\'accord:', error);
    }
  },
  
  /**
   * 💡 Allume le bouton de l'accord actuel
   */
  allumerBoutonAccord(accordIndex) {
    try {
      console.log('🔍 [ALLUMER_BOUTON] Début de l\'allumage du bouton accord');
      
      // 🎯 RESTAURER LA LOGIQUE QUI MARCHAIT
      // Éteindre tous les boutons
      document.querySelectorAll('.partoche-accord-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.classList.add('inactive');
      });
      
      // Allumer le bouton actuel
      const boutonActuel = document.querySelector(`#partoche_${accordIndex}`);
      if (boutonActuel) {
        boutonActuel.classList.remove('inactive');
        boutonActuel.classList.add('active');
        console.log(`💡 Bouton accord ${accordIndex + 1} allumé`);
      } else {
        console.warn(`⚠️ Bouton #partoche_${accordIndex} non trouvé`);
      }
      
      console.log('🔍 [ALLUMER_BOUTON] Fin de l\'allumage du bouton accord');
      
    } catch (error) {
      console.warn('⚠️ Erreur lors de l\'allumage du bouton:', error);
    }
  },
  
  /**
   * ➡️ Passe à l'accord suivant
   */
  prochainAccord() {
    console.log('🔍 [PROCHAIN_ACCORD] Début de prochainAccord');
    
    if (!this.isPratiqueActive) {
      console.warn('⚠️ Mode pratique non actif, impossible de passer à l\'accord suivant');
      return;
    }
    
    this.currentAccordIndex++;
    
    if (this.currentAccordIndex >= this.tableauAccords.length) {
      this.currentAccordIndex = 0;
      console.log('🔄 Retour au début du tableau d\'accords - boucle infinie');
    }
    
    this.demarrerBoucleAccords();
    
    console.log('🔍 [PROCHAIN_ACCORD] Fin de prochainAccord');
  },
  
  /**
   * 🛑 Arrête le mode pratique
   */
  stop() {
    console.log('🔍 [STOP] Début de l\'arrêt du mode pratique');
    console.log('🛑 MODE PRATIQUE - Arrêt demandé');
    
    this.isPratiqueActive = false;
    this.isPratiqueEnPause = false;
    this.isPratiqueStopped = true; // 🎯 Marquer comme arrêtée
    if (window.Batterie && typeof Batterie.surArret === 'function') Batterie.surArret();
    
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.annulerPreview();
      this.timerId = null;
      console.log('🔍 [STOP] Timer arrêté');
    }
    
    // Arrêter aussi le timer du décompte
    if (this.timerDecompteId) {
      clearInterval(this.timerDecompteId);
      this.timerDecompteId = null;
      console.log('🔍 [STOP] Timer décompte arrêté');
    }
    
    // 🎯 QUITTER LA BARRE PRATIQUE
    // Retour + play/stop restent visibles, tous les autres éléments de #topExo
    // (solfège, accord joué, doigté, score, note) réapparaissent.
    this.retirerModePratiqueVisuel();
    console.log('🔍 [STOP] Barre #topExo restaurée pour les autres modes');
    
    // 🎯 RESTAURER L'INTERFACE JOUEEXO
    // Restaurer les éléments masqués
    const elementsARestaurer = [
      '#cadreAffScore_div',
      '#affGrosseNotejouee_sec',
      '#ridoRightBox'
    ];
    
    elementsARestaurer.forEach(selector => {
      const element = document.querySelector(selector);
      if (element) {
        element.style.display = '';
        console.log(`🎯 ${selector} restauré`);
      } else {
        console.warn(`⚠️ Élément ${selector} non trouvé pour restauration`);
      }
    });
    
    // Restaurer Ihm_score
    if (typeof Ihm_score !== 'undefined' && typeof Ihm_score.show === 'function') {
      Ihm_score.show();
      console.log('🎯 Ihm_score restauré');
    } else {
      console.warn('⚠️ Ihm_score.show non disponible pour restauration');
    }
    
    // 🎯 Restaurer les fonctions JoueExo interceptées
    this.restaurerJoueExo();
    
          // 🎯 RESTAURER LE BOUTON RETOUR
      const boutonRetour = document.querySelector('.btn_fermeSeq.arrow.btnDel.cliclic.nav-close-btn');
      if (boutonRetour) {
        boutonRetour.style.display = '';
        boutonRetour.style.visibility = 'visible';
        boutonRetour.style.opacity = '1';
        
        // 🎯 RESTAURER la fonction onclick originale
        if (boutonRetour._originalOnClick) {
          boutonRetour.onclick = boutonRetour._originalOnClick;
          delete boutonRetour._originalOnClick;
          console.log('🎯 Fonction onclick originale du bouton retour restaurée');
        }
        
        console.log('🎯 Bouton retour restauré');
      }
    
    // 🎯 RÉACTIVER LA DÉTECTION DES NOTES
    if (typeof exerciseNoteDetection !== 'undefined') {
      exerciseNoteDetection.isActive = true;
      console.log('🎤 Détection des notes réactivée');
    }
    
    console.log('✅ Mode pratique arrêté et interface joueExo restaurée');
    console.log('🔍 [STOP] Fin de l\'arrêt du mode pratique');
  },

  /**
   * ⏸️ Pause le mode pratique
   */
  pause() {
    if (window.PratiqueControls && typeof PratiqueControls.setActiveHit === 'function') {
      PratiqueControls.setActiveHit(-1);
    }
    console.log('🔍 [PAUSE] Début de la pause du mode pratique');
    this.isPratiqueEnPause = true; // 🎯 CORRECTION : Utiliser isPratiqueEnPause
    if (window.Batterie && typeof Batterie.surArret === 'function') Batterie.surArret();
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.annulerPreview();
      this.timerId = null;
      console.log('🔍 [PAUSE] Timer arrêté');
    }
    
    // 🎯 NE PAS MASQUER les boutons en pause
    // Les boutons restent visibles pour permettre la reprise
    console.log('🔍 [PAUSE] Boutons d\'accords conservés en pause');
    
    console.log('⏸️ MODE PRATIQUE - Pause demandée');
    console.log('🔍 [PAUSE] Fin de la pause du mode pratique');
  },

  /**
   * 🚀 Reprend le mode pratique
   */
  resume() {
    console.log('🔍 [RESUME] Début de la reprise du mode pratique');
    this.isPratiqueEnPause = false; // 🎯 CORRECTION : Utiliser isPratiqueEnPause
    if (window.Batterie && typeof Batterie.surDepart === 'function') Batterie.surDepart();
    
    // 🎯 RÉAFFICHER la barre pratique intégrée à #topExo
    this.activerModePratiqueVisuel();
    console.log('🔍 [RESUME] Barre pratique #topExo réaffichée');
    
    if (this.partoche.length > 0) {
      this.demarrerBoucleAccords();
      console.log('🎯 Mode pratique repris');
    } else {
      console.warn('⚠️ Aucune partoche disponible pour reprendre le mode pratique.');
    }
    console.log('🔍 [RESUME] Fin de la reprise du mode pratique');
  },

  /**
   * 🎯 Masque la barre pratique et restaure les autres éléments de #topExo
   */
  masquerPartout() {
    this.retirerModePratiqueVisuel();
    console.log('🎯 Barre pratique retirée de #topExo');
  },

  /**
   * 🔧 Restaure les fonctions JoueExo interceptées
   */
  restaurerJoueExo() {
    console.log('🔧 [RESTAURATION] Début de la restauration des fonctions JoueExo');
    
    // 🎯 FORCER LA DÉSACTIVATION DU MODE PRATIQUE
    this.isPratiqueActive = false;
    this.isPratiqueEnPause = false;
    console.log('✅ Mode pratique forcé à false');
    
    // Restaurer les fonctions originales de JoueExo
    if (typeof JoueExo !== 'undefined') {
      if (JoueExo._originalGenerationArray) {
        JoueExo.generationArray = JoueExo._originalGenerationArray;
        console.log('✅ Fonction JoueExo.generationArray restaurée');
      }
      if (JoueExo._originalStart) {
        JoueExo.start = JoueExo._originalStart;
        console.log('✅ Fonction JoueExo.start restaurée');
      }
    }
    
    // Restaurer le timer métronome
    if (typeof Ihm_exos !== 'undefined' && Ihm_exos._originalTimer) {
      Ihm_exos.timer = Ihm_exos._originalTimer;
      console.log('✅ Timer métronome restauré');
    }
    
    // 🎯 RESTAURER IHM_GLOB.PLAYCLICK
    if (typeof Ihm_glob !== 'undefined' && Ihm_glob._originalPlayClick) {
      Ihm_glob.playClick = Ihm_glob._originalPlayClick;
      console.log('✅ Ihm_glob.playClick restauré');
    }
    
    // 🎯 RESTAURER LE BOUTON PLAY/STOP
    this.restaurerBoutonPlayStop();
    
    // 🎯 RESTAURER LA FLÈCHE ET LES ANIMATIONS
    this.restaurerFlecheEtAnimations();
    
    // 🎯 RÉINITIALISER LE DÉCOMPTE
    this.reinitialiserDecompte();
    
    console.log('🔧 [RESTAURATION] Restauration des fonctions JoueExo terminée');
  },

  /**
   * 🎯 Restaure le bouton play/stop après sortie du mode pratique
   */
  restaurerBoutonPlayStop() {
    console.log('🎯 [RESTAURATION] Début de la restauration du bouton play/stop');
    
    const boutonPlayStop = document.querySelector('.nav-play-control');
    if (boutonPlayStop && boutonPlayStop._originalOnClick) {
      // Restaurer la fonction onclick originale
      boutonPlayStop.onclick = boutonPlayStop._originalOnClick;
      delete boutonPlayStop._originalOnClick;
      console.log('✅ Bouton play/stop restauré avec sa fonction originale');
    } else if (boutonPlayStop) {
      console.log('⚠️ Bouton play/stop trouvé mais pas de fonction originale sauvegardée');
    } else {
      console.warn('⚠️ Bouton .nav-play-control non trouvé pour restauration');
    }
    
    console.log('🎯 [RESTAURATION] Restauration du bouton play/stop terminée');
  },

  /**
   * 🎯 Restaure la flèche et les animations après sortie du mode pratique
   */
  restaurerFlecheEtAnimations() {
    console.log('🎯 [RESTAURATION] Début de la restauration de la flèche et animations');
    
    // Restaurer la flèche principale
    const flecheCercleCan = document.querySelector('.flecheCercleCan');
    if (flecheCercleCan) {
      flecheCercleCan.style.display = '';
      flecheCercleCan.style.visibility = '';
      flecheCercleCan.style.opacity = '';
      console.log('✅ Flèche .flecheCercleCan restaurée');
    }
    
    // Le cercle tournant ne doit pas rester planté sur le manche après la pratique
    this.masquerCercleFondamentale();
    
    // Restaurer tous les éléments de flèche (SAUF le bouton retour qui doit rester visible)
    const toutesFleches = document.querySelectorAll('[class*="fleche"], [class*="arrow"]');
    toutesFleches.forEach(fleche => {
      // 🚫 NE PAS RESTAURER le bouton retour (il doit rester visible)
      if (!fleche.classList.contains('nav-close-btn')) {
        fleche.style.display = '';
        fleche.style.visibility = '';
        fleche.style.opacity = '';
      }
    });
    console.log(`✅ ${toutesFleches.length} éléments de flèche restaurés (bouton retour préservé)`);
    
    console.log('🎯 [RESTAURATION] Restauration de la flèche et animations terminée');
  },

  /**
   * 🔄 Réinitialise le décompte après sortie du mode pratique
   */
  reinitialiserDecompte() {
    console.log('🔄 [RESTAURATION] Début de la réinitialisation du décompte');
    
    // 🎯 ARRÊTER TOUS LES TIMERS DE DÉCOMPTE
    // Arrêter le timer du mode pratique s'il existe
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.annulerPreview();
      this.timerId = null;
      console.log('✅ Timer du mode pratique arrêté');
    }
    
    // Arrêter le timer du décompte s'il existe
    if (this.timerDecompteId) {
      clearInterval(this.timerDecompteId);
      this.timerDecompteId = null;
      console.log('✅ Timer du décompte arrêté');
    }
    
    // Réinitialiser l'état du décompte
    if (typeof Decompte !== 'undefined') {
      if (typeof Decompte.reset === 'function') {
        Decompte.reset();
        console.log('✅ Décompte réinitialisé (pos=0, countdownValue=4)');
      } else {
        // Fallback : réinitialiser manuellement
        Decompte.pos = 0;
        Decompte.countdownValue = 4;
        console.log('✅ Décompte réinitialisé manuellement (pos=0, countdownValue=4)');
      }
      
      // Masquer le modal de décompte s'il est visible
      const modalDecompte = document.querySelector('.modalDecompte4');
      if (modalDecompte) {
        modalDecompte.style.display = 'none';
        console.log('✅ Modal de décompte masqué');
      }
    } else {
      console.warn('⚠️ Decompte non disponible pour réinitialisation');
    }
    
    console.log('🔄 [RESTAURATION] Réinitialisation du décompte terminée');
  },

  /**
   * 🚪 Sortie complète du mode pratique (vers accueil)
   */
  sortirPratique() {
    console.log('🚪 Sortie complète du mode pratique vers l\'accueil');
    
    // 🎯 Arrêter complètement la pratique
    this.isPratiqueActive = false;
    this.isPratiqueEnPause = false;
    this.isPratiqueStopped = true; // 🎯 Marquer comme arrêtée
    if (window.Batterie && typeof Batterie.surArret === 'function') Batterie.surArret();

    if (this.timerId) {
      clearTimeout(this.timerId);
      this.annulerPreview();
      this.timerId = null;
    }
    if (this.timerDecompteId) {
      clearInterval(this.timerDecompteId);
      this.timerDecompteId = null;
    }
    
    // 🎯 Masquer les boutons d'accords
    this.masquerPartout();
    
    // 🎯 Restaurer les fonctions JoueExo interceptées
    this.restaurerJoueExo();
    
    // 🎯 Restaurer l'interface joueExo
    if (typeof Ihm_glob !== 'undefined' && typeof Ihm_glob.showExoArpege === 'function') {
      Ihm_glob.showExoArpege();
      console.log('🎯 Interface joueExo restaurée');
    }
    
    console.log('✅ Sortie du mode pratique terminée');
  },

  /**
   * 🚀 Lance l'exercice pratique complet (décompte + accords)
   */
  lancerExercicePratique() {
    console.log('🔍 [LANCER_EXERCICE] Début du lancement de l\'exercice pratique');
    
    // 🎯 CORRECTION : Vérifier qu'aucune pratique n'est déjà en cours
    if (this.timerId) {
      console.warn('⚠️ Une pratique est déjà en cours, impossible d\'en lancer une nouvelle');
      return;
    }
    
    if (!this.isPratiqueActive) {
      console.warn('⚠️ Mode pratique non actif, impossible de lancer l\'exercice');
      return;
    }
    
    // 🎯 CORRECTION : Réinitialiser l'état de pause
    this.isPratiqueEnPause = false;
    if (window.Batterie && typeof Batterie.surDepart === 'function') Batterie.surDepart();
    
    // 🎯 LANCER LE DÉCOMPTE
    if (typeof Decompte !== 'undefined' && typeof Decompte.start === 'function') {
      console.log('🔍 [LANCER_EXERCICE] Lancement du décompte');
      
      // 🎯 CORRECTION : Réinitialiser le décompte
      if (typeof Decompte.reset === 'function') {
        Decompte.reset();
        console.log('✅ Décompte réinitialisé');
      }
      
      // 🎯 CORRECTION : Ne pas lancer Decompte.start() immédiatement
      // Le décompte démarrera avec le premier appel de Decompte.go()
      
      // 🎯 CORRECTION : DÉMARRER LE TIMER DU DÉCOMPTE (manquant !)
      this.timerDecompteId = setInterval(() => {
        if (typeof Decompte !== 'undefined' && typeof Decompte.go === 'function') {
          Decompte.go();
          
          // 🎯 CORRECTION : Vérifier si le décompte est terminé et lancer les accords
          if (Decompte.pos === 1000) {
            console.log('🎯 Décompte terminé, lancement des accords via timer');
            clearInterval(this.timerDecompteId);
            this.timerDecompteId = null;
            
            // Lancer les accords après le décompte
            if (this.isPratiqueActive) {
              this.demarrerLectureAccords();
            }
          }
        } else {
          console.warn('⚠️ Decompte.go non disponible, arrêt du timer');
          clearInterval(this.timerDecompteId);
          this.timerDecompteId = null;
        }
      }, 1000); // 1 seconde entre chaque chiffre
      
      console.log('✅ Timer du décompte démarré');
      
    } else {
      console.warn('⚠️ Décompte non disponible, lancement direct des accords');
      // Si pas de décompte, lancer directement les accords après un délai
      setTimeout(() => {
        console.log('🎯 Lancement direct des accords (décompte non disponible)');
        this.demarrerLectureAccords();
      }, 1000); // Délai d'1 seconde pour simuler le décompte
    }
    
    console.log('🔍 [LANCER_EXERCICE] Fin du lancement de l\'exercice pratique');
  },
  
  /**
   * 🎯 Change l'icône du bouton play/stop
   */
  changerIconeBouton(bouton, type) {
    try {
      const img = bouton.querySelector('img');
      if (img) {
        if (type === 'stop') {
          img.src = 'img/icone/stop.svg';
          console.log('✅ Icône changée vers STOP');
        } else if (type === 'play') {
          img.src = 'img/icone/play.svg';
          console.log('✅ Icône changée vers PLAY');
        }
      } else {
        console.warn('⚠️ Image non trouvée dans le bouton');
      }
    } catch (error) {
      console.warn('⚠️ Erreur lors du changement d\'icône:', error);
    }
  }
};

// Exporter pour utilisation globale
if (typeof window !== 'undefined') {
  window.JouePratique = JouePratique;
}
