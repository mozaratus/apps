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
 *   AutresApps.noteSuccess();              // à appeler après un moment réussi (exercice validé,
 *                                          // partie gagnée…) : propose de noter l'app, 2 fois au plus,
 *                                          // seulement quand l'app est publiée ("published": true)
 *   AutresApps.sendFeedback();             // ouvre un e-mail de retour pré-rempli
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
            '<section class="aa-app aa-app--' + esc(app.id) + '">' +
                '<div class="aa-poster">' +
                    '<h3 class="aa-name">' + esc(name) + '</h3>' +
                    '<p class="aa-tagline"><span class="aa-green">' + esc(pick(app.tagA)) + '</span> <span class="aa-red">' + esc(pick(app.tagB)) + '</span></p>' +
                    '<p class="aa-sub">' + esc(pick(app.sub)) + '</p>' +
                    '<img class="aa-shot" src="' + esc(config.basePath + app.image) + '" alt="' + esc(t('screenshotAlt', { name: name })) + '" loading="lazy">' +
                '</div>' +
                button +
            '</section>';
    }

    function currentApp() {
        var list = DATA.apps || [];
        for (var i = 0; i < list.length; i++) if (list[i].id === config.current) return list[i];
        return null;
    }

    /* E-mail de retour : nom de l'app en objet, modèle du téléphone et version d'Android en bas du message. */
    function sendFeedback() {
        if (!DATA.contactEmail) return;
        var app = currentApp();
        var subject = (app ? app.name + ' – ' : '') + t('feedbackSubject');
        var body = '\n\n\n---\n' + (app ? app.name : '') + '\n' + (navigator.userAgent || '');
        var url = 'mailto:' + DATA.contactEmail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        window.location.href = url;
    }

    /* Demande d'avis : après la 3e réussite, puis une seule relance à la 12e, jamais après un clic sur « Laisser un avis ». */
    var KEY_SUCCES = 'aa_review_successes';
    var KEY_FAIT = 'aa_review_done';
    var PALIERS = [3, 12];

    function storeGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
    function storeSet(k, v) { try { window.localStorage.setItem(k, String(v)); } catch (e) {} }
    function markReviewed() { storeSet(KEY_FAIT, '1'); }

    function noteSuccess() {
        var app = currentApp();
        if (!app || !app.published || storeGet(KEY_FAIT) === '1') return;
        var n = (parseInt(storeGet(KEY_SUCCES), 10) || 0) + 1;
        storeSet(KEY_SUCCES, n);
        if (PALIERS.indexOf(n) !== -1) askReview(app);
    }

    function askReview(app) {
        closePanel();
        panel = document.createElement('div');
        panel.className = 'aa-panel-backdrop aa-panel-in-' + (config.current || 'none');
        panel.innerHTML = '' +
            '<div class="aa-panel aa-review" role="dialog" aria-modal="true" aria-labelledby="aa-panel-title">' +
                '<div class="aa-panel-header">' +
                    '<h2 id="aa-panel-title">' + esc(t('reviewTitle')) + '</h2>' +
                '</div>' +
                '<div class="aa-panel-body aa-root aa-in-' + esc(config.current || 'none') + '">' +
                    '<p class="aa-intro">' + esc(t('reviewText')) + '</p>' +
                    '<button type="button" class="aa-all" data-aa-yes="1">' + esc(t('reviewYes')) + '</button>' +
                    '<button type="button" class="aa-all aa-later" data-aa-later="1">' + esc(t('reviewLater')) + '</button>' +
                '</div>' +
            '</div>';
        document.body.appendChild(panel);
        panel.querySelector('[data-aa-yes]').addEventListener('click', function () {
            markReviewed();
            closePanel();
            openStore(app.packageId);
        });
        panel.querySelector('[data-aa-later]').addEventListener('click', closePanel);
        document.addEventListener('keydown', onKey);
    }

    /* Signature « Ozaratam – 2026 » : espaces insécables pour ne jamais couper la ligne. */
    var SIGNATURE = 'Ozaratam\u00a0\u2013\u00a02026';
    function signatureHtml() {
        ensureEngraveFilters();
        return '<p class="aa-signature" dir="ltr" lang="fr">' +
            '<span class="aa-engrave" data-aa-sig="' + esc(SIGNATURE) + '"><span class="aa-engrave-txt">' + esc(SIGNATURE) + '</span></span>' +
            '</p>';
    }

    /* Filtres SVG de la gravure (ajoutés une seule fois dans la page) : fond du creux légèrement
       assombri, ombre portée par le bord gauche, lumière sur le bord droit de chaque lettre.
       « clair » pour les fonds clairs, « sombre » pour Coach et Impro. */
    var ENGRAVE_FILTERS = '<filter id="aa-grave-clair" x="-5%" y="-25%" width="110%" height="150%" color-interpolation-filters="sRGB"><feFlood flood-color="#000" flood-opacity=".16"/><feComposite in2="SourceAlpha" operator="in" result="creux"/><feComponentTransfer in="SourceAlpha" result="inv"><feFuncA type="table" tableValues="1 0"/></feComponentTransfer><feOffset in="inv" dx="1.2" dy="0.6"/><feGaussianBlur stdDeviation="0.6"/><feComposite in2="SourceAlpha" operator="in" result="o3"/><feFlood flood-color="#000" flood-opacity=".5"/><feComposite in2="o3" operator="in" result="ombre"/><feOffset in="inv" dx="-1" dy="-0.2"/><feGaussianBlur stdDeviation="0.5"/><feComposite in2="SourceAlpha" operator="in" result="l3"/><feFlood flood-color="#fff" flood-opacity=".75"/><feComposite in2="l3" operator="in" result="lum"/><feOffset in="SourceAlpha" dx="0.7" dy="0.35"/><feComposite in2="SourceAlpha" operator="out" result="b2"/><feFlood flood-color="#fff" flood-opacity=".9"/><feComposite in2="b2" operator="in" result="bord"/><feMerge><feMergeNode in="creux"/><feMergeNode in="ombre"/><feMergeNode in="lum"/><feMergeNode in="bord"/></feMerge></filter><filter id="aa-grave-sombre" x="-5%" y="-25%" width="110%" height="150%" color-interpolation-filters="sRGB"><feFlood flood-color="#000" flood-opacity=".28"/><feComposite in2="SourceAlpha" operator="in" result="creux"/><feComponentTransfer in="SourceAlpha" result="inv"><feFuncA type="table" tableValues="1 0"/></feComponentTransfer><feOffset in="inv" dx="1.2" dy="0.6"/><feGaussianBlur stdDeviation="0.6"/><feComposite in2="SourceAlpha" operator="in" result="o3"/><feFlood flood-color="#000" flood-opacity=".7"/><feComposite in2="o3" operator="in" result="ombre"/><feOffset in="inv" dx="-1" dy="-0.2"/><feGaussianBlur stdDeviation="0.5"/><feComposite in2="SourceAlpha" operator="in" result="l3"/><feFlood flood-color="#fff" flood-opacity=".32"/><feComposite in2="l3" operator="in" result="lum"/><feOffset in="SourceAlpha" dx="0.7" dy="0.35"/><feComposite in2="SourceAlpha" operator="out" result="b2"/><feFlood flood-color="#fff" flood-opacity=".26"/><feComposite in2="b2" operator="in" result="bord"/><feMerge><feMergeNode in="creux"/><feMergeNode in="ombre"/><feMergeNode in="lum"/><feMergeNode in="bord"/></feMerge></filter>';
    function ensureEngraveFilters() {
        if (document.getElementById('aa-grave-clair')) return;
        var holder = document.createElement('div');
        holder.innerHTML = '<svg width="0" height="0" aria-hidden="true" focusable="false" ' +
            'style="position:absolute;width:0;height:0;overflow:hidden"><defs>' + ENGRAVE_FILTERS + '</defs></svg>';
        document.body.appendChild(holder.firstChild);
    }

    function render(container) {
        if (!container) return;
        var apps = (DATA.apps || []).filter(function (a) { return a.id !== config.current; });
        // L'onglet prend le style de l'app courante (aa-in-<app>) ; chaque carte, celui de l'app présentée (aa-app--<app>).
        var html = '<div class="aa-root aa-in-' + esc(config.current || 'none') + '" dir="' + (lang() === 'ar' ? 'rtl' : 'ltr') + '" lang="' + lang() + '">' +
            // Retour par e-mail (et note de l'app) tout en haut de l'onglet
            '<div class="aa-feedback">' +
                '<p class="aa-intro">' + esc(t('feedbackIntro')) + '</p>' +
                (DATA.contactEmail ? '<button type="button" class="aa-all aa-feedback-btn" data-aa-feedback="1">' + esc(t('feedbackButton')) + '</button>' : '') +
                (currentApp() && currentApp().published ? '<button type="button" class="aa-all aa-rate-btn" data-aa-rate="1">' + esc(t('rateButton')) + '</button>' : '') +
            '</div>' +
            '<p class="aa-intro">' + esc(t('intro')) + '</p>' +
            apps.map(appHtml).join('');
        if (DATA.developerUrl) {
            html += '<button type="button" class="aa-all" data-aa-url="' + esc(DATA.developerUrl) + '">' + esc(t('allApps')) + '</button>';
        }
        // Politique de confidentialité (lien demandé par Google Play), si l'app a sa page
        if (currentApp() && currentApp().privacyUrl) {
            html += '<button type="button" class="aa-privacy" data-aa-privacy="1">' + esc(t('privacy')) + '</button>';
        }
        // Signature de l'auteur, gravée dans le fond (voir .aa-signature dans autres-apps.css)
        html += signatureHtml();
        html += '</div>';
        container.innerHTML = html;
        var fb = container.querySelector('[data-aa-feedback]');
        if (fb) fb.addEventListener('click', sendFeedback);
        var rate = container.querySelector('[data-aa-rate]');
        if (rate) rate.addEventListener('click', function () { markReviewed(); openStore(currentApp().packageId); });

        Array.prototype.forEach.call(container.querySelectorAll('[data-aa-package]'), function (btn) {
            btn.addEventListener('click', function () { openStore(btn.getAttribute('data-aa-package')); });
        });
        var all = container.querySelector('[data-aa-url]');
        if (all) all.addEventListener('click', function () { openUrl(all.getAttribute('data-aa-url')); });
        var privacy = container.querySelector('[data-aa-privacy]');
        if (privacy) privacy.addEventListener('click', function () { openUrl(currentApp().privacyUrl); });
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
        panel.className = 'aa-panel-backdrop aa-panel-in-' + (config.current || 'none');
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
        openStore: openStore,
        noteSuccess: noteSuccess,
        sendFeedback: sendFeedback
    };
})();
