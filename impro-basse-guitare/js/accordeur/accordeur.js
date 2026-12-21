/**
 * accordeur.js : onglet « Accordeur » des réglages d'Impro.
 *
 * - Bouton pour allumer le micro (il est coupé dès qu'on quitte l'onglet
 *   ou qu'on ferme les réglages : rien n'est enregistré ni envoyé).
 * - Accordeur à disque rotatif (même dessin que Coach) : note la plus proche
 *   et écart en cents, ±5 cents = accordé.
 * - Interrupteur La = 440 Hz / 432 Hz : l'accordeur, le piano et la basse
 *   d'accompagnement suivent la référence choisie (sampler.js).
 * - Cordes à vide à écouter pour comparer à l'oreille.
 * Le contenu est construit dans <div id="accordeur-host">.
 */
(function () {
    'use strict';

    var TEXTS = {
        fr: { onglet: 'Accordeur', micro: 'Allumer le micro', microOn: 'Micro allumé', microErr: 'Micro indisponible : autorise l’accès au micro dans les réglages du téléphone.', idle: 'Joue une corde', ok: 'Accordé', low: 'Trop bas', high: 'Trop haut', cents: 'cents', titre: 'Note de référence', aide: 'Touche une corde pour l’entendre, puis joue\u2011la\u00a0: l’aiguille t’aide à\u00a0l’accorder.', ecouter: 'Écouter la corde', groupe: 'Fréquence du La', prive: 'Le son du micro reste dans le téléphone.' },
        en: { onglet: 'Tuner', micro: 'Turn on microphone', microOn: 'Microphone on', microErr: 'Microphone unavailable: allow microphone access in the phone settings.', idle: 'Play a string', ok: 'In tune', low: 'Too low', high: 'Too high', cents: 'cents', titre: 'Reference pitch', aide: 'Tap a string to hear it, then play it: the needle helps you tune.', ecouter: 'Hear string', groupe: 'Frequency of A', prive: 'The microphone sound stays on the phone.' },
        es: { onglet: 'Afinador', micro: 'Encender el micrófono', microOn: 'Micrófono encendido', microErr: 'Micrófono no disponible: permite el acceso en los ajustes del teléfono.', idle: 'Toca una cuerda', ok: 'Afinado', low: 'Muy bajo', high: 'Muy alto', cents: 'cents', titre: 'Nota de referencia', aide: 'Toca una cuerda para oírla y luego tócala: la aguja te ayuda a afinar.', ecouter: 'Escuchar la cuerda', groupe: 'Frecuencia del La', prive: 'El sonido del micrófono se queda en el teléfono.' },
        de: { onglet: 'Stimmgerät', micro: 'Mikrofon einschalten', microOn: 'Mikrofon an', microErr: 'Mikrofon nicht verfügbar: Erlaube den Zugriff in den Telefoneinstellungen.', idle: 'Spiele eine Saite', ok: 'Gestimmt', low: 'Zu tief', high: 'Zu hoch', cents: 'Cent', titre: 'Stimmton', aide: 'Tippe auf eine Saite, um sie zu hören, und spiele sie dann: Die Nadel hilft beim Stimmen.', ecouter: 'Saite anhören', groupe: 'Frequenz des A', prive: 'Der Mikrofonton bleibt auf dem Telefon.' },
        it: { onglet: 'Accordatore', micro: 'Accendi il microfono', microOn: 'Microfono acceso', microErr: 'Microfono non disponibile: consenti l’accesso nelle impostazioni del telefono.', idle: 'Suona una corda', ok: 'Accordato', low: 'Troppo basso', high: 'Troppo alto', cents: 'cents', titre: 'Nota di riferimento', aide: 'Tocca una corda per ascoltarla, poi suonala: l’ago ti aiuta ad accordare.', ecouter: 'Ascolta la corda', groupe: 'Frequenza del La', prive: 'Il suono del microfono resta sul telefono.' }
    };
    function langue() {
        var l = '';
        try {
            l = (typeof CloodSql !== 'undefined' && typeof CloodSql.getLang === 'function' && CloodSql.getLang()) ||
                document.documentElement.lang || navigator.language || 'fr';
        } catch (e) { l = 'fr'; }
        l = String(l).slice(0, 2).toLowerCase();
        return TEXTS[l] ? l : 'en';
    }
    function t(k) { return TEXTS[langue()][k]; }

    var CORDES = { choixIns_B4: [28, 33, 38, 43], choixIns_B5: [23, 28, 33, 38, 43], choixIns_G: [40, 45, 50, 55, 59, 64] };
    var NOMS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    function cordes() {
        var n = (window.Manche && Manche.nomInstrument) || 'choixIns_B4';
        return CORDES[n] || CORDES.choixIns_B4;
    }

    // ------------------------------------------------------------ dessin du disque
    var NS = 'http://www.w3.org/2000/svg';
    var CX = 200, CY = 215, R = 170, RANGE = 50, DEG = 1.9, OK_ZONE = 5;
    function el(name, attrs, parent) {
        var n = document.createElementNS(NS, name);
        for (var k in attrs) n.setAttribute(k, attrs[k]);
        parent.appendChild(n);
        return n;
    }
    function pt(deg, r) { var a = deg * Math.PI / 180; return [CX + r * Math.sin(a), CY - r * Math.cos(a)]; }
    function arc(a0, a1, r) {
        var p0 = pt(a0, r), p1 = pt(a1, r);
        return 'M' + p0[0] + ' ' + p0[1] + ' A' + r + ' ' + r + ' 0 ' + (Math.abs(a1 - a0) > 180 ? 1 : 0) + ' 1 ' + p1[0] + ' ' + p1[1];
    }
    function dessinerDisque(disc, fixed) {
        el('path', { 'class': 'td-ring', d: arc(-RANGE * DEG, RANGE * DEG, R) }, disc);
        for (var v = -RANGE; v <= RANGE; v += 5) {
            var major = v % 10 === 0, a = v * DEG;
            var p0 = pt(a, R - 14 - (major ? 6 : 0)), p1 = pt(a, R - 8);
            el('line', { 'class': 'td-tick', x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1] }, disc);
            if (major) { var p = pt(a, R - 36); el('text', { 'class': 'td-label', x: p[0], y: p[1] }, disc).textContent = v > 0 ? '+' + v : String(v); }
        }
        var zA = OK_ZONE * DEG, l = pt(-zA, R - 12), r = pt(zA, R - 12);
        el('path', { 'class': 'td-halo', d: 'M' + CX + ' ' + CY + ' L' + l[0] + ' ' + l[1] + ' A' + (R - 12) + ' ' + (R - 12) + ' 0 0 1 ' + r[0] + ' ' + r[1] + ' Z' }, fixed);
        el('path', { 'class': 'td-zone', d: arc(-zA, zA, R) }, fixed);
        el('polygon', { 'class': 'td-needle', points: (CX - 4) + ',' + CY + ' ' + CX + ',' + (CY - R + 62) + ' ' + (CX + 4) + ',' + CY }, fixed);
        el('rect', { 'class': 'td-needle', x: CX - 5, y: CY, width: 10, height: 14 }, fixed);
        el('circle', { 'class': 'td-needle', cx: CX, cy: CY, r: 12 }, fixed);
    }

    // ------------------------------------------------------------ micro
    var Micro = { ctx: null, stream: null, an: null, buf: null, raf: null, on: false };
    function demanderPermission() {
        var perms = window.cordova && cordova.plugins && cordova.plugins.permissions;
        if (!perms) return Promise.resolve();
        return new Promise(function (ok, ko) {
            perms.checkPermission(perms.RECORD_AUDIO, function (s) {
                if (s && s.hasPermission) return ok();
                perms.requestPermission(perms.RECORD_AUDIO, function (r) { r && r.hasPermission ? ok() : ko(new Error('refus')); }, ko);
            }, ko);
        });
    }
    function allumer() {
        if (Micro.on) return Promise.resolve(true);
        return demanderPermission().then(function () {
            return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        }).then(function (stream) {
            Micro.ctx = Micro.ctx || new (window.AudioContext || window.webkitAudioContext)();
            if (Micro.ctx.state === 'suspended') Micro.ctx.resume();
            Micro.stream = stream;
            var src = Micro.ctx.createMediaStreamSource(stream);
            Micro.an = Micro.ctx.createAnalyser();
            Micro.an.fftSize = 4096;
            Micro.an.smoothingTimeConstant = 0;
            src.connect(Micro.an);
            Micro.src = src;
            Micro.buf = new Float32Array(Micro.an.fftSize);
            Micro.on = true;
            boucle();
            return true;
        }).catch(function (e) {
            console.warn('Accordeur : micro indisponible', e);
            eteindre();
            return false;
        });
    }
    function eteindre() {
        cancelAnimationFrame(Micro.raf); Micro.raf = null;
        if (Micro.stream) Micro.stream.getTracks().forEach(function (tr) { try { tr.stop(); } catch (e) { /* ignoré */ } });
        if (Micro.src) { try { Micro.src.disconnect(); } catch (e) { /* ignoré */ } }
        Micro.stream = null; Micro.src = null; Micro.on = false;
        afficher(0);
        majBouton();
    }

    // ------------------------------------------------------------ affichage
    var vue = {}, cible = 0, courant = 0, animRaf = null, dernierSon = 0, lisse = [];
    function rotation() {
        courant += (cible - courant) * 0.15;
        if (Math.abs(cible - courant) < 0.01) courant = cible;
        if (vue.disc) vue.disc.setAttribute('transform', 'rotate(' + (-courant * DEG) + ' ' + CX + ' ' + CY + ')');
        animRaf = courant !== cible ? requestAnimationFrame(rotation) : null;
    }
    function lancerRotation() { if (!animRaf) animRaf = requestAnimationFrame(rotation); }

    function afficher(freq) {
        if (!vue.root) return;
        if (!freq) {
            cible = 0;
            vue.root.classList.remove('ok');
            vue.note.textContent = '--';
            vue.hz.textContent = '0.0 Hz';
            vue.msg.textContent = Micro.on ? t('idle') : '';
            lancerRotation();
            return;
        }
        var A4 = window.LS_REF_A4 || 440;
        var midi = Math.round(12 * Math.log2(freq / A4)) + 69;
        var ref = A4 * Math.pow(2, (midi - 69) / 12);
        var cents = 1200 * Math.log2(freq / ref);
        var ok = Math.abs(cents) <= OK_ZONE;
        cible = Math.max(-RANGE, Math.min(RANGE, cents));
        vue.root.classList.toggle('ok', ok);
        vue.note.textContent = NOMS[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);
        var rd = Math.round(cents);
        vue.hz.textContent = freq.toFixed(1) + ' Hz · ' + (rd > 0 ? '+' : '') + rd + ' ' + t('cents');
        vue.msg.textContent = ok ? t('ok') : (cents < 0 ? t('low') : t('high'));
        lancerRotation();
    }

    function boucle() {
        if (!Micro.on) return;
        Micro.an.getFloatTimeDomainData(Micro.buf);
        var r = window.PitchDetect ? PitchDetect.detect(Micro.buf, Micro.ctx.sampleRate) : { freq: 0 };
        var now = performance.now();
        if (r.freq && r.rmsDb > -70) {
            // médiane des 5 dernières mesures : aiguille plus stable
            lisse.push(r.freq); if (lisse.length > 5) lisse.shift();
            var tri = lisse.slice().sort(function (a, b) { return a - b; });
            if (Math.abs(1200 * Math.log2(r.freq / tri[Math.floor(tri.length / 2)])) > 60) lisse = [r.freq];
            afficher(lisse.slice().sort(function (a, b) { return a - b; })[Math.floor(lisse.length / 2)]);
            dernierSon = now;
        } else if (now - dernierSon > 600) {
            lisse = [];
            afficher(0);
        }
        Micro.raf = requestAnimationFrame(boucle);
    }

    function majBouton() {
        var b = document.getElementById('accordeur-micro');
        if (!b) return;
        b.classList.toggle('is-on', Micro.on);
        b.setAttribute('aria-pressed', String(Micro.on));
        b.querySelector('span').textContent = Micro.on ? t('microOn') : t('micro');
    }

    // ------------------------------------------------------------ cordes à écouter
    var lecteur = null, lecteurCtx = null;
    function jouer(midi) {
        var c = (window.AMP && AMP.actx) || Micro.ctx || (Micro.ctx = new (window.AudioContext || window.webkitAudioContext)());
        if (c.state === 'suspended' && c.resume) c.resume();
        if (typeof Sampler === 'undefined') return;
        var nom = midi >= 40 ? 'piano' : 'basse';
        if (!lecteur || lecteurCtx !== c + nom) { lecteur = Sampler.instrument(c, nom); lecteurCtx = c + nom; }
        lecteur.then(function (inst) { inst.play(midi, c.currentTime, { gain: 1.4 }).stop(c.currentTime + 2.6); })
            .catch(function () { lecteur = null; });
    }

    function htmlReference() {
        var a4 = window.RefPitch ? RefPitch.get() : 440;
        var h = '<div class="ref-pitch"><p class="ref-pitch__titre" id="ref-pitch-titre">' + t('titre') + '</p>';
        h += '<div class="ref-pitch__switch" role="radiogroup" aria-labelledby="ref-pitch-titre">';
        [440, 432].forEach(function (hz) {
            var on = hz === a4;
            h += '<button type="button" role="radio" class="ref-pitch__opt' + (on ? ' is-on' : '') + '" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-hz="' + hz +
                '" aria-label="' + t('groupe') + ' : ' + hz + ' Hz"><span class="ref-pitch__la">A4 =</span>&nbsp;' + hz + '&nbsp;Hz</button>';
        });
        h += '</div><div class="ref-pitch__cordes">';
        cordes().forEach(function (m) {
            var nom = NOMS[m % 12], oct = Math.floor(m / 12) - 1;
            var hz = (window.RefPitch ? RefPitch.freq(m) : 440 * Math.pow(2, (m - 69) / 12)).toFixed(1);
            h += '<button type="button" class="ref-pitch__corde" data-midi="' + m + '" aria-label="' + t('ecouter') + ' ' + nom + oct + ', ' + hz + ' Hz"><span class="ref-pitch__nom">' +
                nom + '<sub>' + oct + '</sub></span><span class="ref-pitch__hz">' + hz + '</span></button>';
        });
        h += '</div><p class="ref-pitch__aide">' + t('aide') + '</p></div>';
        return h;
    }

    function construire() {
        var host = document.getElementById('accordeur-host');
        if (!host) return;
        var h = '<div class="accordeur">';
        h += '<button type="button" id="accordeur-micro" class="accordeur-micro" aria-pressed="false"><img class="ui-icon ui-icon--label" src="img/ui-icons/micBlanc.png" alt="" aria-hidden="true"> <span></span></button>';
        h += '<div class="tuner-dial" id="accordeur-dial"><svg viewBox="0 0 400 250" role="img" aria-label="' + t('onglet') + '">' +
            '<defs><linearGradient id="acc-td-fade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".06" stop-color="#fff" stop-opacity="1"/><stop offset=".94" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
            '<mask id="acc-td-window" maskUnits="userSpaceOnUse" x="-20" y="-20" width="440" height="270"><rect x="0" y="-20" width="400" height="262" fill="url(#acc-td-fade)"/></mask></defs>' +
            '<g mask="url(#acc-td-window)"><g class="td-disc"></g></g><g class="td-fixed"></g></svg>' +
            '<div class="td-note">--</div><div class="td-hz">0.0 Hz</div><div class="td-msg" aria-live="polite"></div></div>';
        h += htmlReference();
        h += '<p class="accordeur-prive">' + t('prive') + '</p>';
        h += '</div>';
        host.innerHTML = h;
        vue.root = host.querySelector('#accordeur-dial');
        vue.disc = host.querySelector('.td-disc');
        vue.note = host.querySelector('.td-note');
        vue.hz = host.querySelector('.td-hz');
        vue.msg = host.querySelector('.td-msg');
        dessinerDisque(vue.disc, host.querySelector('.td-fixed'));
        majBouton();
        afficher(0);
        var lbl = document.getElementById('accordeurTabLabel');
        if (lbl) lbl.textContent = t('onglet');
    }

    function rafraichirReference() {
        var host = document.querySelector('#accordeur-host .ref-pitch');
        if (!host) return;
        var tmp = document.createElement('div');
        tmp.innerHTML = htmlReference();
        host.replaceWith(tmp.firstChild);
    }

    document.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('#accordeur-host button, .modal-tab, .modal-close');
        if (!b) return;
        if (b.id === 'accordeur-micro') {
            if (Micro.on) eteindre();
            else allumer().then(function (ok) {
                majBouton();
                if (!ok && vue.msg) vue.msg.textContent = t('microErr');
            });
        } else if (b.classList.contains('ref-pitch__opt')) {
            if (window.RefPitch) RefPitch.set(parseInt(b.getAttribute('data-hz'), 10));
        } else if (b.classList.contains('ref-pitch__corde')) {
            jouer(parseInt(b.getAttribute('data-midi'), 10));
            b.classList.remove('is-playing'); void b.offsetWidth; b.classList.add('is-playing');
        } else if (b.classList.contains('modal-tab')) {
            if (b.getAttribute('data-tab') === 'accordeur') { construire(); }
            else if (Micro.on) eteindre();          // on quitte l'onglet : micro coupé
        } else if (b.classList.contains('modal-close')) {
            if (Micro.on) eteindre();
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

    window.addEventListener('refpitchchange', function () { rafraichirReference(); afficher(0); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && Micro.on) eteindre(); });

    window.AccordeurImpro = { construire: construire, allumer: allumer, eteindre: eteindre };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', construire);
    else construire();
})();
