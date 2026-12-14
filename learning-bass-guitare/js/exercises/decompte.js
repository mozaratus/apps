/**
 * Lié à la fenêtre modalDecompte4
 */
function Decompte() { }

Decompte.pos = 0;
Decompte.countdownValue = 4; // NOUVEAU : Variable pour le décompte visuel
    // console.log('🎯 Initialisation Decompte.pos:', Decompte.pos); // LOGS SUPPRIMÉS POUR PERFORMANCE

/**
 * Affiche le décompte suivant 4,3,2,1... à chaque appel
 */
Decompte.go = function () {
  // CORRECTION : Protection contre le redémarrage du décompte
  if (Decompte.pos === 1000) {
    console.log('⛔ Décompte.go() ignoré - décompte déjà terminé (pos=1000)');
    return;
  }
  
  // DEBUG : Tracer chaque appel à Decompte.go()
  console.log('🔍 [DECOMPTE-DEBUG] Decompte.go() appelé - pos actuel:', Decompte.pos);
  
  // Garde anti-double appel si un tick vient trop vite
  const now = Date.now();
  const minDelta = (typeof Ihm_exo !== 'undefined' && Ihm_exo.delayBPMCroche) ? Ihm_exo.delayBPMCroche : 250;
  Decompte._lastGo = Decompte._lastGo || 0;
  if (now - Decompte._lastGo < minDelta * 0.9) {
    console.log('⛔ Décompte.go() ignoré (appel trop rapproché)');
    return;
  }
  Decompte._lastGo = now;
  
  // DEBUG : Tracer la progression du décompte
  console.log('🔍 [DECOMPTE-DEBUG] Progression - pos avant:', Decompte.pos, 'countdownValue avant:', Decompte.countdownValue);
  // CORRECTION : Logique unifiée pour le décompte
  if (Decompte.pos === 0) {
    // Premier appel : commencer à 4
    Decompte.pos = 1;
    Decompte.countdownValue = 4;
  } else {
    // Appels suivants : incrémenter la position et décrémenter le décompte
    Decompte.pos++;
    Decompte.countdownValue = 5 - Decompte.pos; // 4,3,2,1
  }
  
  console.log('🔢 Décompte: position=' + Decompte.pos + ', valeur=' + Decompte.countdownValue);
  console.log('⏰ Temps décompte: ' + Date.now());
  
  // NOUVEAU : Logs détaillés pour le débogage
  console.log('🔍 [DECOMPTE-DEBUG] Decompte.go() appelé');
  console.log('🔍 [DECOMPTE-DEBUG] Decompte.pos:', Decompte.pos);
  console.log('🔍 [DECOMPTE-DEBUG] Decompte.countdownValue:', Decompte.countdownValue);

  // Masquer tous les chiffres - CORRECTION : Masquer les conteneurs ET les spans internes
  document.querySelectorAll(".modalDecompte4 span[class^='sp']").forEach(function (elem) {
    elem.style.display = "none";
  });
  document.querySelectorAll(".modalDecompte4 span[class^='sp'] span").forEach(function (elem) {
    elem.style.display = "none";
    elem.style.fontSize = "160px";
    elem.style.opacity = "1";
  });
  
  // CORRECTION : Afficher le chiffre correspondant au décompte (4,3,2,1)
  Decompte.start();
  
  // Jouer un son pour le décompte
  console.log('🎵 Décompte.go() - Tentative de jouer métronome, valeur:', Decompte.countdownValue);
  if (typeof AMP !== 'undefined' && AMP.metronome_fx) {
    console.log('✅ AMP.metronome_fx disponible, appel...');
    AMP.metronome_fx();
  } else {
    console.warn('⚠️ AMP.metronome_fx non disponible');
  }
  
  // CORRECTION : Arrêter APRÈS avoir affiché le "1" (position 4)
  if (Decompte.pos > 4) {
    console.log('🎯 Décompte terminé (pos > 4), arrêt immédiat pour le mode pratique');
    // 🎯 CORRECTION : Arrêt immédiat pour le mode pratique, pas d'attente
    Decompte.stop();
  }
}

/**
 * Les chiffres sont gros et passent à petit à la fin du timer
 */
