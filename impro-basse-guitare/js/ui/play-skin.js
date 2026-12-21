/**
 * HABILLAGES DU BOUTON ▶ (ImproBasseGuitare)
 * ==========================================
 * Le gros bouton Lecture/Stop change d'habit :
 *   - « Selon le rythme » (par défaut) : chaque style de batterie a le sien
 *       Rock → Feu, Pop → Bonbon, Blues → Nuit bleue, Funk → Disco,
 *       Bossa → Vagues, Jazz → Cuivre, Ballade → Aurore, Clic → Classique
 *   - « Surprise » : un habit tiré au hasard à chaque ouverture de l'app
 *   - ou un habit fixe, choisi dans Paramètres > Batterie.
 * Pendant la lecture, le bouton bat la mesure (petit rebond sur chaque temps,
 * plus fort sur le 1er temps), calé sur l'horloge audio de la batterie.
 * Les animations s'arrêtent si le téléphone demande moins d'animations.
 *
 * Réglage gardé dans localStorage (clé ibg_playSkin).
 * Styles : css/play-skins.css
 *
 * API (window.PlaySkin) :
 *   appliquer()                 met à jour l'habit (appelé quand le style de batterie change)
 *   temps(quand, ctx, premier)  un temps de batterie va sonner à l'instant audio « quand »
 *   construireReglages(el)      construit le choix de l'habit dans el
 */
