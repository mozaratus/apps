
function Ihm_score() { }

Ihm_score.leDiv = {};

Ihm_score.cadreCreeHTML = function (leDiv) {
    Ihm_score.leDiv = leDiv;
    html = "";
    html += "<div class='scoreJoueur noteRepeate2_fnd'>"
        + "   <label class='on'>&#10003 </label>: "
        + "   <span class='notesBJ'>" + JoueExo.notesBienJouees + "</span> / "
        + "   <span class='notesTAJ'>" + JoueExo.totalNotesAJouer + "</span>"
        + "<br />"
        + "   <label class='off'>&#10007 </label>: "
        + "   <span class='notesMalJ'>" + JoueExo.notesMalJouees + "</span> / "
        + "   <span class='notesTAJ'>" + JoueExo.totalNotesAJouer + "</span>"
        + "</div>";

    leDiv.innerHTML = html;
    //
    Ihm_score.noteBJ_spn = document.querySelector('.scoreJoueur .notesBJ');
    Ihm_score.noteMal_spn = document.querySelector('.scoreJoueur .notesMalJ');
    Ihm_score.notesTAJ_spn_arr = document.querySelectorAll('.scoreJoueur .notesTAJ');
}

/**
 * 
 */
Ihm_score.cadreAffichage = function () {
    // JoueExo.razValideInvalide();

    //    JoueExo.totalNotesAJouer = JoueExo.exoAccENCours_arr[JoueExo.numExo].length * JoueExo.nbRepeat;
    // LogManager.debug("JoueExo.nbRepeat : " + JoueExo.nbRepeat);

    Ihm_score.unpdateTotalAJ();
    Ihm_score.updateScore();
    //
    Ihm_score.unpdateTotalAJ();
}

/**
 *  Mise à jour de l'affichage du score (bien joué/ mal joué)
 */
Ihm_score.updateAffScore = function () {
    Ihm_score.noteBJ_spn.innerHTML = JoueExo.notesBienJouees;
    Ihm_score.noteMal_spn.innerHTML = JoueExo.notesMalJouees;
}

/**
 *  Mise à jour de l'affichage du score (bien joué/ mal joué)
 *  ET affichage dans la fenêtre modal.
 */
Ihm_score.updateScore = function () {
    // CORRECTION : Utiliser la variable unique totalCoupExo pour l'affichage
    const notesBienJouees = JoueExo.notesBienJouees || 0;
    const notesMalJouees = JoueExo.notesMalJouees || 0;
    const totalCoupExo = JoueExo.totalCoupExo || JoueExo.totalNotesAJouer || 0;
    const totalAffiche = Math.max(totalCoupExo, notesBienJouees + notesMalJouees);
    
    console.log('📊 Affichage score avec total:', totalAffiche, 'coups');

    Ihm_score.noteBJ_spn.innerHTML = notesBienJouees;
    Ihm_score.noteMal_spn.innerHTML = notesMalJouees;
    //
    var html = "<div class='result-item result-correct'>"
        + "<span class='result-symbol' aria-hidden='true'>&#10003;</span>"
        + "<span class='notesBJ'>" + notesBienJouees + "</span>"
        + "<span class='result-divider'>/</span>"
        + "<span class='notesTAJ'>" + totalAffiche + "</span>"
        + "</div>"
        + "<div class='result-item result-incorrect'>"
        + "<span class='result-symbol' aria-hidden='true'>&#10007;</span>"
        + "<span class='notesMalJ'>" + notesMalJouees + "</span>"
        + "<span class='result-divider'>/</span>"
        + "<span class='notesTAJ'>" + totalAffiche + "</span>"
        + "</div>";

    var resEl = document.querySelector(".modalWin_div .result");
    if (resEl) {
        resEl.innerHTML = html;
    }
}

Ihm_score.unpdateTotalAJ = function () {
    // CORRECTION : Utiliser la variable unique totalCoupExo
    const totalCoupExo = JoueExo.totalCoupExo || JoueExo.totalNotesAJouer || 0;
    Ihm_score.notesTAJ_spn_arr.forEach(element => {
        element.innerHTML = "" + totalCoupExo;
    });
}
Ihm_score.raz = function () {
    JoueExo.notesBienJouees = 0;
    JoueExo.notesMalJouees = 0;
    Ihm_score.noteBJ_spn.innerHTML = JoueExo.notesBienJouees;
    Ihm_score.noteMal_spn.innerHTML = JoueExo.notesMalJouees;
}

Ihm_score.show = function () {
    Ihm_score.raz();
    // Suppression du style dynamique - laisser le CSS gérer l'affichage
    // Ihm_score.leDiv.style.display = "block";
    Ihm_score.updateScore();
}

Ihm_score.hide = function () {
    // Suppression du style dynamique - utiliser les classes CSS pour masquer
    // Ihm_score.leDiv.style.display = "none";
    Ihm_score.leDiv.classList.add('hidden');
}