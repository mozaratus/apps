function Ihm_listeExo() { }

Ihm_listeExo.maxExoPL = 4;
Ihm_listeExo.leDivListe = null;
Ihm_listeExo.leDivExoCadre = {};
Ihm_listeExo.timerCercleStart = 0;
Ihm_listeExo.bhAvc = "";
Ihm_listeExo.bhAvc_arr = [];
Ihm_listeExo.niveauEtPb_txt = "";

// 🧪 TEMPORAIRE (TESTS) — Force des exercices à afficher tous leurs niveaux
// comme actifs (cliclic actifBtn), même si la progression n'est pas débloquée.
// L'exercice 0 = "Maj" (les 4 étapes 0, 1, 2, 3).
// Pour revenir au comportement normal : laisser le tableau vide [].
// Pour tester d'autres exercices : [0, 1, 2, 3].
Ihm_listeExo.tempForceActifs_numExo = [0];

/**
 * 🧪 Indique si l'exercice doit être forcé actif pour les tests.
 */
Ihm_listeExo.isTempForceActif = function (numExo) {
  return Array.isArray(Ihm_listeExo.tempForceActifs_numExo)
    && Ihm_listeExo.tempForceActifs_numExo.indexOf(Number(numExo)) !== -1;
};

// l'exo séléectionné dans la slite
Ihm_listeExo.numL = -1;

Ihm_listeExo.nivPassage_arr = ["100", "100", "100", "100", "100"];
//                             0              1              2           3             4                
Ihm_listeExo.iconesNiv_arr = ["landeau.svg", "enfants.svg", "ados.svg", "adulte.svg", "hero.svg",];
Ihm_listeExo.pathImgNiveau = "img/icone/niveau/";

// { "prct": 0, "niv": 0 }
Ihm_listeExo.niveauEtPb_arr = [];

Ihm_listeExo.valMiniPassage = Ihm_listeExo.nivPassage_arr[0];

// Système d'optimisation pour éviter les régénérations multiples
Ihm_listeExo.lastGeneratedContent = '';
Ihm_listeExo.generationInProgress = false;
Ihm_listeExo.pendingGeneration = false;
Ihm_listeExo.generationDebounceTimer = null;

// ================================
// Tolérance d'erreurs configurable
// ================================
Ihm_listeExo.errorTolerance = {
  // défaut: 2 erreurs autorisées (réussite si fautes <= 2)
  defaultMaxFaults: 2,
  // Par niveau de difficulté (index = JoueExo.niveau). Si absent → defaultMaxFaults
  byLevel: {
    0: 3,
    1: 2,
    2: 1,
    3: 3
  },
  // Par exercice (clé exo), éventuellement avec déclinaisons par niveau
  // ex: { 1: { defaultMaxFaults: 1, byLevel: { 0:1, 1:2 } } }
  byExercise: {}
};

/**
 * Retourne le nombre maximal de fautes autorisées pour valider
 * en fonction de l'exercice et du niveau.
 */
Ihm_listeExo.getMaxFaults = function (numExo, niveau) {
  // priorité: config par exercice + niveau
  const exoCfg = Ihm_listeExo.errorTolerance.byExercise[numExo];
  if (exoCfg) {
    if (exoCfg.byLevel && typeof exoCfg.byLevel[niveau] === 'number') {
      return exoCfg.byLevel[niveau];
    }
    if (typeof exoCfg.defaultMaxFaults === 'number') {
      return exoCfg.defaultMaxFaults;
    }
  }
  // ensuite: config par niveau globale
  if (Ihm_listeExo.errorTolerance.byLevel && typeof Ihm_listeExo.errorTolerance.byLevel[niveau] === 'number') {
    return Ihm_listeExo.errorTolerance.byLevel[niveau];
  }
  // défaut global
  return Ihm_listeExo.errorTolerance.defaultMaxFaults;
};

// Utilitaires d'API pour ajuster dynamiquement
Ihm_listeExo.setDefaultErrorTolerance = function (maxFaults) {
  if (typeof maxFaults === 'number' && maxFaults >= 0) {
    Ihm_listeExo.errorTolerance.defaultMaxFaults = maxFaults;
  }
};

Ihm_listeExo.setLevelErrorTolerance = function (niveau, maxFaults) {
  if (!Ihm_listeExo.errorTolerance.byLevel) Ihm_listeExo.errorTolerance.byLevel = {};
  if (typeof niveau === 'number' && typeof maxFaults === 'number' && maxFaults >= 0) {
    Ihm_listeExo.errorTolerance.byLevel[niveau] = maxFaults;
  }
};

Ihm_listeExo.setExerciseErrorTolerance = function (numExo, config) {
  if (!Ihm_listeExo.errorTolerance.byExercise) Ihm_listeExo.errorTolerance.byExercise = {};
  if (typeof numExo === 'number' && config && typeof config === 'object') {
    Ihm_listeExo.errorTolerance.byExercise[numExo] = config;
  }
};

/**
 * 
 */
Ihm_listeExo.init = function () {
  // CORRECTION : Récupérer la progression depuis localStorage
  Ihm_listeExo.loadProgressFromLocalStorage();
  
  // Initialisation pour chaque exo, 4 niveaux chacun
  var numL = 0;
  for (let num_Exo = 0; num_Exo < JoueExo.exoS.length; num_Exo++) {
    for (let numDiff = 0, max = Ihm_listeExo.maxExoPL; numDiff < max; numDiff++) {
      if (!Ihm_listeExo.niveauEtPb_arr[numL]) {
        Ihm_listeExo.niveauEtPb_arr[numL] = { "prct": 0, "niv": 0 };
      }
      // SUPPRIMÉ: Déblocage automatique du premier bouton qui causait le lancement automatique
      // if (numDiff === 0) {
      //   Ihm_listeExo.niveauEtPb_arr[numL].prct = 1;
      // }
      numL++;
    }
  }
  // Log de contrôle
  console.log('[DEBUG][init] niveauEtPb_arr après init:', JSON.stringify(Ihm_listeExo.niveauEtPb_arr));

  //  LogManager.debug("niveauEtPb_arr : " + visuArr(Ihm_listeExo.niveauEtPb_arr));
  
  // NOTE: Pour activer manuellement le premier exercice, utilisez :
  // Ihm_listeExo.activateFirstExercise();
  
  // Activer automatiquement le premier exercice pour permettre l'utilisation
  setTimeout(() => {
    Ihm_listeExo.activateFirstExercise();
    
    // CORRECTION : S'assurer que les états sont synchronisés après activation
    setTimeout(() => {
      Ihm_listeExo.updateButtonStates();
      LogManager.debug('✅ Premier exercice activé et états synchronisés');
      
      // DEBUG : Vérifier et corriger l'état des boutons
      setTimeout(() => {
        Ihm_listeExo.debugButtonStates();
      }, 100);
    }, 50);
  }, 100);

}

/** ************************************************************************
 * Récupération de l'état d'avancement de l'utilisateur
 * Et affichage des exos dispo,
 * Fait et à faire.
 */
Ihm_listeExo.genereHTML = function (force = false) {
  // Système de débounce pour éviter les régénérations multiples
  if (Ihm_listeExo.generationInProgress) {
    Ihm_listeExo.pendingGeneration = true;
    LogManager.debug('🔄 Régénération en cours, mise en attente...');
    return;
  }

  // Annuler le timer de débounce précédent
  if (Ihm_listeExo.generationDebounceTimer) {
    clearTimeout(Ihm_listeExo.generationDebounceTimer);
  }

  // Utiliser un débounce de 100ms pour regrouper les appels multiples
  Ihm_listeExo.generationDebounceTimer = setTimeout(() => {
    Ihm_listeExo._generateHTMLInternal(force);
  }, 100);
}

/**
 * Fonction interne de génération HTML avec optimisations
 */

