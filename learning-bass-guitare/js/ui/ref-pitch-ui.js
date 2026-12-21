/**
 * ref-pitch-ui.js : dans l'onglet Diapason,
 *  - interrupteur « La = 440 Hz / La = 432 Hz » ;
 *  - boutons pour écouter chaque corde à vide, jouée à la référence choisie,
 *    pour comparer à l'oreille avec son instrument.
 * Le bloc est construit dans <div id="ref-pitch-host">.
 */
(function () {
    'use strict';

    var TEXTS = {
        fr: { titre: 'Note de référence', aide: 'Touche une corde pour l’entendre, puis joue\u2011la\u00a0: l’aiguille t’aide à\u00a0l’accorder.', ecouter: 'Écouter la corde', groupe: 'Fréquence du La' },
        en: { titre: 'Reference pitch', aide: 'Tap a string to hear it, then play it: the needle helps you tune.', ecouter: 'Hear string', groupe: 'Frequency of A' },
        es: { titre: 'Nota de referencia', aide: 'Toca una cuerda para oírla y luego tócala: la aguja te ayuda a afinar.', ecouter: 'Escuchar la cuerda', groupe: 'Frecuencia del La' },
        de: { titre: 'Stimmton', aide: 'Tippe auf eine Saite, um sie zu hören, und spiele sie dann: Die Nadel hilft beim Stimmen.', ecouter: 'Saite anhören', groupe: 'Frequenz des A' },
        it: { titre: 'Nota di riferimento', aide: 'Tocca una corda per ascoltarla, poi suonala: l’ago ti aiuta ad accordare.', ecouter: 'Ascolta la corda', groupe: 'Frequenza del La' },
        ar: { titre: 'النغمة المرجعية', aide: 'المس وترًا لتسمعه، ثم اعزفه: يساعدك المؤشر على الضبط.', ecouter: 'استمع إلى الوتر', groupe: 'تردد لا' },
        hi: { titre: 'संदर्भ सुर', aide: 'तार सुनने के लिए उसे छुएँ, फिर बजाएँ: सुई सुर मिलाने में मदद करती है।', ecouter: 'तार सुनें', groupe: 'A की आवृत्ति' },
        ja: { titre: '基準音', aide: '弦をタップして音を聴き、弾いてみよう。針がチューニングを助けます。', ecouter: '弦の音を聴く', groupe: 'A の周波数' },
        ru: { titre: 'Эталонная нота', aide: 'Коснись струны, чтобы услышать её, затем сыграй: стрелка поможет настроить.', ecouter: 'Послушать струну', groupe: 'Частота ноты Ля' }
    };

    // Cordes à vide (numéros MIDI réels : C4 = 60)
    var CORDES = {
        B4: [28, 33, 38, 43],
        B5: [23, 28, 33, 38, 43],
        B6: [23, 28, 33, 38, 43, 48],
        G: [40, 45, 50, 55, 59, 64]
    };
    var NOMS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

    function langue() {
        try {
            return (window.LanguageManager && window.LanguageManager.currentLanguage) || document.documentElement.lang || 'fr';
        } catch (e) { return 'fr'; }
    }
    function t() { return TEXTS[langue()] || TEXTS.en; }

    function instrument() {
        var v = '';
        try { v = localStorage.getItem('selectedInstrument') || ''; } catch (e) { /* ignoré */ }
        return CORDES[v] ? v : 'B4';
    }

    var ctx = null, lecteurs = {};
    function contexte() {
        if (window.AMP && AMP.actx) return AMP.actx;
        if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
        return ctx;
    }
    function jouer(midi) {
        var c = contexte();
        if (c.state === 'suspended' && c.resume) c.resume();
        // Basse : vrai son de basse. Guitare : piano (son tenu, facile à comparer).
        var nom = instrument() === 'G' ? 'piano' : 'basse';
        if (typeof Sampler === 'undefined') return;
        var cle = nom + '@' + (c === ctx ? 'local' : 'amp');
        if (!lecteurs[cle]) lecteurs[cle] = Sampler.instrument(c, nom);
        lecteurs[cle].then(function (inst) {
            inst.play(midi, c.currentTime, { gain: 1.4 }).stop(c.currentTime + 2.6);
        }).catch(function () { delete lecteurs[cle]; });
    }

    function construire() {
        var host = document.getElementById('ref-pitch-host');
        if (!host) return;
        var tx = t();
        var a4 = window.RefPitch ? RefPitch.get() : 440;
        var html = '';
        html += '<div class="ref-pitch">';
        html += '<p class="ref-pitch__titre" id="ref-pitch-titre">' + tx.titre + '</p>';
        html += '<div class="ref-pitch__switch" role="radiogroup" aria-labelledby="ref-pitch-titre">';
        [440, 432].forEach(function (hz) {
            var on = hz === a4;
            html += '<button type="button" role="radio" class="ref-pitch__opt' + (on ? ' is-on' : '') +
                '" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-hz="' + hz + '" aria-label="' + tx.groupe + ' : ' + hz + ' Hz">' +
                '<span class="ref-pitch__la">A4 =</span>&nbsp;' + hz + '&nbsp;Hz</button>';
        });
        html += '</div>';
        html += '<div class="ref-pitch__cordes">';
        CORDES[instrument()].forEach(function (m) {
            var nom = NOMS[m % 12];
            var oct = Math.floor(m / 12) - 1;
            var hz = (window.RefPitch ? RefPitch.freq(m) : 440 * Math.pow(2, (m - 69) / 12)).toFixed(1);
            html += '<button type="button" class="ref-pitch__corde" data-midi="' + m + '" aria-label="' + tx.ecouter + ' ' + nom + oct + ', ' + hz + ' Hz">' +
                '<span class="ref-pitch__nom">' + nom + '<sub>' + oct + '</sub></span>' +
                '<span class="ref-pitch__hz">' + hz + '</span></button>';
        });
        html += '</div>';
        html += '<p class="ref-pitch__aide">' + tx.aide + '</p>';
        html += '</div>';
        host.innerHTML = html;
    }

    document.addEventListener('click', function (ev) {
        var opt = ev.target.closest && ev.target.closest('.ref-pitch__opt');
        if (opt) {
            if (window.RefPitch) RefPitch.set(parseInt(opt.getAttribute('data-hz'), 10));
            return;
        }
        var corde = ev.target.closest && ev.target.closest('.ref-pitch__corde');
        if (corde) {
            jouer(parseInt(corde.getAttribute('data-midi'), 10));
            corde.classList.remove('is-playing');
            void corde.offsetWidth;
            corde.classList.add('is-playing');
        }
    });


    // Clavier : flèches gauche/droite dans l'interrupteur 440 / 432 Hz (groupe radio)
    document.addEventListener('keydown', function (ev) {
        var opt = ev.target.closest && ev.target.closest('.ref-pitch__opt');
        if (!opt || ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(ev.key) < 0) return;
        ev.preventDefault();
        var autre = opt.parentNode.querySelector('.ref-pitch__opt:not([data-hz="' + opt.getAttribute('data-hz') + '"])');
        if (autre && window.RefPitch) {
            RefPitch.set(parseInt(autre.getAttribute('data-hz'), 10));
            var neuf = document.querySelector('.ref-pitch__opt[data-hz="' + autre.getAttribute('data-hz') + '"]');
            if (neuf) neuf.focus();
        }
    });

    window.addEventListener('refpitchchange', construire);
    window.addEventListener('languageChanged', function () { setTimeout(construire, 0); });
    // L'instrument peut changer dans l'onglet Instruments : on reconstruit à l'ouverture de l'onglet
    document.addEventListener('click', function (ev) {
        if (ev.target.closest && ev.target.closest('[data-tab="diapa"]')) setTimeout(construire, 0);
    }, true);

    window.RefPitchUI = { refresh: construire };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', construire);
    else construire();
})();
