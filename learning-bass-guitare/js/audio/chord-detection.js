/**
 * chord-detection.js : reconnaissance d'accords de guitare par « chroma ».
 *
 * Principe :
 *   1. On part du spectre que l'analyseur du micro calcule déjà
 *      (getFloatFrequencyData, en dB).
 *   2. On garde les pics du spectre entre 70 Hz et 1 800 Hz et on range
 *      leur énergie dans 12 cases, une par note (C, C#, D… B), quelle que
 *      soit l'octave : c'est le « chromagramme ».
 *   3. On compare ce profil à des modèles d'accords (majeur, mineur, 7…)
 *      sur les 12 fondamentales. Le modèle le plus ressemblant gagne.
 *
 * La note de référence (La = 440 Hz ou 432 Hz) est prise en compte.
 *
 * API (window.ChordDetection) :
 *   ChordDetection.chroma(dbSpectrum, sampleRate, fftSize[, a4]) -> Float32Array(12) | null
 *   ChordDetection.classify(chroma) -> [{ name, root, type, score }, ...] trié
 *   ChordDetection.matches(chroma, 'Em') -> { ok, score, best, ecart }
 *   ChordDetection.CHORDS : formes d'accords ouverts (pour l'affichage)
 */
(function (global) {
    'use strict';

    var NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    var ALIAS = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' };

    // Intervalles (demi-tons au-dessus de la fondamentale) et poids
    var TYPES = {
        '':   { iv: [0, 4, 7], w: [1, 0.8, 0.9] },        // majeur
        'm':  { iv: [0, 3, 7], w: [1, 0.8, 0.9] },        // mineur
        '7':  { iv: [0, 4, 7, 10], w: [1, 0.7, 0.8, 0.6] },
        'm7': { iv: [0, 3, 7, 10], w: [1, 0.7, 0.8, 0.6] },
        'maj7': { iv: [0, 4, 7, 11], w: [1, 0.7, 0.8, 0.6] }
    };
    // Types comparés par défaut : majeur et mineur (24 modèles).
    var TYPES_DEFAUT = ['', 'm'];

    var templates = null;
    function buildTemplates(types) {
        var out = [];
        types.forEach(function (t) {
            for (var r = 0; r < 12; r++) {
                var v = new Float32Array(12);
                TYPES[t].iv.forEach(function (iv, k) { v[(r + iv) % 12] = TYPES[t].w[k]; });
                var n = 0; for (var i = 0; i < 12; i++) n += v[i] * v[i];
                n = Math.sqrt(n);
                for (var j = 0; j < 12; j++) v[j] /= n;
                out.push({ name: NOTES[r] + t, root: r, type: t, v: v });
            }
        });
        return out;
    }

    function parseName(name) {
        var m = /^([A-G])([#b]?)(.*)$/.exec(String(name || '').trim());
        if (!m) return null;
        var rootName = m[1] + m[2];
        if (ALIAS[rootName]) rootName = ALIAS[rootName];
        var r = NOTES.indexOf(rootName);
        var t = m[3] === 'min' ? 'm' : (m[3] === 'M' ? '' : m[3]);
        if (r < 0 || !TYPES[t]) return null;
        return { root: r, type: t, name: NOTES[r] + t };
    }

    /**
     * Chromagramme à partir d'un spectre en dB.
     * Retourne null si le signal est trop faible (silence).
     */
    function chroma(db, sampleRate, fftSize, a4) {
        if (!db || !db.length) return null;
        a4 = a4 || global.LS_REF_A4 || 440;
        var binHz = sampleRate / fftSize;
        var lo = Math.max(2, Math.floor(70 / binHz));
        var hi = Math.min(db.length - 2, Math.ceil(1800 / binHz));

        // Niveau max et plancher de bruit (médiane) dans la bande utile
        var max = -Infinity, vals = [];
        for (var i = lo; i <= hi; i++) {
            var d = db[i];
            if (d > max) max = d;
            if (i % 4 === 0) vals.push(d);
        }
        if (!isFinite(max)) return null;
        vals.sort(function (a, b) { return a - b; });
        var floor = vals[Math.floor(vals.length / 2)];
        // Silence : pas de pic net au-dessus du bruit
        if (max < -85 || max - floor < 25) return null;

        var seuil = Math.max(max - 45, floor + 12);
        // 1) Relever les pics
        var pics = [];
        for (var k = lo; k <= hi; k++) {
            var y = db[k];
            if (y < seuil || y < db[k - 1] || y < db[k + 1]) continue;
            // interpolation parabolique de la position du pic
            var a = db[k - 1], b = db[k + 1];
            var den = a - 2 * y + b;
            var p = den !== 0 ? 0.5 * (a - b) / den : 0;
            if (!isFinite(p) || Math.abs(p) > 0.5) p = 0;
            pics.push({ f: (k + p) * binHz, db: y });
        }
        // 2) Atténuer les harmoniques 3, 5, 6 et 7 d'un pic plus grave :
        //    elles tombent sur d'autres notes (quinte, tierce majeure…)
        //    et feraient croire à un accord quand on joue une seule corde.
        var c = new Float32Array(12);
        for (var i2 = 0; i2 < pics.length; i2++) {
            var pk = pics[i2], fact = 1;
            for (var j2 = 0; j2 < i2 && fact === 1; j2++) {
                var r = pk.f / pics[j2].f;
                var h = Math.round(r);
                if ((h === 3 || h === 5 || h === 6 || h === 7) && Math.abs(r - h) / h < 0.012 &&
                    pics[j2].db >= pk.db - 10) {
                    fact = 0.3;
                }
            }
            var midi = 69 + 12 * Math.log2(pk.f / a4);
            var near = Math.round(midi);
            var off = Math.abs(midi - near);          // en demi-tons
            if (off > 0.35) continue;                 // entre deux notes : on ignore
            // énergie compressée (en dB au-dessus du seuil), moins de poids aux aigus
            var w = fact * (pk.db - seuil + 1) * (1 - off) / (1 + pk.f / 900);
            c[((near % 12) + 12) % 12] += w;
        }
        var s = 0; for (var q = 0; q < 12; q++) s += c[q] * c[q];
        if (s <= 0) return null;
        s = Math.sqrt(s);
        for (var z = 0; z < 12; z++) c[z] /= s;
        return c;
    }

    function classify(c, types) {
        if (!c) return [];
        var tpl = types ? buildTemplates(types) : (templates || (templates = buildTemplates(TYPES_DEFAUT)));
        var res = tpl.map(function (t) {
            var sc = 0; for (var i = 0; i < 12; i++) sc += c[i] * t.v[i];
            return { name: t.name, root: t.root, type: t.type, score: sc };
        });
        res.sort(function (a, b) { return b.score - a.score; });
        return res;
    }

    /**
     * L'accord entendu correspond-il à l'accord attendu ?
     * ok si l'accord attendu arrive premier, ou presque à égalité avec le
     * premier (écart < tolerance) et avec un score suffisant.
     */
    function matches(c, expected, tolerance) {
        var exp = parseName(expected);
        if (!c || !exp) return { ok: false, score: 0, best: null, ecart: 1 };
        var types = TYPES_DEFAUT.indexOf(exp.type) >= 0 ? TYPES_DEFAUT : TYPES_DEFAUT.concat([exp.type]);
        var res = classify(c, types);
        var best = res[0];
        var mine = res.filter(function (r) { return r.name === exp.name; })[0];
        var ecart = best.score - mine.score;
        var tol = typeof tolerance === 'number' ? tolerance : 0.03;
        // Toutes les notes de l'accord doivent être bien présentes :
        // une corde seule (avec ses harmoniques) ne suffit pas.
        var presentes = 0, iv = TYPES[exp.type].iv;
        iv.forEach(function (d) { if (c[(exp.root + d) % 12] >= 0.3) presentes++; });
        var complet = presentes >= Math.min(3, iv.length);
        // Presque à égalité avec un autre accord (Em / E, C / Em…) :
        // les notes propres à l'accord attendu doivent l'emporter.
        var departage = true;
        if (best.name !== exp.name) {
            var rival = TYPES[best.type].iv.map(function (d) { return (best.root + d) % 12; });
            var miens = iv.map(function (d) { return (exp.root + d) % 12; });
            var eMien = 0, eRival = 0;
            miens.forEach(function (n) { if (rival.indexOf(n) < 0) eMien += c[n]; });
            rival.forEach(function (n) { if (miens.indexOf(n) < 0) eRival += c[n]; });
            departage = eMien > eRival;
        }
        return { ok: complet && departage && mine.score >= 0.6 && ecart <= tol, score: mine.score, best: best.name, ecart: ecart, complet: complet };
    }

    /*
     * Formes d'accords ouverts pour grand débutant.
     * frets : de la 6e corde (Mi grave) à la 1re (Mi aigu) ; -1 = corde non jouée, 0 = à vide.
     * doigts : 1 index, 2 majeur, 3 annulaire, 4 auriculaire.
     */
    var CHORDS = {
        'Em': { frets: [0, 2, 2, 0, 0, 0], doigts: [0, 2, 3, 0, 0, 0] },
        'E':  { frets: [0, 2, 2, 1, 0, 0], doigts: [0, 2, 3, 1, 0, 0] },
        'Am': { frets: [-1, 0, 2, 2, 1, 0], doigts: [0, 0, 2, 3, 1, 0] },
        'A':  { frets: [-1, 0, 2, 2, 2, 0], doigts: [0, 0, 1, 2, 3, 0] },
        'C':  { frets: [-1, 3, 2, 0, 1, 0], doigts: [0, 3, 2, 0, 1, 0] },
        'G':  { frets: [3, 2, 0, 0, 0, 3], doigts: [2, 1, 0, 0, 0, 3] },
        'D':  { frets: [-1, -1, 0, 2, 3, 2], doigts: [0, 0, 0, 1, 3, 2] },
        'Dm': { frets: [-1, -1, 0, 2, 3, 1], doigts: [0, 0, 0, 2, 3, 1] }
    };
    var CORDES_MIDI = [40, 45, 50, 55, 59, 64];

    /** Notes MIDI d'une forme (pour la faire écouter). */
    function midiNotes(name) {
        var ch = CHORDS[name];
        if (!ch) return [];
        var out = [];
        ch.frets.forEach(function (f, i) { if (f >= 0) out.push(CORDES_MIDI[i] + f); });
        return out;
    }

    var api = {
        NOTES: NOTES,
        CHORDS: CHORDS,
        chroma: chroma,
        classify: classify,
        matches: matches,
        parseName: parseName,
        midiNotes: midiNotes
    };
    global.ChordDetection = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