Ihm_listeExo._generateHTMLInternal = function (force = false) {
  // LOG STRUCTURE JoueExo.exoS
  console.log('[DEBUG] JoueExo.exoS:', JoueExo.exoS);
  if (JoueExo.exoS && Array.isArray(JoueExo.exoS)) {
    for (let i = 0; i < JoueExo.exoS.length; i++) {
      console.log(`[DEBUG] exoS[${i}]`, JoueExo.exoS[i]);
    }
  }
  // Log sur la taille de niveauEtPb_arr
  if (Ihm_listeExo.niveauEtPb_arr.length !== JoueExo.exoS.length * Ihm_listeExo.maxExoPL) {
    console.warn('[WARN] niveauEtPb_arr taille inattendue:', Ihm_listeExo.niveauEtPb_arr.length, 'attendu:', JoueExo.exoS.length * Ihm_listeExo.maxExoPL);
  }
  // Sécurité : vérifier que JoueExo.exoS est bien initialisé et contient au moins 1 élément
  if (!JoueExo.exoS || !Array.isArray(JoueExo.exoS) || JoueExo.exoS.length <= 0) {
    // Si la liste n'est pas prête, on retente après un court délai (sécurisation du chargement)
    if (!Ihm_listeExo._retryCount) Ihm_listeExo._retryCount = 0;
    if (Ihm_listeExo._retryCount < 10) {
      Ihm_listeExo._retryCount++;
      LogManager.debug('⏳ JoueExo.exoS non prêt, tentative ' + Ihm_listeExo._retryCount + ' dans 100ms...');
      setTimeout(() => Ihm_listeExo._generateHTMLInternal(force), 100);
    } else {
      console.error('❌ ERREUR : JoueExo.exoS non initialisé ou vide après plusieurs tentatives. Vérifiez l\'ordre de chargement des scripts.');
      LogManager.debug('❌ ERREUR : JoueExo.exoS non initialisé ou vide après plusieurs tentatives.');
      Ihm_listeExo._retryCount = 0;
    }
    Ihm_listeExo.generationInProgress = false;
    return;
  }
  Ihm_listeExo._retryCount = 0;

  if (Ihm_listeExo.generationInProgress && !force) {
    LogManager.debug('🔄 Génération déjà en cours, ignorée');
    return;
  }

  Ihm_listeExo.generationInProgress = true;
  LogManager.debug('🎨 Début de la génération HTML...');

  //  récup cookies pour cadenas
  // Initialiser niveauEtPb_arr si nécessaire - CORRECTION SYNTAXE APPLIQUÉE
  if (!Ihm_listeExo.niveauEtPb_arr || Ihm_listeExo.niveauEtPb_arr.length === 0) {
    console.log('🔄 Initialisation de niveauEtPb_arr...');
    Ihm_listeExo.creeBhAvcPBar();
  }

  // Ne pas réinitialiser niveauEtPb_arr ici : il est géré par creeBhAvcPBar
  // Si jamais il manque des éléments (cas extrême), on complète à la volée :
  let nbExosReels = JoueExo.exoS.length;
  let tailleAttendue = nbExosReels * Ihm_listeExo.maxExoPL;
  if (Ihm_listeExo.niveauEtPb_arr.length < tailleAttendue) {
    for (let i = Ihm_listeExo.niveauEtPb_arr.length; i < tailleAttendue; i++) {
      Ihm_listeExo.niveauEtPb_arr[i] = { prct: 0, niv: 0 };
    }
    console.warn('[WARN] niveauEtPb_arr complété à', tailleAttendue, 'éléments');
  }

  var html = "";
  var numTotExo = 0;
  html += "<div class='exo_cadre'>";
  var uniCode = "";
  var numExo = 0;
  // plus de numL global, calcul direct à chaque bouton

  // Vérifier si le contenu a changé pour éviter les réinitialisations inutiles
  var currentContent = Ihm_listeExo.leDivListe ? Ihm_listeExo.leDivListe.innerHTML : '';
  var newContent = '';
  // Générer un cadre pour chaque exo
  for (let num_Exo = 0; num_Exo < JoueExo.exoS.length; num_Exo++) {
    var exoObj = JoueExo.exoS[num_Exo];
    // LOG STRUCTURE de chaque exoObj
    console.log(`[DEBUG] exoObj[${num_Exo}]`, exoObj);
    // Sécurisation et fallback
    let exoValide = exoObj && typeof exoObj === 'object';
    let newUnicode = '';
    let exoNom = '';
    let lbl = "";
    if (exoValide && typeof exoObj.typeExo !== 'undefined' && JoueExo.typeExo_arr && JoueExo.typeExo_arr[exoObj.typeExo]) {
      newUnicode = JoueExo.typeExo_arr[exoObj.typeExo].unicode;
      lbl = JoueExo.typeExo_arr[exoObj.typeExo].lbl;

    } else {
      newUnicode = '[?]';
      if (!exoValide) {
        console.warn('[WARN] Exo mal formé à l\'index', num_Exo, exoObj);
      } else {
        console.warn('[WARN] typeExo absent ou invalide pour exo', num_Exo, exoObj);
      }
    }
    if (exoValide && typeof exoObj.nom !== 'undefined') {
      exoNom = JoueExo.nomTraduit ? JoueExo.nomTraduit(exoObj.nom) : exoObj.nom;
    } else {
      exoNom = '[Exo invalide]';
      if (exoValide) {
        console.warn('[WARN] nom absent pour exo', num_Exo, exoObj);
      }
    }
    const plainExerciseName = typeof exoNom === 'string' && !exoNom.trim().startsWith('<')
      ? exoNom.trim()
      : '';
    const labelParts = plainExerciseName ? plainExerciseName.split(/\s+/) : [];
    const labelHasDetail = labelParts.length > 1;
    const labelMain = labelParts[0] || '';
    const labelDetail = labelParts.slice(1).join(' ');
    let compactLabelDetail = labelDetail;
    const nomCourt = (exoValide && JoueExo.nomCourt) ? JoueExo.nomCourt(exoObj.nom) : null;
    if (nomCourt) {
      compactLabelDetail = nomCourt;
    }
    const escapeLabelHtml = value => String(value).replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character]);
    const exoNomHtml = labelHasDetail
      ? "<span class='exo-label-name'>" + escapeLabelHtml(labelMain) + "</span> <small class='exo-label-detail' title='" + escapeLabelHtml(labelDetail) + "' aria-label='" + escapeLabelHtml(labelDetail) + "'>" + escapeLabelHtml(compactLabelDetail) + "</small>"
      : exoNom;
    const normalizedExerciseName = plainExerciseName.toLowerCase();
    let labelColorClass = 'exo-label--neutral';
    if (exoObj?.typeExo === 0 || exoObj?.typeExo === 2) {
      labelColorClass = 'exo-label--technique';
    } else if (exoObj?.typeExo === 1) {
      if (/^m7\/5b$/i.test(plainExerciseName)) {
        labelColorClass = 'exo-label--harmonic-diminished';
      } else if (['7', '7M', 'M7'].includes(plainExerciseName)) {
        labelColorClass = 'exo-label--harmonic-seventh';
      } else if (/^(?:min|7m|m7)$/i.test(plainExerciseName) || /^[A-G][#b]?m$/.test(plainExerciseName)) {
        labelColorClass = 'exo-label--harmonic-minor';
      } else {
        labelColorClass = 'exo-label--harmonic-major';
      }
    } else if (exoObj?.typeExo === 3) {
      labelColorClass = 'exo-label--top';
    } else if (exoObj?.typeExo === 4) {
      if (normalizedExerciseName.includes('blues')) {
        labelColorClass = 'exo-label--scale-blues';
      } else if (normalizedExerciseName.includes('pentatonique')) {
        labelColorClass = normalizedExerciseName.includes('mineure')
          ? 'exo-label--scale-pentatonic-minor'
          : 'exo-label--scale-pentatonic-major';
      } else if (normalizedExerciseName.includes('mineure')) {
        labelColorClass = 'exo-label--scale-minor';
      } else {
        labelColorClass = 'exo-label--scale-major';
      }
    }
    const labelClasses = [labelColorClass, labelHasDetail ? 'exo-label-rich' : ''].filter(Boolean).join(' ');

    // titre
    if (uniCode !== newUnicode) {
      html += "<h3>" + newUnicode + "&nbsp;<span>"+lbl+"</span></h3>";
      uniCode = newUnicode;
    }

    html += "<div class='bossMiniCadre'" + (!exoValide ? " style='background:#fee;border:2px solid #c00;'" : "") + ">";
    html += "<div class='exo-header'>";
    const accessibleExerciseName = plainExerciseName
      || String(exoNom).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
      || `Exercice ${num_Exo + 1}`;
    html += "<label class='exo-name-launch " + labelClasses + "' data-num-exo='" + num_Exo + "' role='button' tabindex='0' aria-label='Lancer l’exercice : " + escapeLabelHtml(accessibleExerciseName) + "' title='Lancer le prochain niveau disponible'>" + exoNomHtml + "</label>";
    html += "<div class='miniCadre' >";
    html += "<canvas class='visuAcc_" + numTotExo + "' width='100' height='50'></canvas>";

    numTotExo++;
    numExo++;
    html += "</div>";
    html += "</div>";


    html += "<div class='SScadreExo'>";

    // Toujours générer 4 boutons par exo, même si l'exo est mal formé
    for (let numDiff = 0, max = Ihm_listeExo.maxExoPL; numDiff < max; numDiff++) {
      var numL = num_Exo * Ihm_listeExo.maxExoPL + numDiff;

      // Sécurisation : toujours générer 4 boutons, même si niveauEtPb_arr est trop court
      if (!Ihm_listeExo.niveauEtPb_arr[numL]) {
        Ihm_listeExo.niveauEtPb_arr[numL] = { prct: 0, niv: 0 };
        console.warn('[WARN] Correction auto: ajout niveauEtPb_arr[' + numL + ']');
      }
      var vPb = (typeof Ihm_listeExo.niveauEtPb_arr[numL].prct !== 'undefined') ? Ihm_listeExo.niveauEtPb_arr[numL].prct : 0;
      var vNiv = (typeof Ihm_listeExo.niveauEtPb_arr[numL].niv !== 'undefined') ? Ihm_listeExo.niveauEtPb_arr[numL].niv : 0;

      // 🧪 TESTS : exercice forcé actif quel que soit son niveau de progression
      const forceActifTest = Ihm_listeExo.isTempForceActif(num_Exo);

      html += "<div class='exo_todo numExDiff_" + num_Exo + "_" + numDiff;
      // Ajout des classes selon l'état - CORRECTION : Le premier bouton de chaque exercice est toujours actif
      if (vPb !== 0 || numDiff === 0 || forceActifTest) {
        html += " cliclic actifBtn";
      } else {
        html += " inActifBtn";
      }
      // SUPPRIMÉ: redim - plus nécessaire pour l'affichage
      // if (numDiff === max - 1 && vPb !== "0") {
      //   html += " redim";
      // }
      html += "'";
      html += " data-numExo='" + num_Exo + "' data-numDiff='" + numDiff + "' ";
      // Toujours visible (opacity:1) - Le premier bouton de chaque exercice a une couleur active
      const isActive = (vPb != 0 || numDiff === 0 || forceActifTest);
      html += " style='opacity:1; background-color:" + (isActive ? colorHSL(numDiff, max, 70, 50) : colorHSL(0, 0, 1, 50)) + ";' ";
      html += ">";

      // Afficher l'icône de niveau correspondant à la difficulté (toujours !)
      const isActiveForIcon = (vPb !== 0 || numDiff === 0 || forceActifTest);
      html += "<div class='exo_progressNiveau' style='position:relative;display:inline-block;";
      if (!isActiveForIcon) html += "filter:grayscale(1) opacity(0.5);";
      html += "'>";
      html += "<img src='" + Ihm_listeExo.pathImgNiveau + Ihm_listeExo.iconesNiv_arr[numDiff] + "' alt='' width='50' style='display:block;margin:0 auto;' />";
      if (!isActiveForIcon) {
        html += "<span class='lockOverlay'></span>";
      }
      html += "</div>";
      // Progress bar si actif
      if (vPb !== 0) {
        html += "<div class='exo_progress' style='height:" + vPb + "%'></div>";
      }
      if (numDiff === max - 1) {
        if (vPb !== 0 || numDiff === 0 || forceActifTest) {
          html += '<span class="sequ"><img src="img/icone/partoche.svg" alt="" /></span>';
        } else {
          // html += "&#128272;";
        }
      } else {
        if (vPb !== 0 || numDiff === 0 || forceActifTest) {
          html += '<span class="numTxt">' + (numDiff + 1) + '</span>';
        } else {
          // html += " &#128272;";
        }
      }
      html += "</div>";
    }


    html += "</div>";
    html += "</div>"; // Fermer le bossMiniCadre de cet exercice
  }
  // fin exo cadre
  html += "</div>";

  // Vérifier si le contenu a changé
  newContent = html;
  if (currentContent === newContent && !force) {
    LogManager.debug('🔄 Contenu identique - pas de régénération HTML');
    Ihm_listeExo.generationInProgress = false;
    return;
  }

  // Sauvegarder le contenu généré
  Ihm_listeExo.lastGeneratedContent = newContent;

  Ihm_listeExo.leDivListe = document.querySelector('#listeExos_div');
  if (!Ihm_listeExo.leDivListe) {
    LogManager.debug('⚠️ Élément #listeExos_div non trouvé - arrêt de genereHTML');
    Ihm_listeExo.generationInProgress = false;
    return;
  }
  
  // Ajouter le bouton de réglages en haut à gauche
  const escapeBrand = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const brandTitle = JoueExo.trTexte(['app', 'brandTitle']) || '';
  const settingsButton = `
    <div id="settingsButton" class="settings-button-inline" role="button" tabindex="0" aria-label="${escapeBrand(JoueExo.trTexte(['common', 'settings']) || '')}">
      <img class="settings-gear-icon" src="img/ui-icons/gearNoir.png" alt="" aria-hidden="true">
    </div>
  `;
  const appTitle = `
    <div class="app-brand-title" aria-label="${escapeBrand(brandTitle)}">${escapeBrand(brandTitle)}</div>
  `;
  
  // Ajouter le bouton au début du contenu
  const contentWithSettings = settingsButton + appTitle + html;
  Ihm_listeExo.leDivListe.innerHTML = contentWithSettings;
  
  // Ajouter l'événement de clic au bouton settings
  const settingsBtn = document.getElementById('settingsButton');
  console.log('🔍 Recherche du bouton settings:', settingsBtn);
  
  if (settingsBtn) {
    settingsBtn.addEventListener('click', () => {
      console.log('🎯 Clic sur bouton settings détecté !');
      
      // Essayer d'abord la fonction globale
      if (typeof openSettingsModal === 'function') {
        openSettingsModal();
        console.log('✅ openSettingsModal() appelé');
      } else if (window.ModalSettings && typeof window.ModalSettings.open === 'function') {
        window.ModalSettings.open();
        console.log('✅ ModalSettings.open() appelé');
      } else {
        console.log('🔧 Tentative d\'ouverture directe de la modale');
        const modal = document.getElementById('settingsModal');
        if (modal) {
          modal.style.display = 'block';
          console.log('✅ Modale ouverte directement');
        } else {
          console.error('❌ Modale settingsModal non trouvée');
        }
      }
    });
    console.log('✅ Événement de clic attaché au bouton settings');
    
    // Vérifier la visibilité du bouton
    const computedStyle = window.getComputedStyle(settingsBtn);
    console.log('👁️ État du bouton settings:');
    console.log('   - display:', computedStyle.display);
    console.log('   - visibility:', computedStyle.visibility);
    console.log('   - opacity:', computedStyle.opacity);
    console.log('   - position:', computedStyle.position);
    console.log('   - z-index:', computedStyle.zIndex);
    console.log('   - top:', computedStyle.top);
    console.log('   - left:', computedStyle.left);
    
  } else {
    console.error('❌ Problème avec le bouton settings:');
    console.error('   - settingsBtn:', settingsBtn);
    console.error('   - window.ModalSettings:', window.ModalSettings);
    console.error('   - openSettingsModal disponible:', typeof openSettingsModal === 'function');
  }
  
  // Ajouter les événements de clic aux boutons d'exercices
  const exerciseButtons = document.querySelectorAll('.exo_todo');
  exerciseButtons.forEach(button => {
    const numExo = parseInt(button.getAttribute('data-numExo'));
    const numDiff = parseInt(button.getAttribute('data-numDiff'));
    
    if (numExo !== null && numExo !== undefined && numDiff !== undefined) {
      button.addEventListener('click', () => {
        console.log(`🎯 Clic sur exercice ${numExo}.${numDiff}`);

        // Si micro inactif : ouvrir les paramètres sur l'onglet Diapason
        const micReady = !!(typeof AudioIN !== 'undefined' && AudioIN && AudioIN.audioActif_b && AudioIN.ok_b && AudioIN.analyserNode);
        if (!micReady) {
          console.log('🎤 Micro inactif - ouverture des paramètres (Diapason)');
          if (window.modalSettingsManager && typeof window.modalSettingsManager.openSettingsModal === 'function') {
            window.modalSettingsManager.openSettingsModal();
            window.modalSettingsManager.switchTab('diapa');
          } else if (typeof openSettingsModal === 'function') {
            openSettingsModal();
            if (typeof switchTab === 'function') switchTab('diapa');
          }
          return;
        }
        
        // Dernier niveau (étape pratique) : la toute première fois, on ouvre d'abord
        // les paramètres Audio en faisant clignoter le curseur des accords (piano).
        // Le clic suivant, une fois les paramètres fermés, ouvre la pratique.
        if (
          numDiff === Ihm_listeExo.maxExoPL - 1 &&
          typeof PratiqueIntro !== 'undefined' &&
          PratiqueIntro.shouldShow() &&
          PratiqueIntro.show()
        ) {
          return;
        }

        // Masquer la liste des exercices
        Ihm_listeExo.cacheDiv();
        
        // Afficher les éléments de l'interface d'exercice
        const exoElements = document.querySelectorAll('.pour_exoArpege_sec');
        exoElements.forEach(element => {
            element.style.display = 'block';
            element.style.visibility = 'visible';
        });
        console.log(`🎯 ${exoElements.length} éléments d'exercice affichés`);
        
        // Afficher aussi la section affGrosseNotejouee_sec
        const grosseNoteSec = document.querySelector('#affGrosseNotejouee_sec');
        if (grosseNoteSec) {
            grosseNoteSec.style.display = 'block';
            grosseNoteSec.style.visibility = 'visible';
        }
        
        // Afficher le bouton de retour à l'accueil
        const backButton = document.querySelector('.btn_fermeSeq');
        if (backButton) {
            backButton.style.display = 'block';
            backButton.style.visibility = 'visible';
        }
        
        // S'assurer que le manche est visible avec les classes CSS
        const mancheSec = document.querySelector('#manche_sec');
        if (mancheSec) {
            mancheSec.classList.add('manche-visible');
            mancheSec.removeAttribute('style');
            console.log('🎸 Manche forcé visible pour l\'exercice');
        }
        
        // Préparer et démarrer l'exercice
        Ihm_listeExo.prepareExo(numExo, numDiff); // numDiff est maintenant le niveau
      });
    }
  });

  const launchExerciseFromLabel = label => {
    // Si micro inactif : ouvrir les paramètres sur l'onglet Diapason
    const micReady = !!(typeof AudioIN !== 'undefined' && AudioIN && AudioIN.audioActif_b && AudioIN.ok_b && AudioIN.analyserNode);
    if (!micReady) {
      console.log('🎤 Micro inactif (label exo) - ouverture des paramètres (Diapason)');
      if (window.modalSettingsManager && typeof window.modalSettingsManager.openSettingsModal === 'function') {
        window.modalSettingsManager.openSettingsModal();
        window.modalSettingsManager.switchTab('diapa');
      } else if (typeof openSettingsModal === 'function') {
        openSettingsModal();
        if (typeof switchTab === 'function') switchTab('diapa');
      }
      return;
    }

    const exerciseCard = label.closest('.bossMiniCadre');
    const availableButtons = exerciseCard
      ? Array.from(exerciseCard.querySelectorAll('.exo_todo.actifBtn.cliclic'))
      : [];
    const nextButton = availableButtons.reduce((selected, button) => {
      const level = Number(button.getAttribute('data-numDiff'));
      const selectedLevel = selected ? Number(selected.getAttribute('data-numDiff')) : -1;
      return Number.isInteger(level) && level > selectedLevel ? button : selected;
    }, null);

    if (nextButton) {
      nextButton.click();
    } else {
      console.warn('Aucun niveau disponible pour cet exercice.');
    }
  };

  document.querySelectorAll('.exo-name-launch').forEach(label => {
    label.addEventListener('click', () => launchExerciseFromLabel(label));
    label.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        launchExerciseFromLabel(label);
      }
    });
  });
  
  // Pas d'appel à generationArray ici (il sera appelé au moment de prepareExo)
  
  // Mise à jour des miniCadres après génération du HTML
  if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.updateMiniCadres === 'function') {
    console.log('🖼️ Mise à jour des miniCadres au chargement de la page...');
    console.log('🔍 État avant updateMiniCadres:');
    console.log('  - Manche.nbCordes:', typeof Manche !== 'undefined' ? Manche.nbCordes : 'Manche non défini');
    console.log('  - Manche.nomInstrument:', typeof Manche !== 'undefined' ? Manche.nomInstrument : 'Manche non défini');
    Ihm_exo.updateMiniCadres();
  }
  //

  // Event
  // Les événements de clic sont maintenant gérés par le système de navigation simplifié
  // Pas besoin d'ajouter des événements ici
  console.log('🎯 Événements de clic gérés par le système de navigation simplifié');

  // Ihm_exo.creeCanvas(); // Déplacé avant l'insertion du HTML
  //
  Ihm_score.cadreCreeHTML(cadreAffScore_div);

  // animation affichage briques.
  window.setTimeout(() => {
    var arr = document.querySelectorAll('.exo_todo');
    var ii = 0;
    var tt = window.setInterval(() => {

      arr[ii].style.opacity = "1";
      // arr[ii].querySelector('.exo_progressCenter').style.bottom = Ihm_listeExo.valMiniPassage + "%";
      ii++;
      if (ii >= arr.length) {
        window.clearInterval(tt);
      }
    }, 100);
  }, 300);

  LogManager.debug('✅ Génération HTML terminée');
  Ihm_listeExo.generationInProgress = false;

  // CORRECTION : Synchroniser l'état des boutons après la génération HTML
  setTimeout(() => {
    Ihm_listeExo.updateButtonStates();
    LogManager.debug('✅ États des boutons synchronisés après génération HTML');
    
    // DEBUG : Vérifier l'état du premier bouton
    const firstButton = document.querySelector('.numExDiff_1_0');
    if (firstButton) {
      const hasCliclic = firstButton.classList.contains('cliclic');
      const hasActifBtn = firstButton.classList.contains('actifBtn');
      const hasInActifBtn = firstButton.classList.contains('inActifBtn');
      LogManager.debug(`🔍 Premier bouton (1.0): cliclic=${hasCliclic}, actifBtn=${hasActifBtn}, inActifBtn=${hasInActifBtn}`);
      
      // Forcer la correction si nécessaire
      if (hasActifBtn && !hasCliclic) {
        LogManager.debug('🔧 Correction forcée du premier bouton');
        firstButton.classList.add('cliclic');
      }
    }
  }, 10);

  // Traiter les régénérations en attente
  if (Ihm_listeExo.pendingGeneration) {
    Ihm_listeExo.pendingGeneration = false;
    LogManager.debug('🔄 Traitement de la régénération en attente...');
    setTimeout(() => {
      Ihm_listeExo.genereHTML();
    }, 50);
  }
}

