/**
 * reference-pitch.js : note de référence de l'app (La = 440 Hz ou 432 Hz).
 *
 * - Choix enregistré dans le téléphone (localStorage « coach_refA4 »).
 * - window.LS_REF_A4 donne la valeur en cours (440 par défaut).
 * - Tout ce qui joue un son (piano, basse, guitare) et tout ce qui écoute
 *   (accordeur, détection des notes et des accords) s'aligne dessus.
 * - Un événement « refpitchchange » est envoyé à chaque changement.
 *
 * API : RefPitch.get(), RefPitch.set(432 | 440), RefPitch.cents()
 *       RefPitch.freq(midi)  -> fréquence d'une note MIDI avec la référence en cours
 */
(function () {
    'use strict';

    var CLE = 'coach_refA4';
    var VALEURS = [440, 432];

    function lire() {
        try {
            var v = parseInt(localStorage.getItem(CLE), 10);
            if (VALEURS.indexOf(v) >= 0) return v;
        } catch (e) { /* stockage indisponible */ }
        return 440;
    }

    window.LS_REF_A4 = lire();

    var RefPitch = {
        get: function () { return window.LS_REF_A4 || 440; },
        set: function (hz) {
            hz = parseInt(hz, 10);
            if (VALEURS.indexOf(hz) < 0) return;
            window.LS_REF_A4 = hz;
            try { localStorage.setItem(CLE, String(hz)); } catch (e) { /* ignoré */ }
            try { window.dispatchEvent(new CustomEvent('refpitchchange', { detail: { a4: hz } })); } catch (e) { /* ignoré */ }
        },
        /** Écart en cents par rapport à 440 Hz (432 Hz -> -31,8 cents). */
        cents: function () { return 1200 * Math.log2(RefPitch.get() / 440); },
        freq: function (midi) { return RefPitch.get() * Math.pow(2, (midi - 69) / 12); }
    };
    window.RefPitch = RefPitch;

    // Ancien lecteur (soundfont-player, encore utilisé pour la guitare) :
    // on lui transmet le décalage en cents à chaque note jouée.
    function brancherSoundfont() {
        if (typeof window.Soundfont === 'undefined' || !window.Soundfont.instrument || window.Soundfont.__refPitch) return;
        var original = window.Soundfont.instrument;
        window.Soundfont.instrument = function () {
            return original.apply(this, arguments).then(function (inst) {
                if (inst && typeof inst.play === 'function' && !inst.__refPitch) {
                    var jouer = inst.play;
                    inst.play = function (note, when, options) {
                        var o = Object.assign({}, options || {});
                        var c = RefPitch.cents();
                        if (c) o.cents = (o.cents || 0) + c;
                        return jouer.call(this, note, when, o);
                    };
                    inst.__refPitch = true;
                }
                return inst;
            });
        };
        window.Soundfont.__refPitch = true;
    }
    brancherSoundfont();
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', brancherSoundfont);
    }
})();
