/**
 * Ihm_Piano.js : clavier de piano affiché à la place du manche.
 *
 * Actif quand l'instrument choisi est « Piano » (Manche.nomInstrument === "choixIns_P").
 * - Accord en cours : la touche s'allume, couleur selon la position dans l'accord
 *   (1 rouge, 3 bleu, 5 vert, 7 jaune, autres violet). Le bas de la touche garde
 *   sa couleur naturelle et porte le nom de la note.
 * - Tonalité : les touches de la gamme restent claires, les autres sont éteintes.
 *   Sans tonalité fiable (grille de blues), le clavier garde ses couleurs normales.
 *
 * Le manche reste construit, mais caché (css/piano.css) : le reste de l'app
 * continue de s'en servir sans modification.
 */
function Ihm_Piano() { }

Ihm_Piano.NOIRES = [1, 3, 6, 8, 10];

Ihm_Piano.actif = function () {
  return typeof Manche !== 'undefined' && Manche.nomInstrument === 'choixIns_P';
};

/** Cache le manche (piano) ou le montre (autres instruments), et trie les options de pratique. */
Ihm_Piano.majClasse = function () {
  document.body.classList.toggle('instru-piano', Ihm_Piano.actif());
  document.body.classList.toggle('instru-guitare', Manche.nomInstrument === 'choixIns_G');
  // sons de la guitare d'accompagnement, prêts avant la lecture
  if (Ihm_Piano.actif() && AMP.actx) AMP.ensureGuitare();
};

/** 2 octaves en portrait, 3 en paysage, 4 sur tablette. */
Ihm_Piano.nbOctaves = function (largeur) {
  return largeur < 480 ? 2 : largeur < 900 ? 3 : 4;
};

/** Notes de la tonalité, ou null si elle n'a pas de sens (étiquette masquée : blues...). */
Ihm_Piano.notesGamme = function () {
  var etiquette = document.getElementById('tonalite');
  if (!etiquette || etiquette.style.visibility === 'hidden') return null;
  var gamme = Manche.lesGammes[Partoche.nbDieze];
  return gamme ? gamme.notes_arr : null;
};

/** Cale le clavier sur la largeur de la partition, sans toucher le bouton Réglages. */
Ihm_Piano.place = function (clavier) {
  var manche = document.getElementById('manche_sec').getBoundingClientRect();
  var partition = document.getElementById('seq_sec').getBoundingClientRect();
  if (!partition.width) return 0;
  var reglages = document.getElementById('settingsButton');
  var libre = reglages ? manche.top - reglages.getBoundingClientRect().bottom - 5 : 0;
  // le clavier profite de la place des numéros de cases, absents ici
  var haut = Math.max(0, Math.min(16, libre));
  clavier.style.left = (partition.left - manche.left) + 'px';
  clavier.style.top = -haut + 'px';
  clavier.style.width = partition.width + 'px';
  clavier.style.height = (manche.height + haut) + 'px';
  return partition.width;
};

/** Dessine (ou redessine) le clavier pour l'accord et la tonalité en cours. */
Ihm_Piano.dessine = function () {
  Ihm_Piano.majClasse();
  var clavier = document.getElementById('piano_sec');
  if (!Ihm_Piano.actif() || !clavier) return;

  var largeur = Ihm_Piano.place(clavier);
  if (!largeur) return;

  var octaves = Ihm_Piano.nbOctaves(largeur);
  if (clavier.childElementCount !== octaves * 12) Ihm_Piano.creeTouches(clavier, octaves);

  var type = Partoche.typeAcc_arr[Partoche.numModeSelect];
  var gamme = Ihm_Piano.notesGamme();
  var nomsAccord = Notation.accord(Manche.noteSelect, type);
  clavier.classList.toggle('sans-tonalite', !gamme);

  Array.prototype.forEach.call(clavier.children, function (touche, k) {
    var note = Manche.nomNotesDiese_arr[k % 12];
    var rang = Manche.accTrsp.indexOf(note);
    var degre = rang >= 0 && type ? type.interv_arr[rang] : null;
    var dansGamme = !!gamme && gamme.indexOf(note) >= 0;

    touche.classList.toggle('accord', degre !== null);
    touche.classList.toggle('gamme', dansGamme);
    if (degre !== null) touche.dataset.degre = degre;
    else delete touche.dataset.degre;

    var nom = (degre !== null && nomsAccord[rang]) || Notation.note(note);
    touche.children[0].textContent = degre !== null ? degre : '';
    touche.children[1].textContent = degre !== null || dansGamme ? nom : '';
    touche.setAttribute('aria-label', nom + (degre !== null ? ' (' + degre + ')' : ''));
  });
};

Ihm_Piano.creeTouches = function (clavier, octaves) {
  var largeurBlanche = 100 / (7 * octaves);
  var largeurNoire = largeurBlanche * 0.66;
  var blanches = 0;
  clavier.textContent = '';
  for (var k = 0; k < 12 * octaves; k++) {
    var noire = Ihm_Piano.NOIRES.indexOf(k % 12) >= 0;
    var touche = document.createElement('button');
    touche.type = 'button';
    touche.className = 'touche ' + (noire ? 'noire' : 'blanche');
    touche.dataset.k = k;
    touche.style.left = (blanches * largeurBlanche - (noire ? largeurNoire / 2 : 0)) + '%';
    touche.style.width = (noire ? largeurNoire : largeurBlanche) + '%';
    touche.innerHTML = "<span class='degre'></span><span class='nom'></span>";
    clavier.appendChild(touche);
    if (!noire) blanches++;
  }
};

/** Joue la touche au piano, à la même octave que les accords. */
Ihm_Piano.joue = function (touche) {
  AMP.joueUnePianoTouche(Number(touche.dataset.k));
  touche.classList.add('enfoncee');
  window.setTimeout(function () { touche.classList.remove('enfoncee'); }, 220);
};

/** Bouton Tonalité : entoure (ou non) les touches de la gamme. */
Ihm_Piano.montreGamme = function (oui) {
  var clavier = document.getElementById('piano_sec');
  if (clavier) clavier.classList.toggle('montre-gamme', oui);
};

document.addEventListener('DOMContentLoaded', function () {
  var clavier = document.getElementById('piano_sec');
  if (!clavier) return;
  clavier.addEventListener('pointerdown', function (e) {
    var touche = e.target.closest('.touche');
    if (touche) Ihm_Piano.joue(touche);
  });
  // au clavier de l'ordinateur ou avec un lecteur d'écran (pas de pointeur)
  clavier.addEventListener('click', function (e) {
    var touche = e.target.closest('.touche');
    if (touche && e.detail === 0) Ihm_Piano.joue(touche);
  });
});