//-------------------------------------
/**
 * click sur le bouton de l'interface. 
 * un exo...
 */
Ihm_listeExo.updateActiveExerciseTitle = function (numExo) {
  const title = document.getElementById('activeExerciseTitle');
  if (!title) return;

  const exercise = JoueExo.exoS?.[numExo];
  const category = JoueExo.typeExo_arr?.[exercise?.typeExo]?.lbl;
  const exerciseName = typeof exercise?.nom === 'string'
    ? (JoueExo.nomTraduit ? JoueExo.nomTraduit(exercise.nom) : exercise.nom).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim()
    : '';

  if (!category || !exerciseName) {
    title.textContent = '';
    title.classList.remove('is-visible');
    return;
  }

  const displayName = /^min$/i.test(exerciseName) ? 'min.' : exerciseName;
  title.textContent = `${category} / ${displayName}`;
  title.classList.add('is-visible');
};

Ihm_listeExo.prepareExo = function (numExo, niveau) {
  var __t0 = Date.now();
  console.log('[PERF][prepareExo] start', { numExo, niveau, t: __t0 });

  if (
    typeof JouePratique !== 'undefined' &&
    (JouePratique.isPratiqueActive || JouePratique.timerId || JouePratique.timerDecompteId) &&
    typeof JouePratique.sortirPratique === 'function'
  ) {
    JouePratique.sortirPratique();
  }

  if (typeof Ihm_exo !== 'undefined') {
    if (typeof Ihm_exo.stopExo === 'function') {
      Ihm_exo.stopExo();
    } else {
      Ihm_exo.cancelListenPreview();
    }
    Ihm_exo.setExercisePhaseLabel('');
    Ihm_exo.updateHandIndicator(null);
  }

  JoueExo.play_b = false;
  JoueExo.countRepeat = 0;
  JoueExo.nbError = 0;
  JoueExo.notesBienJouees = 0;
  JoueExo.notesMalJouees = 0;

  JoueExo.numExo = 1 * numExo;
  // CORRECTION : Unifier niveau et difficulté - utiliser seulement "niveau"
  JoueExo.niveau = 1 * niveau; // Remplace numDiff

  Ihm_listeExo.updateActiveExerciseTitle(JoueExo.numExo);
  Ihm_listeExo.numL = JoueExo.numExo * Ihm_listeExo.maxExoPL + JoueExo.niveau;

  //LogManager.debug("Num Exo : " + (numExo));

  // Prépare le BPM (60 à 180) / à niveau (0 à 3)
  // vitesse / au niveau
  // 60, 90, 120, 150, 180
  // 🎯 CORRECTION : BPM basé uniquement sur le niveau, pas sur la progression de l'exercice
  JoueExo.speedBpm = 60 + Math.round(JoueExo.niveau * 15);
  LogManager.debug("JoueExo.speedBpm " + JoueExo.speedBpm + " niveau:" + JoueExo.niveau + " (BPM basé uniquement sur le niveau)");
  
  // CORRECTION : Calcul du nombre de coups selon le niveau
  // Niveau 0 : 8 coups (2 × 4 notes sources)
  // Niveau 1 : 16 coups (4 × 4 notes sources)  
  // Niveau 2 : 16 coups (4 × 4 notes sources)
  // Niveau 3 : 24 coups (6 × 4 notes sources)
  let nbRepeat;
  if (JoueExo.niveau === 0) {
    nbRepeat = 2; // 8 coups = 2 × 4 notes
  } else if (JoueExo.niveau === 1) {
    nbRepeat = 4; // 16 coups = 4 × 4 notes
  } else if (JoueExo.niveau === 2) {
    nbRepeat = 4; // 16 coups = 4 × 4 notes
  } else if (JoueExo.niveau === 3) {
    nbRepeat = 6; // 24 coups = 6 × 4 notes
    
    // 🎯 MODE PRATIQUE COMPLET - JouePratique gère TOUT
    console.log('🎼 MODE PRATIQUE COMPLET - Activation via JouePratique');
    
    // 🎯 DÉSACTIVER COMPLÈTEMENT L'EXERCICE NORMAL
    // Vider les tableaux d'exercice AVANT que JouePratique ne les remplisse
    if (typeof JoueExo !== 'undefined') {
      JoueExo.exoAccENCours_arr = [];
      JoueExo.exoAccENCours_current = [];
      console.log('🔒 Exercice normal verrouillé AVANT démarrage du mode pratique');
    }
    
    // 🚀 DÉMARRER LE MODE PRATIQUE COMPLET pour le niveau 3 (bouton dédié de la difficulté pratique)
    if (typeof JouePratique !== 'undefined' && typeof JouePratique.start === 'function') {
      const exoData = JoueExo.exoS[JoueExo.numExo];
      JouePratique.start(exoData);
      console.log('✅ Mode pratique complet activé - JouePratique gère tout');
      return; // sortir seulement en mode pratique
    } else {
      console.error('❌ JouePratique non disponible - mode pratique impossible');
    }
  } else {
    nbRepeat = 6; // Par défaut pour les niveaux supérieurs
  }
  
  // Les exercices harmoniques se terminent par une dernière fondamentale.
  const notesSources = JoueExo.exoS[JoueExo.numExo].notes_arr.length;
  const noteFinale = JoueExo.exoS[JoueExo.numExo].typeExo === 1 ? 1 : 0;
  JoueExo.totalCoupExo = notesSources * nbRepeat + noteFinale;
  
  // DIAGNOSTIC : Vérifier la logique de progression
  console.log('🔍 PROGRESSION - Exercice:', JoueExo.numExo, 'Niveau:', JoueExo.niveau, 'Répétitions:', nbRepeat, 'Notes sources:', notesSources, 'Total coups:', JoueExo.totalCoupExo);

  if (onTest_b) {
    JoueExo.speedBpm = 120;
    JoueExo.totalCoupExo = notesSources + noteFinale; // En mode test, une seule répétition
  }

  //******************************************** */
  // TIMER setINTERVAL Métronome : timerMetroId
  // => BPM à 60 = 1s.
  Ihm_exo.delayBPM = Math.round(1000 * 60 / JoueExo.speedBpm);
  Ihm_exo.delayBPMCroche = Math.round(Ihm_exo.delayBPM / 2);


  // Masquer la rightBox mais garder la logique d'origine (ne pas casser le jeu)
  // Masquer complètement la rightBox pendant l'exercice
  var rido = document.getElementById('ridoRightBox');
  if (rido) rido.style.display = "none";
  Ihm_listeExo.cacheDiv();
  console.log('[PERF][prepareExo] après cacheDiv', Date.now() - __t0, 'ms');

  // LogManager.debug(diff + " / " + Ihm_listeExo.maxExoPL);

  // diff-iculté = rythme / SEQ
  if (JoueExo.niveau === Ihm_listeExo.maxExoPL - 1) {
    // LogManager.debug("Exercice séquenceur");

    Ihm_Manche.modeNoteCouleur = 0;

    Manche.nbFrettes = 13;
    // Afficher l'exo immédiatement, puis redessiner le manche au frame suivant
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        console.log('[PERF][prepareExo] avant reDessineManche (raf)', Date.now() - __t0, 'ms');
        reDessineManche(); //1);
      });
    } else {
      console.log('[PERF][prepareExo] avant reDessineManche', Date.now() - __t0, 'ms');
      reDessineManche(); //1);
    }
    Ihm_Manche.cercles_arrowHide();
    Menu.pageCourante = "seq_sec";
    //
    Partoche.partoche_arr = JoueExo.exoS[JoueExo.numExo].partoche;
    //
    //
    //
    RythmSolf.arrIndex = JoueExo.niveau;
    //
    // CORRECTION : Pour les séquences, utiliser la même logique de progression
    const notesSources = Partoche.partoche_arr.length;
    const targetNotes = 16;
    const nbRepeat = Math.ceil(targetNotes / notesSources);
    JoueExo.totalCoupExo = notesSources * nbRepeat;
    LogManager.debug("TOTAL Acc à jouer " + JoueExo.totalCoupExo + " NbRepeat " + nbRepeat);
    //
    RythmSolf.creeHtml();
    RythmSolf.show();
    bpm_h2.innerHTML = JoueExo.speedBpm + " Bpm";
    console.log('[PERF][prepareExo] après RythmSolf.show', Date.now() - __t0, 'ms');
    //
    Ihm_score.show();
    Ihm_score.cadreAffichage(cadreAffScore_div);
    //
    Menu.update();
    Menu.affSeq();
    // Ihm_score.hide();
    // RythmSolf.hide();
    // Ihm_Manche.modeDetailAccHide();
    var acc = document.querySelector("#partoche_0");
    try {
      acc.style.borderColor = "#F66";
    } catch (e) { }

    //
    // 1 notes de m'accord.
    // Ihm_exo.noteExoAJouerStyle.display = "block";
    // frette et c
    // Ihm_listeExo.departCercleTimer = window.setInterval(() => {
    //   try {


    //     var fdtal = Partoche.partoche_arr[Partoche.accEnCoursDeLecture].fdtal;

    //     var c = Math.round(Math.random() * (Manche.nbCordes - 1));
    //     var f = Math.round(Math.random() * (Manche.nbFrettes - 1));

    //     LogManager.debug("N " + Manche.frette_corde_notes_arr[f][c].note + " Fdtal " + fdtal);

    //     if (Manche.frette_corde_notes_arr[f][c].note === fdtal) {
    //       // if (JoueExo.exoAccENCours_arr[JoueExo.numExo][cf].note === fdtal) {
    //       JoueExo.postionneCercleVert(c, f);
    //       LogManager.debug("CF : " + c + " " + f);
    //     }


    //   } catch (error) {
    //     console.warn("Boulette  MajCercleManche : \n"
    //       + "Exo : " + JoueExo.numExo + "\nf : " + f + "\nc : " + c + "\n error : "
    //       + error + "\nPartoche.partoche_arr : %o", Partoche.partoche_arr);
    //     window.clearInterval(Ihm_listeExo.departCercleTimer);
    //   }


    // }, 300);




  } else {
    //
    // Exercices arpège
    //
    Ihm_Manche.modeNoteCouleur = 1;
    Manche.nbFrettes = 16;
    reDessineManche(); //1);
    Menu.pageCourante = "exoArpege_sec";
    //
    Partoche.cachePartoche();
    Ihm_Manche.modeDetailAccHide();

    // Aléatoirise ou pas...
    // LogManager.debug("Ihm_listeExo.numL : " + Ihm_listeExo.numL + " niv : "
    //   + Ihm_listeExo.niveauEtPb_arr[Ihm_listeExo.numL].niv);

    // ALEATOIRISE DÉSACTIVÉ - Plus de modification des notes d'exercice
    // if (Ihm_listeExo.niveauEtPb_arr[(Ihm_listeExo.numL * 1)].niv > 1) {
    //   JoueExo.aleatoiriseAcc();
    // } else {
    //   JoueExo.raz();
    //   // récup exo original
    //   for (let i = 0; i < JoueExo.exoS[JoueExo.numExo].notes_arr.length; i++) {
    //     JoueExo.exoS[JoueExo.numExo].notes_arr[i] = JoueExo.exoSClone[JoueExo.numExo].notes_arr[i];
    //   }
    //   // Régénérer les données pour les miniCadres (géré par fix-generation-array-timing.js)
    //   // L'appel direct a été remplacé par une approche plus sûre
    // }

    //
    // CORRECTION : Remettre la logique de progression par difficulté
    (function(){
      let rIndex = JoueExo.niveau;
      
      // Règle de progression par difficulté (ce qui fonctionnait avant)
      if (JoueExo.niveau === 0) {
        rIndex = 0; // noires régulières → index 0 [60,60,60,60]
        console.log('🎯 Rythme v1 (diff=0): noires régulières → index 0 [60,60,60,60]');
      } else if (JoueExo.niveau === 1) {
        rIndex = 3; // noire, croche, noire, croche → index 3 [60,30,60,30]
        console.log('🎯 Rythme v2 (diff=1): noire, croche, noire, croche → index 3 [60,30,60,30]');
      } else if (JoueExo.niveau === 2) {
        rIndex = 4; // croche, noire, croche, noire → index 4 [30,60,30,60]
        console.log('🎯 Rythme v3 (diff=2): croche, noire, croche, noire → index 4 [30,60,30,60]');
      } else {
        // Pour les autres difficultés, utiliser le rythme de l'exercice s'il est défini
        const exerciceRythme = JoueExo.exoS[JoueExo.numExo].rythme;
        if (exerciceRythme !== 0) {
          rIndex = exerciceRythme;
          console.log(`🎯 Rythme exercice (diff=${JoueExo.niveau}): index ${rIndex}`);
        } else {
          console.log(`🎯 Rythme autre (diff=${JoueExo.niveau}): index ${rIndex}`);
        }
      }
      
      console.log('🎯 Pattern rythmique sélectionné:', RythmSolf.rythmeBass_arr[rIndex]);
      RythmSolf.arrIndex = rIndex;
    })();
    RythmSolf.creeHtml();
    RythmSolf.show();
    bpm_h2.innerHTML = JoueExo.speedBpm + " Bpm";


    Menu.update();
    Menu.affExoArpege();

    //
    // créé le cadre Score (note du joeur)
    //  document.body.innerHTML += "<div id='cadreAffScore_div'></div>";

    //
    // CORRECTION : Appeler generationArray pour initialiser exoAccENCours_arr
    if (typeof JoueExo.generationArray === 'function') {
      // Vérifier que Manche.frette_corde_notes_arr est prêt avant d'appeler generationArray
      if (!Manche.frette_corde_notes_arr || !Manche.frette_corde_notes_arr[0] || !Manche.frette_corde_notes_arr[0][0]) {
        console.warn('⚠️ Manche.frette_corde_notes_arr non prêt, attente...');
        // Attendre que les notes soient générées
        setTimeout(() => {
          if (typeof JoueExo.generationArray === 'function') {
            console.log('🔧 Appel à generationArray après attente...');
            JoueExo.generationArray();
            if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.updateHandIndicator === 'function') {
              Ihm_exo.updateHandIndicator(Ihm_exo.getFirstFingeredNoteIndex() ?? 0);
            }
          }
        }, 100);
      } else {
        console.log('🔧 Appel à generationArray pour initialiser l\'exercice...');
        JoueExo.generationArray();

        // Dès que les données d'exo sont générées, préparer la flèche AVANT Play
        try {
          if (typeof JoueExo !== 'undefined' && typeof JoueExo.majCerclesManche === 'function') {
            JoueExo.majCerclesManche();
          }
          if (typeof Ihm_Manche !== 'undefined' && Ihm_Manche.posNotePourFl_arr && Ihm_Manche.posNotePourFl_arr.length >= 2 && Ihm_Manche.flc_ctx && Ihm_Manche.flc) {
            var a = Ihm_Manche.posNotePourFl_arr[0];
            var b = Ihm_Manche.posNotePourFl_arr[1];
            var r = document.querySelector('#manche_sec') ? document.querySelector('#manche_sec').getBoundingClientRect() : null;
            if (a && b && r) {
              Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);
              Ihm_Manche.flc_ctx.beginPath();
              Ihm_Manche.canvas_arrow(Ihm_Manche.flc_ctx, a.x - r.x, a.y - r.y, b.x - r.x, b.y - r.y);
              Ihm_Manche.flc_ctx.stroke();
              console.log('✅ Flèche init (prepareExo) tracée 0→1');
            }
          } else {
            console.warn('⚠️ Flèche init (prepareExo): posNotePourFl_arr insuffisant ou canvas indisponible');
          }
        } catch (_e) { }

        // Données prêtes : allumer le premier doigt à utiliser avant le lancement
        if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.updateHandIndicator === 'function') {
          Ihm_exo.updateHandIndicator(Ihm_exo.getFirstFingeredNoteIndex() ?? 0);
        }
      }
    } else {
      console.warn('⚠️ JoueExo.generationArray non disponible');
    }
    
    // 🎯 PROTECTION : Ne pas appeler JoueExo si on est en mode pratique
    if (typeof JouePratique !== 'undefined' && JouePratique.isPratiqueActive) {
      console.log('🎯 [PROTECTION] Mode pratique actif - JoueExo.recupBaseExoSmart() BLOQUÉ');
    } else {
      JoueExo.recupBaseExoSmart(numExo);
    }
    
    // 🎯 PROTECTION : Ne pas afficher l'accord si on est en mode pratique
    if (typeof JouePratique !== 'undefined' && JouePratique.isPratiqueActive) {
      console.log('🎯 [PROTECTION] Mode pratique actif - Affichage accord BLOQUÉ');
    } else {
      // Afficher l'accord correct APRÈS recupBaseExoSmart (pour utiliser les notes finales)
    try {
      const exo = JoueExo.exoS[JoueExo.numExo];
              // Source canonique: la fondamentale de l'exercice depuis notes_arr[0]
      // CORRECTION : La fondamentale doit être la première note de l'exercice, pas partoche[0].fdtal
      const fundamental = (exo.notes_arr && exo.notes_arr[0]) ? exo.notes_arr[0].replace(/\d+/, '') : 'G';
      const modeName = (exo && exo.nom) ? exo.nom : 'Maj';
      // Recherche dynamique du mode dans Partoche.typeAcc_arr
      let idx = 0;
      if (Array.isArray(Partoche.typeAcc_arr)) {
        idx = Partoche.typeAcc_arr.findIndex(m => m && (m.mode === modeName || (modeName === 'M7' && m.mode === '7M') || (modeName === '7M' && m.mode === 'M7')));
        if (idx < 0) idx = 0;
      }
      Partoche.numModeSelect = idx;
      console.log('[ACCORD][prepareExo] exo=', JoueExo.numExo, 'modeName=', modeName, 'idx=', idx, 'fundamental=', fundamental);
      if (fundamental && typeof Manche !== 'undefined' && typeof Manche.afficheAccord === 'function' && Array.isArray(Partoche.typeAcc_arr)) {
        // DEBUG : Voir ce que contient vraiment JoueExo.exoS
        console.log('[ACCORD][DEBUG] JoueExo.exoS[1]:', JoueExo.exoS[1]);
        console.log('[ACCORD][DEBUG] JoueExo.exoS[1].notes_arr:', JoueExo.exoS[1]?.notes_arr);
        console.log('[ACCORD][DEBUG] notes mappées:', JoueExo.exoS[JoueExo.numExo].notes_arr.map(n => n.replace(/\d+/, '')));
        
        console.log('[ACCORD][prepareExo] appelle Manche.afficheAccord avec', {fundamental, mode: Partoche.typeAcc_arr[idx]?.mode});
        Manche.afficheAccord({
          note: fundamental,
          arr: JoueExo.exoS[JoueExo.numExo].notes_arr.map(n => n.replace(/\d+/, '')), // Utiliser les vraies notes de l'exercice
          mode: JoueExo.exoS[JoueExo.numExo].nom
        }, true); // forceNoTranspose = true pour les exercices
      }
    } catch(_e) {}
    } // 🎯 FIN de la protection mode pratique
    console.log('[PERF][prepareExo] après recupBaseExoSmart', Date.now() - __t0, 'ms');
    //
    // CORRECTION : totalCoupExo est déjà calculé dans prepareExo
    // Cette variable unique contient le nombre total de coups de l'exercice
    console.log('🎯 totalCoupExo final:', JoueExo.totalCoupExo, 'coups');

    // CORRECTION : Mettre à jour l'affichage avec la bonne valeur de totalNotesAJouer
    if (typeof Ihm_score !== 'undefined' && typeof Ihm_score.unpdateTotalAJ === 'function') {
        Ihm_score.unpdateTotalAJ();
        console.log('🔧 Affichage mis à jour avec totalNotesAJouer:', JoueExo.totalNotesAJouer);
    }

    //
    Ihm_score.show();
    Ihm_score.cadreAffichage(cadreAffScore_div);
    console.log('[PERF][prepareExo] après Ihm_score.show', Date.now() - __t0, 'ms');

    //LogManager.debug("1 JoueExo.totalNotesAccExo " + JoueExo.totalNotesAccExo);

    Ihm_exo.posAccTxt();

    // Allumer dès l'arrivée sur la page exo le premier doigt à utiliser
    Ihm_exo.updateHandIndicator(Ihm_exo.getFirstFingeredNoteIndex() ?? 0);

    Ihm_exo.clignoteStartCercleVert();
    //----------------------------------------------------
    // CORRECTION : Attendre que l'exercice soit initialisé avant de positionner la flèche
    console.log('🚀 === DÉMARRAGE EXERCICE ===');
    console.log('   📊 numExo:', JoueExo.numExo);
    console.log('   📊 exoAccENCours_arr disponible:', !!JoueExo.exoAccENCours_arr);
    console.log('   📊 exoAccENCours_arr[JoueExo.numExo]:', JoueExo.exoAccENCours_arr[JoueExo.numExo]);
    
    setTimeout(() => {
        if (typeof Ihm_Manche !== 'undefined' && typeof Ihm_Manche.cerclesPos_arrow === 'function') {
            console.log('🎯 Positionnement de la flèche au démarrage...');
            Ihm_Manche.cerclesPos_arrow(0); // Positionner sur la première note (index 0)
        } else {
            console.warn('⚠️ Ihm_Manche.cerclesPos_arrow non disponible');
        }
        // Doigt de la 1re note frettee (données de l'exo désormais prêtes) — sauf si l'exo a déjà démarré
        if (!JoueExo.play_b && !Ihm_exo.listenPreviewActive &&
            typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.updateHandIndicator === 'function') {
            Ihm_exo.updateHandIndicator(Ihm_exo.getFirstFingeredNoteIndex() ?? 0);
        }
    }, 500); // Attendre que generationArray soit terminé
    
    console.log('🚀 === FIN DÉMARRAGE EXERCICE ===');
    
    Ihm_Manche.cercles_arrowEcouteStart();
    
    // SUPPRIMÉ : Démarrer la détection de notes ici pour éviter le double appel
    // La détection sera démarrée dans Ihm_exos.js avec le bon rhythmMs
    console.log('🎯 Détection de notes sera démarrée dans Ihm_exos.js avec rhythmMs');
    
    // AJOUT : Redessiner le manche pour l'exercice
    // (corrigé) Éviter un redessinage immédiat redondant du manche ici

    // Activation explicite du microphone pour l'exercice (en mode simulation)
    if (!AudioIN.audioActif_b) {
      LogManager.debug("Activation du microphone pour l'exercice sélectionné (mode simulation)");
      try {
        AudioIN.on();
      } catch (error) {
        console.warn('⚠️ Erreur activation audio (mode simulation):', error.message);
      }
    }
    console.log('[PERF][prepareExo] fin', Date.now() - __t0, 'ms');

    Ihm_listeExo.timerCercleStart = window.setInterval(() => {

      // Si FDTAL jouée... start 

      if (Ihm_exo.joueExoFromBassiste_b) {
        LogManager.debug("Fondamental jouée...");
        window.clearInterval(Ihm_listeExo.timerCercleStart);
        Ihm_exo.joueExoFromBassiste_b = false;

        Ihm_glob.playClick();
      }
    }, 500);

  }
}