(function () {
  'use strict';

  var CLE = 'ibg_playSkin';
  var HABITS = ['feu', 'bonbon', 'nuit', 'disco', 'vagues', 'cuivre', 'aurore', 'classique'];
  var PAR_STYLE = { rock: 'feu', pop: 'bonbon', blues: 'nuit', funk: 'disco', bossa: 'vagues', jazz: 'cuivre', ballade: 'aurore', clic: 'classique' };

  var TXT = {
    fr: { lire: 'Lecture', stop: 'Stop', titre: 'Bouton Lecture', rythme: 'Selon le rythme', surprise: 'Surprise', aide: 'Selon le rythme\u00a0: le bouton change avec le style de batterie. Surprise\u00a0: un nouveau à chaque ouverture.',
      h: { feu: 'Feu', bonbon: 'Bonbon', nuit: 'Nuit bleue', disco: 'Disco', vagues: 'Vagues', cuivre: 'Cuivre', aurore: 'Aurore', classique: 'Classique' } },
    en: { lire: 'Play', stop: 'Stop', titre: 'Play button', rythme: 'Follow the rhythm', surprise: 'Surprise', aide: 'Follow the rhythm: the button changes with the drum style. Surprise: a new one each time you open the app.',
      h: { feu: 'Fire', bonbon: 'Candy', nuit: 'Blue night', disco: 'Disco', vagues: 'Waves', cuivre: 'Brass', aurore: 'Aurora', classique: 'Classic' } },
    it: { lire: 'Riproduci', stop: 'Stop', titre: 'Pulsante Play', rythme: 'Segue il ritmo', surprise: 'Sorpresa', aide: 'Segue il ritmo: il pulsante cambia con lo stile di batteria. Sorpresa: uno nuovo a ogni apertura.',
      h: { feu: 'Fuoco', bonbon: 'Caramella', nuit: 'Notte blu', disco: 'Disco', vagues: 'Onde', cuivre: 'Ottone', aurore: 'Aurora', classique: 'Classico' } },
    de: { lire: 'Abspielen', stop: 'Stopp', titre: 'Play-Taste', rythme: 'Passend zum Rhythmus', surprise: 'Überraschung', aide: 'Passend zum Rhythmus: Die Taste wechselt mit dem Schlagzeugstil. Überraschung: bei jedem Start eine neue.',
      h: { feu: 'Feuer', bonbon: 'Bonbon', nuit: 'Blaue Nacht', disco: 'Disco', vagues: 'Wellen', cuivre: 'Messing', aurore: 'Polarlicht', classique: 'Klassisch' } },
    es: { lire: 'Reproducir', stop: 'Detener', titre: 'Botón Play', rythme: 'Según el ritmo', surprise: 'Sorpresa', aide: 'Según el ritmo: el botón cambia con el estilo de batería. Sorpresa: uno nuevo cada vez que abres la app.',
      h: { feu: 'Fuego', bonbon: 'Caramelo', nuit: 'Noche azul', disco: 'Disco', vagues: 'Olas', cuivre: 'Metal', aurore: 'Aurora', classique: 'Clásico' } },
    zh: { lire: '播放', stop: '停止', titre: '播放按钮', rythme: '随节奏变化', surprise: '惊喜', aide: '随节奏变化：按钮随鼓的风格改变。惊喜：每次打开应用换一个。',
      h: { feu: '火焰', bonbon: '糖果', nuit: '蓝色夜晚', disco: '迪斯科', vagues: '海浪', cuivre: '铜管', aurore: '极光', classique: '经典' } },
    hi: { lire: 'चलाएँ', stop: 'रोकें', titre: 'प्ले बटन', rythme: 'लय के अनुसार', surprise: 'सरप्राइज़', aide: 'लय के अनुसार: ड्रम स्टाइल के साथ बटन बदलता है। सरप्राइज़: ऐप खोलने पर हर बार नया।',
      h: { feu: 'आग', bonbon: 'कैंडी', nuit: 'नीली रात', disco: 'डिस्को', vagues: 'लहरें', cuivre: 'पीतल', aurore: 'ऑरोरा', classique: 'क्लासिक' } },
    ar: { lire: 'تشغيل', stop: 'إيقاف', titre: 'زر التشغيل', rythme: 'حسب الإيقاع', surprise: 'مفاجأة', aide: 'حسب الإيقاع: يتغيّر الزر مع أسلوب الطبول. مفاجأة: زر جديد في كل مرة تفتح فيها التطبيق.',
      h: { feu: 'نار', bonbon: 'حلوى', nuit: 'ليل أزرق', disco: 'ديسكو', vagues: 'أمواج', cuivre: 'نحاس', aurore: 'شفق', classique: 'كلاسيكي' } }
  };
  function langue() {
    var l = 'fr';
    try { if (window.CloodSql && CloodSql.getLang) l = CloodSql.getLang(); } catch (e) {}
    return TXT[l] ? l : 'fr';
  }
  function t() { return TXT[langue()]; }

  // ------------------------------------------------------------ Réglage
  var mode = 'rythme';
  try { var m = localStorage.getItem(CLE); if (m && (m === 'rythme' || m === 'surprise' || HABITS.indexOf(m) >= 0)) mode = m; } catch (e) {}

  // Surprise : tiré une fois par ouverture de l'app, jamais deux fois de suite le même
  var habitSurprise = (function () {
    var dernier = null;
    try { dernier = localStorage.getItem(CLE + '_dernier'); } catch (e) {}
    var choix = HABITS.filter(function (h) { return h !== dernier && h !== 'classique'; });
    var h = choix[Math.floor(Math.random() * choix.length)];
    try { localStorage.setItem(CLE + '_dernier', h); } catch (e) {}
    return h;
  })();

  function habitCourant() {
    if (mode === 'surprise') return habitSurprise;
    if (mode !== 'rythme') return mode;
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
    majReglages();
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

  // ------------------------------------------------------------ Réglages (onglet Batterie)
  var hote = null;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // Les deux derniers mots restent ensemble : jamais un mot seul en fin de texte
  function sansVeuve(s) { return String(s).replace(/ (\S+)$/, '\u00a0$1'); }

  function construireReglages(conteneur) {
    hote = conteneur || hote;
    if (!hote) return;
    var T = t();
    hote.innerHTML = '';
    hote.className = 'settings-section ps-reglages';
    hote.setAttribute('dir', langue() === 'ar' ? 'rtl' : 'ltr');

    var h3 = document.createElement('h3');
    h3.innerHTML = '<span class="ps-titre-ico" aria-hidden="true"></span> <span>' + esc(T.titre) + '</span>';
    hote.appendChild(h3);

    var modes = document.createElement('div');
    modes.className = 'bat-seg ps-modes';
    modes.setAttribute('role', 'radiogroup');
    [['rythme', T.rythme], ['surprise', T.surprise]].forEach(function (x) {
      var b = document.createElement('button');
      b.type = 'button'; b.dataset.mode = x[0]; b.textContent = x[1];
      b.setAttribute('role', 'radio');
      b.onclick = function () { choisir(x[0]); };
      modes.appendChild(b);
    });
    hote.appendChild(modes);

    var grille = document.createElement('div');
    grille.className = 'ps-grille';
    grille.setAttribute('role', 'radiogroup');
    grille.setAttribute('aria-label', T.titre);
    HABITS.forEach(function (h) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ps-choix'; b.dataset.habit = h;
      b.setAttribute('role', 'radio');
      var mini = document.createElement('span');
      mini.className = 'ps-mini';
      mini.setAttribute('aria-hidden', 'true');
      var nom = document.createElement('span');
      nom.className = 'ps-nom'; nom.textContent = T.h[h].replace(/ /g, '\u00a0'); // « Nuit bleue » jamais coupé
      b.appendChild(mini); b.appendChild(nom);
      habiller(mini, h);
      b.onclick = function () { choisir(h); };
      grille.appendChild(b);
    });
    hote.appendChild(grille);

    var aide = document.createElement('div');
    aide.className = 'bat-hint ps-aide'; aide.textContent = sansVeuve(T.aide);
    hote.appendChild(aide);
    majReglages();
  }

  function majReglages() {
    if (!hote) return;
    var courant = habitCourant();
    Array.prototype.forEach.call(hote.querySelectorAll('.ps-modes button'), function (b) {
      var on = b.dataset.mode === mode;
      b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(hote.querySelectorAll('.ps-choix'), function (b) {
      var fixe = b.dataset.habit === mode;
      b.classList.toggle('on', fixe);
      b.classList.toggle('auto', !fixe && b.dataset.habit === courant); // habit en cours, choisi par le rythme ou la surprise
      b.setAttribute('aria-checked', fixe ? 'true' : 'false');
    });
  }

  function choisir(m) {
    mode = m;
    try { localStorage.setItem(CLE, m); } catch (e) {}
    appliquer();
  }

  document.addEventListener('tutorialLanguageChanged', function () { majNom(bouton()); if (hote) construireReglages(hote); });

  function init() {
    appliquer();
    var h = document.getElementById('playSkin-host');
    if (h) construireReglages(h);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.PlaySkin = { appliquer: appliquer, temps: temps, construireReglages: construireReglages, habitCourant: habitCourant, _choisir: choisir };
})();