Decompte.start = function () {
  console.log('🎯 Decompte.start() - pos:', Decompte.pos, ', valeur:', Decompte.countdownValue);
  
  // Afficher le modal
  const modal = document.querySelector(".modalDecompte4");
  if (modal) {
    modal.style.display = "block";
    console.log('✅ Modal décompte affiché');
  } else {
    console.error('❌ Modal décompte non trouvé');
    return;
  }

  // Affichage via le composant réutilisable (animation "pop" + traînée)
  const spIndex = Decompte.pos === 0 ? 1 : Decompte.pos;
  if (window.CountdownOverlay) {
    if (!Decompte._overlay) {
      Decompte._overlay = new window.CountdownOverlay({ container: '.modalDecompte4' });
    }
    Decompte._overlay.show(spIndex);
    console.log('✅ Chiffre', Decompte.countdownValue, 'affiché (overlay, position', spIndex, ')');
    return;
  }

  // Fallback legacy (sans overlay)
  const spElement = document.querySelector(".modalDecompte4 .sp" + spIndex);
  if (spElement) {
    spElement.style.display = "block";
    console.log('✅ Chiffre', Decompte.countdownValue, 'affiché (position', spIndex, ')');
    const spSpanElement = document.querySelector(".modalDecompte4 .sp" + spIndex + " span");
    if (spSpanElement) {
      spSpanElement.style.display = "block";
      spSpanElement.style.fontSize = "160px";
      spSpanElement.style.opacity = "1";
      const animationDelay = Ihm_exo.delayBPM ? Ihm_exo.delayBPM / 2 : 250;
      window.setTimeout(() => {
        spSpanElement.style.fontSize = "10px";
        spSpanElement.style.opacity = "0.1";
      }, animationDelay);
    }
  } else {
    console.error('❌ Élément .sp' + spIndex + ' non trouvé');
  }
}

/**
 * Réinitialiser le décompte
 */
Decompte.reset = function () {
  console.log('🔄 Decompte.reset() appelé');
  Decompte.pos = 0;
  Decompte.countdownValue = 4; // NOUVEAU : Réinitialiser aussi la valeur du décompte
  
  // 🎯 CORRECTION : Masquer tous les éléments du décompte pour éviter la superposition
  document.querySelectorAll(".modalDecompte4 span[class^='sp']").forEach(function (elem) {
    elem.style.display = "none";
  });
  document.querySelectorAll(".modalDecompte4 span[class^='sp'] span").forEach(function (elem) {
    elem.style.display = "none";
    elem.style.fontSize = "160px";
    elem.style.opacity = "1";
  });
  
  // Masquer le modal
  const modal = document.querySelector(".modalDecompte4");
  if (modal) {
    modal.style.display = "none";
  }
  
  console.log('🔄 Decompte.pos remis à 0, countdownValue remis à 4, tous les éléments masqués');
}

/**
 * On cache tout et remet les chiffres en gros, pret à repartir...
 */
Decompte.stop = function () {
      console.log('🛑 Decompte.stop() appelé, pos avant:', Decompte.pos);
  document.querySelector(".modalDecompte4").style.display = "none";

  document.querySelectorAll(".modalDecompte4 span[class^='sp'] span").forEach(function (elem) {
    elem.style.fontSize = "160px";
    elem.style.opacity = "1";
  });
  // 🎯 CORRECTION : Ne plus forcer l'affichage du .sp1 pour éviter la superposition
  // document.querySelector(".modalDecompte4 .sp1").style.display = "block";
  //

  // 1000 indique la fin...
  Decompte.pos = 1000;
      console.log('🛑 Decompte.stop() terminé, pos après:', Decompte.pos);
  
  // CORRECTION : Ne pas appeler AMP.playPartocheIHM() ici car cela interfère avec le timer métronome
  // L'exercice se lancera automatiquement via le timer métronome quand Decompte.pos === 1000
  console.log('🎯 Décompte terminé, exercice prêt à démarrer via timer métronome');
  
  // 🎼 MODE PRATIQUE : Le timer du décompte gère le lancement des accords
  // Plus besoin d'appeler demarrerLectureAccords() ici car c'est géré par le timer
  if (typeof JoueExo !== 'undefined' && JoueExo.niveau === 3 && typeof JouePratique !== 'undefined') {
    console.log('🎼 MODE PRATIQUE - Décompte terminé, timer gère le lancement des accords');
  }
}
