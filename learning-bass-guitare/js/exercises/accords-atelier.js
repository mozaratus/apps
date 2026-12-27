/**
 * accords-atelier.js : atelier d'accords pour la guitare (grand débutant).
 *
 * - Une rubrique « Accords » s'ajoute en bas de la liste quand la guitare
 *   est choisie : Em seul, Em ↔ Am, Am ↔ C, G ↔ C, D ↔ A, G – C – D,
 *   A – D – E, Em – C – G – D.
 * - 4 niveaux par exercice, comme le reste de l'app : le temps laissé pour
 *   chaque accord diminue (8, 4, 4 plus vite, puis 2 temps).
 * - Le rythme à gratter est écrit avec les noires et les croches des exercices
 *   de basse ; la note en cours s'allume.
 * - Le grand manche montre 12 cases : l'accord attendu bien allumé, et deux
 *   autres façons de le jouer (barré ou non) plus pâles.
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
    // rythme : mêmes unités que RythmSolf (60 = noire, 30 = croche) ; la somme
    // vaut toujours temps × 60.
    var NIVEAUX = [
        { temps: 8, bpm: 60, icone: 'landeau.svg', rythme: [60, 60, 60, 60, 60, 60, 60, 60] },
        { temps: 4, bpm: 60, icone: 'enfants.svg', rythme: [60, 60, 30, 30, 60] },
        { temps: 4, bpm: 80, icone: 'ados.svg', rythme: [60, 30, 30, 60, 30, 30] },
        { temps: 2, bpm: 80, icone: 'adulte.svg', rythme: [60, 30, 30] }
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
            doigts: ['index', 'majeur', 'annulaire', 'auriculaire'], arreter: 'Arrêter',
            aideP: 'points pâles\u00a0: autres positions', barre: 'barré', sansBarre: 'sans barré', autres: 'autres positions', rythme: 'Rythme', noire: 'noire', croche: 'croche',
            fond: 'fondamentale', tierce: 'tierce', quinte: 'quinte', corde: 'corde', muette: 'ne pas jouer', vide: 'à vide', case: 'case', doigt: 'doigt',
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
            doigts: ['index', 'middle', 'ring', 'little'], arreter: 'Stop',
            aideP: 'faded dots: other positions', barre: 'barre', sansBarre: 'no barre', autres: 'other positions', rythme: 'Rhythm', noire: 'quarter note', croche: 'eighth note',
            fond: 'root', tierce: 'third', quinte: 'fifth', corde: 'string', muette: 'don’t play', vide: 'open', case: 'fret', doigt: 'finger',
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
            doigts: ['índice', 'medio', 'anular', 'meñique'], arreter: 'Parar',
            aideP: 'puntos tenues: otras posiciones', barre: 'cejilla', sansBarre: 'sin cejilla', autres: 'otras posiciones', rythme: 'Ritmo', noire: 'negra', croche: 'corchea',
            fond: 'fundamental', tierce: 'tercera', quinte: 'quinta', corde: 'cuerda', muette: 'no tocar', vide: 'al aire', case: 'traste', doigt: 'dedo',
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
            doigts: ['Zeigefinger', 'Mittelfinger', 'Ringfinger', 'kleiner Finger'], arreter: 'Stoppen',
            aideP: 'blasse Punkte: andere Lagen', barre: 'Barré', sansBarre: 'ohne Barré', autres: 'andere Lagen', rythme: 'Rhythmus', noire: 'Viertelnote', croche: 'Achtelnote',
            fond: 'Grundton', tierce: 'Terz', quinte: 'Quinte', corde: 'Saite', muette: 'nicht spielen', vide: 'leer', case: 'Bund', doigt: 'Finger',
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
            doigts: ['indice', 'medio', 'anulare', 'mignolo'], arreter: 'Ferma',
            aideP: 'punti tenui: altre posizioni', barre: 'barré', sansBarre: 'senza barré', autres: 'altre posizioni', rythme: 'Ritmo', noire: 'semiminima', croche: 'croma',
            fond: 'fondamentale', tierce: 'terza', quinte: 'quinta', corde: 'corda', muette: 'non suonare', vide: 'a vuoto', case: 'tasto', doigt: 'dito',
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
            doigts: ['السبابة', 'الوسطى', 'البنصر', 'الخنصر'], arreter: 'إيقاف',
            aideP: 'النقاط الباهتة: مواضع أخرى', barre: 'باريه', sansBarre: 'بدون باريه', autres: 'مواضع أخرى', rythme: 'الإيقاع', noire: 'نوار', croche: 'كروش',
            fond: 'الأساسية', tierce: 'الثالثة', quinte: 'الخامسة', corde: 'وتر', muette: 'لا تعزف', vide: 'مفتوح', case: 'فريت', doigt: 'إصبع',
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
            doigts: ['तर्जनी', 'मध्यमा', 'अनामिका', 'कनिष्ठा'], arreter: 'रोकें',
            aideP: 'हल्के बिंदु: अन्य स्थितियाँ', barre: 'बैरे', sansBarre: 'बिना बैरे', autres: 'अन्य स्थितियाँ', rythme: 'लय', noire: 'चौथाई नोट', croche: 'आठवाँ नोट',
            fond: 'मूल स्वर', tierce: 'तृतीया', quinte: 'पंचम', corde: 'तार', muette: 'न बजाएँ', vide: 'खुला', case: 'फ्रेट', doigt: 'उंगली',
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
            doigts: ['人差し指', '中指', '薬指', '小指'], arreter: '停止',
            aideP: '薄い点: 他のポジション', barre: 'バレー', sansBarre: 'バレーなし', autres: '他のポジション', rythme: 'リズム', noire: '4分音符', croche: '8分音符',
            fond: 'ルート', tierce: '3度', quinte: '5度', corde: '弦', muette: '弾かない', vide: '開放', case: 'フレット', doigt: '指',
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
            doigts: ['указательный', 'средний', 'безымянный', 'мизинец'], arreter: 'Стоп',
            aideP: 'бледные точки: другие позиции', barre: 'баррэ', sansBarre: 'без баррэ', autres: 'другие позиции', rythme: 'Ритм', noire: 'четверть', croche: 'восьмая',
            fond: 'тоника', tierce: 'терция', quinte: 'квинта', corde: 'струна', muette: 'не играть', vide: 'открытая', case: 'лад', doigt: 'палец',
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
    // torsadées, frettes, repères, et un cercle par note avec le numéro et la
    // couleur du doigt.
    var NOMS_CORDES = ['E', 'A', 'D', 'G', 'B', 'E'];   // 6e corde (grave) -> 1re
    var MIDI_CORDES = [40, 45, 50, 55, 59, 64];
    var NOTES12 = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    // Une couleur par doigt, la même sur la main dessinée et sur le manche.
    // 0 = corde à vide (aucun doigt), 1 index, 2 majeur, 3 annulaire, 4 auriculaire.
    var COUL_DOIGT = ['#f2f2f4', '#2f8fff', '#ffdc2e', '#f0409a', '#2fd98a'];
    function grosseEnHaut() { return !!(window.Manche && Manche.grosseCordeEnHaut_b); }
    var idSvg = 0;
    /** cordes torsadées : motif commun aux deux manches */
    function motifCorde(id) {
        return '<defs><pattern id="' + id + '" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
            '<rect width="4" height="4" fill="#998"/><rect width="2" height="4" fill="#775"/></pattern></defs>';
    }
    /** bois (même image que le manche de l'app), assombri comme lui */
    function bois(x, w, h) {
        return '<image href="img/fd_bois.jpg" x="' + x + '" y="2" width="' + w + '" height="' + h + '" preserveAspectRatio="xMidYMid slice"/>' +
            '<rect x="' + x + '" y="2" width="' + w + '" height="' + h + '" fill="rgba(0,0,0,.2)"/>';
    }
    function corde(x, w, y, ep, id) {
        return '<rect x="' + x + '" y="' + (y - ep / 2 + 1.5) + '" width="' + w + '" height="' + ep + '" fill="rgba(0,0,0,.55)"/>' +
            '<rect x="' + x + '" y="' + (y - ep / 2) + '" width="' + w + '" height="' + ep + '" fill="url(#' + id + ')"/>';
    }
    function losange(cx, cy, r) {
        return '<rect x="' + (cx - r) + '" y="' + (cy - r) + '" width="' + (2 * r) + '" height="' + (2 * r) + '" transform="rotate(45 ' + cx + ' ' + cy + ')" class="acc-m-diams"/>';
    }
    /** position des frettes à partir du sillet */
    function frettes(debut, largeurs) {
        var xs = [debut];
        largeurs.forEach(function (w, i) { xs.push(xs[i] + w); });
        return xs;
    }

    /** Disque d'un doigt : le même dessin partout (accord attendu, autres positions) */
    function disque(cx, cy, r, doigt, taille) {
        var coul = COUL_DOIGT[doigt];
        return '<g class="acc-m-rond"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" class="acc-m-fond"/>' +
            '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" class="acc-m-disque" fill="' + coul + '" stroke="' + coul + '"/></g>' +
            (taille && doigt ? '<text x="' + cx + '" y="' + (cy + 0.5) + '" class="acc-m-doigt" font-size="' + taille + '">' + doigt + '</text>' : '');
    }
    /**
     * Contour arrondi qui fait le tour d'un groupe de points, à la distance m :
     * enveloppe convexe des points, puis un arc à chaque sommet.
     */
    function contourGroupe(pts, m) {
        pts = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
        var demi = function (l) {
            var h = [];
            l.forEach(function (p) {
                for (var n = h.length; n > 1 && (h[n - 1][0] - h[n - 2][0]) * (p[1] - h[n - 2][1]) - (h[n - 1][1] - h[n - 2][1]) * (p[0] - h[n - 2][0]) <= 0; n--) h.pop();
                h.push(p);
            });
            h.pop();
            return h;
        };
        var env = demi(pts).concat(demi(pts.slice().reverse())), d = '';
        env.forEach(function (p, i) {
            var q = env[(i + 1) % env.length], dx = q[0] - p[0], dy = q[1] - p[1], n = Math.sqrt(dx * dx + dy * dy);
            var ox = dy / n * m, oy = -dx / n * m;
            d += (i ? 'A' + m + ' ' + m + ' 0 0 1 ' : 'M') + (p[0] + ox).toFixed(1) + ' ' + (p[1] + oy).toFixed(1) + 'L' + (q[0] + ox).toFixed(1) + ' ' + (q[1] + oy).toFixed(1);
            if (i === env.length - 1) d += 'A' + m + ' ' + m + ' 0 0 1 ' + d.slice(1, d.indexOf('L')) + 'Z';
        });
        return d;
    }

    /** Petit manche sans texte, 3 cases (liste des exercices, accord suivant) */
    function mancheMini(nom) {
        var ch = window.ChordDetection && ChordDetection.CHORDS[nom];
        if (!ch) return '';
        var LBL = 14, SIL = 6, FIN = 6, Y0 = 16, DY = 20, BOIS_H = Y0 * 2 + DY * 5 - 4;
        var xs = frettes(LBL + SIL, [62, 58, 55]);
        var W = xs[3] + FIN, H = BOIS_H + 4, inv = gaucher(), id = 'accm' + (++idSvg);
        var X = function (x) { return inv ? W - x : x; };
        var yCorde = function (i) { return Y0 + 2 + DY * (grosseEnHaut() ? i : 5 - i); };
        var bx = inv ? 0 : LBL, bw = W - LBL;
        var s = '<svg class="acc-manche acc-manche--mini" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + motifCorde(id) + bois(bx, bw, BOIS_H);
        s += losange(X((xs[2] + xs[3]) / 2), Y0 + 2 + DY * 2.5, 5);
        s += '<rect x="' + (inv ? W - LBL - SIL : LBL) + '" y="2" width="' + SIL + '" height="' + BOIS_H + '" class="acc-m-sillet"/>';
        for (var f = 1; f < xs.length; f++) s += '<rect x="' + (X(xs[f]) - 1.5) + '" y="2" width="3" height="' + BOIS_H + '" class="acc-m-frette"/>';
        for (var i = 0; i < 6; i++) s += corde(bx, bw, yCorde(i), 2.6 - i * 0.25, id);
        ch.frets.forEach(function (fr, k) {
            var y = yCorde(k), coul = COUL_DOIGT[ch.doigts[k]];
            if (fr < 0) s += '<text x="' + X(LBL / 2) + '" y="' + y + '" class="acc-m-x acc-m-x--mini">×</text>';
            else if (fr === 0) s += '<circle cx="' + X(LBL / 2) + '" cy="' + y + '" r="4.5" fill="none" stroke="' + coul + '" stroke-width="2.4"/>';
            else s += disque(X(xs[fr] - 12), y, 8, ch.doigts[k]);
        });
        return s + '</svg>';
    }

    // Formes déplaçables, de la 6e corde à la 1re (null = corde non jouée).
    // Les écarts partent de la case de la fondamentale, sur la corde indiquée.
    var NB_CASES = 12;
    var FORMES = [
        // forme de E, barré sur 6 cordes (fondamentale sur la 6e corde)
        { corde: 0, barre: true, maj: [0, 2, 2, 1, 0, 0], dMaj: [1, 3, 4, 2, 1, 1], min: [0, 2, 2, 0, 0, 0], dMin: [1, 3, 4, 1, 1, 1] },
        // forme de A, barré sur 5 cordes (fondamentale sur la 5e corde)
        { corde: 1, barre: true, maj: [null, 0, 2, 2, 2, 0], dMaj: [0, 1, 2, 3, 4, 1], min: [null, 0, 2, 2, 1, 0], dMin: [0, 1, 3, 4, 2, 1] },
        // forme de D sur 4 cordes, sans barré (fondamentale sur la 4e corde)
        { corde: 2, barre: false, maj: [null, null, 0, 2, 3, 2], dMaj: [0, 0, 1, 2, 4, 3], min: [null, null, 0, 2, 3, 1], dMin: [0, 0, 1, 3, 4, 2] },
        // forme de C sur 4 cordes, sans barré (fondamentale sur la 5e corde, petit doigt)
        { corde: 1, barre: false, octave: true, maj: [null, 0, -1, -3, -2, null], dMaj: [0, 4, 3, 1, 2, 0], min: [null, 0, -2, -3, -2, null], dMin: [0, 4, 2, 1, 3, 0] }
    ];
    /**
     * Une ou deux autres façons de jouer l'accord dans les 12 premières cases. Elles
     * n'ont aucune note en commun, ni avec l'accord attendu : un point = un seul doigt.
     */
    function autresFormes(nom) {
        var p = window.ChordDetection && ChordDetection.parseName(nom);
        if (!p) return [];
        var m = p.type === 'm', out = [], ouvert = [ChordDetection.CHORDS[nom]].filter(Boolean);
        FORMES.forEach(function (f) {
            var base = ((p.root - MIDI_CORDES[f.corde]) % 12 + 12) % 12;
            if (base === 0) {
                if (!f.octave) return;                 // c'est la forme ouverte elle-même
                base = 12;
            }
            var frets = (m ? f.min : f.maj).map(function (d) { return d === null ? -1 : base + d; });
            var jouees = frets.filter(function (fr) { return fr >= 0; });
            var min = Math.min.apply(null, jouees), max = Math.max.apply(null, jouees);
            if (min < 1 || max > NB_CASES) return;
            var commune = out.concat(ouvert).some(function (a) { return a.frets.some(function (fr, i) { return fr > 0 && fr === frets[i]; }); });
            if (commune) return;
            out.push({ frets: frets, doigts: m ? f.dMin : f.dMaj, barre: f.barre, corde: f.corde, min: min, max: max });
        });
        return out.slice(0, 2);
    }

    /**
     * Grand manche : 12 cases, tracé en pixels réels (largeur × hauteur disponibles).
     * L'accord attendu est bien allumé ; les autres positions sont plus pâles.
     */
    function grandManche(nom, largeur, hauteur) {
        var ch = window.ChordDetection && ChordDetection.CHORDS[nom];
        if (!ch) return '';
        var autres = autresFormes(nom), inv = gaucher();
        var W = Math.floor(largeur), LBL = W < 500 ? 32 : 44, SIL = W < 500 ? 4 : 6, FIN = 4;
        var txt = W < 700 ? 12 : 14, BAS = 13 + txt * 2;                                 // numéros de case + noms des positions
        var DY = Math.max(16, Math.min(46, W / (W < 500 ? 9.5 : 12), (hauteur - BAS - 6) / 6.1));
        var Y0 = DY * 0.55, BOIS_H = Y0 * 2 + DY * 5, H = Math.ceil(BOIS_H + 2 + BAS);
        // cases de plus en plus étroites, comme sur un vrai manche (un peu moins marqué)
        var parts = [], total = 0;
        for (var k = 0; k < NB_CASES; k++) { parts.push(Math.pow(2, -k / 18)); total += parts[k]; }
        var xs = frettes(LBL + SIL, parts.map(function (p) { return p / total * (W - LBL - SIL - FIN); }));
        var X = function (x) { return inv ? W - x : x; };
        var yCorde = function (i) { return 2 + Y0 + DY * (grosseEnHaut() ? i : 5 - i); };
        var larg = function (f) { return xs[f] - xs[f - 1]; };
        var xNote = function (f) { return X(xs[f] - Math.min(larg(f) / 2, 24)); };
        var r = Math.min(17, DY * 0.44, larg(NB_CASES) / 2 - 0.5), taille = Math.max(11, r * 1.1).toFixed(1);
        var marge = r + Math.min(4, DY * 0.55 - r + 1);                                  // du centre d'une note au contour de l'accord
        var id = 'accm' + (++idSvg), bx = inv ? 0 : LBL, bw = W - LBL;

        var s = '<svg class="acc-manche" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(descriptionAccord(nom)) + '">';
        s += motifCorde(id) + bois(bx, bw, BOIS_H);
        [3, 5, 7, 9].forEach(function (f) { s += losange(X((xs[f - 1] + xs[f]) / 2), 2 + Y0 + DY * 2.5, Math.min(7, DY * 0.22)); });
        [1.5, 3.5].forEach(function (v) { s += losange(X((xs[11] + xs[12]) / 2), 2 + Y0 + DY * v, Math.min(7, DY * 0.22)); });
        s += '<rect x="' + (inv ? W - LBL - SIL : LBL) + '" y="2" width="' + SIL + '" height="' + BOIS_H + '" class="acc-m-sillet"/>';
        for (var f = 1; f < xs.length; f++) s += '<rect x="' + (X(xs[f]) - 1.25) + '" y="2" width="2.5" height="' + BOIS_H + '" class="acc-m-frette"/>';
        for (var i = 0; i < 6; i++) s += corde(bx, bw, yCorde(i), 3.6 - i * 0.4, id);

        // --- autres positions : un contour discret regroupe les notes de chaque accord,
        // une barre montre l'index à plat (barré), les disques sont plus transparents
        autres.forEach(function (a) {
            var pts = [], notes = '';
            a.frets.forEach(function (fr, i3) {
                if (fr < 1) return;
                pts.push([xNote(fr), yCorde(i3)]);
                notes += disque(xNote(fr), yCorde(i3), r, a.doigts[i3], taille);
            });
            s += '<path d="' + contourGroupe(pts, marge) + '" class="acc-m-groupe"/>';
            if (a.barre) {
                var ya = yCorde(a.corde), yb = yCorde(5), rb = r * 0.6;
                s += '<rect x="' + (xNote(a.min) - rb) + '" y="' + (Math.min(ya, yb) - rb) + '" width="' + (2 * rb) + '" height="' + (Math.abs(ya - yb) + 2 * rb) + '" rx="' + rb + '" class="acc-m-barre" fill="' + COUL_DOIGT[1] + '"/>';
            }
            s += '<g class="acc-m-autre">' + notes + '</g>';
        });

        // --- accord attendu, bien allumé
        // entouré avec le nom des cordes jouées, en doré comme le nom de l'accord
        var xl = X(LBL / 2), tenues = [];
        ch.frets.forEach(function (fr, i2) { 
            if (fr >= 0) tenues.push([xl, yCorde(i2)]);          // nom de chaque corde jouée
            if (fr > 0) tenues.push([xNote(fr), yCorde(i2)]);
        });
        s += '<path d="' + contourGroupe(tenues, marge) + '" class="acc-m-groupe acc-m-groupe--joue"/>';
        // le contour descend jusqu'au cadre des notes, posé juste sous le manche (notesAccord)
        var xLien = xl + (inv ? marge : -marge), yLien = Math.max.apply(null, tenues.map(function (p) { return p[1]; }));
        s += '<path d="M' + xLien + ' ' + yLien + 'V' + H + '" class="acc-m-lien"/>';
        ch.frets.forEach(function (fr, i5) {
            var y = yCorde(i5);
            if (fr < 0) { s += '<text x="' + xl + '" y="' + y + '" class="acc-m-x">×</text>'; return; }
            var midi = MIDI_CORDES[i5] + fr, coul = COUL_DOIGT[ch.doigts[i5]];
            if (fr === 0) {
                s += '<circle cx="' + xl + '" cy="' + y + '" r="' + Math.min(10.5, DY / 2 - 1.5) + '" class="acc-m-vide" stroke="' + coul + '"/>' +
                    '<text x="' + xl + '" y="' + (y + 0.5) + '" class="acc-m-nomvide">' + NOTES12[midi % 12] + '</text>';
                return;
            }
            s += '<text x="' + xl + '" y="' + (y + 0.5) + '" class="acc-m-lbl">' + NOMS_CORDES[i5] + '</text>';
            s += disque(xNote(fr), y, r, ch.doigts[i5], taille);
        });

        // --- numéros de case, puis nom des autres positions
        for (var q = 1; q <= NB_CASES; q++) {
            s += '<text x="' + X((xs[q - 1] + xs[q]) / 2) + '" y="' + (BOIS_H + 4 + txt) + '" font-size="' + (txt + 1) + '" class="acc-m-num' + ([3, 5, 7, 9, 12].indexOf(q) >= 0 ? ' acc-m-num--fort' : '') + '">' + q + '</text>';
        }
        autres.forEach(function (a) {
            s += '<text x="' + (xNote(a.min) + xNote(a.max)) / 2 + '" y="' + (BOIS_H + 9 + txt * 2) + '" font-size="' + txt + '" class="acc-m-position">' + esc(a.barre ? t('barre') : t('sansBarre')) + '</text>';
        });
        return s + '</svg>';
    }

    // ---------------------------------------------------------------
    // Rythme à gratter : mêmes notes que les exercices de basse (RythmSolf.js)
    function htmlRythme(rythme) {
        var noms = rythme.map(function (d) { return t(d === 30 ? 'croche' : 'noire'); });
        return '<div class="acc-rythme" role="img" aria-label="' + esc(t('rythme') + ' : ' + noms.join(', ')) + '">' +
            rythme.map(function (d) { return RythmSolf.noteHtml(d, 'span'); }).join('') + '</div>';
    }
    /** départ de chaque note, en temps depuis le début de l'accord */
    function departsNotes(rythme) {
        var somme = 0;
        return rythme.map(function (d) { var x = somme / 60; somme += d; return x; });
    }

    /** pastille d'un doigt, dessinée comme sur le manche */
    function pastilleDoigt(d) {
        return '<span class="acc-pt" style="--doigt:' + COUL_DOIGT[d] + '" role="img" aria-label="' + esc(t('doigt') + ' ' + d) + '">' + d + '</span>';
    }
    /**
     * Cadre des notes de l'accord attendu : son nom, puis chaque note, les doigts qui
     * la jouent et son rôle. Même doré que le contour de l'accord, qui y est relié.
     */
    function notesAccord(nom) {
        var p = window.ChordDetection && ChordDetection.parseName(nom);
        if (!p) return '';
        var tierce = p.type === 'm' ? 3 : 4;
        var l = [[0, t('fond')], [tierce, t('tierce')], [7, t('quinte')]];
        var ch = ChordDetection.CHORDS[nom];
        return '<div class="acc-notes" role="group" aria-label="' + esc(nom) + '"><strong class="acc-notes__nom">' + esc(nom) + '</strong>' + l.map(function (e) {
            var note = (p.root + e[0]) % 12, doigts = [], vide = false;
            if (ch) ch.frets.forEach(function (fr, i) {
                if (fr < 0 || (MIDI_CORDES[i] + fr) % 12 !== note) return;
                if (fr === 0) vide = true;                      // nom cerclé, comme la corde à vide sur le manche
                else if (doigts.indexOf(ch.doigts[i]) < 0) doigts.push(ch.doigts[i]);
            });
            return '<span class="acc-note"><span class="acc-note__jeu"><strong' + (vide ? ' class="acc-note__vide" role="img" aria-label="' + NOTES12[note] + ', ' + esc(t('corde') + ' ' + t('vide')) + '"' : '') + '>' + NOTES12[note] + '</strong>' + doigts.sort().map(pastilleDoigt).join('') + '</span><span class="acc-note__role">' + esc(e[1]) + '</span></span>';
        }).join('') + '</div>';
    }
    /**
     * Main qui tient le manche, doigts numérotés et colorés. Les doigts utiles
     * à l'accord ont leur nom en gras. Inversée pour les gauchers.
     */
    function mainDoigts(nom) {
        var ch = window.ChordDetection && ChordDetection.CHORDS[nom];
        if (!ch) return '';
        var inv = gaucher(), noms = t('doigts');
        var xs = [23, 41, 59, 77], hauts = [13, 5, 11, 22];
        var X = function (x) { return inv ? 100 - x : x; };
        var utile = function (d) { return ch.doigts.indexOf(d) >= 0; };
        var h = '<div class="acc-main" role="img" aria-label="' + esc(noms.map(function (n, i) { return (i + 1) + ' : ' + n; }).join(', ')) + '">';
        h += '<svg class="acc-main__dessin" viewBox="0 0 100 86" aria-hidden="true">';
        h += '<g' + (inv ? ' transform="translate(100 0) scale(-1 1)"' : '') + '><path class="acc-main__paume" d="M15 63 2.5 43a5 5 0 0 1 8.4-5.4L15 43.5V50h70v14c0 12-9 20-20 20H35c-11 0-20-8-20-21z"/></g>';
        xs.forEach(function (x, i) {
            h += '<path class="acc-main__doigt" d="M' + (X(x) - 8.1) + ' 52V' + (hauts[i] + 8) + 'a8.1 8.1 0 0 1 16.2 0V52z"' + ' style="fill:' + COUL_DOIGT[i + 1] + '"/>';
            h += '<text class="acc-main__num" x="' + X(x) + '" y="' + (hauts[i] + 11) + '">' + (i + 1) + '</text>';
        });
        h += '</svg><ul class="acc-main__noms" aria-hidden="true">';
        noms.forEach(function (n, i) {
            h += '<li class="' + (utile(i + 1) ? 'is-on' : '') + '">' + pastilleDoigt(i + 1) + esc(n) + '</li>';
        });
        return h + '</ul></div>';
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
        var autres = autresFormes(nom).map(function (f) {
            return (f.barre ? t('barre') : t('sansBarre')) + ', ' + t('case') + ' ' + f.min;
        });
        return nom + '. ' + parts.join(' ; ') + (autres.length ? '. ' + t('autres') + ' : ' + autres.join(' ; ') : '');
    }

    // ---------------------------------------------------------------
    // Rubrique dans la liste
    /** Garde les trois derniers mots ensemble : jamais de mot seul en fin de message. */
    function finLiee(txt) { return String(txt).replace(/ (\S+) (\S+)$/, '\u00a0$1\u00a0$2'); }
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
            exo.suite.forEach(function (n) { if (!vus[n]) { vus[n] = 1; html += mancheMini(n); } });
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
        clic: function (fort, doux) {
            try {
                var c = Son.ctx(), o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime;
                o.frequency.value = fort ? 1500 : 1000;
                g.gain.setValueAtTime(0.0001, t0);
                g.gain.exponentialRampToValueAtTime(fort ? 0.35 : (doux ? 0.09 : 0.2), t0 + 0.002);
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
            var b = Atelier.el.querySelector('.acc-jouer');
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
                h += mancheMini(suiv);
                h += '</div>';
            }

            // Rythme à gratter + suite d'accords
            h += '<div class="acc-nav-bloc acc-nav-prog">';
            h += htmlRythme(nv.rythme);
            h += '<div class="acc-pastilles">';
            Atelier.suite.forEach(function (n, i) {
                var cls = i < Atelier.resultats.length ? (Atelier.resultats[i] ? ' is-ok' : ' is-ko') : (i === Atelier.index && Atelier.etat === 'jeu' ? ' is-cour' : '');
                var etat = cls.indexOf('is-ok') >= 0 ? ' ✓' : (cls.indexOf('is-ko') >= 0 ? ' ✗' : '');
                h += '<span class="acc-pastille' + cls + '"' + (etat ? ' aria-label="' + esc(n + etat) + '"' : '') + '>' + esc(n) + '</span>';
            });
            h += '</div></div>';

            // Score (inutile tant que le micro n'est pas connecté)
            if (micOk) h += '<div class="acc-score" aria-live="polite">&#10003;&nbsp;' + nbOk + '&nbsp;/&nbsp;' + Atelier.suite.length + '</div>';

            // Contrôles à droite (Écouter, Micro ou Niveau suivant, Play/Stop)
            h += '<div class="acc-actions">';
            h += '<button type="button" class="acc-btn acc-ecouter" title="' + esc(t('ecouter')) + '"><span class="acc-btn__note" aria-hidden="true">&#9835;</span><span class="acc-btn-lbl">' + esc(t('ecouter')) + '</span></button>';
            var enCours = Atelier.etat === 'jeu' || Atelier.etat === 'compte';
            if (!micOk) h += '<button type="button" class="acc-btn acc-btn--principal acc-micro">' + esc(t('microBtn')) + '</button>';
            else if (suivantOk) h += '<button type="button" class="acc-btn acc-btn--principal acc-niveau-suivant">' + esc(t('nivSuivant')) + '</button>';
            // Play / Stop, toujours à droite comme dans les exercices de basse
            var libelle = enCours ? t('arreter') : (Atelier.etat === 'fin' ? t('recommencer') : t('commencer'));
            h += '<button type="button" class="acc-btn acc-jouer' + (enCours ? ' is-lecture' : '') + '" title="' + esc(libelle) + '" aria-label="' + esc(libelle) + '"><img src="img/icone/' + (enCours ? 'stop' : 'play') + '.svg" width="30" alt="" aria-hidden="true" /></button>';
            h += '</div>';
            h += '</nav>';

            // Bandeau de statut sous la barre (façon #exercisePhaseLabel + #activeExerciseTitle)
            h += '<div class="acc-status-bar">';
            h += '<p class="acc-msg" id="acc-msg" aria-live="polite">' + esc(finLiee(micOk ? t('prepare') : t('micro'))) + '</p>';
            h += '<div class="acc-exo-badge">' + esc(nomExo(exo)) + '</div>';
            h += '</div>';

            // Manche guitare en dessous (zone principale)
            h += '<section class="acc-centre acc-manche-zone">';
            h += '<div class="acc-carte acc-carte--courant" id="acc-courant">';
            h += '</div>';
            h += mainDoigts(cour);
            h += '</section>';

            // Pied discret : légende des cordes
            h += '<footer class="acc-bas">';
            h += '<p class="acc-legende">' + ['aideO', 'aideX', 'aideP'].map(function (k) { return '<span>' + esc(t(k)) + '</span>'; }).join('') + '</p>';
            h += '</footer>';
            Atelier.el.innerHTML = h;
            Atelier.dessinerManche();
        },

        /** Le grand manche est tracé à la taille exacte de la place disponible. */
        dessinerManche: function () {
            var zone = Atelier.el && Atelier.el.querySelector('.acc-manche-zone');
            var carte = zone && zone.querySelector('.acc-carte--courant');
            if (!carte) return;
            carte.innerHTML = '';
            var sz = getComputedStyle(zone), sc = getComputedStyle(carte);
            var marge = function (st, a, b) { return parseFloat(st['padding' + a]) + parseFloat(st['padding' + b]); };
            var l = zone.clientWidth - marge(sz, 'Left', 'Right') - marge(sc, 'Left', 'Right') - 4;
            var ht = zone.clientHeight - marge(sz, 'Top', 'Bottom') - marge(sc, 'Top', 'Bottom') - 4;
            var main = zone.querySelector('.acc-main');
            if (main) {
                if (sz.flexDirection === 'row') l -= main.offsetWidth + parseFloat(sz.columnGap || 0);
                else ht -= main.offsetHeight + parseFloat(sz.rowGap || 0);
            }
            var maxi = parseFloat(sc.maxWidth);            // la carte est plafonnée sur grand écran
            if (maxi && sc.maxWidth.indexOf('px') > 0) l = Math.min(l, maxi - marge(sc, 'Left', 'Right') - 4);
            if (l <= 0) return;
            var nom = Atelier.suite[Math.min(Atelier.index, Atelier.suite.length - 1)], notes = notesAccord(nom);
            carte.innerHTML = '<div class="acc-manche-bloc' + (gaucher() ? ' is-gaucher' : '') + '" style="width:' + Math.floor(l) + 'px">' + notes + '</div>';
            var bloc = carte.firstChild;
            bloc.innerHTML = grandManche(nom, l, ht - bloc.offsetHeight) + notes;
            // le bord du cadre prolonge exactement le trait venu du manche
            var lien = bloc.querySelector('.acc-m-lien'), cadre = bloc.querySelector('.acc-notes');
            if (lien && cadre) cadre.style.setProperty('--retrait', (lien.getBBox().x - 1.25) + 'px');
            if (lien && cadre && gaucher()) cadre.style.setProperty('--retrait', (l - lien.getBBox().x - 1.25) + 'px');
        },

        msg: function (txt, cls) {
            var m = Atelier.el && Atelier.el.querySelector('#acc-msg');
            if (!m) return;
            m.textContent = finLiee(txt);
            m.className = 'acc-msg' + (cls ? ' ' + cls : '');
        },

        surClic: function (ev) {
            var b = ev.target.closest('button');
            if (!b) return;
            if (b.classList.contains('acc-retour')) Atelier.fermer();
            else if (b.classList.contains('acc-ecouter')) Son.accord(Atelier.suite[Math.min(Atelier.index, Atelier.suite.length - 1)]);
            else if (b.classList.contains('acc-micro')) {
                Promise.resolve(window.AudioIN && AudioIN.on && AudioIN.on()).then(function () { Atelier.rendre(); });
            } else if (b.classList.contains('acc-jouer')) {
                if (Atelier.etat === 'jeu' || Atelier.etat === 'compte') Atelier.arreter();
                else if (window.AudioIN && AudioIN.audioActif_b) Atelier.demarrer();
                else Promise.resolve(window.AudioIN && AudioIN.on && AudioIN.on()).then(function () {
                    // micro refusé ou atelier refermé entre-temps : on ne lance rien
                    if (Atelier.el.hidden) return;
                    if (window.AudioIN && AudioIN.audioActif_b) Atelier.demarrer(); else Atelier.rendre();
                });
                var bj = Atelier.el.querySelector('.acc-jouer');
                if (bj) bj.focus();
            }
            else if (b.classList.contains('acc-niveau-suivant')) {
                Atelier.ouvrir(EXOS.indexOf(Atelier.exo), Atelier.niv + 1);
            }
        },

        /** Stop : retour au début de l'exercice, sans rien enregistrer */
        arreter: function () {
            Atelier.stop();
            Atelier.etat = 'attente';
            Atelier.resultats = [];
            Atelier.index = 0;
            Atelier.rendre();
        },

        demarrer: function () {
            if (!Ecoute.pret()) { Atelier.rendre(); return; }
            Atelier.stop();
            Atelier.resultats = [];
            Atelier.index = 0;
            Atelier.etat = 'compte';
            Atelier.rendre();
            var nv = NIVEAUX[Atelier.niv], beat = 60000 / nv.bpm, k = 0;
            var compte = function () {
                Son.clic(k === 0);
                k++;
                Atelier.msg(t('compte') + '\u00a0' + k);
                if (k < 4) Atelier.minuteur = setTimeout(compte, beat);
                else Atelier.minuteur = setTimeout(Atelier.accordSuivant, beat);
            };
            compte();
        },

        /** allume la i-ème note du rythme (-1 : aucune) */
        allumerNote: function (i) {
            RythmSolf.allumeNote(Atelier.el.querySelector('.acc-rythme'), i);
        },

        accordSuivant: function () {
            if (Atelier.index >= Atelier.suite.length) { Atelier.terminer(); return; }
            Atelier.etat = 'jeu';
            // l'écran est reconstruit à chaque accord : garder le focus clavier sur Stop
            var surStop = document.activeElement && document.activeElement.classList.contains('acc-jouer');
            Atelier.rendre();
            if (surStop) Atelier.el.querySelector('.acc-jouer').focus();
            var nom = Atelier.suite[Atelier.index];
            var nv = NIVEAUX[Atelier.niv], beat = 60000 / nv.bpm, duree = beat * nv.temps;
            var debut = performance.now(), debutJuge = debut + duree * 0.25;
            // Résultat de l'accord précédent, gardé à l'écran pendant le suivant
            var prec = Atelier.resultats.length ? Atelier.resultats[Atelier.resultats.length - 1] : null;
            if (prec === null) Atelier.msg(t('joue') + '\u00a0' + nom);
            else Atelier.msg((prec ? '✓ ' + t('ok') : '✗ ' + t('raté')) + ' · ' + t('joue') + '\u00a0' + nom, prec ? 'is-ok' : 'is-ko');
            var joue = 0, bons = 0, serie = 0, serieMax = 0, dernier = 0, note = -1;
            var departs = departsNotes(nv.rythme);   // en temps
            var boucle = function () {
                var now = performance.now();
                var pos = (now - debut) / beat, n = note;
                while (n + 1 < departs.length && pos >= departs[n + 1]) n++;
                if (n !== note) {
                    note = n;
                    // clic normal sur les temps, plus doux sur les croches entre deux temps
                    Son.clic(n === 0, departs[n] % 1 !== 0);
                    Atelier.allumerNote(n);
                }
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

    window.addEventListener('resize', function () {
        if (Atelier.el && !Atelier.el.hidden) Atelier.dessinerManche();
    });

    window.AccordsAtelier = { ouvrir: Atelier.ouvrir, fermer: Atelier.fermer, rafraichir: majRubrique, EXOS: EXOS, _ecoute: Ecoute };
    window.addEventListener('coachlistechange', function () { setTimeout(majRubrique, 0); });
    window.addEventListener('languageChanged', function () { setTimeout(majRubrique, 0); });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(surveiller, 0); });
    else setTimeout(surveiller, 0);
    // la liste peut être créée plus tard
    var essais = 0, it = setInterval(function () { essais++; surveiller(); if (obs || essais > 40) clearInterval(it); }, 500);
})();
