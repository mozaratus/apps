/**
 * accords-atelier.js : atelier d'accords pour la guitare (grand débutant).
 *
 * - Une rubrique « Accords » s'ajoute en bas de la liste quand la guitare
 *   est choisie : Em seul, Em ↔ Am, Am ↔ C, G ↔ C, D ↔ A, G – C – D,
 *   A – D – E, Em – C – G – D.
 * - 4 niveaux par exercice, comme le reste de l'app : le temps laissé pour
 *   chaque accord diminue (8, 4, 4 plus vite, puis 2 temps).
 * - On gratte l'accord, le micro l'écoute et le reconnaît (chord-detection.js).
 *   L'accord est validé s'il est reconnu pendant au moins 30 % du temps où
 *   l'on joue, et au moins 0,25 s d'affilée. Le premier quart de chaque
 *   accord n'est pas jugé : c'est le temps de changer de position.
 * - Progression propre (localStorage « coach_accords_progress ») : un niveau
 *   se débloque quand le précédent est réussi à 75 %.
 */
(function () {
    'use strict';

    var CLE = 'coach_accords_progress';
    var NIVEAUX = [
        { temps: 8, bpm: 60, icone: 'landeau.svg' },
        { temps: 4, bpm: 60, icone: 'enfants.svg' },
        { temps: 4, bpm: 80, icone: 'ados.svg' },
        { temps: 2, bpm: 80, icone: 'adulte.svg' }
    ];
    var SEUIL_REUSSITE = 0.75;

    var EXOS = [
        { id: 'em', suite: ['Em'], tours: 6 },
        { id: 'em-am', suite: ['Em', 'Am'], tours: 4 },
        { id: 'am-c', suite: ['Am', 'C'], tours: 4 },
        { id: 'g-c', suite: ['G', 'C'], tours: 4 },
        { id: 'd-a', suite: ['D', 'A'], tours: 4 },
        { id: 'g-c-d', suite: ['G', 'C', 'D', 'G'], tours: 2 },
        { id: 'a-d-e', suite: ['A', 'D', 'E', 'A'], tours: 2 },
        { id: 'em-c-g-d', suite: ['Em', 'C', 'G', 'D'], tours: 2 }
    ];

    var TEXTS = {
        fr: {
            aideD: '1,\u00a02,\u00a03\u00a0: doigts', fond: 'fondamentale', tierce: 'tierce', quinte: 'quinte', corde: 'corde', muette: 'ne pas jouer', vide: 'à vide', case: 'case', doigt: 'doigt',
            rubrique: 'Accords', lancer: 'Lancer l’exercice d’accords', niveau: 'Niveau',
            retour: 'Retour', ecouter: 'Écouter l’accord', commencer: 'Commencer', recommencer: 'Recommencer',
            prepare: 'Place tes doigts, puis gratte toutes les cordes jouées.', compte: 'Prêt…',
            joue: 'Gratte', suivant: 'Ensuite', ok: 'Bien joué !', raté: 'Pas reconnu',
            micro: 'Connecte le micro pour que l’app entende tes accords.', microBtn: 'Connecter le micro',
            fin: 'accords reconnus', bravo: 'Bravo, niveau réussi !', encore: 'Encore un essai : vise 75 %.',
            temps: 'temps par accord', aideX: '×\u00a0: corde à ne pas jouer', aideO: '○\u00a0: corde à vide',
            entendu: 'Entendu', nivSuivant: 'Niveau suivant'
        },
        en: {
            aideD: '1, 2, 3: fingers', fond: 'root', tierce: 'third', quinte: 'fifth', corde: 'string', muette: 'don’t play', vide: 'open', case: 'fret', doigt: 'finger',
            rubrique: 'Chords', lancer: 'Start the chord exercise', niveau: 'Level',
            retour: 'Back', ecouter: 'Hear the chord', commencer: 'Start', recommencer: 'Try again',
            prepare: 'Place your fingers, then strum all the played strings.', compte: 'Ready…',
            joue: 'Strum', suivant: 'Next', ok: 'Well played!', raté: 'Not recognised',
            micro: 'Connect the microphone so the app can hear your chords.', microBtn: 'Connect microphone',
            fin: 'chords recognised', bravo: 'Well done, level passed!', encore: 'One more try: aim for 75%.',
            temps: 'beats per chord', aideX: '×: don’t play this string', aideO: '○: open string',
            entendu: 'Heard', nivSuivant: 'Next level'
        },
        es: {
            aideD: '1, 2, 3: dedos', fond: 'fundamental', tierce: 'tercera', quinte: 'quinta', corde: 'cuerda', muette: 'no tocar', vide: 'al aire', case: 'traste', doigt: 'dedo',
            rubrique: 'Acordes', lancer: 'Empezar el ejercicio de acordes', niveau: 'Nivel',
            retour: 'Volver', ecouter: 'Escuchar el acorde', commencer: 'Empezar', recommencer: 'Repetir',
            prepare: 'Coloca los dedos y rasguea todas las cuerdas que suenan.', compte: 'Listo…',
            joue: 'Rasguea', suivant: 'Después', ok: '¡Bien tocado!', raté: 'No reconocido',
            micro: 'Conecta el micrófono para que la app oiga tus acordes.', microBtn: 'Conectar el micrófono',
            fin: 'acordes reconocidos', bravo: '¡Bravo, nivel superado!', encore: 'Otro intento: apunta al 75 %.',
            temps: 'tiempos por acorde', aideX: '×: cuerda que no se toca', aideO: '○: cuerda al aire',
            entendu: 'Oído', nivSuivant: 'Nivel siguiente'
        },
        de: {
            aideD: '1, 2, 3: Finger', fond: 'Grundton', tierce: 'Terz', quinte: 'Quinte', corde: 'Saite', muette: 'nicht spielen', vide: 'leer', case: 'Bund', doigt: 'Finger',
            rubrique: 'Akkorde', lancer: 'Akkordübung starten', niveau: 'Stufe',
            retour: 'Zurück', ecouter: 'Akkord anhören', commencer: 'Starten', recommencer: 'Nochmal',
            prepare: 'Setze die Finger und schlage alle gespielten Saiten an.', compte: 'Bereit…',
            joue: 'Schlage', suivant: 'Danach', ok: 'Gut gespielt!', raté: 'Nicht erkannt',
            micro: 'Verbinde das Mikrofon, damit die App deine Akkorde hört.', microBtn: 'Mikrofon verbinden',
            fin: 'Akkorde erkannt', bravo: 'Super, Stufe geschafft!', encore: 'Noch ein Versuch: Ziel sind 75 %.',
            temps: 'Schläge pro Akkord', aideX: '×: Saite nicht spielen', aideO: '○: leere Saite',
            entendu: 'Gehört', nivSuivant: 'Nächste Stufe'
        },
        it: {
            aideD: '1, 2, 3: dita', fond: 'fondamentale', tierce: 'terza', quinte: 'quinta', corde: 'corda', muette: 'non suonare', vide: 'a vuoto', case: 'tasto', doigt: 'dito',
            rubrique: 'Accordi', lancer: 'Avvia l’esercizio sugli accordi', niveau: 'Livello',
            retour: 'Indietro', ecouter: 'Ascolta l’accordo', commencer: 'Inizia', recommencer: 'Riprova',
            prepare: 'Posiziona le dita, poi suona tutte le corde previste.', compte: 'Pronti…',
            joue: 'Suona', suivant: 'Dopo', ok: 'Ben suonato!', raté: 'Non riconosciuto',
            micro: 'Collega il microfono perché l’app senta i tuoi accordi.', microBtn: 'Collega il microfono',
            fin: 'accordi riconosciuti', bravo: 'Bravo, livello superato!', encore: 'Un altro tentativo: punta al 75%.',
            temps: 'tempi per accordo', aideX: '×: corda da non suonare', aideO: '○: corda a vuoto',
            entendu: 'Sentito', nivSuivant: 'Livello successivo'
        },
        ar: {
            aideD: '1، 2، 3: الأصابع', fond: 'الأساسية', tierce: 'الثالثة', quinte: 'الخامسة', corde: 'وتر', muette: 'لا تعزف', vide: 'مفتوح', case: 'فريت', doigt: 'إصبع',
            rubrique: 'الكوردات', lancer: 'بدء تمرين الكوردات', niveau: 'المستوى',
            retour: 'رجوع', ecouter: 'استمع للكورد', commencer: 'ابدأ', recommencer: 'أعد المحاولة',
            prepare: 'ضع أصابعك ثم اعزف جميع الأوتار المطلوبة.', compte: 'استعد…',
            joue: 'اعزف', suivant: 'التالي', ok: 'أحسنت!', raté: 'غير معروف',
            micro: 'وصّل الميكروفون لتسمع التطبيق كورداتك.', microBtn: 'توصيل الميكروفون',
            fin: 'كوردات تم التعرف عليها', bravo: 'أحسنت، تم اجتياز المستوى!', encore: 'محاولة أخرى: استهدف 75%.',
            temps: 'نبضات لكل كورد', aideX: '×: وتر لا يُعزف', aideO: '○: وتر مفتوح',
            entendu: 'المسموع', nivSuivant: 'المستوى التالي'
        },
        hi: {
            aideD: '1, 2, 3: उंगलियाँ', fond: 'मूल स्वर', tierce: 'तृतीया', quinte: 'पंचम', corde: 'तार', muette: 'न बजाएँ', vide: 'खुला', case: 'फ्रेट', doigt: 'उंगली',
            rubrique: 'कॉर्ड्स', lancer: 'कॉर्ड अभ्यास शुरू करें', niveau: 'स्तर',
            retour: 'वापस', ecouter: 'कॉर्ड सुनें', commencer: 'शुरू करें', recommencer: 'फिर प्रयास करें',
            prepare: 'अपनी उंगलियाँ रखें, फिर सभी बजाए जाने वाले तार झनकारें।', compte: 'तैयार…',
            joue: 'बजाएँ', suivant: 'अगला', ok: 'शाबाश!', raté: 'पहचाना नहीं गया',
            micro: 'माइक्रोफ़ोन कनेक्ट करें ताकि ऐप आपके कॉर्ड सुन सके।', microBtn: 'माइक्रोफ़ोन कनेक्ट करें',
            fin: 'कॉर्ड पहचाने गए', bravo: 'बहुत बढ़िया, स्तर पार!', encore: 'एक और प्रयास: 75% का लक्ष्य रखें।',
            temps: 'बीट प्रति कॉर्ड', aideX: '×: इस तार को न बजाएँ', aideO: '○: खुला तार',
            entendu: 'सुना गया', nivSuivant: 'अगला स्तर'
        },
        ja: {
            aideD: '1, 2, 3: 指', fond: 'ルート', tierce: '3度', quinte: '5度', corde: '弦', muette: '弾かない', vide: '開放', case: 'フレット', doigt: '指',
            rubrique: 'コード', lancer: 'コード練習を開始', niveau: 'レベル',
            retour: '戻る', ecouter: 'コードを聴く', commencer: '開始', recommencer: 'もう一度',
            prepare: '指を置いて、弾く弦をすべて鳴らしてください。', compte: '準備…',
            joue: '鳴らす', suivant: '次', ok: 'よくできました！', raté: '認識されませんでした',
            micro: 'コードを聴き取るためにマイクを接続してください。', microBtn: 'マイクを接続',
            fin: 'コード認識', bravo: 'おめでとう、レベルクリア！', encore: 'もう一度：75%を目指しましょう。',
            temps: '拍／コード', aideX: '×: 弾かない弦', aideO: '○: 開放弦',
            entendu: '検出', nivSuivant: '次のレベル'
        },
        ru: {
            aideD: '1, 2, 3: пальцы', fond: 'тоника', tierce: 'терция', quinte: 'квинта', corde: 'струна', muette: 'не играть', vide: 'открытая', case: 'лад', doigt: 'палец',
            rubrique: 'Аккорды', lancer: 'Начать упражнение с аккордами', niveau: 'Уровень',
            retour: 'Назад', ecouter: 'Прослушать аккорд', commencer: 'Начать', recommencer: 'Ещё раз',
            prepare: 'Поставьте пальцы и проведите по всем нужным струнам.', compte: 'Приготовьтесь…',
            joue: 'Играйте', suivant: 'Далее', ok: 'Отлично!', raté: 'Не распознано',
            micro: 'Подключите микрофон, чтобы приложение слышало аккорды.', microBtn: 'Подключить микрофон',
            fin: 'аккордов распознано', bravo: 'Браво, уровень пройден!', encore: 'Ещё попытка: цель — 75%.',
            temps: 'долей на аккорд', aideX: '×: не играть струну', aideO: '○: открытая струна',
            entendu: 'Услышано', nivSuivant: 'Следующий уровень'
        }
    };
    function langue() {
        var lm = window.LanguageManager;
        return (lm && lm.currentLanguage) || 'fr';
    }
    function t(k) { var d = TEXTS[langue()] || TEXTS.en; return d[k] || TEXTS.en[k] || k; }
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

    function estGuitare() {
        try { return /G$/.test(localStorage.getItem('choixInstrument') || localStorage.getItem('selectedInstrument') || ''); }
        catch (e) { return false; }
    }
    function gaucher() {
        try { return (localStorage.getItem('choixGD') || '') === 'Gauche'; } catch (e) { return false; }
    }

    // ---------------------------------------------------------------
    // Progression
    function lireProg() {
        try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; }
    }
    function ecrireProg(p) { try { localStorage.setItem(CLE, JSON.stringify(p)); } catch (e) { /* ignoré */ } }
    /** meilleur score (0..1) par exercice et niveau */
    function score(id, niv) { var p = lireProg(); return (p[id] && p[id][niv]) || 0; }
    function debloque(id, niv) { return niv === 0 || score(id, niv - 1) >= SEUIL_REUSSITE; }

    // ---------------------------------------------------------------
    // Manche d'accord (SVG), dans le style du manche de l'app : bois, cordes
    // torsadées, frettes, repères, cercles colorés (fondamentale rouge,
    // tierce bleue, quinte verte) avec le numéro du doigt.
    var NOMS_CORDES = ['E', 'A', 'D', 'G', 'B', 'E'];   // 6e corde (grave) -> 1re
    var MIDI_CORDES = [40, 45, 50, 55, 59, 64];
    var NOTES12 = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    var COUL = { f: 'hsl(0, 100%, 54%)', t: 'hsl(210, 100%, 77%)', tm: 'hsl(228, 90%, 64%)', q: 'hsl(170, 95%, 57%)', a: 'hsl(50, 100%, 67%)' };
    function couleurs() {
        var im = window.Ihm_Manche;
        if (im && im.couleurDflt_arr) { COUL.f = im.couleurDflt_arr[0]; COUL.t = im.couleurDflt_arr[1]; COUL.q = im.couleurDflt_arr[2]; }
        if (im && im.couleurTierceMin) COUL.tm = im.couleurTierceMin;
        return COUL;
    }
    /** rôle d'une note dans l'accord : f(ondamentale), t(ierce), tm (tierce mineure), q(uinte) */
    function role(nom, midi) {
        var p = window.ChordDetection && ChordDetection.parseName(nom);
        if (!p) return 'a';
        var iv = ((midi - p.root) % 12 + 12) % 12;
        return iv === 0 ? 'f' : iv === 3 ? 'tm' : iv === 4 ? 't' : iv === 7 ? 'q' : 'a';
    }
    function grosseEnHaut() { return !!(window.Manche && Manche.grosseCordeEnHaut_b); }
    var idSvg = 0;
    /**
     * opts.mini : petit manche sans texte (liste des exercices)
     */
    function manche(nom, opts) {
        opts = opts || {};
        var ch = window.ChordDetection && ChordDetection.CHORDS[nom];
        if (!ch) return '';
        var mini = !!opts.mini, c = couleurs();
        var LBL = mini ? 14 : 40, SIL = 6, FW = mini ? [62, 58, 55] : [72, 68, 64, 60, 57], FIN = mini ? 6 : 10;
        var Y0 = 16, DY = mini ? 20 : 24, BOIS_H = Y0 * 2 + DY * 5 - 4;
        var W = LBL + SIL + FW.reduce(function (a, b) { return a + b; }, 0) + FIN;
        var H = BOIS_H + (mini ? 4 : 26);
        var inv = gaucher();
        var X = function (x) { return inv ? W - x : x; };
        var xs = [LBL + SIL];                          // position de chaque frette (0 = sillet)
        FW.forEach(function (w, i) { xs.push(xs[i] + w); });
        var yCorde = function (i) { return Y0 + 2 + DY * (grosseEnHaut() ? i : 5 - i); };
        var id = 'accm' + (++idSvg);
        var s = '<svg class="acc-manche' + (mini ? ' acc-manche--mini' : '') + '" viewBox="0 0 ' + W + ' ' + H + '"' +
            (mini ? ' aria-hidden="true"' : ' role="img" aria-label="' + esc(descriptionAccord(nom)) + '"') + '>';
        s += '<defs><pattern id="' + id + 'c" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
            '<rect width="4" height="4" fill="#998"/><rect width="2" height="4" fill="#775"/></pattern></defs>';
        // bois (même image que le manche de l'app), assombri comme lui
        var bw = W - LBL;
        s += '<image href="img/fd_bois.jpg" x="' + (inv ? 0 : LBL) + '" y="2" width="' + bw + '" height="' + BOIS_H + '" preserveAspectRatio="xMidYMid slice"/>';
        s += '<rect x="' + (inv ? 0 : LBL) + '" y="2" width="' + bw + '" height="' + BOIS_H + '" fill="rgba(0,0,0,.2)"/>';
        // repères (cases 3 et 5) entre les cordes du milieu
        [3, 5].forEach(function (f) {
            if (f >= xs.length) return;
            var cx = X((xs[f - 1] + xs[f]) / 2), cy = Y0 + 2 + DY * 2.5, r = mini ? 5 : 7;
            s += '<rect x="' + (cx - r) + '" y="' + (cy - r) + '" width="' + (2 * r) + '" height="' + (2 * r) + '" transform="rotate(45 ' + cx + ' ' + cy + ')" class="acc-m-diams"/>';
        });
        // sillet et frettes
        s += '<rect x="' + (inv ? W - LBL - SIL : LBL) + '" y="2" width="' + SIL + '" height="' + BOIS_H + '" class="acc-m-sillet"/>';
        for (var f = 1; f < xs.length; f++) {
            s += '<rect x="' + (X(xs[f]) - 1.5) + '" y="2" width="3" height="' + BOIS_H + '" class="acc-m-frette"/>';
        }
        // cordes : torsadées, plus épaisses dans les graves
        for (var i = 0; i < 6; i++) {
            var ep = mini ? 2.6 - i * 0.25 : 3.6 - i * 0.4, y = yCorde(i);
            var x1 = inv ? 0 : LBL, x2 = inv ? W - LBL : W;
            s += '<rect x="' + x1 + '" y="' + (y - ep / 2 + 1.5) + '" width="' + (x2 - x1) + '" height="' + ep + '" fill="rgba(0,0,0,.55)"/>';
            s += '<rect x="' + x1 + '" y="' + (y - ep / 2) + '" width="' + (x2 - x1) + '" height="' + ep + '" fill="url(#' + id + 'c)"/>';
        }
        // notes de l'accord
        var R = mini ? 7.5 : 12.5;
        ch.frets.forEach(function (fr, i) {
            var y = yCorde(i);
            var xl = X(LBL / 2 - (mini ? 0 : 2));
            if (fr < 0) {
                s += mini ? '<text x="' + X(LBL / 2) + '" y="' + y + '" class="acc-m-x acc-m-x--mini">×</text>'
                    : '<text x="' + xl + '" y="' + y + '" class="acc-m-x">×</text>';
                return;
            }
            var midi = MIDI_CORDES[i] + fr, rl = role(nom, midi), coul = c[rl] || c.a;
            if (fr === 0) {
                // corde à vide : anneau de couleur devant le sillet
                if (mini) s += '<circle cx="' + X(LBL / 2) + '" cy="' + y + '" r="4.5" fill="none" stroke="' + coul + '" stroke-width="2.4"/>';
                else s += '<circle cx="' + xl + '" cy="' + y + '" r="' + (R - 2) + '" class="acc-m-vide" stroke="' + coul + '"/>' +
                    '<text x="' + xl + '" y="' + (y + 0.5) + '" class="acc-m-nomvide">' + NOTES12[midi % 12] + '</text>';
                return;
            }
            if (!mini) s += '<text x="' + xl + '" y="' + (y + 0.5) + '" class="acc-m-lbl">' + NOMS_CORDES[i] + '</text>';
            var cx = X(xs[fr] - (mini ? 12 : 19));
            s += '<circle cx="' + cx + '" cy="' + y + '" r="' + R + '" fill="' + coul + '" class="acc-m-note"/>';
            if (!mini && ch.doigts[i]) s += '<text x="' + cx + '" y="' + (y + 0.5) + '" class="acc-m-doigt">' + ch.doigts[i] + '</text>';
        });
        // noms des cordes jouées... et numéros de case
        if (!mini) {
            for (var k = 1; k < xs.length; k++) {
                var nx = X((xs[k - 1] + xs[k]) / 2);
                s += '<text x="' + nx + '" y="' + (BOIS_H + 18) + '" class="acc-m-num' + (k === 3 || k === 5 ? ' acc-m-num--fort' : '') + '">' + k + '</text>';
            }
        }
        s += '</svg>';
        return s;
    }
    /** les notes de l'accord, colorées comme sur le manche */
    function notesAccord(nom) {
        var p = window.ChordDetection && ChordDetection.parseName(nom);
        if (!p) return '';
        var c = couleurs(), tierce = p.type === 'm' ? 3 : 4;
        var l = [[0, 'f', t('fond')], [tierce, tierce === 3 ? 'tm' : 't', t('tierce')], [7, 'q', t('quinte')]];
        return '<div class="acc-notes">' + l.map(function (e) {
            return '<span class="acc-note"><span class="acc-note__pt" style="background:' + c[e[1]] + '"></span>' +
                '<strong>' + NOTES12[(p.root + e[0]) % 12] + '</strong><span class="acc-note__role">' + esc(e[2]) + '</span></span>';
        }).join('') + '</div>';
    }
    function descriptionAccord(nom) {
        var ch = window.ChordDetection && ChordDetection.CHORDS[nom];
        if (!ch) return nom;
        var parts = [];
        ch.frets.forEach(function (fr, i) {
            var corde = (6 - i) + (langue() === 'fr' ? 'e' : '');
            if (fr < 0) parts.push(t('corde') + ' ' + corde + ' : ' + t('muette'));
            else if (fr === 0) parts.push(t('corde') + ' ' + corde + ' : ' + t('vide'));
            else parts.push(t('corde') + ' ' + corde + ' : ' + t('case') + ' ' + fr + ', ' + t('doigt') + ' ' + ch.doigts[i]);
        });
        return nom + '. ' + parts.join(' ; ');
    }

    // ---------------------------------------------------------------
    // Rubrique dans la liste
    function nomExo(exo) { return exo.suite.length === 2 ? exo.suite.join(' ↔ ') : exo.suite.filter(function (n, i, a) { return i < a.length - 1 || n !== a[0] || a.length === 1; }).join(' – '); }

    function htmlRubrique() {
        var html = '<div class="exo_cadre acc-rubrique" id="acc-rubrique">';
        html += '<h3>&#9835;&nbsp;<span>' + esc(t('rubrique')) + '</span></h3>';
        EXOS.forEach(function (exo, ie) {
            var mineur = /m$/.test(exo.suite[0]);
            html += '<div class="bossMiniCadre acc-row">';
            html += '<div class="exo-header">';
            html += '<label class="acc-nom ' + (mineur ? 'exo-label--harmonic-minor' : 'exo-label--harmonic-major') +
                '" role="button" tabindex="0" data-acc="' + ie + '" aria-label="' + esc(t('lancer') + ' : ' + nomExo(exo)) + '">' + esc(nomExo(exo)) + '</label>';
            html += '<div class="miniCadre acc-mini" aria-hidden="true">';
            var vus = {};
            exo.suite.forEach(function (n) { if (!vus[n]) { vus[n] = 1; html += manche(n, { mini: true }); } });
            html += '</div></div>';
            html += '<div class="SScadreExo">';
            NIVEAUX.forEach(function (nv, n) {
                var ouvert = debloque(exo.id, n);
                var sc = score(exo.id, n);
                html += '<div class="acc-niv' + (ouvert ? ' acc-niv--ouvert' : '') + '" data-acc="' + ie + '" data-niv="' + n + '" role="button" tabindex="' + (ouvert ? 0 : -1) +
                    '" aria-disabled="' + (!ouvert) + '" aria-label="' + esc(nomExo(exo) + ', ' + t('niveau') + ' ' + (n + 1) + (sc ? ', ' + Math.round(sc * 100) + ' %' : '')) + '">';
                html += '<img src="img/icone/niveau/' + nv.icone + '" alt="" width="50">';
                if (ouvert) html += '<span class="numTxt">' + (n + 1) + '</span>';
                if (sc) html += '<span class="acc-niv__jauge" style="height:' + Math.round(sc * 100) + '%"></span>';
                html += '</div>';
            });
            html += '</div></div>';
        });
        html += '</div>';
        return html;
    }

    function majRubrique() {
        var liste = document.getElementById('listeExos_div');
        if (!liste) return;
        var ancien = document.getElementById('acc-rubrique');
        if (!estGuitare()) { if (ancien) ancien.remove(); return; }
        var tmp = document.createElement('div');
        tmp.innerHTML = htmlRubrique();
        var neuf = tmp.firstChild;
        if (ancien) ancien.replaceWith(neuf); else liste.appendChild(neuf);
    }

    // La liste est regénérée par ihm_listeExo.js : on rajoute la rubrique à chaque fois
    var obs = null;
    function surveiller() {
        var liste = document.getElementById('listeExos_div');
        if (!liste || obs) return;
        obs = new MutationObserver(function () {
            if (estGuitare() && !document.getElementById('acc-rubrique')) majRubrique();
            if (!estGuitare() && document.getElementById('acc-rubrique')) majRubrique();
        });
        obs.observe(liste, { childList: true });
        majRubrique();
    }

    document.addEventListener('click', function (ev) {
        var el = ev.target.closest && ev.target.closest('#acc-rubrique [data-acc]');
        if (!el) return;
        ev.preventDefault();
        ev.stopPropagation();
        var ie = parseInt(el.getAttribute('data-acc'), 10);
        var n = el.hasAttribute('data-niv') ? parseInt(el.getAttribute('data-niv'), 10) : null;
        if (n === null) { // nom : premier niveau pas encore réussi
            n = 0;
            while (n < NIVEAUX.length - 1 && score(EXOS[ie].id, n) >= SEUIL_REUSSITE && debloque(EXOS[ie].id, n + 1)) n++;
        }
        if (!debloque(EXOS[ie].id, n)) return;
        Atelier.ouvrir(ie, n);
    }, true);
    document.addEventListener('keydown', function (ev) {
        if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest && ev.target.closest('#acc-rubrique [data-acc]')) {
            ev.preventDefault();
            ev.target.click();
        }
    });

    // ---------------------------------------------------------------
    // Son : clic de métronome et accord joué au piano (à la référence 440/432)
    var Son = {
        ctx: function () {
            if (window.AudioIN && AudioIN.audioContext) return AudioIN.audioContext;
            if (window.AMP && AMP.actx) return AMP.actx;
            if (!Son._ctx) Son._ctx = new (window.AudioContext || window.webkitAudioContext)();
            return Son._ctx;
        },
        clic: function (fort) {
            try {
                var c = Son.ctx(), o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime;
                o.frequency.value = fort ? 1500 : 1000;
                g.gain.setValueAtTime(0.0001, t0);
                g.gain.exponentialRampToValueAtTime(fort ? 0.35 : 0.2, t0 + 0.002);
                g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);
                o.connect(g); g.connect(c.destination);
                o.start(t0); o.stop(t0 + 0.08);
            } catch (e) { /* ignoré */ }
        },
        accord: function (nom) {
            if (typeof Sampler === 'undefined' || !window.ChordDetection) return;
            var c = Son.ctx();
            if (c.state === 'suspended' && c.resume) c.resume();
            if (!Son._piano || Son._pianoCtx !== c) { Son._piano = Sampler.instrument(c, 'piano'); Son._pianoCtx = c; }
            Son._piano.then(function (p) {
                ChordDetection.midiNotes(nom).forEach(function (m, i) {
                    p.play(m, c.currentTime + i * 0.035, { gain: 0.9 }).stop(c.currentTime + 2.2);
                });
            }).catch(function () { Son._piano = null; });
        }
    };

    // ---------------------------------------------------------------
    // Écoute : analyseur dédié (16 384 points) branché sur le micro de l'app
    var Ecoute = {
        an: null, buf: null,
        pret: function () {
            var am = window.AudioManager;
            var src = am && am.microphoneSource;
            var ctx = am && am.audioContext;
            if (!src || !ctx || !(window.AudioIN && AudioIN.audioActif_b)) return false;
            if (!Ecoute.an || Ecoute.an.context !== ctx) {
                var an = ctx.createAnalyser();
                an.fftSize = 16384;
                an.smoothingTimeConstant = 0;
                an.minDecibels = -120;
                an.maxDecibels = -10;
                Ecoute.an = an;
                Ecoute.buf = new Float32Array(an.frequencyBinCount);
                Ecoute._src = null;
            }
            if (Ecoute._src !== src) { try { src.connect(Ecoute.an); Ecoute._src = src; } catch (e) { return false; } }
            return true;
        },
        lire: function (attendu) {
            if (!Ecoute.an) return null;
            Ecoute.an.getFloatFrequencyData(Ecoute.buf);
            var ch = ChordDetection.chroma(Ecoute.buf, Ecoute.an.context.sampleRate, Ecoute.an.fftSize);
            if (!ch) return { joue: false };
            var r = ChordDetection.matches(ch, attendu);
            return { joue: true, ok: r.ok, best: r.best };
        }
    };

    // ---------------------------------------------------------------
    // Écran de l'atelier
    var Atelier = {
        el: null, exo: null, niv: 0, minuteur: null, raf: null, etat: 'attente',

        ouvrir: function (ie, n) {
            Atelier.exo = EXOS[ie];
            Atelier.niv = n;
            Atelier.etat = 'attente';
            if (!Atelier.el) {
                Atelier.el = document.createElement('div');
                Atelier.el.id = 'acc-atelier';
                Atelier.el.className = 'acc-atelier';
                Atelier.el.setAttribute('role', 'dialog');
                Atelier.el.setAttribute('aria-modal', 'true');
                document.body.appendChild(Atelier.el);
                Atelier.el.addEventListener('click', Atelier.surClic);
            }
            Atelier.el.setAttribute('aria-label', nomExo(Atelier.exo));
            Atelier.retourFocus = document.activeElement;
            Atelier.el.hidden = false;
            document.body.classList.add('acc-ouvert');
            Atelier.suite = [];
            for (var k = 0; k < Atelier.exo.tours; k++) Atelier.suite = Atelier.suite.concat(Atelier.exo.suite);
            Atelier.resultats = [];
            Atelier.index = 0;
            Atelier.rendre();
            var b = Atelier.el.querySelector('.acc-commencer');
            if (b) b.focus();
        },

        fermer: function () {
            Atelier.stop();
            if (Atelier.el) Atelier.el.hidden = true;
            document.body.classList.remove('acc-ouvert');
            majRubrique();
            // rendre le focus à la ligne d'où l'on venait
            var ie = EXOS.indexOf(Atelier.exo);
            var cible = document.querySelector('#acc-rubrique [data-acc="' + ie + '"][data-niv="' + Atelier.niv + '"]');
            if (cible) cible.focus();
        },

        stop: function () {
            clearTimeout(Atelier.minuteur); Atelier.minuteur = null;
            cancelAnimationFrame(Atelier.raf); Atelier.raf = null;
        },

        rendre: function () {
            var exo = Atelier.exo, nv = NIVEAUX[Atelier.niv];
            var cour = Atelier.suite[Math.min(Atelier.index, Atelier.suite.length - 1)];
            var suiv = Atelier.suite[Atelier.index + 1];
            var micOk = !!(window.AudioIN && AudioIN.audioActif_b);
            var nbOk = Atelier.resultats.filter(Boolean).length;
            var suivantOk = Atelier.etat === 'fin' && Atelier.niv < NIVEAUX.length - 1 && debloque(exo.id, Atelier.niv + 1);
            var h = '';

            // Barre supérieure façon mode « basse » (#topExo)
            h += '<nav class="acc-haut acc-top-nav" aria-label="' + esc(nomExo(exo)) + '">';
            h += '<button type="button" class="acc-btn acc-retour" aria-label="' + esc(t('retour')) + '"><img src="img/icone/backArrow.svg" width="24" alt="" aria-hidden="true" /></button>';

            // Bloc accord courant + suivant + métriques
            h += '<div class="acc-nav-bloc acc-nav-accord">';
            h += '<span class="acc-nom-grand">' + esc(cour) + '</span>';
            h += '<span class="acc-sous-titre"><span>' + esc(t('niveau')) + '&nbsp;' + (Atelier.niv + 1) + '</span> · <span>' + nv.temps + '&nbsp;' + esc(t('temps')).replace(/ /g, '&nbsp;') + '</span> · <span>' + nv.bpm + '&nbsp;bpm</span></span>';
            h += '</div>';

            if (suiv && Atelier.etat !== 'attente') {
                h += '<div class="acc-nav-bloc acc-carte--suivant" title="' + esc(t('suivant')) + ': ' + esc(suiv) + '">';
                h += '<span class="acc-petit-titre">' + esc(t('suivant')) + '</span>';
                h += '<span class="acc-nom-moyen">' + esc(suiv) + '</span>';
                h += manche(suiv, { mini: true });
                h += '</div>';
            }

            // Temps + suite d'accords
            h += '<div class="acc-nav-bloc acc-nav-prog">';
            h += '<div class="acc-temps" aria-hidden="true">';
            for (var b = 0; b < nv.temps; b++) h += '<span class="acc-temps__pt"></span>';
            h += '</div>';
            h += '<div class="acc-pastilles">';
            Atelier.suite.forEach(function (n, i) {
                var cls = i < Atelier.resultats.length ? (Atelier.resultats[i] ? ' is-ok' : ' is-ko') : (i === Atelier.index && Atelier.etat === 'jeu' ? ' is-cour' : '');
                var etat = cls.indexOf('is-ok') >= 0 ? ' ✓' : (cls.indexOf('is-ko') >= 0 ? ' ✗' : '');
                h += '<span class="acc-pastille' + cls + '"' + (etat ? ' aria-label="' + esc(n + etat) + '"' : '') + '>' + esc(n) + '</span>';
            });
            h += '</div></div>';

            // Score
            h += '<div class="acc-score" aria-live="polite">&#10003;&nbsp;' + nbOk + '&nbsp;/&nbsp;' + Atelier.suite.length + '</div>';

            // Contrôles à droite (Écouter, Micro, Play/Recommencer, Niveau suivant)
            h += '<div class="acc-actions">';
            h += '<button type="button" class="acc-btn acc-ecouter" title="' + esc(t('ecouter')) + '">&#9835;&nbsp;<span class="acc-btn-lbl">' + esc(t('ecouter')) + '</span></button>';
            if (!micOk) {
                h += '<button type="button" class="acc-btn acc-btn--principal acc-micro">' + esc(t('microBtn')) + '</button>';
            } else if (Atelier.etat !== 'jeu' && Atelier.etat !== 'compte') {
                h += '<button type="button" class="acc-btn' + (suivantOk ? '' : ' acc-btn--principal') + ' acc-commencer"><img src="img/icone/play.svg" width="18" alt="" aria-hidden="true" /> <span>' + esc(Atelier.etat === 'fin' ? t('recommencer') : t('commencer')) + '</span></button>';
                if (suivantOk) h += '<button type="button" class="acc-btn acc-btn--principal acc-niveau-suivant">' + esc(t('nivSuivant')) + '</button>';
            }
            h += '</div>';
            h += '</nav>';

            // Bandeau de statut sous la barre (façon #exercisePhaseLabel + #activeExerciseTitle)
            h += '<div class="acc-status-bar">';
            h += '<p class="acc-msg" id="acc-msg" aria-live="polite">' + esc(micOk ? t('prepare') : t('micro')) + '</p>';
            h += '<div class="acc-exo-badge">' + esc(nomExo(exo)) + '</div>';
            h += '</div>';

            // Manche guitare en dessous (zone principale)
            h += '<section class="acc-centre acc-manche-zone">';
            h += '<div class="acc-carte acc-carte--courant" id="acc-courant">';
            h += manche(cour);
            h += '</div>';
            h += '</section>';

            // Pied discret : notes de l'accord + légende doigts/cordes
            h += '<footer class="acc-bas">';
            h += notesAccord(cour);
            h += '<p class="acc-legende"><span>' + esc(t('aideD')) + '</span> · <span>' + esc(t('aideO')) + '</span> · <span>' + esc(t('aideX')) + '</span></p>';
            h += '</footer>';
            Atelier.el.innerHTML = h;
        },

        msg: function (txt, cls) {
            var m = Atelier.el && Atelier.el.querySelector('#acc-msg');
            if (!m) return;
            m.textContent = txt;
            m.className = 'acc-msg' + (cls ? ' ' + cls : '');
        },

        surClic: function (ev) {
            var b = ev.target.closest('button');
            if (!b) return;
            if (b.classList.contains('acc-retour')) Atelier.fermer();
            else if (b.classList.contains('acc-ecouter')) Son.accord(Atelier.suite[Math.min(Atelier.index, Atelier.suite.length - 1)]);
            else if (b.classList.contains('acc-micro')) {
                Promise.resolve(window.AudioIN && AudioIN.on && AudioIN.on()).then(function () { Atelier.rendre(); });
            } else if (b.classList.contains('acc-commencer')) Atelier.demarrer();
            else if (b.classList.contains('acc-niveau-suivant')) {
                Atelier.ouvrir(EXOS.indexOf(Atelier.exo), Atelier.niv + 1);
            }
        },

        demarrer: function () {
            if (!Ecoute.pret()) { Atelier.rendre(); return; }
            Atelier.stop();
            Atelier.resultats = [];
            Atelier.index = 0;
            Atelier.etat = 'compte';
            Atelier.rendre();
            var nv = NIVEAUX[Atelier.niv], beat = 60000 / nv.bpm, k = 0;
            Atelier.msg(t('compte'));
            var compte = function () {
                Son.clic(k === 0);
                Atelier.allumerTemps(k % 4);
                k++;
                if (k < 4) Atelier.minuteur = setTimeout(compte, beat);
                else Atelier.minuteur = setTimeout(Atelier.accordSuivant, beat);
            };
            compte();
        },

        allumerTemps: function (i) {
            var pts = Atelier.el.querySelectorAll('.acc-temps__pt');
            for (var j = 0; j < pts.length; j++) pts[j].classList.toggle('is-on', j === i);
        },

        accordSuivant: function () {
            if (Atelier.index >= Atelier.suite.length) { Atelier.terminer(); return; }
            Atelier.etat = 'jeu';
            Atelier.rendre();
            var nom = Atelier.suite[Atelier.index];
            var nv = NIVEAUX[Atelier.niv], beat = 60000 / nv.bpm, duree = beat * nv.temps;
            var debut = performance.now(), debutJuge = debut + duree * 0.25;
            // Résultat de l'accord précédent, gardé à l'écran pendant le suivant
            var prec = Atelier.resultats.length ? Atelier.resultats[Atelier.resultats.length - 1] : null;
            if (prec === null) Atelier.msg(t('joue') + '\u00a0' + nom);
            else Atelier.msg((prec ? '✓ ' + t('ok') : '✗ ' + t('raté')) + ' · ' + t('joue') + '\u00a0' + nom, prec ? 'is-ok' : 'is-ko');
            var joue = 0, bons = 0, serie = 0, serieMax = 0, dernier = 0, temps = -1;
            var boucle = function () {
                var now = performance.now();
                var b = Math.floor((now - debut) / beat);
                if (b !== temps && b < nv.temps) { temps = b; Son.clic(b === 0); Atelier.allumerTemps(b); }
                if (now >= debutJuge) {
                    var r = Ecoute.lire(nom);
                    var dt = dernier ? now - dernier : 0;
                    dernier = now;
                    if (r && r.joue) {
                        joue += dt;
                        if (r.ok) { bons += dt; serie += dt; serieMax = Math.max(serieMax, serie); }
                        else serie = 0;
                    } else serie = 0;
                }
                if (now - debut < duree) { Atelier.raf = requestAnimationFrame(boucle); return; }
                var ok = joue > 0 && bons / joue >= 0.3 && serieMax >= 250;
                Atelier.resultats.push(ok);
                Atelier.index++;
                Atelier.accordSuivant();
            };
            Atelier.raf = requestAnimationFrame(boucle);
        },

        terminer: function () {
            Atelier.stop();
            Atelier.etat = 'fin';
            var nbOk = Atelier.resultats.filter(Boolean).length;
            var part = nbOk / Atelier.suite.length;
            var p = lireProg();
            if (!p[Atelier.exo.id]) p[Atelier.exo.id] = {};
            if (part > (p[Atelier.exo.id][Atelier.niv] || 0)) { p[Atelier.exo.id][Atelier.niv] = part; ecrireProg(p); }
            Atelier.index = Atelier.suite.length - 1;
            Atelier.rendre();
            Atelier.msg(nbOk + '\u00a0/\u00a0' + Atelier.suite.length + ' ' + t('fin') + ' (' + Math.round(part * 100) + '\u00a0%). ' +
                (part >= SEUIL_REUSSITE ? t('bravo') : t('encore')), part >= SEUIL_REUSSITE ? 'is-ok' : '');
        }
    };

    document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && Atelier.el && !Atelier.el.hidden) Atelier.fermer();
    });

    window.AccordsAtelier = { ouvrir: Atelier.ouvrir, fermer: Atelier.fermer, rafraichir: majRubrique, EXOS: EXOS, _ecoute: Ecoute };
    window.addEventListener('coachlistechange', function () { setTimeout(majRubrique, 0); });
    window.addEventListener('languageChanged', function () { setTimeout(majRubrique, 0); });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(surveiller, 0); });
    else setTimeout(surveiller, 0);
    // la liste peut être créée plus tard
    var essais = 0, it = setInterval(function () { essais++; surveiller(); if (obs || essais > 40) clearInterval(it); }, 500);
})();