/**
 * Afficge la liste des exos
 */
Ihm_listeExo.affDiv = function () {
  if (
    typeof JouePratique !== 'undefined' &&
    (JouePratique.isPratiqueActive || JouePratique.timerId || JouePratique.timerDecompteId) &&
    typeof JouePratique.sortirPratique === 'function'
  ) {
    JouePratique.sortirPratique();
  }

  if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.stopExo === 'function') {
    Ihm_exo.stopExo();
  } else if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.cancelListenPreview === 'function') {
    Ihm_exo.cancelListenPreview();
  }

  // Vérification de sécurité pour éviter l'erreur "Cannot set properties of undefined"
  if (!Ihm_listeExo.leDivListe) {
    Ihm_listeExo.leDivListe = document.querySelector('#listeExos_div');
    if (!Ihm_listeExo.leDivListe) {
      LogManager.debug("⚠️ #listeExos_div non trouvé - tentative de génération HTML");
      Ihm_listeExo.genereHTML();
      setTimeout(() => {
        Ihm_listeExo.leDivListe = document.querySelector('#listeExos_div');
        if (Ihm_listeExo.leDivListe) {
          Ihm_listeExo.leDivListe.style.left = "-0px";
        } else {
          console.warn("⚠️ Impossible de trouver #listeExos_div même après génération");
        }
      }, 100);
      return;
    }
  }
  // Maintenant on peut modifier le style en toute sécurité
  if (Ihm_listeExo.leDivListe) {
    Ihm_listeExo.leDivListe.style.left = "-0px";
    Ihm_listeExo.leDivListe.style.display = "block"; // Ajout du display:block
  }

  // Réafficher la rightBox à l'accueil
  var rido = document.getElementById('ridoRightBox');
  if (rido) rido.style.display = "block";
  // document.querySelector("#cadreSwitchColor_div").style.display = "block";
  //
  // Sécurisation de l'accès à Menu et Menu.pageCourante
  if (typeof Menu === 'undefined' || typeof Menu.pageCourante === 'undefined') {
    console.error("Problème menu : Menu ou Menu.pageCourante indéfini", { Menu });
  } else {
    switch (Menu.pageCourante) {
      case 'exoArpege_sec':
        if (typeof Menu.cacheSequenceur === 'function') Menu.cacheSequenceur();
        if (typeof JoueExo.stop === 'function') JoueExo.stop();
        break;
      case 'seq_sec':
        if (typeof Menu.cacheExoArpege === 'function') Menu.cacheExoArpege();
        if (Partoche.lecturePartoche_b && typeof AMP.playPartocheIHM === 'function') {
          AMP.playPartocheIHM();
        }
        break;
      default:
        console.error("Problème menu : pageCourante inattendue", Menu.pageCourante);
        break;
    }
  }
  Ihm_glob.modal3Btn_Hide();
  Ihm_Manche.stopAttenteEcoute();
  if (typeof Menu !== 'undefined') {
    Menu.pageCourante = 'accueil';
  }

}

