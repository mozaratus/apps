/**
 * Menu de langue par drapeaux, commun à Impro, Coach, P'tit Carré et Body Hz (même présentation que RythmeClic).
 *   LangueMenu.render(hote, { langues, courante, choisir })  : la carte des drapeaux dans une page de paramètres
 *   LangueMenu.ouvrir({ langues, courante, choisir, classe }) : la même carte dans une petite fenêtre
 *   LangueMenu.drapeau(code)                                  : le SVG d'un drapeau
 * Écrit en ES5 pour les vieux téléphones.
 */
window.LangueMenu = (function () {
    'use strict';
    var bandesV = function (a, b, c) { return '<rect width="10" height="20" fill="' + a + '"/><rect x="10" width="10" height="20" fill="' + b + '"/><rect x="20" width="10" height="20" fill="' + c + '"/>'; };
    var bandesH = function (a, b, c) { return '<rect width="30" height="6.67" fill="' + a + '"/><rect y="6.67" width="30" height="6.67" fill="' + b + '"/><rect y="13.33" width="30" height="6.67" fill="' + c + '"/>'; };
    var DRAPEAUX = {
        fr: bandesV('#0055A4', '#FFFFFF', '#EF4135'),
        it: bandesV('#009246', '#FFFFFF', '#CE2B37'),
        de: bandesH('#000000', '#DD0000', '#FFCE00'),
        es: '<rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/>',
        en: '<rect width="30" height="20" fill="#012169"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#FFFFFF" stroke-width="4"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#C8102E" stroke-width="2"/><path d="M15,0 V20 M0,10 H30" stroke="#FFFFFF" stroke-width="6"/><path d="M15,0 V20 M0,10 H30" stroke="#C8102E" stroke-width="3.5"/>',
        ar: '<rect width="30" height="20" fill="#006C35"/><rect x="6" y="7" width="18" height="2.2" rx="1" fill="#FFFFFF"/><rect x="8" y="11.5" width="14" height="1.5" rx="0.7" fill="#FFFFFF"/>',
        hi: bandesH('#FF9933', '#FFFFFF', '#138808') + '<circle cx="15" cy="10" r="2.4" fill="none" stroke="#000080" stroke-width="1"/>',
        zh: '<rect width="30" height="20" fill="#DE2910"/><path fill="#FFDE00" d="M6.5 2.6l1 3h3.1L8.1 7.4l1 3-2.6-1.8-2.5 1.8 1-3L2.4 5.6h3.1z"/><g fill="#FFDE00"><circle cx="12.5" cy="2.8" r=".9"/><circle cx="14.6" cy="5" r=".9"/><circle cx="14.6" cy="8" r=".9"/><circle cx="12.5" cy="10.2" r=".9"/></g>'
    };
    var NOMS = { fr: 'Français', en: 'English', es: 'Español', de: 'Deutsch', it: 'Italiano', ar: 'العربية', hi: 'हिन्दी', zh: '中文' };
    var TITRE = { fr: 'Langue', en: 'Language', es: 'Idioma', de: 'Sprache', it: 'Lingua', ar: 'اللغة', hi: 'भाषा', zh: '语言' };
    var FERMER = { fr: 'Fermer', en: 'Close', es: 'Cerrar', de: 'Schließen', it: 'Chiudi', ar: 'إغلاق', hi: 'बंद करें', zh: '关闭' };

    function drapeau(code) {
        return '<svg class="lm-drapeau" viewBox="0 0 30 20" aria-hidden="true">' + (DRAPEAUX[code] || '') + '</svg>';
    }

    function render(hote, options) {
        if (!hote) return;
        var courante = options.courante();
        var boutons = options.langues.map(function (code) {
            var actif = code === courante;
            return '<button type="button" class="lm-btn' + (actif ? ' lm-actif' : '') + '" data-langue="' + code + '" lang="' + code + '" aria-pressed="' + actif +
                '" aria-label="' + NOMS[code] + '" title="' + NOMS[code] + '">' + drapeau(code) + '<span class="lm-code">' + code.toUpperCase() + '</span></button>';
        }).join('');
        hote.innerHTML = '<div class="lm-carte" dir="' + (courante === 'ar' ? 'rtl' : 'ltr') + '"><div class="lm-tete">' +
            '<span class="lm-titre"><svg class="lm-globe" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3.5 9h17M3.5 15h17"/></g></svg> ' + TITRE[courante] + '</span>' +
            '<span class="lm-nom">' + NOMS[courante] + '</span></div>' +
            '<div class="lm-drapeaux" role="group" aria-label="' + TITRE[courante] + '">' + boutons + '</div></div>';
        Array.prototype.forEach.call(hote.querySelectorAll('.lm-btn'), function (bouton) {
            bouton.addEventListener('click', function () {
                var code = bouton.getAttribute('data-langue');
                if (code !== options.courante()) options.choisir(code);
                render(hote, options);
                var nouveau = hote.querySelector('[data-langue="' + code + '"]');
                if (nouveau) nouveau.focus();
            });
        });
    }

    function ouvrir(options) {
        var fond = document.createElement('div');
        fond.className = 'lm-fond ' + (options.classe || '');
        fond.innerHTML = '<div class="lm-fenetre" role="dialog" aria-modal="true" aria-label="' + TITRE[options.courante()] + '"><div class="lm-hote"></div><button type="button" class="lm-fermer"></button></div>';
        var avant = document.activeElement;
        var fermeture = fond.querySelector('.lm-fermer');
        var hote = fond.querySelector('.lm-hote');
        var libelle = function () { fermeture.textContent = FERMER[options.courante()]; };
        var fermer = function () {
            document.removeEventListener('keydown', clavier, true);
            if (fond.parentNode) fond.parentNode.removeChild(fond);
            if (avant && avant.focus) avant.focus();
        };
        var clavier = function (e) {
            if (e.key === 'Escape') { e.stopPropagation(); fermer(); }
        };
        render(hote, {
            langues: options.langues,
            courante: options.courante,
            choisir: function (code) { options.choisir(code); libelle(); }
        });
        libelle();
        fermeture.addEventListener('click', fermer);
        fond.addEventListener('click', function (e) { if (e.target === fond) fermer(); });
        document.addEventListener('keydown', clavier, true);
        document.body.appendChild(fond);
        (hote.querySelector('.lm-actif') || fermeture).focus();
    }

    return { render: render, ouvrir: ouvrir, drapeau: drapeau };
})();
