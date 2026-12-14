/**
 * CONTRÔLES DE L'ÉTAPE PRATIQUE (zone #navPratique)
 * ==================================================
 * 1) Un curseur de tempo (BPM) : la pratique est un peu rapide pour un débutant.
 * 2) Une liste déroulante de rythmes d'accords. Il y a toujours 4 accords en 4/4 :
 *    chaque accord occupe une mesure de 4 temps, et le rythme choisi découpe cette
 *    mesure en « coups » (l'accord est rejoué à chaque coup).
 *
 * Chaque rythme est affiché sous forme de petits traits dont la longueur est
 * proportionnelle à la durée du coup : trait court = son court, trait long = son long.
 * Pendant la lecture, le trait du coup en cours s'allume.
 *
 * Un rythme = tableau de durées en TEMPS (noire = 1) dont la somme vaut 4 :
 *   0.5 croche · 1 noire · 1.5 noire pointée · 2 blanche · 3 blanche pointée · 4 ronde
 *
 * API (window.PratiqueControls) :
 *   init()            construit / rafraîchit les contrôles dans #navPratiqueControls
 *   getBpm()          tempo courant
 *   getBeats()        durées (en temps) du rythme courant
 *   setActiveHit(i)   allume le i-ème trait (-1 pour tout éteindre)
 *   reset()           éteint les traits et referme la liste
 */
