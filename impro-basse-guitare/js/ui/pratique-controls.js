/**
 * CONTRÔLES RYTHME DES ACCORDS (ImproBasseGuitare)
 * =================================================
 * Liste déroulante de rythmes d'accords. Chaque accord occupe une mesure de 4 temps (4/4),
 * et le rythme choisi découpe cette mesure en « coups » (l'accord est rejoué à chaque coup).
 *
 * Un rythme = tableau de durées en TEMPS (noire = 1) dont la somme vaut 4.
 *
 * Depuis l'ajout de la batterie (js/batterie.js), le menu de la barre de lecture liste les
 * STYLES DE BATTERIE. Le style choisi donne le rythme par défaut des accords (Rock -> Pulsation…).
 * Chaque accord peut toujours avoir son propre rythme (petit menu sous sa carte).
 *
 * API (window.PratiqueControls) :
 *   init()            construit / rafraîchit les contrôles dans #rythmeControls
 *   getBpm()          tempo courant (lit le range #speedPartoche_range existant)
 *   getBeats()        durées (en temps) du rythme courant
 *   setActiveHit(i)   allume le i-ème trait (-1 pour tout éteindre)
 *   reset()           éteint les traits et referme la liste
 */
(function () {
    'use strict';

    const RYTHME_DEFAULT = 'balancier';
    const KEY_RYTHME = 'ibg_pratique_rythme';

    // Les 6 rythmes : chacun fait 4 temps.
    const RYTHMES = [
        { id: 'balancier', beats: [1, 2, 1] },          // noire · blanche · noire
        { id: 'pulsation', beats: [1, 1, 1, 1] },       // 4 noires
        { id: 'deuxBlanches', beats: [2, 2] },          // 2 blanches
        { id: 'tresillo', beats: [1.5, 1.5, 1] },       // 2 noires pointées + noire
        { id: 'pop', beats: [1, 0.5, 0.5, 1, 1] },      // noire · 2 croches · noire · noire
        { id: 'tenue', beats: [4] }                     // ronde : l'accord est tenu
    ];

    const TEXTS = {
        fr: { rhythm: 'Rythme des accords', defaultGlobal: 'Par défaut', names: { balancier: 'Balancier', pulsation: 'Pulsation', deuxBlanches: 'Deux blanches', tresillo: 'Tresillo', pop: 'Pop', tenue: 'Accord tenu' } },
        en: { rhythm: 'Chord rhythm', defaultGlobal: 'Default', names: { balancier: 'Sway', pulsation: 'Pulse', deuxBlanches: 'Two half notes', tresillo: 'Tresillo', pop: 'Pop', tenue: 'Held chord' } },
        it: { rhythm: 'Ritmo degli accordi', defaultGlobal: 'Predefinito', names: { balancier: 'Dondolio', pulsation: 'Pulsazione', deuxBlanches: 'Due minime', tresillo: 'Tresillo', pop: 'Pop', tenue: 'Accordo tenuto' } },
        de: { rhythm: 'Akkord-Rhythmus', defaultGlobal: 'Standard', names: { balancier: 'Wiegen', pulsation: 'Puls', deuxBlanches: 'Zwei halbe Noten', tresillo: 'Tresillo', pop: 'Pop', tenue: 'Gehaltener Akkord' } },
        es: { rhythm: 'Ritmo de los acordes', defaultGlobal: 'Por defecto', names: { balancier: 'Balanceo', pulsation: 'Pulso', deuxBlanches: 'Dos blancas', tresillo: 'Tresillo', pop: 'Pop', tenue: 'Acorde sostenido' } },
        zh: { rhythm: '和弦节奏', defaultGlobal: '默认', names: { balancier: '摇摆', pulsation: '脉冲', deuxBlanches: '两个二分音符', tresillo: '特雷西略', pop: '流行', tenue: '持续和弦' } },
        hi: { rhythm: 'कॉर्ड लय', defaultGlobal: 'डिफ़ॉल्ट', names: { balancier: 'झूला', pulsation: 'पल्स', deuxBlanches: 'दो हाफ नोट', tresillo: 'त्रेसिलो', pop: 'पॉप', tenue: 'स्थिर कॉर्ड' } },
        ar: { rhythm: 'إيقاع التوافقات', defaultGlobal: 'افتراضي', names: { balancier: 'تأرجح', pulsation: 'نبض', deuxBlanches: 'نوتتان بيضاوان', tresillo: 'تريسيّو', pop: 'بوب', tenue: 'توافق ممتد' } }
    };

    let rythmeId = RYTHME_DEFAULT;
    let built = false;
    let els = {};
    let listEl = null;
    let listOpen = false;

    function lang() {
        let l = 'fr';
        try { l = (window.TutorielTextes && window.TutorielTextes.currentLang) || (window.LanguageManager && window.LanguageManager.currentLanguage) || document.documentElement.lang || 'fr'; } catch (_e) {}
        return TEXTS[l] ? l : 'fr';
    }
    function t() { return TEXTS[lang()]; }
    var PREFIX = 'improBasseGuitare_';
    function migrateStorage() {
      try {
        // migration: copier anciennes clés sans préfixe puis supprimer
        var oldKeys = ['ls_pratique_rythme', 'ls_pratique_puls', 'ls_pratique_ref', 'ls_pratique_click', 'ls_pratique_pulsVol'];
        oldKeys.forEach(function (k) {
          var v = window.localStorage.getItem(k);
          if (v !== null && window.localStorage.getItem(PREFIX + k) === null) {
            window.localStorage.setItem(PREFIX + k, v);
          }
          if (v !== null) window.localStorage.removeItem(k);
        });
        // Nettoyage ancien stockage parasite signalé (gaucher/droitier)
        window.localStorage.removeItem('choixGD');
        window.localStorage.removeItem('improBasseGuitare_choixGD');
      } catch (_e) {}
    }
    migrateStorage();
    function store(key, value) { try { window.localStorage.setItem(PREFIX + key, String(value)); } catch (_e) {} }
    function load(key) {
      try {
        var v = window.localStorage.getItem(PREFIX + key);
        if (v === null) v = window.localStorage.getItem(key); // compat lecture
        return v;
      } catch (_e) { return null; }
    }
    function findRythme(id) { return RYTHMES.find(function (r) { return r.id === id; }) || RYTHMES[0]; }

    function loadSaved() {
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

    // --- Styles de batterie (fournis par js/batterie.js) ---
    function styles() { return (window.Batterie && Batterie.getStyles) ? Batterie.getStyles() : []; }
    function styleCourant() {
        var id = (window.Batterie && Batterie.getStyle) ? Batterie.getStyle() : null;
        var l = styles();
        for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
        return null;
    }
    function titreMenu() { return (window.Batterie && Batterie.texte) ? Batterie.texte('styleTitle') : t().rhythm; }

    function renderTrigger() {
        if (!els.btn) return;
        // Le pictogramme montre le rythme des accords (il s'allume pendant la lecture)
        const r = findRythme(rythmeId);
        const newPic = makePic(r.beats);
        els.pic.replaceWith(newPic);
        els.pic = newPic;
        const st = styleCourant();
        els.name.textContent = st ? st.nom : t().names[r.id];
        // Couleur du style de batterie (même palette que RythmeClic, voir css.css)
        if (st) els.btn.dataset.style = st.id; else delete els.btn.dataset.style;
    }

    /**
     * Place une liste déroulante sous ou au-dessus de son bouton (audit design du 16/12/2026) :
     * du côté où elle tient en entier, sinon du côté qui a le plus de place,
     * avec une hauteur limitée à cette place (la liste défile alors).
     */
    function placeList(list, rect) {
        list.style.maxHeight = '';
        var below = window.innerHeight - rect.bottom - 12;
        var above = rect.top - 12;
        var h = list.offsetHeight || 200;
        if (h <= below) return rect.bottom + 4;
        if (h <= above) return rect.top - h - 4;
        if (above > below) {
            list.style.maxHeight = above + 'px';
            h = list.offsetHeight;
            return rect.top - h - 4;
        }
        list.style.maxHeight = below + 'px';
        return rect.bottom + 4;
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
        listEl.setAttribute('aria-label', titreMenu());
        listEl.hidden = true;

        const cur = styleCourant();
        styles().forEach(function (st) {
            const li = document.createElement('li');
            li.className = 'np-rhythm-option';
            li.setAttribute('role', 'option');
            li.dataset.id = st.id;
            li.setAttribute('aria-selected', cur && st.id === cur.id ? 'true' : 'false');
            li.tabIndex = -1;
            const name = document.createElement('span');
            name.className = 'np-opt-name';
            name.textContent = st.nom;
            li.title = t().names[st.rythme] || '';
            li.appendChild(makePic(findRythme(st.rythme).beats));
            li.appendChild(name);
            li.addEventListener('click', function () { chooseStyle(st.id); });
            li.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chooseStyle(st.id); }
                else if (e.key === 'ArrowDown' && li.nextElementSibling) { e.preventDefault(); li.nextElementSibling.focus(); }
                else if (e.key === 'ArrowUp' && li.previousElementSibling) { e.preventDefault(); li.previousElementSibling.focus(); }
            });
            listEl.appendChild(li);
        });
        document.body.appendChild(listEl);
    }

    function openList() {
        if (!els.btn || !listEl) return;
        const cur = styleCourant();
        Array.prototype.forEach.call(listEl.children, function (li) {
            li.setAttribute('aria-selected', cur && li.dataset.id === cur.id ? 'true' : 'false');
        });
        listEl.hidden = false;
        listOpen = true;
        els.btn.setAttribute('aria-expanded', 'true');
        const rect = els.btn.getBoundingClientRect();
        const w = Math.max(rect.width, 210);
        let left = Math.min(rect.left, window.innerWidth - w - 8);
        left = Math.max(8, left);
        listEl.style.minWidth = w + 'px';
        const top = placeList(listEl, rect);
        listEl.style.left = left + 'px';
        listEl.style.top = top + 'px';
        const sel = listEl.querySelector('[aria-selected="true"]');
        if (sel) sel.focus();
    }

    /** Choix d'un style de batterie dans le menu : il fixe aussi le rythme par défaut des accords. */
    function chooseStyle(id) {
        closeList();
        if (els.btn) els.btn.focus();
        if (window.Batterie && Batterie.choisirStyle) Batterie.choisirStyle(id); // appelle setRythmeId puis majStyle
        renderTrigger();
    }

    function choose(id) {
        const changed = id !== rythmeId;
        rythmeId = id;
        store(KEY_RYTHME, id);
        renderTrigger();
        closeList();
        if (els.btn) els.btn.focus();
        // Rafraîchir les pictos des accords qui utilisent le rythme par défaut
        if (changed && window.Partoche && typeof Partoche.syncAllRythmeAccordUI === 'function') {
            Partoche.syncAllRythmeAccordUI();
        }
        if (changed && window.AMP && typeof window.AMP.surChangementRythme === 'function') {
            window.AMP.surChangementRythme();
        }
    }

    function build() {
        const host = document.getElementById('rythmeControls');
        if (!host) return false;
        host.innerHTML = '';

        const rhythm = document.createElement('div');
        rhythm.className = 'np-rhythm';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'np-rhythm-btn';
        btn.setAttribute('aria-haspopup', 'listbox');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', titreMenu());
        btn.title = titreMenu();

        const pic = makePic(findRythme(rythmeId).beats);
        const name = document.createElement('span');
        name.className = 'np-rhythm-name';
        name.textContent = styleCourant() ? styleCourant().nom : t().names[rythmeId];
        const caret = document.createElement('span');
        caret.className = 'np-caret';
        const caretImg = document.createElement('img');
        caretImg.src = 'img/ui-icons/caret-down.png';
        caretImg.alt = '';
        caretImg.setAttribute('aria-hidden', 'true');
        caretImg.className = 'ui-icon ui-icon--caret';
        caret.appendChild(caretImg);

        btn.append(pic, name, caret);
        btn.addEventListener('click', function (e) { e.stopPropagation(); if (listOpen) closeList(); else openList(); });

        rhythm.append(btn);
        host.appendChild(rhythm);

        els = { btn: btn, pic: pic, name: name };
        buildList();
        return true;
    }

    // Fermer la liste sur clic extérieur / scroll / redimensionnement
    document.addEventListener('click', function (e) {
        if (!listOpen) return;
        if (listEl && listEl.contains(e.target)) return;
        if (els.btn && els.btn.contains(e.target)) return;
        closeList();
    });
    window.addEventListener('resize', closeList);
    window.addEventListener('scroll', closeList, true);

    function validate() {
        RYTHMES.forEach(function (r) {
            const sum = r.beats.reduce(function (a, b) { return a + b; }, 0);
            if (Math.abs(sum - 4) > 0.001) console.warn('[PratiqueControls] Rythme', r.id, '!= 4 temps:', sum);
        });
    }

    /** Construit un petit pictogramme (utilisable hors du contrôle global). */
    function makePicStatic(beats, activeIndex) {
        const bar = document.createElement('span');
        bar.className = 'np-pic';
        bar.setAttribute('aria-hidden', 'true');
        (beats || []).forEach(function (b, i) {
            const hit = document.createElement('span');
            hit.className = 'np-hit' + (i === activeIndex ? ' is-active' : '');
            hit.style.flex = b + ' 1 0';
            bar.appendChild(hit);
        });
        return bar;
    }

    // --- Sélecteur par accord (popover réutilisant la même liste visuelle) ---
    let chordListEl = null;
    let chordListOpen = false;
    let chordListTarget = null; // { index, onSelect }

    function closeChordList() {
        if (!chordListOpen) return;
        chordListOpen = false;
        if (chordListEl) chordListEl.hidden = true;
        chordListTarget = null;
    }

    function openChordList(anchorEl, chordIndex, currentRythmeId, onSelect) {
        buildChordList();
        chordListTarget = { index: chordIndex, onSelect: onSelect };
        Array.prototype.forEach.call(chordListEl.children, function (li) {
            var id = li.dataset.id || '';
            var sel = (currentRythmeId == null) ? (id === '__default__') : (id === currentRythmeId);
            li.setAttribute('aria-selected', sel ? 'true' : 'false');
        });
        // Mettre à jour le libellé "Par défaut" avec le nom du rythme global
        var defName = chordListEl.querySelector('.np-default-name');
        if (defName) defName.textContent = t().defaultGlobal + ' (' + (t().names[rythmeId] || rythmeId) + ')';

        chordListEl.hidden = false;
        chordListOpen = true;
        var rect = anchorEl.getBoundingClientRect();
        var w = Math.max(rect.width, 210);
        var left = Math.min(rect.left, window.innerWidth - w - 8);
        left = Math.max(8, left);
        chordListEl.style.minWidth = w + 'px';
        var top = placeList(chordListEl, rect);
        chordListEl.style.left = left + 'px';
        chordListEl.style.top = top + 'px';
        var selEl = chordListEl.querySelector('[aria-selected="true"]');
        if (selEl) selEl.focus();
    }

    function buildChordList() {
        if (chordListEl) { chordListEl.remove(); }
        chordListEl = document.createElement('ul');
        chordListEl.className = 'np-rhythm-list np-chord-rhythm-list';
        chordListEl.setAttribute('role', 'listbox');
        chordListEl.hidden = true;

        // Option "Par défaut (global)"
        var liDef = document.createElement('li');
        liDef.className = 'np-rhythm-option np-rhythm-option-default';
        liDef.setAttribute('role', 'option');
        liDef.dataset.id = '__default__';
        liDef.tabIndex = -1;
        var defPic = makePicStatic(findRythme(rythmeId).beats);
        defPic.classList.add('np-pic-muted');
        var defName = document.createElement('span');
        defName.className = 'np-opt-name np-default-name';
        defName.textContent = t().defaultGlobal;
        liDef.appendChild(defPic);
        liDef.appendChild(defName);
        liDef.addEventListener('click', function (e) { e.stopPropagation(); if (chordListTarget && chordListTarget.onSelect) chordListTarget.onSelect(null); closeChordList(); });
        chordListEl.appendChild(liDef);

        RYTHMES.forEach(function (r) {
            var li = document.createElement('li');
            li.className = 'np-rhythm-option';
            li.setAttribute('role', 'option');
            li.dataset.id = r.id;
            li.tabIndex = -1;
            var name = document.createElement('span');
            name.className = 'np-opt-name';
            name.textContent = t().names[r.id];
            li.appendChild(makePicStatic(r.beats));
            li.appendChild(name);
            li.addEventListener('click', function (e) { e.stopPropagation(); if (chordListTarget && chordListTarget.onSelect) chordListTarget.onSelect(r.id); closeChordList(); });
            chordListEl.appendChild(li);
        });
        document.body.appendChild(chordListEl);
    }

    // Fermer le popover accord sur clic extérieur / scroll / resize
    document.addEventListener('click', function (e) {
        if (!chordListOpen) return;
        if (chordListEl && chordListEl.contains(e.target)) return;
        closeChordList();
    });
    window.addEventListener('resize', function(){ closeChordList(); });
    window.addEventListener('scroll', function(){ closeChordList(); }, true);

    window.PratiqueControls = {
        init: function () {
            loadSaved(); validate();
            // Le rythme par défaut des accords vient du style de batterie
            if (window.Batterie && Batterie.rythmeParDefaut) {
                var d = Batterie.rythmeParDefaut();
                if (RYTHMES.some(function (r) { return r.id === d; })) { rythmeId = d; store(KEY_RYTHME, d); }
            }
            built = build();
            if (built) { renderTrigger(); }
            // Synchroniser les pictos par-accord (au cas où les cartes sont déjà rendues)
            if (window.Partoche && typeof Partoche.syncAllRythmeAccordUI === 'function') {
                Partoche.syncAllRythmeAccordUI();
            }
        },
        getBpm: function () {
            var el = document.getElementById('speedPartoche_range');
            var v = el ? parseInt(el.value, 10) : 90;
            return (isFinite(v) && v > 0) ? v : 90;
        },
        getBeats: function () { return findRythme(rythmeId).beats.slice(); },
        getBeatsFor: function (id) { return findRythme(id || rythmeId).beats.slice(); },
        getRythmeId: function () { return rythmeId; },
        /** Le style de batterie a changé (depuis les Paramètres) : met à jour le menu. */
        majStyle: function () { if (built) { buildList(); renderTrigger(); } },
        /** Change le rythme global sans passer par la liste (utilisé par la batterie). */
        setRythmeId: function (id) {
            if (!RYTHMES.some(function (r) { return r.id === id; }) || id === rythmeId) return;
            rythmeId = id;
            store(KEY_RYTHME, id);
            if (built) renderTrigger();
            if (window.Partoche && typeof Partoche.syncAllRythmeAccordUI === 'function') Partoche.syncAllRythmeAccordUI();
            if (window.AMP && typeof window.AMP.surChangementRythme === 'function') window.AMP.surChangementRythme();
        },
        getRythmes: function () { return RYTHMES.slice(); },
        getNom: function (id) { return (t().names[id] || id); },
        isDefault: function (id) { return !id || id === rythmeId; },
        makePic: function (id, activeIndex) { return makePicStatic(findRythme(id || rythmeId).beats, activeIndex); },
        setActiveHit: function (index) {
            if (!els.pic) return;
            Array.prototype.forEach.call(els.pic.children, function (hit, i) {
                hit.classList.toggle('is-active', i === index);
            });
        },
        reset: function () { closeList(); closeChordList(); this.setActiveHit(-1); },
        /** Ouvre le sélecteur de rythme pour un accord (ancre = élément cliqué). */
        openChordRythmPicker: function (anchorEl, chordIndex, currentRythmeId, onSelect) {
            closeList();
            openChordList(anchorEl, chordIndex, currentRythmeId, onSelect);
        },
        closeChordRythmPicker: closeChordList
    };

    // Re-traduire les libellés quand la langue change
    document.addEventListener('tutorialLanguageChanged', function () {
        if (!built) return;
        closeList(); closeChordList();
        built = build();
        if (built) renderTrigger();
    });

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { window.PratiqueControls.init(); });
    else window.PratiqueControls.init();
})();
