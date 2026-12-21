/**
 * Audit design du 16/12/2026 : aides à la compréhension
 * ------------------------------------------------------
 * - Phrase d'explication « connecte le micro » dans l'onglet Diapason.
 * - Bandeau sur la liste des exercices tant que le micro n'est pas connecté.
 * - L'exercice choisi micro coupé est lancé tout seul dès que le micro est connecté.
 * - Message de l'accordeur adapté quand le micro n'est pas connecté.
 * - Consigne sous le manche : note à jouer, corde et case.
 * Les textes sont ajoutés à LanguageManager sous la clé « audit ».
 */
(function () {
    'use strict';

    const NB = ' '; // espace insécable (avant « : » en français)
    const TEXTS = {
        fr: {
            gateIntro: 'Pour commencer, connecte le micro' + NB + ': l’app écoute ton instrument pour vérifier les notes que tu joues.',
            gateBanner: 'Connecte le micro pour lancer un exercice',
            idleNoMic: 'Connecte le micro pour accorder',
            appsTab: 'Apps',
            playNote: 'Joue {note}' + NB + ': corde {string}, case' + NB + '{fret}',
            playOpen: 'Joue {note}' + NB + ': corde {string} à' + NB + 'vide',
            watchNote: 'Regarde {note}' + NB + ': corde {string}, case' + NB + '{fret}',
            watchOpen: 'Regarde {note}' + NB + ': corde {string} à' + NB + 'vide',
            follow: 'Suis la flèche' + NB + ': elle montre la note suivante.'
        },
        en: {
            gateIntro: 'To start, connect the microphone: the app listens to your instrument to check the notes you play.',
            gateBanner: 'Connect the microphone to start an exercise',
            idleNoMic: 'Connect the microphone to tune',
            appsTab: 'Apps',
            playNote: 'Play {note}: {string} string, fret' + NB + '{fret}',
            playOpen: 'Play {note}: open {string}' + NB + 'string',
            watchNote: 'Watch {note}: {string} string, fret' + NB + '{fret}',
            watchOpen: 'Watch {note}: open {string}' + NB + 'string',
            follow: 'Follow the arrow: it shows the next note.'
        },
        es: {
            gateIntro: 'Para empezar, conecta el micrófono: la app escucha tu instrumento para comprobar las notas que tocas.',
            gateBanner: 'Conecta el micrófono para empezar un ejercicio',
            idleNoMic: 'Conecta el micrófono para afinar',
            appsTab: 'Apps',
            playNote: 'Toca {note}: cuerda {string}, traste' + NB + '{fret}',
            playOpen: 'Toca {note}: cuerda {string} al' + NB + 'aire',
            watchNote: 'Mira {note}: cuerda {string}, traste' + NB + '{fret}',
            watchOpen: 'Mira {note}: cuerda {string} al' + NB + 'aire',
            follow: 'Sigue la flecha: muestra la nota siguiente.'
        },
        de: {
            gateIntro: 'Verbinde zuerst das Mikrofon: Die App hört dein Instrument und prüft die Töne, die du spielst.',
            gateBanner: 'Verbinde das Mikrofon, um eine Übung zu starten',
            idleNoMic: 'Verbinde das Mikrofon zum Stimmen',
            appsTab: 'Apps',
            playNote: 'Spiele {note}: {string}-Saite, Bund' + NB + '{fret}',
            playOpen: 'Spiele {note}: leere {string}-Saite',
            watchNote: 'Schau {note}: {string}-Saite, Bund' + NB + '{fret}',
            watchOpen: 'Schau {note}: leere {string}-Saite',
            follow: 'Folge dem Pfeil: Er zeigt den nächsten Ton.'
        },
        it: {
            gateIntro: 'Per iniziare, collega il microfono: l’app ascolta il tuo strumento per controllare le note che suoni.',
            gateBanner: 'Collega il microfono per avviare un esercizio',
            idleNoMic: 'Collega il microfono per accordare',
            appsTab: 'App',
            playNote: 'Suona {note}: corda {string}, tasto' + NB + '{fret}',
            playOpen: 'Suona {note}: corda {string} a' + NB + 'vuoto',
            watchNote: 'Guarda {note}: corda {string}, tasto' + NB + '{fret}',
            watchOpen: 'Guarda {note}: corda {string} a' + NB + 'vuoto',
            follow: 'Segui la freccia: indica la nota successiva.'
        },
        ar: {
            gateIntro: 'للبدء، وصّل الميكروفون: يستمع التطبيق إلى آلتك ليتحقق من النغمات التي تعزفها.',
            gateBanner: 'وصّل الميكروفون لبدء تمرين',
            idleNoMic: 'وصّل الميكروفون لضبط الآلة',
            appsTab: 'التطبيقات',
            playNote: 'اعزف {note}: وتر {string}، الدستان' + NB + '{fret}',
            playOpen: 'اعزف {note}: وتر {string}' + NB + 'مفتوح',
            watchNote: 'شاهد {note}: وتر {string}، الدستان' + NB + '{fret}',
            watchOpen: 'شاهد {note}: وتر {string}' + NB + 'مفتوح',
            follow: 'اتبع السهم: يشير إلى النغمة التالية.'
        },
        hi: {
            gateIntro: 'शुरू करने के लिए माइक्रोफ़ोन जोड़ें: ऐप आपके वाद्य को सुनकर आपके बजाए सुरों की जाँच करता है।',
            gateBanner: 'अभ्यास शुरू करने के लिए माइक्रोफ़ोन जोड़ें',
            idleNoMic: 'ट्यून करने के लिए माइक्रोफ़ोन जोड़ें',
            appsTab: 'ऐप्स',
            playNote: '{note} बजाएँ: {string} तार, फ़्रेट' + NB + '{fret}',
            playOpen: '{note} बजाएँ: खुला {string}' + NB + 'तार',
            watchNote: '{note} देखें: {string} तार, फ़्रेट' + NB + '{fret}',
            watchOpen: '{note} देखें: खुला {string}' + NB + 'तार',
            follow: 'तीर का पालन करें: यह अगला सुर दिखाता है।'
        },
        ja: {
            gateIntro: 'まずマイクを接続してください。アプリが楽器の音を聴いて、弾いた音をチェックします。',
            gateBanner: 'マイクを接続して練習を始めましょう',
            idleNoMic: 'マイクを接続してチューニング',
            appsTab: 'アプリ',
            playNote: '{note} を弾く：{string}弦、{fret}フレット',
            playOpen: '{note} を弾く：{string}弦の開放',
            watchNote: '{note} を見る：{string}弦、{fret}フレット',
            watchOpen: '{note} を見る：{string}弦の開放',
            follow: '矢印に従ってください：次の音を示します。'
        },
        ru: {
            gateIntro: 'Сначала подключите микрофон: приложение слушает инструмент и проверяет сыгранные ноты.',
            gateBanner: 'Подключите микрофон, чтобы начать упражнение',
            idleNoMic: 'Подключите микрофон для настройки',
            appsTab: 'Приложения',
            playNote: 'Сыграйте {note}: струна {string}, лад' + NB + '{fret}',
            playOpen: 'Сыграйте {note}: открытая струна' + NB + '{string}',
            watchNote: 'Смотрите {note}: струна {string}, лад' + NB + '{fret}',
            watchOpen: 'Смотрите {note}: открытая струна' + NB + '{string}',
            follow: 'Следуйте стрелке: она показывает следующую ноту.'
        }
    };

    // Ajout des textes dans LanguageManager (clé « audit »)
    const lm = window.LanguageManager;
    if (lm && lm.texts) {
        Object.keys(TEXTS).forEach(lang => {
            if (lm.texts[lang]) lm.texts[lang].audit = TEXTS[lang];
        });
    }

    function tr(key, params) {
        let lang = 'fr';
        try {
            lang = (window.LanguageManager && window.LanguageManager.currentLanguage) || document.documentElement.lang || 'fr';
        } catch (_e) { /* repli */ }
        const set = TEXTS[lang] || TEXTS.en;
        let txt = set[key] || TEXTS.fr[key];
        if (params) {
            Object.keys(params).forEach(p => { txt = txt.split('{' + p + '}').join(params[p]); });
        }
        return txt;
    }

    function micReady() {
        return !!(typeof AudioIN !== 'undefined' && AudioIN && AudioIN.audioActif_b && AudioIN.ok_b && AudioIN.analyserNode);
    }

    // ---------- Onglet Diapason : phrase d'explication ----------
    function ensureGateIntro() {
        const controls = document.querySelector('#diapa-tab .diapason-controls');
        if (!controls) return;
        let p = document.getElementById('audit-mic-intro');
        if (!p) {
            p = document.createElement('p');
            p.id = 'audit-mic-intro';
            p.className = 'audit-mic-intro';
            controls.parentNode.insertBefore(p, controls);
        }
        p.textContent = tr('gateIntro');
        p.hidden = micReady();
    }

    // ---------- Liste des exercices : bandeau « connecte le micro » ----------
    function ensureGateBanner() {
        const list = document.getElementById('listeExos_div');
        if (!list) return;
        let btn = document.getElementById('audit-mic-banner');
        if (!btn) {
            btn = document.createElement('button');
            btn.type = 'button';
            btn.id = 'audit-mic-banner';
            btn.className = 'audit-mic-banner';
            btn.innerHTML = '<img src="img/ui-icons/micBlanc.png" alt="" aria-hidden="true"><span></span>';
            btn.addEventListener('click', openDiapason);
            list.appendChild(btn);
        }
        btn.querySelector('span').textContent = tr('gateBanner');
    }

    function openDiapason() {
        const msm = window.modalSettingsManager || window.ModalSettingsManager;
        if (msm && typeof msm.openSettingsModal === 'function') {
            msm.openSettingsModal();
            if (typeof msm.switchTab === 'function') msm.switchTab('diapa');
        } else if (typeof window.openSettingsModal === 'function') {
            window.openSettingsModal();
            if (typeof window.switchTab === 'function') window.switchTab('diapa');
        }
    }

    // ---------- Accordeur : message quand le micro n'est pas connecté ----------
    function syncTunerMsg() {
        const msg = document.getElementById('tuner-dial-msg');
        if (!msg) return;
        const noMic = tr('idleNoMic');
        if (!micReady()) {
            if (msg.textContent !== noMic) msg.textContent = noMic;
        } else if (msg.textContent === noMic) {
            let idle = null;
            try { idle = window.LanguageManager.get('settings.diapason.tuner.idle'); } catch (_e) { /* repli */ }
            msg.textContent = idle || 'Commencer à jouer';
        }
    }

    // ---------- Exercice choisi micro coupé : lancement après connexion ----------
    let pendingLaunch = null;
    document.addEventListener('click', ev => {
        const target = ev.target && ev.target.closest
            ? ev.target.closest('.exo_todo.actifBtn, .exo-name-launch')
            : null;
        if (!target || ev.isTrusted === false) return;
        pendingLaunch = micReady() ? null : target;
    }, true);

    function launchPendingIfReady() {
        if (!pendingLaunch || !micReady()) return;
        const target = pendingLaunch;
        pendingLaunch = null;
        if (!document.body.contains(target)) return;
        setTimeout(() => {
            const msm = window.modalSettingsManager || window.ModalSettingsManager;
            if (msm && typeof msm.closeSettingsModal === 'function') msm.closeSettingsModal();
            else if (typeof window.closeSettingsModal === 'function') window.closeSettingsModal();
            target.click();
        }, 700);
    }

    // ---------- Consigne sous le manche ----------
    function stringName(corde) {
        try {
            const n = Manche.frette_corde_notes_arr[0][corde].note;
            return String(n).replace(/\d+$/, '');
        } catch (_e) { return '?'; }
    }

    function ensureGuide() {
        let g = document.getElementById('audit-exo-guide');
        if (g) return g;
        const manche = document.getElementById('manche_sec');
        if (!manche || !manche.parentNode) return null;
        g = document.createElement('div');
        g.id = 'audit-exo-guide';
        g.className = 'audit-exo-guide';
        g.setAttribute('aria-live', 'polite');
        g.innerHTML = '<p class="audit-exo-guide__note"></p><p class="audit-exo-guide__follow"></p>';
        manche.parentNode.insertBefore(g, manche.nextSibling);
        window.addEventListener('resize', placeGuide);
        return g;
    }

    // Placée sous le manche et ses numéros de cases (le parent est en flex)
    function placeGuide() {
        const g = document.getElementById('audit-exo-guide');
        const manche = document.getElementById('manche_sec');
        if (!g || !manche) return;
        g.style.top = Math.round(manche.offsetTop + manche.offsetHeight + 30) + 'px';
    }

    let lastIdx;
    function updateGuide(noteIndex, keep) {
        try {
            const idx = keep ? lastIdx : (noteIndex !== undefined ? noteIndex : JoueExo.bassPartoche_idx);
            lastIdx = idx;
            const exo = JoueExo.exoAccENCours_arr && JoueExo.exoAccENCours_arr[JoueExo.numExo];
            const n = exo && exo[idx];
            const g = ensureGuide();
            if (!g || !n) return;
            const params = { note: n.note, string: stringName(n.corde), fret: n.fret };
            const listen = typeof Ihm_exo !== 'undefined' && Ihm_exo && Ihm_exo.listenPreviewActive;
            const open = Number(n.fret) === 0;
            g.querySelector('.audit-exo-guide__note').textContent = listen
                ? tr(open ? 'watchOpen' : 'watchNote', params)
                : tr(open ? 'playOpen' : 'playNote', params);
            g.querySelector('.audit-exo-guide__follow').textContent = tr('follow');
            g.dataset.listen = listen ? '1' : '0';
            placeGuide();
            setTimeout(placeGuide, 300);
        } catch (e) {
            console.warn('audit guide', e);
        }
    }

    function hookArrow() {
        if (typeof Ihm_Manche === 'undefined' || typeof Ihm_Manche.cerclesPos_arrow !== 'function') return false;
        if (Ihm_Manche.cerclesPos_arrow.__auditHooked) return true;
        const orig = Ihm_Manche.cerclesPos_arrow;
        const wrapped = function (noteIndex) {
            const r = orig.apply(this, arguments);
            updateGuide(noteIndex);
            return r;
        };
        wrapped.__auditHooked = true;
        Ihm_Manche.cerclesPos_arrow = wrapped;
        return true;
    }

    // ---------- Onglet « Mes autres apps » : nom court ----------
    function syncAppsTab() {
        const span = document.querySelector('.modal-tab[data-tab="autres"] span');
        if (!span) return;
        span.removeAttribute('data-aa-text');
        span.textContent = tr('appsTab');
    }

    // Accessibilité : nom du bouton Fermer, images décoratives sans alt
    function fixA11y() {
        const close = document.querySelector('#settingsModal .modal-close');
        if (close && !close.getAttribute('aria-label')) {
            let lbl = null;
            try { lbl = window.LanguageManager.get('common.close'); } catch (_e) { /* repli */ }
            close.setAttribute('aria-label', lbl || 'Fermer');
        }
        document.querySelectorAll('img:not([alt])').forEach(img => img.setAttribute('alt', ''));
    }

    function refreshAll() {
        fixA11y();
        ensureGateIntro();
        ensureGateBanner();
        syncTunerMsg();
        syncAppsTab();
        launchPendingIfReady();
    }

    function start() {
        hookArrow();
        refreshAll();
        setInterval(() => {
            fixA11y();
            ensureGateIntro();
            ensureGateBanner();
            syncTunerMsg();
            launchPendingIfReady();
            // Phase « Écoute et regarde » -> « À toi » : mettre le verbe à jour
            const g = document.getElementById('audit-exo-guide');
            const listen = typeof Ihm_exo !== 'undefined' && Ihm_exo && Ihm_exo.listenPreviewActive ? '1' : '0';
            if (g && g.offsetParent && g.dataset.listen !== listen) updateGuide(undefined, true);
        }, 400);
        const msg = document.getElementById('tuner-dial-msg');
        if (msg && window.MutationObserver) {
            new MutationObserver(syncTunerMsg).observe(msg, { childList: true, characterData: true, subtree: true });
        }
        window.addEventListener('languageChanged', () => {
            refreshAll();
            const g = document.getElementById('audit-exo-guide');
            if (g && g.offsetParent) updateGuide(undefined, true);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
