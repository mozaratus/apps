/**
 * BATTERIE (Coach Manche Basse Guitare)
 *
 * Reprise de la batterie d'ImproBasseGuitare (js/batterie.js), adaptée à l'étape pratique.
 * Sons : Virtuosity Drums (Versilian Studios, licence CC0 1.0) dans sons/batterie/.
 *
 * - 7 styles (Rock, Pop, Blues, Funk, Bossa, Jazz, Ballade) + « Sans batterie », écrits sur une mesure de 4/4 :
 *   16 cases = doubles croches, 12 cases = croches en triolet (ternaire).
 *   Dans chaque case : X = accent, x = normal, g = doux (note fantôme), . = rien.
 * - Chaque style a une mesure de « break » jouée sur la dernière mesure (dernier accord de la grille).
 * - Un crash marque le début de chaque tour de grille.
 *
 * Synchronisation : JouePratique.demarrerBoucleAccords() appelle Batterie.surCoup(entry, dureeMs, nbMesures)
 * à chaque coup d'accord. Les coups de batterie de ce coup sont programmés sur l'horloge Web Audio
 * (AMP.actx), donc à l'échantillon près à l'intérieur du coup et calés sur le piano.
 *
 * Réglages (onglet « Batterie » des Paramètres), gardés dans localStorage (clé ls_batterie) :
 *   style, option « adapter le rythme des accords », volumes par élément + général.
 * Le style se choisit aussi dans la barre de pratique (#navPratiqueControls, js/ui/pratique-controls.js).
 *
 * API :
 *   Batterie.actif()                         false si « Sans batterie »
 *   Batterie.surCoup(entry, dureeMs, nb)     appelé à chaque coup d'accord pendant la pratique
 *   Batterie.surDepart() / surArret()        début / pause ou fin de lecture
 *   Batterie.construireReglages(el)          construit l'onglet des Paramètres dans el
 *   Batterie.arreterEcoute()                 stoppe l'écoute d'essai (fermeture de la fenêtre, changement d'onglet)
 *   Batterie.getStyles() / getStyle() / choisirStyle(id)  pour le menu de la barre de pratique
 */