Ihm_listeExo.cacheDiv = function () {
  // Vérification de sécurité
  if (Ihm_listeExo.leDivListe) {
    Ihm_listeExo.leDivListe.style.left = "-3000px";
    Ihm_listeExo.leDivListe.style.display = "none"; // Ajout du display:none
  }
  // RightBox.hideBox(); // Supprimé
}

/**
 * pour rightBox, affiche le manche devant
 * et ajoute un fond noir...
 */
Ihm_listeExo.divTransparent = function () {
  //cache 
  // CORRECTION : Ne pas cacher affAccordJoue_sec car il doit rester visible
  // affAccordJoue_sec.style.display = "none";
  laMain_div.style.display = "none";
  try {
    noteExoAJouer.style.display = "none";
  } catch (error) { }

  listeExosMasque_div.style.display = "block";
}
//
Ihm_listeExo.divOpaque = function () {
  // CORRECTION : S'assurer que affAccordJoue_sec est visible
  // quelque chose le met display none ensuite ?
  affAccordJoue_sec.style.display = "block";
  laMain_div.style.display = "block";
  try {
    noteExoAJouer.style.display = "block";
  } catch (error) { }

  // cache
  listeExosMasque_div.style.display = "none";
  Manche.nbFrettes = 16;
  Ihm_Manche.manche_sec.style.zIndex = 10;
  Ihm_Manche.manche_sec.style.right = "auto";
  Ihm_Manche.manche_sec.style.left = "25px";
  //
  Manche.width = Manche.width0;
  // LogManager.debug("Manche.width : " + Manche.width);
}


