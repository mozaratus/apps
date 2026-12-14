/**
 * INTRODUCTION À L'ÉTAPE PRATIQUE - réglage du volume des accords
 * ================================================================
 * La toute première fois que l'utilisateur clique sur le dernier niveau d'un
 * exercice (celui qui mène à l'étape pratique), on n'ouvre PAS la pratique :
 *   1. on ouvre les paramètres sur l'onglet Audio ;
 *   2. on fait clignoter (bordure + couleurs) le curseur « Accord » (piano),
 *      pour que l'utilisateur règle le volume des accords avant de jouer ;
 *   3. dès que l'utilisateur quitte les paramètres (même sans rien modifier),
 *      l'animation s'arrête définitivement. Le clic suivant sur le même
 *      bouton ouvre alors l'étape pratique.
 *
 * Le drapeau est mémorisé dans localStorage : l'animation ne se rejoue jamais.
 *
 * API : PratiqueIntro.shouldShow()  -> true tant que l'intro n'a pas été faite
 *       PratiqueIntro.show()        -> lance l'intro (retourne true si lancée)
 */
(function () {
    'use strict';

    const STORAGE_KEY = 'ls_pratique_audio_intro_done';
    const CLASS_ROW = 'volume-control--intro';

    const TEXTS = {
        fr: "Réglez ici le volume des accords (piano) : ils sont joués pendant l'étape pratique. Fermez ensuite les paramètres pour continuer.",
        en: 'Set the chord (piano) volume here: chords are played during the practice step. Then close the settings to continue.',
        es: 'Ajusta aquí el volumen de los acordes (piano): suenan durante la etapa de práctica. Luego cierra los ajustes para continuar.',
        de: 'Stelle hier die Lautstärke der Akkorde (Klavier) ein: Sie werden in der Übungsstufe gespielt. Schließe danach die Einstellungen, um fortzufahren.',
        it: "Regola qui il volume degli accordi (piano): vengono suonati durante la fase pratica. Poi chiudi le impostazioni per continuare.",
        zh: "在这里调节和弦（钢琴）音量：练习阶段会播放和弦。然后关闭设置继续。",
        hi: "यहाँ कॉर्ड (पियानो) की आवाज़ सेट करें: अभ्यास चरण में कॉर्ड बजाए जाते हैं। फिर जारी रखने के लिए सेटिंग्स बंद करें।",
        ar: "اضبط هنا مستوى صوت التوافقات (البيانو): يتم تشغيلها أثناء خطوة التدريب. ثم أغلق الإعدادات للمتابعة."
    };

    let active = false;
    let row = null;
    let hint = null;
    let observer = null;

    function isDone() {
        try {
            return window.localStorage.getItem(STORAGE_KEY) === '1';
        } catch (_e) {
            return false;
        }
    }

    function markDone() {
        try {
            window.localStorage.setItem(STORAGE_KEY, '1');
        } catch (_e) { /* stockage indisponible : l'intro pourra se rejouer */ }
    }

    function currentText() {
        try {
            if (window.LanguageManager && typeof window.LanguageManager.get === 'function') {
                const v = window.LanguageManager.get('intro.practiceVolume', 'practice');
                if (v && v !== 'intro.practiceVolume' && v !== 'practice.intro.practiceVolume') return v;
            }
        } catch (_e) {}
        let lang = 'fr';
        try {
            lang = (window.LanguageManager && window.LanguageManager.currentLanguage) ||
                document.documentElement.lang || 'fr';
        } catch (_e) { /* langue par défaut */ }
        return TEXTS[lang] || TEXTS.fr;
    }

    function modalIsClosed(modal) {
        return window.getComputedStyle(modal).display === 'none';
    }

    /** Arrête l'animation et mémorise que l'intro a été faite. */
    function finish() {
        if (!active) return;
        active = false;
        if (observer) { observer.disconnect(); observer = null; }
        if (row) { row.classList.remove(CLASS_ROW); row = null; }
        if (hint && hint.parentNode) { hint.parentNode.removeChild(hint); }
        hint = null;
        markDone();
    }

    function shouldShow() {
        return !isDone();
    }

    function show() {
        if (isDone()) return false;   // intro déjà faite : ne jamais rejouer

        const modal = document.getElementById('settingsModal');
        const slider = document.getElementById('volume-accord');
        const target = slider ? slider.closest('.volume-control') : null;

        // Éléments introuvables : ne jamais bloquer l'accès à la pratique.
        if (!modal || !target) {
            markDone();
            return false;
        }
        if (active) return true;

        // 1) Ouvrir les paramètres sur l'onglet Audio
        if (typeof window.openSettingsModal === 'function') window.openSettingsModal();
        else modal.style.display = 'block';
        if (typeof window.switchTab === 'function') window.switchTab('audio');

        // 2) Mettre en évidence le curseur des accords + petit message d'aide
        row = target;
        row.classList.add(CLASS_ROW);

        hint = document.createElement('div');
        hint.className = 'pratique-intro-hint';
        hint.setAttribute('role', 'status');
        hint.textContent = currentText();
        row.parentNode.insertBefore(hint, row);

        try {
            row.scrollIntoView({ block: 'center', behavior: 'smooth' });
        } catch (_e) { /* non supporté : sans conséquence */ }

        // 3) Terminer dès que la modale est fermée (croix, clic extérieur, etc.)
        active = true;
        observer = new MutationObserver(function () {
            if (modalIsClosed(modal)) finish();
        });
        observer.observe(modal, { attributes: true, attributeFilter: ['style', 'class'] });

        return true;
    }

    window.PratiqueIntro = { shouldShow: shouldShow, show: show };
})();
