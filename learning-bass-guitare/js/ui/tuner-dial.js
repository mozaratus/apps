/**
 * ACCORDEUR À DISQUE ROTATIF - Learning Strings
 * =============================================
 * Remplace l'ancien affichage "fréquence + barre" de l'onglet Diapason.
 *
 * - Le disque porte les graduations et tourne ; l'aiguille reste fixe.
 * - L'écart est exprimé en CENTS par rapport à la note la plus proche
 *   (±50 cents = un demi-ton), ce qui fonctionne aussi bien pour un Mi grave
 *   de basse (41 Hz) que pour une corde de violon.
 *
 * API publique (window.TunerDial) :
 *   TunerDial.setFrequency(hz)  // fréquence détectée en Hz (valeur brute, non arrondie)
 *   TunerDial.reset()           // aucun son : remet le disque à zéro
 */
(function () {
    'use strict';

    const NS = 'http://www.w3.org/2000/svg';

    // Géométrie (identique à la maquette)
    const CX = 200, CY = 215;   // pivot du disque
    const R = 170;              // rayon de l'anneau
    const RANGE = 50;           // écart max affiché : ±50 cents
    const DEG = 1.9;            // degrés par cent → ±95°
    const OK_ZONE = 5;          // tolérance "accordé" : ±5 cents
    const BLUE_HALF = 5;        // demi-largeur de la zone fixe (en cents)

    // La de référence choisi dans l'onglet (440 Hz ou 432 Hz), voir reference-pitch.js
    function refA4() { return window.LS_REF_A4 || 440; }
    const A4_MIDI = 69;
    const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

    const TEXTS = {
        fr: { idle: 'Commencer à jouer', ok: 'Accordé OK', low: 'Trop bas', high: 'Trop haut', cents: 'cents' },
        en: { idle: 'Start playing', ok: 'In tune OK', low: 'Too low', high: 'Too high', cents: 'cents' },
        es: { idle: 'Empieza a tocar', ok: 'Afinado OK', low: 'Muy bajo', high: 'Muy alto', cents: 'cents' },
        de: { idle: 'Spiele los', ok: 'Gestimmt OK', low: 'Zu tief', high: 'Zu hoch', cents: 'Cent' },
        it: { idle: 'Inizia a suonare', ok: 'Accordato OK', low: 'Troppo basso', high: 'Troppo alto', cents: 'cents' },
        zh: { idle: '开始演奏', ok: '已调准 OK', low: '太低', high: '太高', cents: '音分' },
        hi: { idle: 'बजाना शुरू करें', ok: 'सुर में OK', low: 'बहुत कम', high: 'बहुत ज़्यादा', cents: 'सेंट' },
        ar: { idle: 'ابدأ العزف', ok: 'مضبوط OK', low: 'منخفض جدًا', high: 'مرتفع جدًا', cents: 'سنت' }
    };

    let root, disc, fixed, noteEl, hzEl, msgEl;
    let built = false;
    let target = 0, current = 0, rafId = null;

    function t() {
        try {
            if (window.LanguageManager && typeof window.LanguageManager.get === 'function') {
                // Keys live under settings.diapason.tuner.*
                let idle = window.LanguageManager.get('diapason.tuner.idle', 'settings');
                if (!idle || idle === 'diapason.tuner.idle' || idle === 'settings.diapason.tuner.idle') {
                    idle = window.LanguageManager.get('tuner.idle', 'diapason');
                }
                if (idle && idle !== 'tuner.idle' && idle !== 'diapason.tuner.idle' && idle !== 'settings.diapason.tuner.idle') {
                    return {
                        idle,
                        ok: window.LanguageManager.get('diapason.tuner.ok', 'settings') || window.LanguageManager.get('tuner.ok', 'diapason') || 'OK',
                        low: window.LanguageManager.get('diapason.tuner.low', 'settings') || window.LanguageManager.get('tuner.low', 'diapason') || 'Low',
                        high: window.LanguageManager.get('diapason.tuner.high', 'settings') || window.LanguageManager.get('tuner.high', 'diapason') || 'High',
                        cents: window.LanguageManager.get('diapason.tuner.cents', 'settings') || window.LanguageManager.get('tuner.cents', 'diapason') || 'cents'
                    };
                }
            }
        } catch (_e) {}
        let lang = 'fr';
        try {
            lang = (window.LanguageManager && window.LanguageManager.currentLanguage)
                || document.documentElement.lang || 'fr';
        } catch (_e) { /* langue par défaut */ }
        return TEXTS[lang] || TEXTS.fr;
    }

    function el(name, attrs, parent) {
        const n = document.createElementNS(NS, name);
        for (const k in attrs) n.setAttribute(k, attrs[k]);
        parent.appendChild(n);
        return n;
    }

    function pt(deg, r) {
        const a = deg * Math.PI / 180;
        return [CX + r * Math.sin(a), CY - r * Math.cos(a)];
    }

    function arc(a0, a1, r) {
        const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r);
        return 'M' + x0 + ' ' + y0 + ' A' + r + ' ' + r + ' 0 ' +
            (Math.abs(a1 - a0) > 180 ? 1 : 0) + ' 1 ' + x1 + ' ' + y1;
    }

    /** Dessine le disque et les éléments fixes (une seule fois). */
    function build() {
        if (built) return true;
        root = document.getElementById('tuner-dial');
        disc = document.getElementById('tuner-dial-disc');
        fixed = document.getElementById('tuner-dial-fixed');
        noteEl = document.getElementById('tuner-dial-note');
        hzEl = document.getElementById('tuner-dial-hz');
        msgEl = document.getElementById('tuner-dial-msg');
        if (!root || !disc || !fixed) return false;

        // Disque : anneau + graduations tous les 5 cents, étiquettes tous les 10
        el('path', { 'class': 'td-ring', d: arc(-RANGE * DEG, RANGE * DEG, R) }, disc);
        for (let v = -RANGE; v <= RANGE; v += 5) {
            const major = v % 10 === 0;
            const a = v * DEG;
            const p0 = pt(a, R - 14 - (major ? 6 : 0));
            const p1 = pt(a, R - 8);
            el('line', { 'class': 'td-tick', x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1] }, disc);
            if (major) {
                const p = pt(a, R - 36);
                const txt = el('text', { 'class': 'td-label', x: p[0], y: p[1] }, disc);
                txt.textContent = v > 0 ? '+' + v : String(v);
            }
        }

        // Éléments fixes : secteur translucide, zone centrale, aiguille
        const zA = BLUE_HALF * DEG;
        const l = pt(-zA, R - 12), r = pt(zA, R - 12);
        el('path', {
            'class': 'td-halo',
            d: 'M' + CX + ' ' + CY + ' L' + l[0] + ' ' + l[1] +
                ' A' + (R - 12) + ' ' + (R - 12) + ' 0 0 1 ' + r[0] + ' ' + r[1] + ' Z'
        }, fixed);
        el('path', { 'class': 'td-zone', d: arc(-zA, zA, R) }, fixed);
        el('polygon', {
            'class': 'td-needle',
            points: (CX - 4) + ',' + CY + ' ' + CX + ',' + (CY - R + 62) + ' ' + (CX + 4) + ',' + CY
        }, fixed);
        el('rect', { 'class': 'td-needle', x: CX - 5, y: CY, width: 10, height: 14 }, fixed);
        el('circle', { 'class': 'td-needle', cx: CX, cy: CY, r: 12 }, fixed);

        built = true;
        showIdle();
        render();
        return true;
    }

    function render() {
        if (disc) disc.setAttribute('transform', 'rotate(' + (-current * DEG) + ' ' + CX + ' ' + CY + ')');
    }

    /** Animation fluide : ne tourne que tant que le disque n'a pas atteint sa cible. */
    function loop() {
        current += (target - current) * 0.15;
        if (Math.abs(target - current) < 0.01) current = target;
        render();
        rafId = (current !== target) ? requestAnimationFrame(loop) : null;
    }

    function kick() {
        if (rafId === null) rafId = requestAnimationFrame(loop);
    }

    function showIdle() {
        if (root) root.classList.remove('ok');
        if (noteEl) noteEl.textContent = '--';
        if (hzEl) hzEl.textContent = '0.0 Hz';
        if (msgEl) msgEl.textContent = t().idle;
    }

    /** Aucun son détecté. */
    function reset() {
        if (!build()) return;
        target = 0;
        showIdle();
        kick();
    }

    /** Fréquence détectée (Hz, valeur brute). */
    function setFrequency(freq) {
        if (!build()) return;
        if (!freq || !isFinite(freq) || freq <= 0) { reset(); return; }

        // Note la plus proche et écart en cents
        const A4 = refA4();
        const midi = Math.round(12 * Math.log2(freq / A4)) + A4_MIDI;
        const ref = A4 * Math.pow(2, (midi - A4_MIDI) / 12);
        const cents = 1200 * Math.log2(freq / ref);
        const name = NOTE_NAMES[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);

        const txt = t();
        const ok = Math.abs(cents) <= OK_ZONE;
        target = Math.max(-RANGE, Math.min(RANGE, cents));

        root.classList.toggle('ok', ok);
        noteEl.textContent = name;
        const rounded = Math.round(cents);
        hzEl.textContent = freq.toFixed(1) + ' Hz · ' + (rounded > 0 ? '+' : '') + rounded + ' ' + txt.cents;
        msgEl.textContent = ok ? txt.ok : (cents < 0 ? txt.low : txt.high);
        kick();
    }

    window.TunerDial = { setFrequency: setFrequency, reset: reset, init: build };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', build);
    } else {
        build();
    }
})();