/**
 * Création de l'avancement du BH et de la progress bar
 * contenu dans Ihm_listeExo.niveauEtPb_txt et utilisé pour les cookies
 */
Ihm_listeExo.creeBhAvcPBar = function () {
  Ihm_listeExo.niveauEtPb_txt = "";
  var numL = 0;

  // CORRECTION : Vérifier que JoueExo.exoS est prêt
  if (!JoueExo || !JoueExo.exoS || JoueExo.exoS.length === 0) {
    console.log('⚠️ JoueExo.exoS pas encore prêt, reporté...');
    setTimeout(() => {
      Ihm_listeExo.creeBhAvcPBar();
    }, 100);
    return;
  }

  // Vérifier que niveauEtPb_arr est initialisé
  if (!Ihm_listeExo.niveauEtPb_arr || Ihm_listeExo.niveauEtPb_arr.length === 0) {
    console.log('🔄 Initialisation de niveauEtPb_arr...');
    
    // Calculer le nombre total d'exercices
    const nbExos = JoueExo.exoS.length;
    const totalExercises = nbExos * Ihm_listeExo.maxExoPL;
    
    // Initialiser le tableau avec des valeurs par défaut
    Ihm_listeExo.niveauEtPb_arr = [];
    for (let i = 0; i < totalExercises; i++) {
      Ihm_listeExo.niveauEtPb_arr.push({ prct: 0, niv: 0 });
    }
    
    // Activer le premier exercice
    if (Ihm_listeExo.niveauEtPb_arr[0]) {
      Ihm_listeExo.niveauEtPb_arr[0].prct = 1;
    }
    
    console.log('✅ niveauEtPb_arr initialisé avec', Ihm_listeExo.niveauEtPb_arr.length, 'éléments');
  }

  for (let num_Exo = 0; num_Exo < JoueExo.exoS.length; num_Exo++) {
    for (let numDiff = 0, max = Ihm_listeExo.maxExoPL; numDiff < max; numDiff++) {
      
      // Vérifier que l'élément existe
      if (Ihm_listeExo.niveauEtPb_arr[numL]) {
        Ihm_listeExo.niveauEtPb_txt += Ihm_listeExo.niveauEtPb_arr[numL].prct;
        Ihm_listeExo.niveauEtPb_txt += "," + Ihm_listeExo.niveauEtPb_arr[numL].niv + ",";
      } else {
        console.warn('⚠️ Élément manquant dans niveauEtPb_arr à l\'index ' + numL);
        Ihm_listeExo.niveauEtPb_txt += "0,0,";
      }
      numL++;
    }
  }
  Ihm_listeExo.niveauEtPb_txt = Ihm_listeExo.niveauEtPb_txt.substr(0, Ihm_listeExo.niveauEtPb_txt.length - 1);

  // SUPPRIMÉ: Activation automatique du bouton 1,0 qui causait le lancement automatique
  // try {
  //   var btn = document.querySelector(".numExDiff_1_0");
  //   btn.classList.remove("inActifBtn");
  //   btn.classList.add("actifBtn");
  // } catch (error) { }
}



/** *******************************************************
 * MAJ de l'avancement du BH
 * gestion du suivant si exo en cours ok.
 *
 * return reussi_o
 */
// var reussi_o = { "_b": false, "numExoOn": -1, "numDiffOn": -1 };

Ihm_listeExo.updateBhAvance = function () {
  var reussi_o = { "_b": false, "numExoOn": -1, "numDiffOn": -1 };
  var vPrct = Math.round(100 * JoueExo.notesBienJouees / JoueExo.totalNotesAJouer);

  if (onTest_b) {
    vPrct = 80;
  }
  var numL = Ihm_listeExo.numL;
  
  // CORRECTION : Utiliser le score de exerciseNoteDetection si disponible
  let actualNotesBienJouees = JoueExo.notesBienJouees;
  let actualTotalNotesAJouer = JoueExo.totalNotesAJouer;
  
  if (typeof window.exerciseNoteDetection !== 'undefined' && window.exerciseNoteDetection.score) {
    actualNotesBienJouees = window.exerciseNoteDetection.score.correct;
    actualTotalNotesAJouer = window.exerciseNoteDetection.score.total;
    vPrct = Math.round((actualNotesBienJouees / actualTotalNotesAJouer) * 100);
  }
  
  // CORRECTION : Ajouter des logs de diagnostic
  console.log('🔄 updateBhAvance appelé:');
  console.log('   - numL:', numL);
  console.log('   - vPrct:', vPrct + '%');
  console.log('   - notesBienJouees (JoueExo):', JoueExo.notesBienJouees);
  console.log('   - notesBienJouees (exerciseNoteDetection):', actualNotesBienJouees);
  console.log('   - totalNotesAJouer:', actualTotalNotesAJouer);
  console.log('   - niveauEtPb_arr:', Ihm_listeExo.niveauEtPb_arr);
  
  LogManager.debug("prct : " + vPrct);

  // CORRECTION : Vérifier que numL et niveauEtPb_arr[numL] existent
  if (typeof numL === 'undefined' || numL < 0 || !Ihm_listeExo.niveauEtPb_arr[numL]) {
    console.error('❌ numL invalide ou niveauEtPb_arr[numL] inexistant:', numL);
    return reussi_o;
  }
  
  Ihm_listeExo.valMiniPassage = Ihm_listeExo.nivPassage_arr[Ihm_listeExo.niveauEtPb_arr[numL].niv];
  console.log('   - valMiniPassage:', Ihm_listeExo.valMiniPassage);

  // CORRECTION : Utiliser la tolérance d'erreurs configurable
  const fautes = JoueExo.totalCoupExo - actualNotesBienJouees;
  const maxFaults = Ihm_listeExo.getMaxFaults(JoueExo.numExo, JoueExo.niveau);
  const reussi = fautes <= maxFaults;
  
  console.log('   - Fautes commises:', fautes);
  console.log(`   - Seuil max de fautes autorisées: ${maxFaults}`);
  console.log(`   - Réussi (fautes <= ${maxFaults}):`, reussi);
  
  if (reussi) {
    console.log('✅ Niveau réussi, mise à jour de la progression...');
    
    // niveau suivant
    Ihm_listeExo.niveauEtPb_arr[numL].niv++;

    // Update Prct / niv
    LogManager.debug("niveau : " + Ihm_listeExo.niveauEtPb_arr[numL].niv);

    Ihm_listeExo.niveauEtPb_arr[numL].prct =
      Math.round(100 * Ihm_listeExo.niveauEtPb_arr[numL].niv / Ihm_listeExo.nivPassage_arr.length);

    LogManager.debug("prct : " + Ihm_listeExo.niveauEtPb_arr[numL].prct);

    // dernier niveau ?
    if (Ihm_listeExo.niveauEtPb_arr[numL].niv > Ihm_listeExo.maxExoPL) {
      // on est au max.
      Ihm_listeExo.niveauEtPb_arr[numL].niv = Ihm_listeExo.maxExoPL;
    }

    var numSuivant = numL + 1;
    LogManager.debug("suiv : " + numSuivant + " Max : " + Ihm_listeExo.maxExoPL)

    // CORRECTION : Activer SEULEMENT le bouton suivant, pas tous les suivants
    if (Ihm_listeExo.niveauEtPb_arr[numSuivant] && Ihm_listeExo.niveauEtPb_arr[numSuivant].prct === 0) {
      // Activer seulement le bouton suivant immédiat
      Ihm_listeExo.niveauEtPb_arr[numSuivant].prct = 1;
      console.log("✅ Bouton suivant activé: index " + numSuivant);
      
      // CORRECTION : Forcer la mise à jour visuelle immédiate
      setTimeout(() => {
        const nextButton = document.querySelector(`.numExDiff_${Math.floor(numSuivant / Ihm_listeExo.maxExoPL) + 1}_${numSuivant % Ihm_listeExo.maxExoPL}`);
        if (nextButton) {
          nextButton.classList.remove("inActifBtn", "inactifBtn");
          nextButton.classList.add("actifBtn", "cliclic");
          nextButton.style.opacity = "1";
          nextButton.style.cursor = "pointer";
          nextButton.style.pointerEvents = "auto";
          console.log("✅ Bouton suivant mis à jour visuellement");
        }
      }, 50);
    }

    // exo fini !!!!
    // le dernier de la ligne ?
    if (numSuivant % Ihm_listeExo.maxExoPL === 0) {
      // on passe à l'exo suivant
      LogManager.debug("Exo suivant");
      reussi_o = { "_b": true, "numExoOn": JoueExo.numExo + 1, "numDiffOn": 0 };
      console.log("🎯 Passage à l'exercice suivant:", reussi_o);
    } else {
      // Pas le dernier de la ligne
      if (Ihm_listeExo.niveauEtPb_arr[numL].niv > 2) {
        LogManager.debug("Même exo, difficulté suivante");
        reussi_o = { "_b": true, "numExoOn": JoueExo.numExo, "numDiffOn": JoueExo.niveau + 1 };
        console.log("🎯 Même exercice, difficulté suivante:", reussi_o);
      } else {
        LogManager.debug("Même exo, même difficulté");
        reussi_o = { "_b": true, "numExoOn": JoueExo.numExo, "numDiffOn": JoueExo.niveau };
        console.log("🎯 Même exercice, même difficulté:", reussi_o);
      }
    }

    // CORRECTION : Mettre à jour l'interface pour refléter les changements
    console.log("🔄 Mise à jour de l'interface...");
    Ihm_listeExo.updateButtonStates();
    
    // CORRECTION : Sauvegarder immédiatement la progression
    try {
      const progressData = {
        lastCompletedExercise: {
          numExo: JoueExo.numExo,
          numDiff: JoueExo.niveau,
          timestamp: Date.now()
        },
        nextExercise: {
          numExo: reussi_o.numExoOn,
          numDiff: reussi_o.numDiffOn
        },
        niveauEtPb_arr: Ihm_listeExo.niveauEtPb_arr
      };
      
      localStorage.setItem('learningStrings_progress', JSON.stringify(progressData));
      console.log('💾 Progression sauvegardée dans updateBhAvance:', progressData);
    } catch (error) {
      console.error('❌ Erreur lors de la sauvegarde dans updateBhAvance:', error);
    }
  } else {
    console.log(`❌ Niveau non réussi: ${fautes} fautes > ${maxFaults}`);
  }
  
  LogManager.debug("\nreussiOBJ : %o", reussi_o);
  return reussi_o;
}