(function () {
  'use strict';

  var DOSSIER = 'sons/batterie/';
  var CLE = 'ls_batterie';

  var SONS = ['kick_fort', 'kick_doux', 'snare_fort', 'snare_moyen', 'snare_ghost', 'rimshot', 'crossstick',
    'hh_ferme_fort', 'hh_ferme_doux', 'hh_ouvert', 'hh_pied', 'ride', 'ride_cloche', 'crash',
    'tom_aigu', 'tom_basse', 'cowbell', 'claves', 'shaker'];

  // Éléments affichés (image + volume). Chaque voix appartient à un élément.
  var ELEMENTS = ['kick', 'snare', 'hh', 'ride', 'crash', 'cross', 'tom', 'perc'];
  var TEST = { kick: 'kick_fort', snare: 'snare_fort', hh: 'hh_ferme_fort', ride: 'ride', crash: 'crash', cross: 'crossstick', tom: 'tom_basse', perc: 'cowbell' };
  var VOIX_ELEMENT = { kick: 'kick', snare: 'snare', hh: 'hh', hho: 'hh', hhp: 'hh', ride: 'ride', crash: 'crash', cross: 'cross', tomh: 'tom', toml: 'tom', perc: 'perc', clic: 'perc' };

  // Voix -> son et gain selon la nuance
  var KIT = {
    kick:  { X: ['kick_fort', 1],     x: ['kick_fort', .75],    g: ['kick_doux', 1.4] },
    snare: { X: ['snare_fort', 1],    x: ['snare_moyen', 1],    g: ['snare_ghost', 1.2] },
    cross: { X: ['crossstick', 1.3],  x: ['crossstick', 1],     g: ['crossstick', .6] },
    hh:    { X: ['hh_ferme_fort', 1], x: ['hh_ferme_fort', .6], g: ['hh_ferme_doux', 1.4] },
    hho:   { X: ['hh_ouvert', 1.1],   x: ['hh_ouvert', .8],     g: ['hh_ouvert', .5] },
    hhp:   { X: ['hh_pied', 1.4],     x: ['hh_pied', 1.1],      g: ['hh_pied', .7] },
    ride:  { X: ['ride_cloche', 1],   x: ['ride', 1.3],         g: ['ride', .8] },
    tomh:  { X: ['tom_aigu', 1],      x: ['tom_aigu', .75],     g: ['tom_aigu', .5] },
    toml:  { X: ['tom_basse', 1],     x: ['tom_basse', .75],    g: ['tom_basse', .5] },
    perc:  { X: ['shaker', 1.6],      x: ['shaker', 1.1],       g: ['shaker', .7] },
    clic:  { X: ['claves', 1.8],      x: ['claves', 1.0],       g: ['claves', .6] },
    crash: { X: ['crash', 1.3],       x: ['crash', 1],          g: ['crash', .7] }
  };
  var ETOUFFE = { hh: 'hat', hho: 'hat', hhp: 'hat' }; // le charleston fermé coupe l'ouvert

  // chord = rythme des accords (PratiqueControls) proposé quand « Adapter le rythme des accords » est coché
  var STYLES = [
    { id: 'aucune', bpm: 90, steps: 16, chord: null, lanes: {} }, // pas de batterie
    { id: 'rock', bpm: 100, steps: 16, chord: 'pulsation',
      lanes: { hh: 'X.x.X.x.X.x.X.x.', snare: '....X.......X...', kick: 'X.......X.x.....' },
      brk: [ // plusieurs breaks, tirés au hasard (jamais deux fois le même de suite)
        { hh: 'X.x.X.x.........', snare: '....X...XxXx....', tomh: '............Xx..', toml: '..............XX', kick: 'X.......X.......' },
        { hh: 'X.x.X.x.X.x.....', snare: '....X.......XXXX', kick: 'X.......X.x.....' },
        { hh: 'X.x.X.x.........', snare: '....X...Xx......', tomh: '..........Xx....', toml: '............XxXx', kick: 'X.......X.......' },
        { hh: 'X.x.X.x.X.......', snare: '....X.....X..X.X', kick: 'X.......X..X..X.' }
      ] },
    { id: 'pop', bpm: 105, steps: 16, chord: 'pop',
      lanes: { hh: 'x.g.x.g.x.g.x.g.', snare: '....X.......X...', kick: 'X.....x.X.......' },
      brk: [ // plusieurs breaks, tirés au hasard (jamais deux fois le même de suite)
        { hh: 'x.g.x.g.x.g.....', snare: '....X.......XxXX', kick: 'X.....x.X.......' },
        { hh: 'x.g.x.g.x.......', snare: '....X...X.XxX.X.', kick: 'X.....x.X.......' },
        { hh: 'x.g.x.g.........', snare: '....X...........', tomh: '........X.x.....', toml: '............X.XX', kick: 'X.....x.X.......' },
        { hh: 'x.g.x.g.x.g.x...', hho: '..............X.', snare: '....X.......X...', kick: 'X.....x.X...X.x.' }
      ] },
    { id: 'blues', bpm: 85, steps: 12, chord: 'pulsation',
      lanes: { ride: 'X.xx.xX.xx.x', snare: '...X.....X..', kick: 'X..g..X..g..', hhp: '...x.....x..' },
      brk: [ // plusieurs breaks, tirés au hasard (jamais deux fois le même de suite)
        { ride: 'X.xx.x......', snare: '...X..xxXxxX', kick: 'X..g..X.....', hhp: '...x........' },
        { ride: 'X.xx.xX.....', snare: '...X.....xxX', kick: 'X..g..X.....', hhp: '...x........' },
        { ride: 'X.xx.x......', snare: '...X........', tomh: '......XxX...', toml: '.........XxX', kick: 'X..g..X.....', hhp: '...x........' },
        { ride: 'X.xx.x......', snare: '...X..X..X..', kick: 'X..g..X..X..', hhp: '...x........' }
      ] },
    { id: 'funk', bpm: 95, steps: 16, chord: 'pop',
      lanes: { hh: 'XgxgXgxgXgxgXg.g', hho: '..............x.', snare: '....X..g.g..X..g', kick: 'X.....x...X..x..' },
      brk: [ // plusieurs breaks, tirés au hasard (jamais deux fois le même de suite)
        { hh: 'XgxgXgxg........', snare: '....X..g.g..XxX.', toml: '...............X', kick: 'X.....x...X.....' },
        { hh: 'XgxgXgxgXgxg....', snare: '....X..g.g..X.XX', kick: 'X.....x...X.....' },
        { hh: 'XgxgXgxg........', snare: '....X..g.gXx....', tomh: '............Xx..', toml: '..............XX', kick: 'X.....x...X.....' },
        { hh: 'XgxgXgxgXg......', hho: '..........x.....', snare: '....X..g.g..X..X', kick: 'X.....x...X.X.x.' }
      ] },
    { id: 'bossa', bpm: 120, steps: 16, chord: 'tresillo',
      lanes: { hh: 'x.g.x.g.x.g.x.g.', cross: 'X..x..x...X..x..', kick: 'x..gX..gx..gX..g', hhp: '....x.......x...' },
      brk: [ // plusieurs breaks, tirés au hasard (jamais deux fois le même de suite)
        { hh: 'x.g.x.g.x.g.....', cross: 'X..x..x.........', tomh: '........x...x...', toml: '..........x...X.', kick: 'x..gX..gx..gX...' },
        { hh: 'x.g.x.g.x.g.x...', cross: 'X..x..x...X..x..', toml: '..............x.', kick: 'x..gX..gx..gX...' },
        { hh: 'x.g.x.g.........', cross: 'X..x..x.........', tomh: '........x..x....', toml: '..............x.', kick: 'x..gX..gx..gX...' },
        { hh: 'x.g.x.g.x.g.....', cross: 'X..x..x...X.x.x.', kick: 'x..gX..gx..gX...' }
      ] },
    { id: 'jazz', bpm: 120, steps: 12, chord: 'deuxBlanches',
      lanes: { ride: 'x..X.xx..X.x', hhp: '...X.....X..', kick: 'g.....g.....', snare: '........g...' },
      brk: [ // plusieurs breaks, tirés au hasard (jamais deux fois le même de suite)
        { ride: 'x..X.x......', hhp: '...X........', snare: '......x.xX.X', kick: '...........X' },
        { ride: 'x..X.xx.....', hhp: '...X........', snare: '......g.xx.X', kick: '...........X' },
        { ride: 'x..X.x......', hhp: '...X........', snare: '......x.....', tomh: '........xX..', toml: '...........X', kick: 'g.....g.....' },
        { ride: 'x..X.xx..X..', hhp: '...X.....X..', snare: '...........X', kick: '..........gX' }
      ] },
    { id: 'ballade', bpm: 70, steps: 16, chord: 'tenue',
      lanes: { ride: 'x.g.x.g.x.g.x.g.', cross: '....X.......X...', kick: 'x.......g.......' },
      brk: [ // plusieurs breaks, tirés au hasard (jamais deux fois le même de suite)
        { ride: 'x.g.x.g.x.......', cross: '....X...........', tomh: '........x.x.....', toml: '............x.xX', kick: 'x...............' },
        { ride: 'x.g.x.g.x.g.....', cross: '....X...........', snare: '............g.gx', kick: 'x.......g.......' },
        { ride: 'x.g.x.g.........', cross: '....X...........', tomh: '........x...x...', toml: '..........x...x.', kick: 'x...............' },
        { ride: 'x.g.x.g.x.......', cross: '....X.......X...', toml: '..........x.....', kick: 'x.......g.....x.' }
      ] }
  ];



  // ---------------------------------------------------------------- Textes (10 langues : les 9 de l'app + zh)
  var TXT = {
    fr: { tab: 'Batterie',
      styleTitle: 'Style de batterie', tempo: 'Tempo', listen: 'Écouter', stop: 'Arrêter',
      previewHint: "L'écoute sert à régler le son. Pendant la pratique, c'est le tempo réglé dans la barre de pratique qui compte.",
      playingHint: 'Lecture en cours : tes réglages s\'entendent directement.',
      chordTitle: 'Rythme des accords', link: 'Adapter le rythme des accords au style de batterie',
      linkOff: 'Sinon, le rythme des accords (Balancier, Pulsation…) reste celui que tu as choisi.',
      linkOn: 'Avec « {s} », les accords passent en « {r} ».',
      linkNone: 'Avec « {s} », le rythme des accords ne change pas.',
      volTitle: 'Volumes de la batterie', master: 'Volume général',
      volHint: "Touche une image pour entendre l'élément seul. Les volumes changent aussi pendant l'écoute.",
      loading: 'Chargement des sons…', loadError: 'Sons de batterie introuvables.',
      el: { kick: 'Grosse caisse', snare: 'Caisse claire', hh: 'Charleston', ride: 'Ride', crash: 'Crash', cross: 'Cross-stick', tom: 'Toms', perc: 'Percussions' },
      st: { aucune: 'Sans batterie', clic: 'Clic', rock: 'Rock', pop: 'Pop', blues: 'Blues', funk: 'Funk', bossa: 'Bossa', jazz: 'Jazz', ballade: 'Ballade' },
      desc: {
        aucune: 'Pas de batterie : seuls les accords sont joués.',
        clic: 'Le clic du métronome, sans batterie.',
        rock: 'Grosse caisse sur 1 et 3, caisse claire sur 2 et 4, charleston en croches.',
        pop: 'Plus léger que le rock : grosse caisse qui anticipe le 3e temps, charleston doux.',
        blues: 'Shuffle ternaire (« ta-da ») sur la ride, caisse claire sur 2 et 4.',
        funk: 'Charleston en doubles croches, notes fantômes, grosse caisse syncopée.',
        bossa: 'Cross-stick en clave, grosse caisse « surdo », charleston régulier.',
        jazz: 'Swing : ride « ding, ding-a-ding », charleston au pied sur 2 et 4.',
        ballade: 'Calme : cross-stick sur 2 et 4, ride douce, grosse caisse légère.' },
      brkNote: 'Un break est joué sur la dernière mesure de la grille, et un crash au début de chaque tour.' },
    en: { tab: 'Drums',
      styleTitle: 'Drum style', tempo: 'Tempo', listen: 'Listen', stop: 'Stop',
      previewHint: 'Listening here is for adjusting the sound. During practice, the tempo set in the practice bar is used.',
      playingHint: 'Playback running: you hear your settings right away.',
      chordTitle: 'Chord rhythm', link: 'Match the chord rhythm to the drum style',
      linkOff: 'Otherwise, the chord rhythm (Sway, Pulse…) stays the one you chose.',
      linkOn: 'With “{s}”, chords switch to “{r}”.',
      linkNone: 'With “{s}”, the chord rhythm does not change.',
      volTitle: 'Drum volumes', master: 'Master volume',
      volHint: 'Tap a picture to hear that piece alone. Volumes also change while listening.',
      loading: 'Loading sounds…', loadError: 'Drum sounds not found.',
      el: { kick: 'Kick drum', snare: 'Snare', hh: 'Hi-hat', ride: 'Ride', crash: 'Crash', cross: 'Cross-stick', tom: 'Toms', perc: 'Percussion' },
      st: { aucune: 'No drums', clic: 'Click', rock: 'Rock', pop: 'Pop', blues: 'Blues', funk: 'Funk', bossa: 'Bossa', jazz: 'Jazz', ballade: 'Ballad' },
      desc: {
        aucune: 'No drums: only the chords are played.',
        clic: 'The metronome click, no drums.',
        rock: 'Kick on 1 and 3, snare on 2 and 4, eighth-note hi-hat.',
        pop: 'Lighter than rock: kick pushes beat 3, soft hi-hat.',
        blues: 'Triplet shuffle on the ride, snare on 2 and 4.',
        funk: 'Sixteenth-note hi-hat, ghost notes, syncopated kick.',
        bossa: 'Cross-stick clave, “surdo” kick, steady hi-hat.',
        jazz: 'Swing: “ding, ding-a-ding” ride, hi-hat foot on 2 and 4.',
        ballade: 'Calm: cross-stick on 2 and 4, soft ride, light kick.' },
      brkNote: 'A fill plays on the last bar of the chart, and a crash at the start of each loop.' },
    it: { tab: 'Batteria',
      styleTitle: 'Stile di batteria', tempo: 'Tempo', listen: 'Ascolta', stop: 'Ferma',
      previewHint: "L'ascolto serve a regolare il suono. Durante la pratica conta il tempo del brano.",
      playingHint: 'Riproduzione in corso: senti subito le regolazioni.',
      chordTitle: 'Ritmo degli accordi', link: 'Adatta il ritmo degli accordi allo stile di batteria',
      linkOff: 'Altrimenti il ritmo degli accordi (Dondolio, Pulsazione…) resta quello scelto.',
      linkOn: 'Con «{s}», gli accordi passano a «{r}».',
      linkNone: 'Con «{s}», il ritmo degli accordi non cambia.',
      volTitle: 'Volumi della batteria', master: 'Volume generale',
      volHint: "Tocca un'immagine per sentire solo quell'elemento. I volumi cambiano anche durante l'ascolto.",
      loading: 'Caricamento dei suoni…', loadError: 'Suoni di batteria non trovati.',
      el: { kick: 'Cassa', snare: 'Rullante', hh: 'Charleston', ride: 'Ride', crash: 'Crash', cross: 'Cross-stick', tom: 'Tom', perc: 'Percussioni' },
      st: { aucune: 'Senza batteria', clic: 'Clic', rock: 'Rock', pop: 'Pop', blues: 'Blues', funk: 'Funk', bossa: 'Bossa', jazz: 'Jazz', ballade: 'Ballata' },
      desc: {
        aucune: 'Niente batteria: suonano solo gli accordi.',
        clic: 'Il clic del metronomo, senza batteria.',
        rock: 'Cassa su 1 e 3, rullante su 2 e 4, charleston in crome.',
        pop: 'Più leggero del rock: cassa che anticipa il 3° tempo, charleston morbido.',
        blues: 'Shuffle in terzine sul ride, rullante su 2 e 4.',
        funk: 'Charleston in semicrome, ghost notes, cassa sincopata.',
        bossa: 'Cross-stick in clave, cassa «surdo», charleston regolare.',
        jazz: 'Swing: ride «ding, ding-a-ding», charleston col piede su 2 e 4.',
        ballade: 'Calmo: cross-stick su 2 e 4, ride morbido, cassa leggera.' },
      brkNote: "Un break suona sull'ultima battuta della griglia, e un crash all'inizio di ogni giro." },
    de: { tab: 'Schlagzeug',
      styleTitle: 'Schlagzeug-Stil', tempo: 'Tempo', listen: 'Anhören', stop: 'Stopp',
      previewHint: 'Das Anhören dient zum Einstellen des Klangs. Beim Üben zählt das Tempo des Stücks.',
      playingHint: 'Wiedergabe läuft: Du hörst deine Einstellungen sofort.',
      chordTitle: 'Akkord-Rhythmus', link: 'Akkord-Rhythmus an den Schlagzeug-Stil anpassen',
      linkOff: 'Sonst bleibt der Akkord-Rhythmus (Wiegen, Puls…) so, wie du ihn gewählt hast.',
      linkOn: 'Mit „{s}“ wechseln die Akkorde zu „{r}“.',
      linkNone: 'Mit „{s}“ ändert sich der Akkord-Rhythmus nicht.',
      volTitle: 'Schlagzeug-Lautstärken', master: 'Gesamtlautstärke',
      volHint: 'Tippe auf ein Bild, um das Instrument allein zu hören. Die Lautstärken ändern sich auch beim Anhören.',
      loading: 'Klänge werden geladen…', loadError: 'Schlagzeugklänge nicht gefunden.',
      el: { kick: 'Bassdrum', snare: 'Snare', hh: 'Hi-Hat', ride: 'Ride', crash: 'Crash', cross: 'Cross-Stick', tom: 'Toms', perc: 'Percussion' },
      st: { aucune: 'Ohne Schlagzeug', clic: 'Klick', rock: 'Rock', pop: 'Pop', blues: 'Blues', funk: 'Funk', bossa: 'Bossa', jazz: 'Jazz', ballade: 'Ballade' },
      desc: {
        aucune: 'Kein Schlagzeug: Nur die Akkorde werden gespielt.',
        clic: 'Der Metronom-Klick, ohne Schlagzeug.',
        rock: 'Bassdrum auf 1 und 3, Snare auf 2 und 4, Hi-Hat in Achteln.',
        pop: 'Leichter als Rock: Bassdrum zieht die 3 vor, weiche Hi-Hat.',
        blues: 'Triolen-Shuffle auf dem Ride, Snare auf 2 und 4.',
        funk: 'Hi-Hat in Sechzehnteln, Ghost Notes, synkopierte Bassdrum.',
        bossa: 'Cross-Stick-Clave, „Surdo“-Bassdrum, gleichmäßige Hi-Hat.',
        jazz: 'Swing: Ride „ding, ding-a-ding“, Hi-Hat-Fuß auf 2 und 4.',
        ballade: 'Ruhig: Cross-Stick auf 2 und 4, weiches Ride, leichte Bassdrum.' },
      brkNote: 'Im letzten Takt des Stücks spielt ein Fill, und ein Crash zu Beginn jeder Runde.' },
    es: { tab: 'Batería',
      styleTitle: 'Estilo de batería', tempo: 'Tempo', listen: 'Escuchar', stop: 'Parar',
      previewHint: 'La escucha sirve para ajustar el sonido. Durante la práctica cuenta el tempo de la pieza.',
      playingHint: 'Reproducción en curso: oyes tus ajustes al instante.',
      chordTitle: 'Ritmo de los acordes', link: 'Adaptar el ritmo de los acordes al estilo de batería',
      linkOff: 'Si no, el ritmo de los acordes (Balanceo, Pulso…) sigue siendo el que elegiste.',
      linkOn: 'Con «{s}», los acordes pasan a «{r}».',
      linkNone: 'Con «{s}», el ritmo de los acordes no cambia.',
      volTitle: 'Volúmenes de la batería', master: 'Volumen general',
      volHint: 'Toca una imagen para oír ese elemento solo. Los volúmenes también cambian durante la escucha.',
      loading: 'Cargando sonidos…', loadError: 'No se encuentran los sonidos de batería.',
      el: { kick: 'Bombo', snare: 'Caja', hh: 'Charles', ride: 'Ride', crash: 'Crash', cross: 'Cross-stick', tom: 'Toms', perc: 'Percusión' },
      st: { aucune: 'Sin batería', clic: 'Clic', rock: 'Rock', pop: 'Pop', blues: 'Blues', funk: 'Funk', bossa: 'Bossa', jazz: 'Jazz', ballade: 'Balada' },
      desc: {
        aucune: 'Sin batería: solo suenan los acordes.',
        clic: 'El clic del metrónomo, sin batería.',
        rock: 'Bombo en 1 y 3, caja en 2 y 4, charles en corcheas.',
        pop: 'Más ligero que el rock: bombo que anticipa el 3.er tiempo, charles suave.',
        blues: 'Shuffle en tresillos en el ride, caja en 2 y 4.',
        funk: 'Charles en semicorcheas, notas fantasma, bombo sincopado.',
        bossa: 'Cross-stick en clave, bombo «surdo», charles regular.',
        jazz: 'Swing: ride «ding, ding-a-ding», charles con el pie en 2 y 4.',
        ballade: 'Tranquilo: cross-stick en 2 y 4, ride suave, bombo ligero.' },
      brkNote: 'Se toca un break en el último compás de la pieza, y un crash al empezar cada vuelta.' },
    zh: { tab: '鼓',
      styleTitle: '鼓的风格', tempo: '速度', listen: '试听', stop: '停止',
      previewHint: '试听用于调节声音。练习时以乐曲的速度为准。',
      playingHint: '正在播放：调节会立即生效。',
      chordTitle: '和弦节奏', link: '让和弦节奏配合鼓的风格',
      linkOff: '否则，和弦节奏（摇摆、脉冲…）保持你选择的设置。',
      linkOn: '选择「{s}」时，和弦改为「{r}」。',
      linkNone: '选择「{s}」时，和弦节奏不变。',
      volTitle: '鼓的音量', master: '总音量',
      volHint: '点击图片可单独试听该鼓件。试听时也可以调节音量。',
      loading: '正在加载声音…', loadError: '找不到鼓的声音。',
      el: { kick: '底鼓', snare: '军鼓', hh: '踩镲', ride: '叮叮镲', crash: '强音镲', cross: '边击', tom: '通鼓', perc: '打击乐' },
      st: { aucune: '无鼓', clic: '节拍', rock: '摇滚', pop: '流行', blues: '布鲁斯', funk: '放克', bossa: '波萨', jazz: '爵士', ballade: '抒情' },
      desc: {
        aucune: '不用鼓：只演奏和弦。',
        clic: '节拍器的咔嗒声，没有鼓。',
        rock: '底鼓在第1、3拍，军鼓在第2、4拍，踩镲八分音符。',
        pop: '比摇滚轻：底鼓提前进入第3拍，踩镲较轻。',
        blues: '叮叮镲上的三连音 Shuffle，军鼓在第2、4拍。',
        funk: '十六分音符踩镲，幽灵音，切分底鼓。',
        bossa: '边击打出克拉维节奏，“苏尔多”底鼓，均匀的踩镲。',
        jazz: '摇摆：叮叮镲“叮，叮-嗒-叮”，踩镲踏板在第2、4拍。',
        ballade: '安静：第2、4拍边击，轻柔叮叮镲，轻底鼓。' },
      brkNote: '在乐曲最后一小节加花，每一轮开始时敲强音镲。' },
    hi: { tab: 'ड्रम',
      styleTitle: 'ड्रम शैली', tempo: 'टेम्पो', listen: 'सुनें', stop: 'रोकें',
      previewHint: 'यहाँ सुनना आवाज़ सेट करने के लिए है। अभ्यास में गाने का टेम्पो लागू होता है।',
      playingHint: 'प्लेबैक चल रहा है: आपकी सेटिंग तुरंत सुनाई देती है।',
      chordTitle: 'कॉर्ड लय', link: 'कॉर्ड लय को ड्रम शैली के अनुसार बदलें',
      linkOff: 'वरना कॉर्ड लय (झूला, पल्स…) वही रहती है जो आपने चुनी है।',
      linkOn: '“{s}” के साथ कॉर्ड “{r}” में बदल जाते हैं।',
      linkNone: '“{s}” के साथ कॉर्ड लय नहीं बदलती।',
      volTitle: 'ड्रम वॉल्यूम', master: 'कुल वॉल्यूम',
      volHint: 'किसी चित्र को छूकर वह हिस्सा अकेले सुनें। सुनते समय भी वॉल्यूम बदलता है।',
      loading: 'आवाज़ें लोड हो रही हैं…', loadError: 'ड्रम की आवाज़ें नहीं मिलीं।',
      el: { kick: 'किक ड्रम', snare: 'स्नेयर', hh: 'हाई-हैट', ride: 'राइड', crash: 'क्रैश', cross: 'क्रॉस-स्टिक', tom: 'टॉम', perc: 'पर्कशन' },
      st: { aucune: 'बिना ड्रम', clic: 'क्लिक', rock: 'रॉक', pop: 'पॉप', blues: 'ब्लूज़', funk: 'फ़ंक', bossa: 'बोसा', jazz: 'जैज़', ballade: 'बैलेड' },
      desc: {
        aucune: 'कोई ड्रम नहीं: केवल कॉर्ड बजते हैं।',
        clic: 'मेट्रोनोम की क्लिक, बिना ड्रम।',
        rock: 'किक 1 और 3 पर, स्नेयर 2 और 4 पर, हाई-हैट आठवें स्वरों में।',
        pop: 'रॉक से हल्का: किक तीसरी बीट से पहले, हल्का हाई-हैट।',
        blues: 'राइड पर ट्रिपलेट शफ़ल, स्नेयर 2 और 4 पर।',
        funk: 'सोलहवें स्वरों में हाई-हैट, घोस्ट नोट्स, सिंकोपेटेड किक।',
        bossa: 'क्रॉस-स्टिक क्लावे, “सुर्दो” किक, स्थिर हाई-हैट।',
        jazz: 'स्विंग: राइड “डिंग, डिंग-अ-डिंग”, हाई-हैट पैर से 2 और 4 पर।',
        ballade: 'शांत: 2 और 4 पर क्रॉस-स्टिक, हल्का राइड, हल्की किक।' },
      brkNote: 'गाने के आख़िरी माप में एक ब्रेक बजता है, और हर चक्कर की शुरुआत में क्रैश।' },
    ar: { tab: 'الطبول',
      styleTitle: 'أسلوب الطبول', tempo: 'السرعة', listen: 'استمع', stop: 'إيقاف',
      previewHint: 'الاستماع هنا لضبط الصوت. أثناء التمرين تُستخدم سرعة المقطوعة.',
      playingHint: 'التشغيل جارٍ: تسمع إعداداتك فورًا.',
      chordTitle: 'إيقاع التوافقات', link: 'مواءمة إيقاع التوافقات مع أسلوب الطبول',
      linkOff: 'وإلا يبقى إيقاع التوافقات (تأرجح، نبض…) كما اخترته.',
      linkOn: 'مع «{s}» تنتقل التوافقات إلى «{r}».',
      linkNone: 'مع «{s}» لا يتغير إيقاع التوافقات.',
      volTitle: 'مستويات صوت الطبول', master: 'الصوت العام',
      volHint: 'المس صورة لسماع هذا العنصر وحده. يمكن تغيير مستوى الصوت أثناء الاستماع أيضًا.',
      loading: 'جارٍ تحميل الأصوات…', loadError: 'لم يتم العثور على أصوات الطبول.',
      el: { kick: 'الطبل الكبير', snare: 'السنير', hh: 'الهاي هات', ride: 'الرايد', crash: 'الكراش', cross: 'ضربة الحافة', tom: 'التوم', perc: 'إيقاعات' },
      st: { aucune: 'بدون طبول', clic: 'نقرة', rock: 'روك', pop: 'بوب', blues: 'بلوز', funk: 'فانك', bossa: 'بوسا', jazz: 'جاز', ballade: 'بالاد' },
      desc: {
        aucune: 'بدون طبول: تُعزف التوافقات فقط.',
        clic: 'نقرة الميترونوم، بدون طبول.',
        rock: 'الطبل الكبير على 1 و3، السنير على 2 و4، الهاي هات بالثُمنيات.',
        pop: 'أخف من الروك: الطبل الكبير يسبق الضربة 3، هاي هات ناعم.',
        blues: 'شافل ثلاثي على الرايد، السنير على 2 و4.',
        funk: 'هاي هات بالسادس عشر، نغمات خفية، طبل كبير متقطع.',
        bossa: 'ضربة الحافة بإيقاع الكلافي، طبل كبير «سوردو»، هاي هات منتظم.',
        jazz: 'سوينغ: رايد «دينغ، دينغ-أ-دينغ»، هاي هات بالقدم على 2 و4.',
        ballade: 'هادئ: ضربة الحافة على 2 و4، رايد ناعم، طبل كبير خفيف.' },
      brkNote: 'يُعزف بريك في آخر مازورة من المقطوعة، وكراش في بداية كل دورة.' },
    ja: { tab: 'ドラム',
      styleTitle: 'ドラムのスタイル', tempo: 'テンポ', listen: '試聴', stop: '停止',
      previewHint: '試聴は音の調整用です。練習中は練習バーのテンポが使われます。',
      playingHint: '再生中：設定はすぐに反映されます。',
      chordTitle: 'コードのリズム', link: 'コードのリズムをドラムのスタイルに合わせる',
      linkOff: 'オフの場合、コードのリズム（スウェイ、パルス…）は選んだままになります。',
      linkOn: '「{s}」では、コードは「{r}」になります。',
      linkNone: '「{s}」では、コードのリズムは変わりません。',
      volTitle: 'ドラムの音量', master: '全体の音量',
      volHint: '画像をタップするとその楽器だけを聴けます。試聴中も音量を変えられます。',
      loading: 'サウンドを読み込み中…', loadError: 'ドラムの音が見つかりません。',
      el: { kick: 'バスドラム', snare: 'スネア', hh: 'ハイハット', ride: 'ライド', crash: 'クラッシュ', cross: 'クロススティック', tom: 'タム', perc: 'パーカッション' },
      st: { aucune: 'ドラムなし', clic: 'クリック', rock: 'ロック', pop: 'ポップ', blues: 'ブルース', funk: 'ファンク', bossa: 'ボサ', jazz: 'ジャズ', ballade: 'バラード' },
      desc: {
        aucune: 'ドラムなし：コードだけが鳴ります。',
        clic: 'メトロノームのクリック、ドラムなし。',
        rock: 'バスドラムは1拍目と3拍目、スネアは2拍目と4拍目、ハイハットは8分音符。',
        pop: 'ロックより軽め：バスドラムが3拍目を先取り、柔らかいハイハット。',
        blues: 'ライドで3連のシャッフル、スネアは2拍目と4拍目。',
        funk: '16分音符のハイハット、ゴーストノート、シンコペーションのバスドラム。',
        bossa: 'クロススティックのクラーベ、「スルド」風のバスドラム、一定のハイハット。',
        jazz: 'スウィング：ライドは「ディン、ディン・ア・ディン」、ハイハットペダルは2拍目と4拍目。',
        ballade: '穏やか：2拍目と4拍目にクロススティック、柔らかいライド、軽いバスドラム。' },
      brkNote: '最後の小節でフィルが入り、各ループの最初にクラッシュが鳴ります。' },
    ru: { tab: 'Барабаны',
      styleTitle: 'Стиль барабанов', tempo: 'Темп', listen: 'Слушать', stop: 'Стоп',
      previewHint: 'Прослушивание нужно для настройки звука. Во время практики используется темп из панели практики.',
      playingHint: 'Идёт воспроизведение: настройки слышны сразу.',
      chordTitle: 'Ритм аккордов', link: 'Подстраивать ритм аккордов под стиль барабанов',
      linkOff: 'Иначе ритм аккордов (Качание, Пульс…) остаётся тем, который вы выбрали.',
      linkOn: 'Со стилем «{s}» аккорды переходят на «{r}».',
      linkNone: 'Со стилем «{s}» ритм аккордов не меняется.',
      volTitle: 'Громкость барабанов', master: 'Общая громкость',
      volHint: 'Коснитесь картинки, чтобы услышать только этот инструмент. Громкость меняется и во время прослушивания.',
      loading: 'Загрузка звуков…', loadError: 'Звуки барабанов не найдены.',
      el: { kick: 'Бочка', snare: 'Малый барабан', hh: 'Хай-хэт', ride: 'Райд', crash: 'Крэш', cross: 'Кросс-стик', tom: 'Томы', perc: 'Перкуссия' },
      st: { aucune: 'Без барабанов', clic: 'Клик', rock: 'Рок', pop: 'Поп', blues: 'Блюз', funk: 'Фанк', bossa: 'Босса', jazz: 'Джаз', ballade: 'Баллада' },
      desc: {
        aucune: 'Без барабанов: звучат только аккорды.',
        clic: 'Щелчок метронома, без барабанов.',
        rock: 'Бочка на 1 и 3, малый барабан на 2 и 4, хай-хэт восьмыми.',
        pop: 'Легче рока: бочка опережает 3-ю долю, мягкий хай-хэт.',
        blues: 'Триольный шаффл на райде, малый барабан на 2 и 4.',
        funk: 'Хай-хэт шестнадцатыми, призрачные ноты, синкопированная бочка.',
        bossa: 'Клаве кросс-стиком, бочка в духе «сурдо», ровный хай-хэт.',
        jazz: 'Свинг: райд «динг, динг-а-динг», хай-хэт ногой на 2 и 4.',
        ballade: 'Спокойно: кросс-стик на 2 и 4, мягкий райд, лёгкая бочка.' },
      brkNote: 'В последнем такте звучит сбивка, а в начале каждого круга — крэш.' }

  };

  function langue() {
    var l = 'fr';
    try {
      l = (window.LanguageManager && window.LanguageManager.currentLanguage) || document.documentElement.lang || 'fr';
    } catch (e) {}
    return TXT[l] ? l : 'fr';
  }
  function t() { return TXT[langue()]; }

  // ---------------------------------------------------------------- Réglages
  var reglages = { style: 'rock', lien: true, master: 80,
    vol: { kick: 75, snare: 75, hh: 70, ride: 70, crash: 60, cross: 75, tom: 75, perc: 70 } };
  try {
    var sauve = JSON.parse(localStorage.getItem(CLE) || 'null');
    if (sauve) {
      if (sauve.style && trouveStyle(sauve.style).id === sauve.style) reglages.style = sauve.style;
      if (typeof sauve.lien === 'boolean') reglages.lien = sauve.lien;
      if (isFinite(sauve.master)) reglages.master = sauve.master;
      if (sauve.vol) ELEMENTS.forEach(function (e) { if (isFinite(sauve.vol[e])) reglages.vol[e] = sauve.vol[e]; });
    }
  } catch (e) {}
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify({ style: reglages.style, lien: reglages.lien, master: reglages.master, vol: reglages.vol })); } catch (e) {} }

  function trouveStyle(id) {
    for (var i = 0; i < STYLES.length; i++) if (STYLES[i].id === id) return STYLES[i];
    return trouveStyle('rock');
  }
  function style() { return trouveStyle(reglages.style); }
  function actif() { return reglages.style !== 'aucune'; }

  // ---------------------------------------------------------------- Audio
  var tampons = {}, chargement = null, bus = {}, busMaster = null, ctxBus = null, etouffes = {};

  function ctx() {
    var c = window.AMP && AMP.actx;
    if (!c || typeof c.createGain !== 'function') {
      try { c = new (window.AudioContext || window.webkitAudioContext)(); if (window.AMP) AMP.actx = c; } catch (e) { return null; }
    }
    if (c.state === 'suspended' && c.resume) { try { c.resume(); } catch (e) {} }
    return c;
  }
  // Courbe de volume plus naturelle qu'une droite (0..100 -> 0..1.6)
  function gainDe(v) { var x = v / 100; return x * x * 1.6; }

  function preparerBus() {
    var c = ctx(); if (!c) return null;
    if (ctxBus === c && busMaster) return c;
    ctxBus = c;
    var comp = c.createDynamicsCompressor();
    comp.threshold.value = -6; comp.ratio.value = 4;
    busMaster = c.createGain();
    busMaster.gain.value = gainDe(reglages.master);
    busMaster.connect(comp); comp.connect(c.destination);
    ELEMENTS.forEach(function (e) { bus[e] = c.createGain(); bus[e].gain.value = gainDe(reglages.vol[e]); bus[e].connect(busMaster); });
    return c;
  }

  function charger() {
    if (chargement) return chargement;
    var c = preparerBus();
    if (!c) return Promise.reject(new Error('audio'));
    chargement = Promise.all(SONS.map(function (id) {
      return fetch(DOSSIER + id + '.ogg')
        .then(function (r) { if (!r.ok) throw new Error(id); return r.arrayBuffer(); })
        .then(function (b) {
          return new Promise(function (ok, ko) { c.decodeAudioData(b, ok, ko); }); // forme compatible anciens WebView
        })
        .then(function (buf) { tampons[id] = buf; });
    })).catch(function (e) { chargement = null; throw e; });
    return chargement;
  }

  // Sons programmés pendant la pratique : on annule ceux qui n'ont pas encore sonné à la pause / à l'arrêt
  var programmes = [];

  function jouerSon(id, element, quand, gain, etouffe, garder) {
    var c = preparerBus(), buf = tampons[id];
    if (!c || !buf) return;
    quand = Math.max(quand, c.currentTime);
    var src = c.createBufferSource(); src.buffer = buf;
    var g = c.createGain(); g.gain.value = gain;
    src.connect(g); g.connect(bus[element]);
    if (etouffe) {
      var p = etouffes[etouffe];
      if (p) { try { p.g.gain.setTargetAtTime(0, quand, 0.015); p.src.stop(quand + 0.1); } catch (e) {} }
      etouffes[etouffe] = { src: src, g: g };
    }
    src.start(quand);
    if (garder) {
      var item = { src: src, quand: quand };
      programmes.push(item);
      src.onended = function () { var i = programmes.indexOf(item); if (i >= 0) programmes.splice(i, 1); };
    }
    if (onCoup) onCoup(element, quand);
  }

  function jouerVoix(voix, nuance, quand, garder) {
    var m = KIT[voix] && KIT[voix][nuance];
    if (!m) return;
    var gain = m[1] * (1 + (Math.random() - 0.5) * 0.1); // petites variations : jeu plus humain
    jouerSon(m[0], VOIX_ELEMENT[voix], quand + (Math.random() - 0.5) * 0.004, gain, ETOUFFE[voix], garder);
  }

  function annulerProgrammes() {
    var c = ctxBus, now = c ? c.currentTime : 0;
    programmes.slice().forEach(function (p) {
      if (p.quand > now + 0.005) { try { p.src.onended = null; p.src.stop(0); } catch (e) {} }
    });
    programmes.length = 0;
  }

  // ---------------------------------------------------------------- Breaks
  // Chaque style a plusieurs breaks : on en tire un au hasard à chaque mesure de break,
  // sans rejouer celui de la fois précédente (sinon le même break en boucle fatigue l'oreille).
  var dernierBreak = {};   // id du style -> indice du dernier break joué
  var breakCle = null, breakChoisi = null;
  function tirerBreak(st) {
    var liste = Array.isArray(st.brk) ? st.brk : [st.brk];
    var i = 0;
    if (liste.length > 1) {
      do { i = Math.floor(Math.random() * liste.length); } while (i === dernierBreak[st.id]);
    }
    dernierBreak[st.id] = i;
    return liste[i];
  }
  /** Le break de la mesure identifiée par cle (le même pour tous les temps de cette mesure). */
  function breakPour(st, cle) {
    cle = st.id + '|' + cle;
    if (cle !== breakCle) { breakCle = cle; breakChoisi = tirerBreak(st); }
    return breakChoisi;
  }

  // ---------------------------------------------------------------- Pendant la pratique
  var tour = 0;

  /**
   * Appelé par JouePratique à chaque coup d'accord.
   * entry : { accordIndex, debut (temps dans la mesure), beats (durée du coup en temps) }
   * dureeMs : durée du coup ; nbMesures : nombre d'accords de la grille (1 accord = 1 mesure).
   */
  function surCoup(entry, dureeMs, nbMesures) {
    if (!actif() || !entry) return;
    var c = preparerBus(); if (!c) return;
    if (!chargement) charger().catch(function () {});
    var st = style();
    var parTemps = st.steps / 4;
    var dureeTemps = dureeMs / 1000 / (entry.beats || 1);
    var t0 = c.currentTime + 0.01;
    nbMesures = Math.max(1, nbMesures || 4);

    if (entry.accordIndex === 0 && entry.debut === 0) {
      tour++;
      if (st.brk) jouerVoix('crash', 'X', t0, true); // un crash au début de chaque tour
    }
    // Break sur la dernière mesure. Grille d'un seul accord : un tour sur deux.
    var enBreak = !!st.brk && (nbMesures > 1 ? entry.accordIndex === nbMesures - 1 : tour % 2 === 0);
    var lanes = enBreak ? breakPour(st, tour + ':' + entry.accordIndex) : st.lanes;

    // Cases de la mesure qui tombent dans ce coup : [debut, debut + beats[
    var s0 = Math.ceil(entry.debut * parTemps - 1e-6);
    var s1 = Math.min(st.steps, Math.ceil((entry.debut + entry.beats) * parTemps - 1e-6));
    for (var s = s0; s < s1; s++) {
      var quand = t0 + (s / parTemps - entry.debut) * dureeTemps;
      for (var voix in lanes) {
        var n = lanes[voix].charAt(s);
        if (n && n !== '.') jouerVoix(voix, n, quand, true);
      }
    }
  }

  function setMaster(v) {
    v = Math.max(0, Math.min(100, Math.round(+v || 0)));
    reglages.master = v;
    if (busMaster) busMaster.gain.setTargetAtTime(gainDe(v), ctxBus.currentTime, 0.02);
    if (els && els.master) { els.master.value = v; els.masterPc.textContent = v + '%'; }
    sauver();
  }

  function surDepart() { tour = 0; arreterEcoute(); preparerBus(); if (actif()) charger().catch(function () {}); majBoutonEcoute(); }
  function surArret() { annulerProgrammes(); majBoutonEcoute(); }

  // ---------------------------------------------------------------- Rythme des accords
  function rythmeDuStyle() { return style().chord || null; }
  function nomRythme(r) { return (window.PratiqueControls && PratiqueControls.getNom) ? PratiqueControls.getNom(r) : r; }
  function appliquerRythme() {
    var r = rythmeDuStyle();
    if (!r) return; // « Sans batterie » : le rythme des accords ne change pas
    if (!window.PratiqueControls || typeof PratiqueControls.setRythmeId !== 'function') return;
    if (PratiqueControls.getRythmeId() !== r) PratiqueControls.setRythmeId(r);
  }

  // ---------------------------------------------------------------- Écoute d'essai (Paramètres)
  var ecoute = { on: false, timer: null, next: 0, step: 0, mesure: 0, bpm: 100 };
  var onCoup = null; // affichage : un élément vient d'être frappé
  var fileAffichage = [];

  function lectureEnCours() {
    var jp = window.JouePratique;
    return !!(jp && jp.isPratiqueActive && !jp.isPratiqueEnPause && (jp.timerId || jp.timerDecompteId));
  }

  function boucleEcoute() {
    var c = ctxBus; if (!c) return;
    var st = style();
    while (ecoute.next < c.currentTime + 0.12) {
      var parTemps = st.steps / 4;
      if (ecoute.step === 0 && ecoute.mesure % 4 === 0 && st.brk) jouerVoix('crash', 'X', ecoute.next);
      var lanes = (st.brk && ecoute.mesure % 4 === 3) ? breakPour(st, 'ecoute:' + ecoute.mesure) : st.lanes; // break toutes les 4 mesures
      for (var voix in lanes) {
        var n = lanes[voix].charAt(ecoute.step);
        if (n && n !== '.') jouerVoix(voix, n, ecoute.next);
      }
      if (ecoute.step % parTemps === 0) fileAffichage.push({ temps: Math.floor(ecoute.step / parTemps), quand: ecoute.next });
      ecoute.next += 60 / ecoute.bpm * 4 / st.steps;
      if (++ecoute.step >= st.steps) { ecoute.step = 0; ecoute.mesure++; }
    }
  }
  function demarrerEcoute() {
    if (lectureEnCours() || !actif()) return;
    charger().then(function () {
      var c = preparerBus();
      ecoute.on = true; ecoute.step = 0; ecoute.mesure = 0; ecoute.next = c.currentTime + 0.06;
      boucleEcoute();
      ecoute.timer = setInterval(boucleEcoute, 25);
      majBoutonEcoute();
    }).catch(afficherErreur);
  }
  function arreterEcoute() {
    if (ecoute.timer) clearInterval(ecoute.timer);
    ecoute.timer = null; ecoute.on = false; fileAffichage.length = 0;
    majBoutonEcoute();
  }

  // ---------------------------------------------------------------- Onglet Paramètres
  var IMG = {
    kick: '<svg viewBox="0 0 72 56"><circle cx="36" cy="27" r="22" fill="#2d6cdf" stroke="#ddd" stroke-width="3"/><circle cx="36" cy="27" r="15" fill="#f4f1e8"/><circle cx="36" cy="27" r="4" fill="#c33"/><path d="M18 46 L12 54 M54 46 L60 54" stroke="#bbb" stroke-width="3"/></svg>',
    snare: '<svg viewBox="0 0 72 56"><ellipse cx="36" cy="18" rx="26" ry="7" fill="#f4f1e8" stroke="#ccc" stroke-width="2"/><path d="M10 18 V36 A26 7 0 0 0 62 36 V18" fill="#b0b8c4" stroke="#ccc" stroke-width="2"/><path d="M17 22 V40 M29 24 V43 M43 24 V43 M55 22 V40" stroke="#777" stroke-width="2"/><path d="M14 48 L8 55 M58 48 L64 55" stroke="#bbb" stroke-width="2"/></svg>',
    hh: '<svg viewBox="0 0 72 56"><ellipse cx="36" cy="12" rx="28" ry="5" fill="#d9a62e"/><ellipse cx="36" cy="18" rx="28" ry="5" fill="#c8941f"/><path d="M36 4 V54 M24 54 H48" stroke="#bbb" stroke-width="3"/></svg>',
    ride: '<svg viewBox="0 0 72 56"><ellipse cx="36" cy="16" rx="33" ry="9" fill="#c8941f" stroke="#e6c25a" stroke-width="1.5"/><ellipse cx="36" cy="14" rx="7" ry="3" fill="#e6c25a"/><path d="M36 22 V54 M26 54 H46" stroke="#bbb" stroke-width="3"/></svg>',
    crash: '<svg viewBox="0 0 72 56"><ellipse cx="34" cy="16" rx="27" ry="7" fill="#d9a62e" stroke="#f0d070" stroke-width="1.5" transform="rotate(-12 34 16)"/><ellipse cx="34" cy="16" rx="5" ry="2" fill="#f0d070" transform="rotate(-12 34 16)"/><path d="M34 22 V54 M24 54 H44" stroke="#bbb" stroke-width="3"/><path d="M60 6 l6 -4 M62 12 l8 -1" stroke="#ffd" stroke-width="2"/></svg>',
    cross: '<svg viewBox="0 0 72 56"><ellipse cx="36" cy="24" rx="26" ry="7" fill="#f4f1e8" stroke="#ccc" stroke-width="2"/><path d="M10 24 V40 A26 7 0 0 0 62 40 V24" fill="#b0b8c4" stroke="#ccc" stroke-width="2"/><path d="M14 30 L64 6" stroke="#c9915a" stroke-width="5" stroke-linecap="round"/></svg>',
    tom: '<svg viewBox="0 0 72 56"><ellipse cx="24" cy="14" rx="17" ry="5" fill="#f4f1e8" stroke="#ccc" stroke-width="2"/><path d="M7 14 V30 A17 5 0 0 0 41 30 V14" fill="#2d6cdf" stroke="#ccc" stroke-width="2"/><ellipse cx="50" cy="26" rx="19" ry="6" fill="#f4f1e8" stroke="#ccc" stroke-width="2"/><path d="M31 26 V46 A19 6 0 0 0 69 46 V26" fill="#2d6cdf" stroke="#ccc" stroke-width="2"/></svg>',
    perc: '<svg viewBox="0 0 72 56"><path d="M14 12 H38 L44 44 H8 Z" fill="#9aa3ad" stroke="#ddd" stroke-width="2"/><path d="M26 12 V4" stroke="#bbb" stroke-width="3"/><rect x="50" y="10" width="12" height="38" rx="6" fill="#e05a47" stroke="#ddd" stroke-width="2"/></svg>'
  };

  var hote = null, els = {};

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function ico(nom) { return '<img class="ui-icon ui-icon--title" src="img/ui-icons/' + nom + '.png" alt="" aria-hidden="true">'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function picto(st) {
    var lane = st.lanes.kick || '';
    var h = '';
    for (var i = 0; i < 8; i++) {
      var n = lane.charAt(Math.floor(i * lane.length / 8)) || '.';
      h += '<i style="height:' + (n === 'X' ? 10 : n === 'x' ? 7 : n === 'g' ? 4 : 2) + 'px"></i>';
    }
    return h;
  }

  function construireReglages(conteneur) {
    hote = conteneur || hote;
    if (!hote) return;
    var T = t();
    hote.innerHTML = '';
    hote.classList.add('bat-reglages');

    var partie = el('div', 'bat-partie');
    els.partie = partie;

    // 2. Style + écoute
    var s2 = el('div', 'settings-section');
    s2.appendChild(el('h3', null, ico('note') + ' <span>' + esc(T.styleTitle) + '</span>'));
    var grille = el('div', 'bat-styles');
    STYLES.forEach(function (st) {
      var b = el('button', 'bat-style' + (st.id === reglages.style ? ' on' : ''), '<span class="bat-pic">' + picto(st) + '</span>' + esc(T.st[st.id]));
      b.type = 'button'; b.dataset.id = st.id;
      b.onclick = function () { choisirStyle(st.id); };
      grille.appendChild(b);
    });
    s2.appendChild(grille);
    els.desc = el('div', 'bat-desc');
    s2.appendChild(els.desc);
    var prev = el('div', 'bat-ecoute');
    els.play = el('button', 'bat-play'); els.play.type = 'button';
    els.play.onclick = function () { ecoute.on ? arreterEcoute() : demarrerEcoute(); };
    var tempo = el('div', 'bat-tempo', '<span>' + esc(T.tempo) + '</span>');
    els.tempo = el('input', 'volume-slider bat-range'); els.tempo.type = 'range'; els.tempo.min = 40; els.tempo.max = 220;
    els.bpm = el('span', 'bat-bpm');
    els.tempo.oninput = function () { ecoute.bpm = +els.tempo.value; els.bpm.textContent = ecoute.bpm + ' BPM'; };
    tempo.appendChild(els.tempo); tempo.appendChild(els.bpm);
    els.points = el('div', 'bat-points', '<span class="un"></span><span></span><span></span><span></span>');
    prev.appendChild(els.play); prev.appendChild(tempo); prev.appendChild(els.points);
    s2.appendChild(prev);
    els.hint = el('div', 'bat-hint');
    s2.appendChild(els.hint);
    partie.appendChild(s2);

    // 3. Rythme des accords (au-dessus des volumes)
    var s3 = el('div', 'settings-section');
    s3.appendChild(el('h3', null, ico('piano') + ' <span>' + esc(T.chordTitle) + '</span>'));
    // Le style de batterie donne toujours le rythme des accords (la liste des rythmes n'est plus affichée)
    var opt = el('div', 'bat-opt');
    els.lienInfo = el('small');
    opt.appendChild(els.lienInfo);
    s3.appendChild(opt);
    partie.appendChild(s3);

    // 4. Volumes
    var s4 = el('div', 'settings-section');
    s4.appendChild(el('h3', null, ico('speaker') + ' <span>' + esc(T.volTitle) + '</span>'));
    var kit = el('div', 'bat-kit');
    els.drums = {};
    ELEMENTS.forEach(function (e) {
      var d = el('div', 'bat-drum' + (reglages.vol[e] == 0 ? ' muet' : ''));
      var img = el('button', 'bat-img', IMG[e]); img.type = 'button'; img.title = T.el[e];
      img.onclick = function () { charger().then(function () { jouerSon(TEST[e], e, ctxBus.currentTime, 1); }).catch(afficherErreur); };
      var r = el('input', 'volume-slider bat-range'); r.type = 'range'; r.min = 0; r.max = 100; r.value = reglages.vol[e];
      r.setAttribute('aria-label', T.el[e]);
      var pc = el('span', 'bat-pc', reglages.vol[e] + '%');
      r.oninput = function () {
        reglages.vol[e] = +r.value; pc.textContent = r.value + '%';
        d.classList.toggle('muet', +r.value === 0);
        if (bus[e]) bus[e].gain.setTargetAtTime(gainDe(reglages.vol[e]), ctxBus.currentTime, 0.02);
        sauver();
      };
      d.appendChild(img); d.appendChild(el('span', 'bat-nom', esc(T.el[e]))); d.appendChild(r); d.appendChild(pc);
      kit.appendChild(d);
      els.drums[e] = d;
    });
    var mast = el('div', 'bat-master');
    mast.appendChild(el('label', null, '<img class="ui-icon ui-icon--label" src="img/ui-icons/drum.png" alt="" aria-hidden="true"> ' + esc(T.master)));
    var mr = el('input', 'volume-slider bat-range'); mr.type = 'range'; mr.min = 0; mr.max = 100; mr.value = reglages.master;
    mr.setAttribute('aria-label', T.master);
    var mpc = el('span', 'bat-pc', reglages.master + '%');
    mr.oninput = function () { setMaster(+mr.value); };
    els.master = mr; els.masterPc = mpc;
    mast.appendChild(mr); mast.appendChild(mpc);
    s4.appendChild(mast); // volume général en premier
    s4.appendChild(kit);
    s4.appendChild(el('div', 'bat-hint', esc(T.volHint)));
    partie.appendChild(s4);

    var note = el('div', 'bat-hint bat-credit', esc(T.brkNote) + ' · Virtuosity Drums (Versilian Studios, CC0)');
    partie.appendChild(note);
    hote.appendChild(partie);

    ecoute.bpm = style().bpm;
    els.tempo.value = ecoute.bpm; els.bpm.textContent = ecoute.bpm + ' BPM';
    els.partie.classList.toggle('bat-aucune', !actif());
    majTextes(); majBoutonEcoute();
  }

  function majTextes() {
    if (!els.desc) return;
    var T = t(), st = style();
    els.desc.textContent = T.desc[st.id];
    if (els.lienInfo) {
      var r = rythmeDuStyle(), nomS = T.st[st.id];
      els.lienInfo.innerHTML = '';
      if (!r) els.lienInfo.textContent = T.linkNone.replace('{s}', nomS);
      else {
        if (window.PratiqueControls && PratiqueControls.makePicId) els.lienInfo.appendChild(PratiqueControls.makePicId(r));
        els.lienInfo.appendChild(document.createTextNode(T.linkOn.replace('{s}', nomS).replace('{r}', nomR(r))));
      }
    }
  }
  function nomR(r) { return nomRythme(r); }
  function majBoutonEcoute() {
    if (!els.play) return;
    var T = t(), occupe = lectureEnCours();
    els.play.innerHTML = ecoute.on ? '&#9632;' : '&#9654;';
    els.play.classList.toggle('on', ecoute.on);
    els.play.title = ecoute.on ? T.stop : T.listen;
    els.play.setAttribute('aria-label', els.play.title);
    els.play.disabled = (occupe || !actif()) && !ecoute.on;
    els.hint.textContent = occupe ? T.playingHint : T.previewHint;
    if (!ecoute.on && els.points) Array.prototype.forEach.call(els.points.children, function (s) { s.classList.remove('on'); });
  }
  function afficherErreur() { if (els.hint) els.hint.textContent = t().loadError; }

  function choisirStyle(id) {
    reglages.style = trouveStyle(id).id; sauver();
    var st = style();
    if (hote) Array.prototype.forEach.call(hote.querySelectorAll('.bat-style'), function (b) { b.classList.toggle('on', b.dataset.id === reglages.style); });
    if (els.tempo) { ecoute.bpm = st.bpm; els.tempo.value = st.bpm; els.bpm.textContent = st.bpm + ' BPM'; }
    ecoute.step = 0; ecoute.mesure = 0;
    if (!actif()) { arreterEcoute(); annulerProgrammes(); }
    appliquerRythme();
    majTextes(); majBoutonEcoute();
    if (els.partie) els.partie.classList.toggle('bat-aucune', !actif());
    if (window.PratiqueControls && PratiqueControls.majStyle) PratiqueControls.majStyle();
  }

  // Allumage des images et des points de temps, calé sur l'horloge audio
  var fileCoups = [];
  onCoup = function (element, quand) { if (els.drums && hote && hote.offsetParent !== null) fileCoups.push({ e: element, quand: quand }); };
  function animer() {
    var c = ctxBus;
    if (c && els.drums) {
      while (fileCoups.length && fileCoups[0].quand <= c.currentTime) {
        var f = fileCoups.shift(), d = els.drums[f.e];
        if (d) { d.classList.add('frappe'); clearTimeout(d._t); d._t = setTimeout(function (x) { x.classList.remove('frappe'); }.bind(null, d), 90); }
      }
      if (fileCoups.length > 200) fileCoups.splice(0, fileCoups.length - 200);
      var cur = null;
      while (fileAffichage.length && fileAffichage[0].quand <= c.currentTime) cur = fileAffichage.shift();
      if (cur && els.points) Array.prototype.forEach.call(els.points.children, function (s, i) { s.classList.toggle('on', i === cur.temps); });
    }
    requestAnimationFrame(animer);
  }
  requestAnimationFrame(animer);


  // Retraduire si la langue change
  window.addEventListener('languageChanged', function () {
    if (hote) { arreterEcoute(); construireReglages(hote); }
    var lab = document.getElementById('batterieTabLabel'); if (lab) lab.textContent = t().tab;
  });

  // Préchargement discret des sons (après l'initialisation audio d'AMP)
  window.addEventListener('load', function () {
    var lab = document.getElementById('batterieTabLabel'); if (lab) lab.textContent = t().tab;
    if (actif()) setTimeout(function () { charger().catch(function () {}); }, 2500);
  });

  window.Batterie = {
    actif: actif,
    getStyle: function () { return reglages.style; },
    /** Styles pour le menu de la barre de pratique : id, nom, motif de grosse caisse (pictogramme). */
    getStyles: function () { return STYLES.map(function (st) { return { id: st.id, nom: t().st[st.id], picto: picto(st) }; }); },
    choisirStyle: choisirStyle,
    /** Rythme des accords donné par le style (null pour « Sans batterie »). */
    rythmeDuStyle: rythmeDuStyle,
    surCoup: surCoup,
    surDepart: surDepart,
    surArret: surArret,
    setMaster: setMaster,
    getMaster: function () { return reglages.master; },
    construireReglages: construireReglages,
    arreterEcoute: arreterEcoute,
    majBoutonEcoute: majBoutonEcoute,
    texte: function (cle) { return t()[cle]; },
    charger: charger,
    // pour les tests
    _styles: STYLES, _reglages: reglages
  };
})();