(function () {
    'use strict';

    const BPM_MIN = 40;
    const BPM_MAX = 120;
    const BPM_STEP = 5;
    const BPM_DEFAULT = 70;               // plus lent que l'ancien réglage fixe (90)
    const RYTHME_DEFAULT = 'balancier';

    const KEY_BPM = 'ls_pratique_bpm';
    const KEY_RYTHME = 'ls_pratique_rythme';

    // Les 6 rythmes : « Noire · Blanche · Noire » + 5 autres. Chacun fait 4 temps.
    const RYTHMES = [
        { id: 'balancier', beats: [1, 2, 1] },          // noire · blanche · noire
        { id: 'pulsation', beats: [1, 1, 1, 1] },       // 4 noires
        { id: 'deuxBlanches', beats: [2, 2] },          // 2 blanches
        { id: 'tresillo', beats: [1.5, 1.5, 1] },       // 2 noires pointées + noire
        { id: 'pop', beats: [1, 0.5, 0.5, 1, 1] },      // noire · 2 croches · noire · noire
        { id: 'tenue', beats: [4] }                     // ronde : l'accord est tenu
    ];

    const TEXTS = {
        fr: { tempo: 'Tempo', unit: 'BPM', rhythm: 'Rythme des accords', names: { balancier: 'Balancier', pulsation: 'Pulsation', deuxBlanches: 'Deux blanches', tresillo: 'Tresillo', pop: 'Pop', tenue: 'Accord tenu' } },
        en: { tempo: 'Tempo', unit: 'BPM', rhythm: 'Chord rhythm', names: { balancier: 'Sway', pulsation: 'Pulse', deuxBlanches: 'Two half notes', tresillo: 'Tresillo', pop: 'Pop', tenue: 'Held chord' } },
        es: { tempo: 'Tempo', unit: 'BPM', rhythm: 'Ritmo de los acordes', names: { balancier: 'Balanceo', pulsation: 'Pulso', deuxBlanches: 'Dos blancas', tresillo: 'Tresillo', pop: 'Pop', tenue: 'Acorde sostenido' } },
        de: { tempo: 'Tempo', unit: 'BPM', rhythm: 'Akkord-Rhythmus', names: { balancier: 'Wiegen', pulsation: 'Puls', deuxBlanches: 'Zwei halbe Noten', tresillo: 'Tresillo', pop: 'Pop', tenue: 'Gehaltener Akkord' } },
        it: { tempo: 'Tempo', unit: 'BPM', rhythm: 'Ritmo degli accordi', names: { balancier: 'Dondolio', pulsation: 'Pulsazione', deuxBlanches: 'Due minime', tresillo: 'Tresillo', pop: 'Pop', tenue: 'Accordo tenuto' } },
        zh: { tempo: '速度', unit: 'BPM', rhythm: '和弦节奏', names: { balancier: '摇摆', pulsation: '脉冲', deuxBlanches: '两个二分音符', tresillo: '特雷西略', pop: '流行', tenue: '持续和弦' } },
        hi: { tempo: 'टेम्पो', unit: 'BPM', rhythm: 'कॉर्ड लय', names: { balancier: 'झूला', pulsation: 'पल्स', deuxBlanches: 'दो हाफ नोट', tresillo: 'त्रेसिलो', pop: 'पॉप', tenue: 'स्थिर कॉर्ड' } },
        ar: { tempo: 'الإيقاع', unit: 'BPM', rhythm: 'إيقاع التوافقات', names: { balancier: 'تأرجح', pulsation: 'نبض', deuxBlanches: 'نوتتان بيضاوان', tresillo: 'تريسيّو', pop: 'بوب', tenue: 'توافق ممتد' } }
    };

    let bpm = BPM_DEFAULT;
    let rythmeId = RYTHME_DEFAULT;
    let built = false;
    let els = {};          // références DOM
    let listEl = null;     // liste déroulante (attachée à <body>)
    let listOpen = false;

    // ---------- utilitaires ----------
    function lang() {
        let l = 'fr';
        try {
            l = (window.LanguageManager && window.LanguageManager.currentLanguage) ||
                document.documentElement.lang || 'fr';
        } catch (_e) { /* défaut */ }
        return TEXTS[l] ? l : 'fr';
    }
    function t() { return TEXTS[lang()]; }

    function store(key, value) {
        try { window.localStorage.setItem(key, String(value)); } catch (_e) { /* ignoré */ }
    }
    function load(key) {
        try { return window.localStorage.getItem(key); } catch (_e) { return null; }
    }

    function findRythme(id) {
        return RYTHMES.find(function (r) { return r.id === id; }) || RYTHMES[0];
    }

    function loadSaved() {
        const savedBpm = parseInt(load(KEY_BPM), 10);
        if (isFinite(savedBpm) && savedBpm >= BPM_MIN && savedBpm <= BPM_MAX) bpm = savedBpm;
        const savedRythme = load(KEY_RYTHME);
        if (savedRythme && RYTHMES.some(function (r) { return r.id === savedRythme; })) rythmeId = savedRythme;
    }

    /** Pictogramme : un trait par coup, longueur proportionnelle à la durée. */
    function makePic(beats) {
        const bar = document.createElement('span');
        bar.className = 'np-pic';
        bar.setAttribute('aria-hidden', 'true');
        beats.forEach(function (b) {
            const hit = document.createElement('span');
            hit.className = 'np-hit';
            hit.style.flex = b + ' 1 0';
            bar.appendChild(hit);
        });
        return bar;
    }

    // ---------- tempo ----------
    function applyBpmToUi() {
        if (els.slider) els.slider.value = String(bpm);
        if (els.bpmVal) els.bpmVal.textContent = String(bpm);
    }

    // ---------- rythme ----------
    function renderTrigger() {
        if (!els.btn) return;
        const r = findRythme(rythmeId);
        const newPic = makePic(r.beats);
        els.pic.replaceWith(newPic);
        els.pic = newPic;
        els.name.textContent = t().names[r.id];
    }

    function closeList() {
        if (!listOpen) return;
        listOpen = false;
        if (listEl) listEl.hidden = true;
        if (els.btn) els.btn.setAttribute('aria-expanded', 'false');
    }

    function buildList() {
        if (listEl) { listEl.remove(); }
        listEl = document.createElement('ul');
        listEl.className = 'np-rhythm-list';
        listEl.setAttribute('role', 'listbox');
        listEl.setAttribute('aria-label', t().rhythm);
        listEl.hidden = true;

        RYTHMES.forEach(function (r) {
            const li = document.createElement('li');
            li.className = 'np-rhythm-option';
            li.setAttribute('role', 'option');
            li.dataset.id = r.id;
            li.setAttribute('aria-selected', r.id === rythmeId ? 'true' : 'false');
            li.tabIndex = -1;

            const name = document.createElement('span');
            name.className = 'np-opt-name';
            name.textContent = t().names[r.id];

            li.appendChild(makePic(r.beats));
            li.appendChild(name);
            li.addEventListener('click', function () { choose(r.id); });
            li.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(r.id); }
                else if (e.key === 'ArrowDown' && li.nextElementSibling) { e.preventDefault(); li.nextElementSibling.focus(); }
                else if (e.key === 'ArrowUp' && li.previousElementSibling) { e.preventDefault(); li.previousElementSibling.focus(); }
            });
            listEl.appendChild(li);
        });
        document.body.appendChild(listEl);
    }

    function openList() {
        if (!els.btn || !listEl) return;
        // Marquer l'option courante
        Array.prototype.forEach.call(listEl.children, function (li) {
            li.setAttribute('aria-selected', li.dataset.id === rythmeId ? 'true' : 'false');
        });
        listEl.hidden = false;
        listOpen = true;
        els.btn.setAttribute('aria-expanded', 'true');

        // Positionnement (fixed : la barre du haut coupe tout ce qui dépasse)
        const rect = els.btn.getBoundingClientRect();
        const w = Math.max(rect.width, 210);
        const h = listEl.offsetHeight;
        let left = Math.min(rect.left, window.innerWidth - w - 8);
        left = Math.max(8, left);
        let top = rect.bottom + 4;
        if (top + h > window.innerHeight - 8 && rect.top - h - 4 > 8) top = rect.top - h - 4;
        listEl.style.minWidth = w + 'px';
        listEl.style.left = left + 'px';
        listEl.style.top = top + 'px';

        const sel = listEl.querySelector('[aria-selected="true"]');
        if (sel) sel.focus();
    }

    function choose(id) {
        const changed = id !== rythmeId;
        rythmeId = id;
        store(KEY_RYTHME, id);
        renderTrigger();
        closeList();
        if (els.btn) els.btn.focus();
        if (changed && window.JouePratique && typeof window.JouePratique.surChangementRythme === 'function') {
            window.JouePratique.surChangementRythme();
        }
    }

    // ---------- construction ----------
    function build() {
        const host = document.getElementById('navPratiqueControls');
        if (!host) return false;

        host.innerHTML = '';

        // Tempo
        const tempo = document.createElement('div');
        tempo.className = 'np-tempo';

        const tempoLabel = document.createElement('span');
        tempoLabel.className = 'np-label';
        tempoLabel.textContent = t().tempo;

        const slider = document.createElement('input');
        slider.type = 'range';
        slider.className = 'np-tempo-slider';
        slider.min = String(BPM_MIN);
        slider.max = String(BPM_MAX);
        slider.step = String(BPM_STEP);
        slider.setAttribute('aria-label', t().tempo + ' (' + t().unit + ')');
        slider.addEventListener('input', function () {
            bpm = parseInt(slider.value, 10) || BPM_DEFAULT;
            store(KEY_BPM, bpm);
            applyBpmToUi();
        });

        const bpmVal = document.createElement('span');
        bpmVal.className = 'np-bpm-val';
        const unit = document.createElement('span');
        unit.className = 'np-unit';
        unit.textContent = t().unit;

        tempo.append(tempoLabel, slider, bpmVal, unit);

        // Rythme
        const rhythm = document.createElement('div');
        rhythm.className = 'np-rhythm';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'np-rhythm-btn';
        btn.setAttribute('aria-haspopup', 'listbox');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', t().rhythm);
        btn.title = t().rhythm;

        const pic = makePic(findRythme(rythmeId).beats);
        const name = document.createElement('span');
        name.className = 'np-rhythm-name';
        const caret = document.createElement('span');
        caret.className = 'np-caret';
        caret.setAttribute('aria-hidden', 'true');
        caret.innerHTML = '<img class="ui-icon ui-icon--caret" src="img/ui-icons/caret-down.png" alt="" aria-hidden="true">';

        btn.append(pic, name, caret);
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            if (listOpen) closeList(); else openList();
        });
        rhythm.appendChild(btn);

        host.append(tempo, rhythm);
        els = { slider: slider, bpmVal: bpmVal, btn: btn, pic: pic, name: name };

        buildList();
        applyBpmToUi();
        renderTrigger();
        return true;
    }

    // Fermeture de la liste : clic ailleurs, Échap, défilement/redimensionnement
    document.addEventListener('pointerdown', function (e) {
        if (!listOpen) return;
        if (listEl && listEl.contains(e.target)) return;
        if (els.btn && els.btn.contains(e.target)) return;
        closeList();
    }, true);
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && listOpen) { closeList(); if (els.btn) els.btn.focus(); }
    });
    window.addEventListener('resize', closeList);

    // ---------- API ----------
    function init() {
        loadSaved();
        // Reconstruit à chaque entrée en pratique : prend en compte un changement de langue.
        built = build();
        return built;
    }

    function setActiveHit(i) {
        if (!els.pic) return;
        Array.prototype.forEach.call(els.pic.children, function (hit, idx) {
            hit.classList.toggle('is-playing', idx === i);
        });
    }

    function reset() {
        setActiveHit(-1);
        closeList();
    }

    // Garde-fou de cohérence : chaque rythme doit faire 4 temps (4/4).
    RYTHMES.forEach(function (r) {
        const total = r.beats.reduce(function (a, b) { return a + b; }, 0);
        if (total !== 4) console.warn('⚠️ Rythme "' + r.id + '" : ' + total + ' temps au lieu de 4');
    });

    window.PratiqueControls = {
        init: init,
        reset: reset,
        setActiveHit: setActiveHit,
        getBpm: function () { return bpm; },
        getBeats: function () { return findRythme(rythmeId).beats.slice(); },
        getRythmeId: function () { return rythmeId; },
        RYTHMES: RYTHMES
    };

    loadSaved();
})();