/**
 * Met à jour l'état des boutons d'exercice
 */
Ihm_listeExo.updateButtonStates = function () {
    var boutons = document.querySelectorAll('.exo_todo');
    console.log('[DEBUG] updateButtonStates: niveauEtPb_arr.length =', (Ihm_listeExo.niveauEtPb_arr ? Ihm_listeExo.niveauEtPb_arr.length : 'undefined'), ', boutons.length =', boutons.length);
    
    // CORRECTION : S'assurer que niveauEtPb_arr est initialisé
    if (!Ihm_listeExo.niveauEtPb_arr || Ihm_listeExo.niveauEtPb_arr.length === 0) {
        console.warn('⚠️ niveauEtPb_arr non initialisé, initialisation...');
        Ihm_listeExo.creeBhAvcPBar();
    }
    
    for (var i = 0; i < boutons.length; i++) {
        var btn = boutons[i];
        var etat = (Ihm_listeExo.niveauEtPb_arr && Ihm_listeExo.niveauEtPb_arr[i]) ? Ihm_listeExo.niveauEtPb_arr[i] : { prct: 0, niv: 0 };
        
        // Sécurisation : on vérifie que prct et niv existent
        var prct = (typeof etat.prct !== 'undefined') ? etat.prct : 0;
        var niv = (typeof etat.niv !== 'undefined') ? etat.niv : 0;
        
        // CORRECTION : Retirer toutes les classes de manière plus robuste
        btn.classList.remove("actifBtn", "inActifBtn", "inactifBtn", "cliclic");

        // CORRECTION : Calculer le numéro de difficulté de manière plus fiable
        const numDiff = i % Ihm_listeExo.maxExoPL;
        const numExo = Math.floor(i / Ihm_listeExo.maxExoPL);

        // 🧪 TESTS : exercice forcé actif quel que soit son niveau de progression
        const forceActifTest = Ihm_listeExo.isTempForceActif(numExo);
        
        // CORRECTION : Logique d'activation améliorée
        let shouldBeActive = false;
        
        if (numDiff === 0 || forceActifTest) {
            // Le premier bouton de chaque exercice est toujours actif
            shouldBeActive = true;
        } else if (prct > 0) {
            // Les boutons avec progression > 0 sont actifs
            shouldBeActive = true;
        } else {
            // Vérifier si le bouton précédent a été complété (niveau 2 ou plus)
            const previousIndex = i - 1;
            if (previousIndex >= 0 && Ihm_listeExo.niveauEtPb_arr[previousIndex]) {
                const previousState = Ihm_listeExo.niveauEtPb_arr[previousIndex];
                // CORRECTION : Activer seulement si le niveau précédent est >= 2 (réussi)
                if (previousState.niv >= 2) {
                    shouldBeActive = true;
                }
            }
        }
        
        // CORRECTION : Appliquer les classes appropriées
        if (shouldBeActive) {
            btn.classList.add("cliclic", "actifBtn");
            btn.style.opacity = "1";
            btn.style.cursor = "pointer";
            btn.style.pointerEvents = "auto";
            console.log('✅ Bouton', i, `(${numExo}.${numDiff}) activé (prct:`, prct, ', niv:', niv, ')');
        } else {
            btn.classList.add("inActifBtn");
            btn.style.opacity = "0.6";
            btn.style.cursor = "not-allowed";
            btn.style.pointerEvents = "none";
            console.log('❌ Bouton', i, `(${numExo}.${numDiff}) inactif (prct:`, prct, ', niv:', niv, ')');
        }
        
        // CORRECTION : Mettre à jour la couleur de fond
        const isActive = btn.classList.contains('actifBtn');
        btn.style.backgroundColor = isActive ? 
            `hsl(${numDiff * 25}, 70%, 50%)` : 
            'hsl(0, 0%, 80%)';
    }
    
    console.log('✅ updateButtonStates terminé');
};

/**
 * Active manuellement le premier exercice (pour éviter le lancement automatique)
 */
Ihm_listeExo.activateFirstExercise = function () {
  // Activer seulement le premier exercice (1,0)
  if (Ihm_listeExo.niveauEtPb_arr[0]) {
    Ihm_listeExo.niveauEtPb_arr[0].prct = 1;
    LogManager.debug('✅ Premier exercice activé manuellement');
    
    // Mettre à jour l'interface
    Ihm_listeExo.updateButtonStates();
    // SUPPRIMÉ: setCookiesBHPBar() - utilisation de localStorage uniquement
  }
}

/**
 * Force l'activation du bouton suivant
 */
Ihm_listeExo.forceActivateNextButton = function (numExo, numDiff) {
  var numL = numExo * Ihm_listeExo.maxExoPL + numDiff;
  var numSuivant = numL + 1;

  // Activer le bouton suivant
  if (Ihm_listeExo.niveauEtPb_arr[numSuivant]) {
    Ihm_listeExo.niveauEtPb_arr[numSuivant].prct = 1;
    LogManager.debug('✅ Bouton suivant activé: exercice ' + numExo + ', difficulté ' + (numDiff + 1));

    // Mettre à jour l'interface
    Ihm_listeExo.updateButtonStates();
    // SUPPRIMÉ: setCookiesBHPBar() - utilisation de localStorage uniquement
  }
}

/**
 * Fonction de débogage pour vérifier l'état des boutons
 */
Ihm_listeExo.debugButtonStates = function () {
  const buttons = document.querySelectorAll("div[class*='numExDiff_']");
  console.log(`🔍 DEBUG: ${buttons.length} boutons trouvés`);
  
  buttons.forEach((button, index) => {
    const classes = button.className;
    const hasCliclic = button.classList.contains('cliclic');
    const hasActifBtn = button.classList.contains('actifBtn');
    const hasInActifBtn = button.classList.contains('inActifBtn');
    
    console.log(`🔍 Bouton ${index + 1}: ${classes}`);
    console.log(`   - cliclic: ${hasCliclic}`);
    console.log(`   - actifBtn: ${hasActifBtn}`);
    console.log(`   - inActifBtn: ${hasInActifBtn}`);
    
    // Corriger les incohérences
    if (hasActifBtn && !hasCliclic) {
      button.classList.add('cliclic');
      console.log(`🔧 Correction: ajout de 'cliclic' au bouton ${index + 1}`);
    }
  });
}

Ihm_listeExo.saveSqlBhAvc = function () {
  var dataAEnvoyer = { 'bhAvcPBar': Ihm_listeExo.niveauEtPb_txt };

  $.ajax({
    url: "./php/recup.php",
    crossDomain: true,
    type: 'post',
    dataType: 'json',
    data: dataAEnvoyer,
    //
    success: function (data) {
      LogManager.debug("Data recup : %o", data);
    },
    error: function (e) {
      alert(e);
    }
  });
}

//--------------------------
// SUPPRIMÉ: Gestion des cookies - remplacée par localStorage
// SET
Ihm_listeExo.setCookiesBHPBar = function () {
  // SUPPRIMÉ: Cette fonction n'est plus utilisée
  // La progression est maintenant gérée par le système de navigation simplifié
  console.log('🚫 setCookiesBHPBar() désactivé - utilisation de localStorage uniquement');
}

// GET
Ihm_listeExo.getLesCookiesBH = function () {
  // SUPPRIMÉ: Lecture des cookies - remplacée par localStorage
  // Cette fonction est maintenant gérée par le système de navigation simplifié
  console.log('🚫 getLesCookiesBH() désactivé - utilisation de localStorage uniquement');
  
  // Initialiser avec des valeurs par défaut si nécessaire
  if (!Ihm_listeExo.niveauEtPb_arr || Ihm_listeExo.niveauEtPb_arr.length === 0) {
    Ihm_listeExo.creeBhAvcPBar();
  }
}


/**                           CHECK REULT
 * fin d'un exo.
 * Mise à jour de l'avancement
 *  Si pourct < on garde l'ancienne valeur
 * SUPPRIMÉ: setCookies - remplacé par localStorage
 */
