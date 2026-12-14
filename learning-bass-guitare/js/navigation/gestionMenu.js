
function Menu() { };

Menu.pageCourante = "seq_sec"; //"exoArpege_sec";

Menu.init = function () {
    return;

};
Menu.affExoArpege = function () {

    Ihm_Manche.razNomNote();
    //

    document.querySelector("#totale_div").style.top = "20px";
    Ihm_Manche.modeDetailAccHide();
    // Ihm_PianoAcc_Bouton.pianoLeftBoxShow()
    // Suppression des styles dynamiques - laisser le CSS gérer le positionnement
    // document.querySelector("#affGrosseNotejouee_sec").style.top = "-83px";
    // document.querySelector("#affGrosseNotejouee_sec").style.right = "225px";

    // document.querySelector("#exoArpege_sec").style.display = "none";
}

Menu.cacheExoArpege = function () {
    //
}

//
Menu.affSeq = function () {

    JoueExo.stop();

    document.querySelector("#totale_div").style.top = "-15px";
    // Suppression des styles dynamiques - laisser le CSS gérer le positionnement
    // document.querySelector("#affGrosseNotejouee_sec").style.top = "-47px";
    // document.querySelector("#affGrosseNotejouee_sec").style.right = "225px";
    Ihm_PianoAcc_Bouton.pianoLeftBoxShow()
    //
    Partoche.affPartoche();
    // Ihm_Manche.modeDetailAccShow();
    // document.querySelector("#exoArpege_sec").style.display = "none";
}
Menu.cacheSequenceur = function () {
    Partoche.cachePartoche();
}

/**
 * MAJ de l'affichage
 */
Menu.update = function () {
    // on désactive le bouton du menu/
    const menuButton = document.querySelector("#menu a");
    if (menuButton) {
        menuButton.classList.remove("actif");
    }

    // le nom de la section à afficher

    // on cache TOUTES les <section>
    const cadreRef = document.querySelector(".cadreRef");
    if (cadreRef) {
        cadreRef.style.display = 'none';
    }

    document.querySelectorAll("[class^='pour_']").forEach(el => {
        el.style.display = "none";
    });

    const targetSection = document.querySelector(".pour_" + Menu.pageCourante);
    if (targetSection) {
        targetSection.style.display = 'block';
    }

    Manche.cercleAccStyleDefaut_all();
}

function colorHSL(v, max, sat, lum, a, comp) {
    // v = v || Math.random() * 360;
    max = max || 360;
    sat = sat || 60;
    lum = lum || 61;
    a = a || 1;

    var c = Math.round((v / max) * 359) % 360;
    var c2 = (c + 180) % 360;
    //LogManager.debug("c et comp (+bool): " + c + " " + c2 + " b = " + comp);

    c = comp ? c2 : c;

    return "hsla(" + c + ", " + sat + "%, " + lum + "%, " + a + ")";
}


