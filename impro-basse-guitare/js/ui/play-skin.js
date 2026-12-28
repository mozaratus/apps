/**
 * HABILLAGES DU BOUTON ▶ (ImproBasseGuitare)
 * ==========================================
 * Le gros bouton Lecture/Stop change d'habit avec le style de batterie :
 *   Rock → Feu, Pop → Bonbon, Blues → Nuit bleue, Funk → Disco,
 *   Bossa → Vagues, Jazz → Cuivre, Ballade → Aurore, Clic → Classique
 * C'est un simple décor : pas de réglage.
 * Pendant la lecture, le bouton bat la mesure (petit rebond sur chaque temps,
 * plus fort sur le 1er temps), calé sur l'horloge audio de la batterie.
 * Les animations s'arrêtent si le téléphone demande moins d'animations.
 *
 * Styles : css/play-skins.css
 *
 * API (window.PlaySkin) :
 *   appliquer()                 met à jour l'habit (appelé quand le style de batterie change)
 *   temps(quand, ctx, premier)  un temps de batterie va sonner à l'instant audio « quand »
 */
(function () {
  'use strict';

  var HABITS = ['feu', 'bonbon', 'nuit', 'disco', 'vagues', 'cuivre', 'aurore', 'classique'];
  var PAR_STYLE = { rock: 'feu', pop: 'bonbon', blues: 'nuit', funk: 'disco', bossa: 'vagues', jazz: 'cuivre', ballade: 'aurore', clic: 'classique' };

  var TXT = {
    fr: { lire: 'Lecture', stop: 'Stop' },
    en: { lire: 'Play', stop: 'Stop' },
    it: { lire: 'Riproduci', stop: 'Stop' },
    de: { lire: 'Abspielen', stop: 'Stopp' },
    es: { lire: 'Reproducir', stop: 'Detener' },
    zh: { lire: '播放', stop: '停止' },
    hi: { lire: 'चलाएँ', stop: 'रोकें' },
    ar: { lire: 'تشغيل', stop: 'إيقاف' }
  };
  function langue() {
    var l = 'fr';
    try { if (window.CloodSql && CloodSql.getLang) l = CloodSql.getLang(); } catch (e) {}
    return TXT[l] ? l : 'fr';
  }
  function t() { return TXT[langue()]; }

  function habitCourant() {
    var st = 'rock';
    try { if (window.Batterie && Batterie.getStyle) st = Batterie.getStyle(); } catch (e) {}
    return PAR_STYLE[st] || 'feu';
  }

  // ------------------------------------------------------------ Habillage d'un bouton
  function habiller(btn, habit) {
    if (!btn) return;
    if (!btn.querySelector(':scope > .ps-fx1')) {
      var f1 = document.createElement('span'); f1.className = 'ps-fx ps-fx1'; f1.setAttribute('aria-hidden', 'true');
      var f2 = document.createElement('span'); f2.className = 'ps-fx ps-fx2'; f2.setAttribute('aria-hidden', 'true');
      btn.insertBefore(f2, btn.firstChild); btn.insertBefore(f1, btn.firstChild);
    }
    HABITS.forEach(function (h) { btn.classList.toggle('ps-' + h, h === habit); });
    btn.classList.add('ps-on');
  }

  function bouton() { return document.querySelector('#cadreSpeedPlay_div .btnJoueExo.playStop'); }

  // Nom lu par les lecteurs d'écran (le bouton n'a pas de texte visible)
  function majNom(b) {
    if (!b) return;
    var nom = b.classList.contains('playing') ? t().stop : t().lire;
    if (b.getAttribute('aria-label') !== nom) { b.setAttribute('aria-label', nom); b.title = nom; }
  }
  var observe = false;
  function appliquer() {
    var b = bouton();
    habiller(b, habitCourant());
    majNom(b);
    if (b && !observe && window.MutationObserver) {
      observe = true;
      new MutationObserver(function () { majNom(b); }).observe(b, { attributes: true, attributeFilter: ['class'] });
    }
  }

  // ------------------------------------------------------------ Battement sur les temps
  var file = [], ctxAudio = null;
  function temps(quand, ctx, premier) {
    if (!ctx) return;
    ctxAudio = ctx;
    file.push({ quand: quand, premier: !!premier });
    if (file.length > 32) file.splice(0, file.length - 32);
  }
  function boucle() {
    if (ctxAudio && file.length && file[0].quand <= ctxAudio.currentTime) {
      var f = null;
      while (file.length && file[0].quand <= ctxAudio.currentTime) f = file.shift();
      var b = bouton();
      if (b && f) {
        b.classList.remove('ps-temps', 'ps-temps1');
        void b.offsetWidth; // relance l'animation même si deux temps se suivent de près
        b.classList.add(f.premier ? 'ps-temps1' : 'ps-temps');
        clearTimeout(b._psT);
        b._psT = setTimeout(function () { b.classList.remove('ps-temps', 'ps-temps1'); }, 160);
      }
    }
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);

  document.addEventListener('tutorialLanguageChanged', function () { majNom(bouton()); });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', appliquer);
  else appliquer();

  window.PlaySkin = { appliquer: appliquer, temps: temps };
})();