Ihm_listeExo.checkResult = function () {
  LogManager.debug("Ihm_listeExo.checkResult");
  
  // IMPORTANT : ne pas couper le micro ici.
  // Le micro doit rester actif pour le diapason et les exercices suivants
  // (et son arrêt déclenche le blocage des exercices côté UI).
  
  // CORRECTION : Mettre à jour la progression
  var reussi_o = Ihm_listeExo.updateBhAvance();
  
  // CORRECTION : S'assurer que les données sont sauvegardées immédiatement
  if (reussi_o && reussi_o._b) {
    console.log('💾 Sauvegarde immédiate de la progression...');
    Ihm_listeExo.saveProgressToLocalStorage(reussi_o);
  }

  // CORRECTION : Régénérer l'HTML pour refléter les changements
  Ihm_listeExo.genereHTML();
  
  // CORRECTION : S'assurer que les états des boutons sont corrects après la génération
  setTimeout(() => {
    Ihm_listeExo.updateButtonStates();
    console.log('✅ États des boutons mis à jour après checkResult');
  }, 100);

  // exo fini, on affiche la liste
  if (reussi_o._b) {
    console.log('✅ Exercice réussi - Activation de l\'exercice suivant');
    
    LogManager.debug("Exo Réussi : .numExDiff_" + reussi_o.numExoOn + "_" + reussi_o.numDiffOn + " est pret.");

    // CORRECTION : Activer explicitement le bouton suivant avec vérification
    var btn = document.querySelector(".numExDiff_" + reussi_o.numExoOn + "_" + reussi_o.numDiffOn);
    if (btn) {
      btn.classList.remove("inActifBtn", "inactifBtn");
      btn.classList.add("actifBtn", "cliclic");
      console.log(`✅ Bouton exercice suivant activé: .numExDiff_${reussi_o.numExoOn}_${reussi_o.numDiffOn}`);
      
      // CORRECTION : Forcer la mise à jour visuelle
      btn.style.opacity = "1";
      btn.style.cursor = "pointer";
      btn.style.pointerEvents = "auto";
    } else {
      console.warn(`⚠️ Bouton exercice suivant non trouvé: .numExDiff_${reussi_o.numExoOn}_${reussi_o.numDiffOn}`);
      
      // CORRECTION : Essayer de forcer la création du bouton si nécessaire
      setTimeout(() => {
        Ihm_listeExo.forceCreateButton(reussi_o.numExoOn, reussi_o.numDiffOn);
      }, 200);
    }

    // CORRECTION : Mémoriser l'avancement dans localStorage avec vérification
    try {
      const progressData = {
        lastCompletedExercise: {
          numExo: JoueExo.numExo,
          numDiff: JoueExo.niveau,
          timestamp: Date.now()
        },
        nextExercise: {
          numExo: reussi_o.numExoOn,
          numDiff: reussi_o.numDiffOn
        },
        niveauEtPb_arr: Ihm_listeExo.niveauEtPb_arr
      };
      
      localStorage.setItem('learningStrings_progress', JSON.stringify(progressData));
      console.log('💾 Avancement mémorisé dans localStorage:', progressData);
      
      // CORRECTION : Vérifier que la sauvegarde a fonctionné
      const savedData = localStorage.getItem('learningStrings_progress');
      if (savedData) {
        console.log('✅ Sauvegarde vérifiée avec succès');
      } else {
        console.error('❌ Échec de la sauvegarde');
      }
    } catch (error) {
      console.error('❌ Erreur lors de la mémorisation de l\'avancement:', error);
    }

    // Retourner l'objet de succès pour le système de navigation
    return reussi_o;

  } else {
    Partoche.lecturePartoche_b = false;
    LogManager.debug("Exo PAAAAAS Réussi !!!");
    
    // Retourner false pour indiquer l'échec
    return false;
  }
}

/**
 * NOUVEAU : Fonction dédiée à la sauvegarde en localStorage
 */
Ihm_listeExo.saveProgressToLocalStorage = function (reussi_o) {
  try {
    const progressData = {
      lastCompletedExercise: {
        numExo: JoueExo.numExo,
        numDiff: JoueExo.niveau,
        timestamp: Date.now()
      },
      nextExercise: {
        numExo: reussi_o.numExoOn,
        numDiff: reussi_o.numDiffOn
      },
      niveauEtPb_arr: Ihm_listeExo.niveauEtPb_arr
    };
    
    localStorage.setItem('learningStrings_progress', JSON.stringify(progressData));
    console.log('💾 Progression sauvegardée:', progressData);
    return true;
  } catch (error) {
    console.error('❌ Erreur lors de la sauvegarde:', error);
    return false;
  }
}

/**
 * NOUVEAU : Fonction pour charger la progression depuis localStorage
 */
Ihm_listeExo.loadProgressFromLocalStorage = function () {
  try {
    const savedData = localStorage.getItem('learningStrings_progress');
    if (savedData) {
      const progressData = JSON.parse(savedData);
      console.log('📂 Progression chargée depuis localStorage:', progressData);
      
      // Restaurer niveauEtPb_arr si disponible
      if (progressData.niveauEtPb_arr && Array.isArray(progressData.niveauEtPb_arr)) {
        Ihm_listeExo.niveauEtPb_arr = progressData.niveauEtPb_arr;
        console.log('✅ niveauEtPb_arr restauré:', Ihm_listeExo.niveauEtPb_arr);
        
        // CORRECTION : Vérifier que les données sont bien restaurées
        console.log('🔍 Vérification des données restaurées:');
        console.log('   - Taille niveauEtPb_arr:', Ihm_listeExo.niveauEtPb_arr.length);
        console.log('   - Premier élément:', Ihm_listeExo.niveauEtPb_arr[0]);
        console.log('   - Deuxième élément:', Ihm_listeExo.niveauEtPb_arr[1]);
      } else {
        console.warn('⚠️ niveauEtPb_arr non disponible ou invalide dans localStorage');
      }
      
      // Log de la dernière progression
      if (progressData.lastCompletedExercise) {
        console.log('📊 Dernier exercice complété:', progressData.lastCompletedExercise);
      }
      
      if (progressData.nextExercise) {
        console.log('🎯 Prochain exercice à activer:', progressData.nextExercise);
      }
      
      return progressData;
    } else {
      console.log('📂 Aucune progression trouvée dans localStorage');
      return null;
    }
  } catch (error) {
    console.error('❌ Erreur lors du chargement de la progression:', error);
    return null;
  }
}

/**
 * NOUVEAU : Fonction pour réinitialiser la progression
 */
Ihm_listeExo.resetProgress = function () {
  console.log('🔄 Réinitialisation de la progression...');
  
  // Réinitialiser niveauEtPb_arr
  var numL = 0;
  for (let num_Exo = 0; num_Exo < JoueExo.exoS.length; num_Exo++) {
    for (let numDiff = 0, max = Ihm_listeExo.maxExoPL; numDiff < max; numDiff++) {
      Ihm_listeExo.niveauEtPb_arr[numL] = { "prct": 0, "niv": 0 };
      numL++;
    }
  }
  
  // Activer seulement le premier exercice
  Ihm_listeExo.niveauEtPb_arr[0].prct = 1;
  
  // Sauvegarder la progression réinitialisée
  localStorage.setItem('learningStrings_progress', JSON.stringify({
    niveauEtPb_arr: Ihm_listeExo.niveauEtPb_arr
  }));
  
  console.log('✅ Progression réinitialisée');
  
  // Régénérer l'interface
  Ihm_listeExo.genereHTML(true);
};

/**
 * NOUVEAU : Fonction pour forcer la création d'un bouton manquant
 */
Ihm_listeExo.forceCreateButton = function (numExo, numDiff) {
  console.log(`🔧 Tentative de création forcée du bouton ${numExo}_${numDiff}`);
  
  // Vérifier si le bouton existe déjà
  const existingBtn = document.querySelector(`.numExDiff_${numExo}_${numDiff}`);
  if (existingBtn) {
    console.log('✅ Bouton trouvé, activation...');
    existingBtn.classList.remove("inActifBtn", "inactifBtn");
    existingBtn.classList.add("actifBtn", "cliclic");
    return;
  }
  
  // Si le bouton n'existe pas, régénérer l'HTML complet
  console.log('🔄 Régénération de l\'HTML pour créer le bouton manquant');
  Ihm_listeExo.genereHTML();
  
  // Vérifier à nouveau après régénération
  setTimeout(() => {
    const newBtn = document.querySelector(`.numExDiff_${numExo}_${numDiff}`);
    if (newBtn) {
      newBtn.classList.remove("inActifBtn", "inactifBtn");
      newBtn.classList.add("actifBtn", "cliclic");
      console.log('✅ Bouton créé et activé avec succès');
    } else {
      console.error('❌ Impossible de créer le bouton');
    }
  }, 100);
}

/**
 * ========================================
 * CORRECTIONS INTÉGRÉES DES FICHIERS FIX-
 * ========================================
 */

/**
 * Correction des états des boutons
 * Corrige les conflits entre actifBtn et inActifBtn
 */
Ihm_listeExo.fixButtonStates = function() {
    const buttons = document.querySelectorAll('.exo_todo');
    let fixedCount = 0;
    
    buttons.forEach((button, index) => {
        const hasActifBtn = button.classList.contains('actifBtn');
        const hasInActifBtn = button.classList.contains('inActifBtn');
        const hasInactifBtn = button.classList.contains('inactifBtn');
        const hasCliclic = button.classList.contains('cliclic');
        
        // Détecter les conflits
        if (hasActifBtn && hasInActifBtn) {
            console.warn(`⚠️ Bouton ${index + 1} a actifBtn ET inActifBtn - correction...`);
            button.classList.remove('inActifBtn');
            fixedCount++;
        }
        
        if (hasActifBtn && hasInactifBtn) {
            console.warn(`⚠️ Bouton ${index + 1} a actifBtn ET inactifBtn - correction...`);
            button.classList.remove('inactifBtn');
            fixedCount++;
        }
        
        // Normaliser les classes inactives
        if (hasInactifBtn && !hasInActifBtn) {
            button.classList.remove('inactifBtn');
            button.classList.add('inActifBtn');
            console.log(`🔧 Normalisation: inactifBtn → inActifBtn pour le bouton ${index + 1}`);
        }
        
        // S'assurer que les boutons actifs ont cliclic
        if (hasActifBtn && !hasCliclic) {
            button.classList.add('cliclic');
            console.log(`🔧 Ajout de cliclic au bouton ${index + 1}`);
        }
    });
    
    if (fixedCount > 0) {
        console.log(`✅ ${fixedCount} boutons corrigés`);
    } else {
        console.log('✅ Aucun conflit détecté');
    }
};

// Exposer la fonction globalement
window.fixButtonStates = Ihm_listeExo.fixButtonStates;

/**
 * Charge l'avancement sauvegardé depuis localStorage
 */
Ihm_listeExo.loadProgress = function () {
  try {
    const progressData = localStorage.getItem('learningStrings_progress');
    if (progressData) {
      const progress = JSON.parse(progressData);
      console.log('📂 Avancement chargé depuis localStorage:', progress);
      
      // Restaurer l'état des exercices
      if (progress.niveauEtPb_arr && Array.isArray(progress.niveauEtPb_arr)) {
        Ihm_listeExo.niveauEtPb_arr = progress.niveauEtPb_arr;
        console.log('✅ État des exercices restauré');
      }
      
      // Mettre à jour l'interface
      if (typeof Ihm_listeExo.genereHTML === 'function') {
        Ihm_listeExo.genereHTML();
      }
      
      // Mettre à jour les états des boutons
      setTimeout(() => {
        if (typeof Ihm_listeExo.updateButtonStates === 'function') {
          Ihm_listeExo.updateButtonStates();
        }
      }, 100);
      
      return progress;
    } else {
      console.log('📂 Aucun avancement sauvegardé trouvé');
      return null;
    }
  } catch (error) {
    console.error('❌ Erreur lors du chargement de l\'avancement:', error);
    return null;
  }
}

/**
 * Efface l'avancement sauvegardé
 */
Ihm_listeExo.clearProgress = function () {
  try {
    localStorage.removeItem('learningStrings_progress');
    console.log('🗑️ Avancement effacé');
  } catch (error) {
    console.error('❌ Erreur lors de l\'effacement de l\'avancement:', error);
  }
}

/**
 * Obtient les informations sur le dernier exercice complété
 */
Ihm_listeExo.getLastCompletedExercise = function () {
  try {
    const progressData = localStorage.getItem('learningStrings_progress');
    if (progressData) {
      const progress = JSON.parse(progressData);
      return progress.lastCompletedExercise || null;
    }
    return null;
  } catch (error) {
    console.error('❌ Erreur lors de la récupération du dernier exercice:', error);
    return null;
  }
}

/**
 * Obtient les informations sur le prochain exercice à faire
 */
Ihm_listeExo.getNextExercise = function () {
  try {
    const progressData = localStorage.getItem('learningStrings_progress');
    if (progressData) {
      const progress = JSON.parse(progressData);
      return progress.nextExercise || null;
    }
    return null;
  } catch (error) {
    console.error('❌ Erreur lors de la récupération du prochain exercice:', error);
    return null;
  }
}
