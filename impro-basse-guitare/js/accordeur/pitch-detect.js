/**
 * pitch-detect.js : mesure de la note jouée (basse et guitare), algorithme YIN.
 *
 * Pourquoi : l'ancien calcul lisait un analyseur réglé pour le vumètre
 * (256 points, soit 172 Hz par case) avec une formule prévue pour 16 384 points.
 * Les notes graves de la basse (Mi 41 Hz, La 55 Hz…) sortaient fausses, et la
 * note affichée sautait d'une valeur à l'autre : c'est en partie ce qui rendait
 * la validation « permissive ».
 *
 * Ici : on lit le signal lui-même (pas le spectre), on le sous-échantillonne
 * par 4 (les fondamentales d'une basse ou d'une guitare restent bien en dessous
 * de 1,5 kHz), puis YIN cherche la période. Coût faible, même sur un petit
 * téléphone, et précision de l'ordre du cent sur un son tenu.
 *
 * API : PitchDetect.detect(float32TimeData, sampleRate)
 *         -> { freq, rmsDb, clarity }  (freq = 0 si aucune note nette)
 */
(function (global) {
    'use strict';

    var FMIN = 29;      // sous le Si grave d'une basse 5 cordes (30,9 Hz)
    var FMAX = 1400;    // Mi aigu de guitare case 24 ≈ 1 319 Hz
    var SEUIL = 0.15;   // seuil YIN (plus bas = plus exigeant)
    var work = null;

    function detect(data, sampleRate) {
        if (!data || data.length < 256 || !sampleRate) return { freq: 0, rmsDb: -Infinity, clarity: 0 };
        var D = sampleRate > 30000 ? 4 : 2;            // facteur de sous-échantillonnage
        var sr = sampleRate / D;
        var maxLag = Math.ceil(sr / FMIN) + 2;
        var minLag = Math.max(2, Math.floor(sr / FMAX));
        // Il faut au moins 2 périodes de la note la plus grave
        var need = maxLag * 2;
        var avail = Math.floor(data.length / D);
        var n = Math.min(avail, need + 64);
        if (n < need) maxLag = Math.floor(n / 2);
        if (!work || work.length < n) work = new Float32Array(n);

        // Moyenne par paquets de D échantillons (filtre passe-bas simple) sur la fin du tampon
        var start = data.length - n * D, sum2 = 0, mean = 0, i, k;
        for (i = 0; i < n; i++) {
            var s = 0;
            for (k = 0; k < D; k++) s += data[start + i * D + k];
            s /= D;
            work[i] = s; mean += s;
        }
        mean /= n;
        for (i = 0; i < n; i++) { work[i] -= mean; sum2 += work[i] * work[i]; }
        var rms = Math.sqrt(sum2 / n);
        var rmsDb = 20 * Math.log10(rms + 1e-12);
        if (rms < 1e-4) return { freq: 0, rmsDb: rmsDb, clarity: 0 };

        // Fonction de différence et normalisation cumulée (YIN)
        var W = n - maxLag;
        var cmnd = new Float32Array(maxLag + 1);
        var running = 0, tau;
        cmnd[0] = 1;
        for (tau = 1; tau <= maxLag; tau++) {
            var d = 0;
            for (i = 0; i < W; i++) { var x = work[i] - work[i + tau]; d += x * x; }
            running += d;
            cmnd[tau] = running > 0 ? d * tau / running : 1;
        }
        var best = -1;
        for (tau = minLag; tau < maxLag; tau++) {
            if (cmnd[tau] < SEUIL) {
                while (tau + 1 < maxLag && cmnd[tau + 1] < cmnd[tau]) tau++;
                best = tau;
                break;
            }
        }
        if (best < 0) {
            // pas sous le seuil : on prend le minimum global s'il reste net
            var mv = 1;
            for (tau = minLag; tau < maxLag; tau++) if (cmnd[tau] < mv) { mv = cmnd[tau]; best = tau; }
            if (mv > 0.3) return { freq: 0, rmsDb: rmsDb, clarity: 1 - mv };
        }
        // Interpolation parabolique
        var y1 = cmnd[best - 1], y2 = cmnd[best], y3 = cmnd[best + 1] !== undefined ? cmnd[best + 1] : y2;
        var den = 2 * (y1 - 2 * y2 + y3);
        var bt = best + (den ? (y1 - y3) / den : 0);
        if (!isFinite(bt) || Math.abs(bt - best) > 1) bt = best;
        var freq = sr / bt;
        if (freq < FMIN * 0.97 || freq > FMAX) return { freq: 0, rmsDb: rmsDb, clarity: 1 - y2 };
        return { freq: freq, rmsDb: rmsDb, clarity: 1 - y2 };
    }

    var api = { detect: detect };
    global.PitchDetect = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
