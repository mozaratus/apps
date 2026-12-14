/*
 * Mes autres apps — module commun aux 5 applications (RythmeClic, Impro Jam, Coach Manche,
 * P'tit Carré, Body Hz Binaural).
 *
 * Les données (apps, accroches, textes de l'interface en 10 langues) sont dans
 * autres-apps-data.js, généré depuis apps.json par __ToStore/sync-autres-apps.sh.
 * Ne pas modifier les copies dans les apps : modifier _autres-apps/ puis relancer le script.
 *
 * Utilisation :
 *   AutresApps.init({ current: 'coach', getLang: function () { return 'fr'; } });
 *   AutresApps.render(conteneur);          // remplit un onglet de paramètres
 *   AutresApps.openPanel();                // ouvre le panneau plein écran (Body Hz)
 *   AutresApps.t('tabLabel');              // texte traduit de l'interface
 *   AutresApps.applyLabels(racine);        // remplit les éléments [data-aa-text] / [data-aa-aria]
 */
(function () {
    'use strict';

    var DATA = window.AUTRES_APPS_DATA || { apps: [], ui: { en: {} } };
    var config = {
        current: null,
        getLang: function () { return 'fr'; },
        basePath: guessBasePath()
    };

    function guessBasePath() {
        var scripts = document.getElementsByTagName('script');
        for (var i = scripts.length - 1; i >= 0; i--) {
            var src = scripts[i].getAttribute('src') || '';
            var idx = src.indexOf('autres-apps.js');
            if (idx !== -1) return src.slice(0, idx);
        }
        return 'autres-apps/';
    }

    function lang() {
        var raw = '';
        try { raw = config.getLang() || ''; } catch (e) { raw = ''; }
        var code = String(raw).toLowerCase().split(/[-_]/)[0];
        return DATA.ui[code] ? code : (DATA.ui.en ? 'en' : 'fr');
    }

    function pick(map) {
        if (!map || typeof map === 'string') return map || '';
        var l = lang();
        return map[l] || map.en || map.fr || '';
    }

    function t(key, params) {
        var table = DATA.ui[lang()] || {};
        var text = table[key] || (DATA.ui.en || {})[key] || '';
        if (params) {
            Object.keys(params).forEach(function (k) {
                text = text.split('{' + k + '}').join(params[k]);
            });
        }
        return text;
    }

    function esc(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function isNative() {
        if (window.cordova) return true;
        var cap = window.Capacitor;
        return !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
    }

    /* Fiche Google Play : application Play Store sur le téléphone (market://), sinon le site. */
    function openStore(packageId) {
        if (!packageId) return;
        var webUrl = 'https://play.google.com/store/apps/details?id=' + encodeURIComponent(packageId);
        if (!isNative()) {
            window.open(webUrl, '_blank', 'noopener');
            return;
        }
        openNative('market://details?id=' + encodeURIComponent(packageId), webUrl);
    }

    function openNative(nativeUrl, webUrl) {
        var left = false;
        var onHide = function () { left = true; };
        document.addEventListener('pause', onHide, { once: true });
        document.addEventListener('visibilitychange', onHide, { once: true });
        window.location.href = nativeUrl;
        setTimeout(function () {
            document.removeEventListener('pause', onHide);
            document.removeEventListener('visibilitychange', onHide);
            if (!left) window.location.href = webUrl;
        }, 1500);
    }

    function openUrl(url) {
        if (!url) return;
        if (isNative()) window.location.href = url;
        else window.open(url, '_blank', 'noopener');
    }

    function appHtml(app) {
        var name = app.name;
        var button = app.published
            ? '<button type="button" class="aa-store-btn" data-aa-package="' + esc(app.packageId) + '">' + esc(t('storeButton')) + '</button>'
            : '<span class="aa-store-btn aa-store-btn--soon">' + esc(t('comingSoon')) + '</span>';
        return '' +
            '<section class="aa-app">' +
                '<div class="aa-poster">' +
                    '<h3 class="aa-name">' + esc(name) + '</h3>' +
                    '<p class="aa-tagline"><span class="aa-green">' + esc(pick(app.tagA)) + '</span> <span class="aa-red">' + esc(pick(app.tagB)) + '</span></p>' +
                    '<p class="aa-sub">' + esc(pick(app.sub)) + '</p>' +
                    '<img class="aa-shot" src="' + esc(config.basePath + app.image) + '" alt="' + esc(t('screenshotAlt', { name: name })) + '" loading="lazy">' +
                '</div>' +
                button +
            '</section>';
    }

    function render(container) {
        if (!container) return;
        var apps = (DATA.apps || []).filter(function (a) { return a.id !== config.current; });
        var html = '<div class="aa-root" dir="' + (lang() === 'ar' ? 'rtl' : 'ltr') + '" lang="' + lang() + '">' +
            '<p class="aa-intro">' + esc(t('intro')) + '</p>' +
            apps.map(appHtml).join('');
        if (DATA.developerUrl) {
            html += '<button type="button" class="aa-all" data-aa-url="' + esc(DATA.developerUrl) + '">' + esc(t('allApps')) + '</button>';
        }
        html += '</div>';
        container.innerHTML = html;

        Array.prototype.forEach.call(container.querySelectorAll('[data-aa-package]'), function (btn) {
            btn.addEventListener('click', function () { openStore(btn.getAttribute('data-aa-package')); });
        });
        var all = container.querySelector('[data-aa-url]');
        if (all) all.addEventListener('click', function () { openUrl(all.getAttribute('data-aa-url')); });
    }

    function applyLabels(root) {
        root = root || document;
        Array.prototype.forEach.call(root.querySelectorAll('[data-aa-text]'), function (el) {
            el.textContent = t(el.getAttribute('data-aa-text'));
        });
        Array.prototype.forEach.call(root.querySelectorAll('[data-aa-aria]'), function (el) {
            var text = t(el.getAttribute('data-aa-aria'));
            el.setAttribute('aria-label', text);
            el.setAttribute('title', text);
        });
    }

    /* Panneau plein écran (utilisé par Body Hz, qui n'a pas d'onglet de paramètres). */
    var panel = null;
    var onKey = function (e) { if (e.key === 'Escape') closePanel(); };

    function openPanel() {
        closePanel();
        panel = document.createElement('div');
        panel.className = 'aa-panel-backdrop';
        panel.innerHTML = '' +
            '<div class="aa-panel" role="dialog" aria-modal="true" aria-labelledby="aa-panel-title">' +
                '<div class="aa-panel-header">' +
                    '<h2 id="aa-panel-title">' + esc(t('tabLabel')) + '</h2>' +
                    '<button type="button" class="aa-panel-close" aria-label="' + esc(t('close')) + '"></button>' +
                '</div>' +
                '<div class="aa-panel-body"></div>' +
            '</div>';
        document.body.appendChild(panel);
        render(panel.querySelector('.aa-panel-body'));
        panel.querySelector('.aa-panel-close').addEventListener('click', closePanel);
        panel.addEventListener('click', function (e) { if (e.target === panel) closePanel(); });
        document.addEventListener('keydown', onKey);
    }

    function closePanel() {
        if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
        panel = null;
        document.removeEventListener('keydown', onKey);
    }

    function init(options) {
        options = options || {};
        if (options.current) config.current = options.current;
        if (typeof options.getLang === 'function') config.getLang = options.getLang;
        if (options.basePath) config.basePath = options.basePath;
    }

    window.AutresApps = {
        init: init,
        render: render,
        t: t,
        applyLabels: applyLabels,
        openPanel: openPanel,
        closePanel: closePanel,
        openStore: openStore
    };
})();
