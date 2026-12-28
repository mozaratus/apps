/**
 * Audit design du 16/12/2026 (Impro Jam)
 * ---------------------------------------
 * - Nom complet de l'accord en bas de chaque carte (« Dm7 » au lieu de « D -7 D »).
 * - Infobulle sur l'octave (« O4 »).
 */
(function () {
    'use strict';

    // Notation de l'app (Partoche.typeAcc_arr[].mode) -> suffixe d'accord usuel
    const SUFFIXES = {
        'Maj': '',
        'min -': 'm',
        '7': '7',
        '-7': 'm7',
        'M7': 'M7',
        '-7/5b': 'm7♭5',
        '7/5#': '7♯5',
        '7/5b': '7♭5',
        '7/sus4': '7sus4',
        '7/9#': '7♯9',
        '5': '5',
        '-/5b': 'dim',
        '5#': 'aug',
        'sus2': 'sus2',
        'sus4': 'sus4',
        'M6': '6',
        '-/6': 'm6',
        '-/6b': 'm♭6',
        'M9': 'M9',
        '-9': 'm9',
        '9': '9',
        '9/5b': '9♭5',
        '9/5#': '9♯5'
    };

    function prettyNote(n) {
        return String(n || '').replace('#', '♯').replace(/^([A-G])b$/, '$1♭');
    }

    function esc(s) {
        return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    function chordName(p) {
        try {
            const item = Partoche.partoche_arr[p];
            const acc = Partoche.getAccordByNumMode
                ? Partoche.getAccordByNumMode(item.numMode)
                : Partoche.typeAcc_arr[item.numMode];
            if (!item || !acc) return null;
            const suffix = Object.prototype.hasOwnProperty.call(SUFFIXES, acc.mode) ? SUFFIXES[acc.mode] : acc.mode;
            return { root: Notation.accord(item.fdtal, acc)[0] || prettyNote(item.fdtal), suffix: suffix, raw: acc.mode };
        } catch (_e) {
            return null;
        }
    }

    function labelCards() {
        document.querySelectorAll('#paartoche_div .accMemo').forEach(card => {
            const p = Number(card.getAttribute('data-p'));
            const h4 = card.querySelector('h4');
            if (!h4 || Number.isNaN(p)) return;
            const name = chordName(p);
            if (!name) return;
            const key = name.root + '|' + name.suffix;
            if (h4.dataset.auditName === key) return;
            h4.dataset.auditName = key;
            h4.classList.add('audit-chord-name');
            h4.innerHTML = '<span class="audit-chord-root">' + esc(name.root) + '</span>' +
                '<span class="audit-chord-suffix">' + esc(name.suffix) + '</span>';
            h4.setAttribute('aria-label', name.root + name.suffix);
            card.classList.add('audit-named');
        });
    }

    function octaveTooltip() {
        const el = document.getElementById('octaveDisplay');
        if (!el) return;
        const lang = (document.documentElement.lang || 'fr').slice(0, 2);
        const TXT = {
            fr: 'Octave jouée : O4 est l’octave du milieu. Plus le chiffre est grand, plus c’est aigu.',
            en: 'Octave played: O4 is the middle octave. The higher the number, the higher the pitch.',
            es: 'Octava tocada: O4 es la octava central. Cuanto mayor es el número, más agudo suena.',
            de: 'Gespielte Oktave: O4 ist die mittlere Oktave. Je höher die Zahl, desto höher der Klang.',
            it: 'Ottava suonata: O4 è l’ottava centrale. Più alto è il numero, più acuto è il suono.'
        };
        const t = TXT[lang] || TXT.en;
        if (el.getAttribute('data-tooltip') !== t) {
            el.setAttribute('tabindex', '0');
            el.setAttribute('aria-label', t);
            el.classList.add('app-tooltip');
            el.setAttribute('data-tooltip', t);
        }
    }

    // Accessibilité : noms manquants (bouton lecture, curseur de tempo, image décorative)
    function fixA11y() {
        const lang = (document.documentElement.lang || 'fr').slice(0, 2);
        const L = {
            fr: { play: 'Lecture / arrêt', tempo: 'Tempo (BPM)' },
            en: { play: 'Play / stop', tempo: 'Tempo (BPM)' },
            es: { play: 'Reproducir / parar', tempo: 'Tempo (BPM)' },
            de: { play: 'Abspielen / Stopp', tempo: 'Tempo (BPM)' },
            it: { play: 'Riproduci / ferma', tempo: 'Tempo (BPM)' }
        }[lang] || { play: 'Play / stop', tempo: 'Tempo (BPM)' };
        const play = document.querySelector('.btnJoueExo');
        if (play && !play.getAttribute('aria-label')) play.setAttribute('aria-label', L.play);
        const range = document.getElementById('speedPartoche_range');
        if (range && !range.getAttribute('aria-label')) range.setAttribute('aria-label', L.tempo);
        document.querySelectorAll('img:not([alt])').forEach(img => img.setAttribute('alt', ''));
        // Une seule infobulle : celle de l'app (data-tooltip). Le « title » du navigateur faisait doublon.
        document.querySelectorAll('[data-tooltip][title]').forEach(el => {
            if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.getAttribute('title'));
            el.removeAttribute('title');
        });
    }

    // Réglages > Audio : curseur « Basse / Guitare » (notes jouées sur le manche), entre le piano et la batterie.
    // Même échelle que le piano : valeur / 10 (24 % = 2,4, le niveau d'origine). Mémorisé dans localStorage.
    const CLE_BASSE = 'impro_volumeBasse';
    function lireVolumeBasse() {
        let v = 24;
        try {
            const s = localStorage.getItem(CLE_BASSE);
            if (s !== null && !Number.isNaN(Number(s))) v = Math.min(100, Math.max(1, Math.round(Number(s))));
        } catch (e) {}
        return v;
    }
    function bassSlider() {
        const lang = (document.documentElement.lang || 'fr').slice(0, 2);
        const label = { fr: 'Basse / Guitare', en: 'Bass / Guitar', es: 'Bajo / Guitarra', de: 'Bass / Gitarre', it: 'Basso / Chitarra' }[lang] || 'Bass / Guitar';
        const controls = document.querySelector('#audio-tab .volume-controls');
        if (!controls) return;
        let input = document.getElementById('range_basseVol');
        if (!input) {
            const v = lireVolumeBasse();
            if (window.AMP) AMP.volumeBasse = v / 10;
            const row = document.createElement('div');
            row.className = 'volume-control audit-basse';
            row.innerHTML = '<label for="range_basseVol"><img class="ui-icon ui-icon--label" src="img/ui-icons/guitar.png" alt="" aria-hidden="true"> <span id="basseVolLabel"></span><span id="basseSeuleLabel"></span></label>' +
                '<input type="range" min="1" max="100" value="' + v + '" id="range_basseVol" class="volume-slider" />' +
                '<span class="volume-value">' + v + '%</span>';
            const piano = controls.querySelector('.volume-control');
            if (piano && piano.nextSibling) controls.insertBefore(row, piano.nextSibling);
            else controls.appendChild(row);
            input = row.querySelector('input');
            const out = row.querySelector('.volume-value');
            const maj = (e) => {
                e.stopPropagation();
                const n = Number(input.value);
                if (window.AMP) AMP.volumeBasse = n / 10;
                out.textContent = n + '%';
                try { localStorage.setItem(CLE_BASSE, String(n)); } catch (err) {}
            };
            input.addEventListener('input', maj);
            input.addEventListener('change', maj);
        }
        const span = document.getElementById('basseVolLabel');
        if (span && span.textContent !== label) span.textContent = label;
        // Instrument « Piano » : ce curseur ne règle que la basse, la guitare a le sien (css/piano.css)
        const seule = document.getElementById('basseSeuleLabel');
        const nom = label.split(' / ')[0];
        if (seule && seule.textContent !== nom) seule.textContent = nom;
    }

    // Onglet « Mes autres apps » des réglages : nom court « Apps » (le titre complet reste dans le panneau)
    function syncAppsTab() {
        const span = document.querySelector('.modal-tab[data-tab="autres"] span');
        if (!span) return;
        const lang = (document.documentElement.lang || 'fr').slice(0, 2);
        span.removeAttribute('data-aa-text');
        const txt = lang === 'it' ? 'App' : 'Apps';
        if (span.textContent !== txt) span.textContent = txt;
    }

    // Tout premier lancement : le tuto rapide démarre seul (avec « Passer »). Le bouton lancera ensuite le tuto complet.
    function autoTutoRapide() {
        let dejaVu = true;
        try {
            dejaVu = localStorage.getItem('impro_tutoRapideVu') === '1' ||
                (localStorage.getItem('improBasseGuitare_tutoFini') || localStorage.getItem('tutoFini')) === '1';
        } catch (e) {}
        if (dejaVu) return;
        setTimeout(() => {
            if (!window.Tutoriel || typeof Tutoriel.start !== 'function' || Tutoriel.isActive) return;
            const modal = document.getElementById('settingsModal');
            if (modal && modal.style.display === 'block') return;
            try { localStorage.setItem('impro_tutoRapideVu', '1'); } catch (e) {}
            Tutoriel.start('quick');
        }, 1200);
    }

    function start() {
        syncAppsTab();
        fixA11y();
        labelCards();
        octaveTooltip();
        bassSlider();
        const target = document.getElementById('paartoche_div');
        if (target && window.MutationObserver) {
            let pending = false;
            new MutationObserver(() => {
                if (pending) return;
                pending = true;
                requestAnimationFrame(() => { pending = false; labelCards(); });
            }).observe(target, { childList: true, subtree: true });
        }
        autoTutoRapide();
        setInterval(() => { syncAppsTab(); fixA11y(); labelCards(); octaveTooltip(); bassSlider(); }, 1500);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
