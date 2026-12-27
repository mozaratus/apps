
function Menu() { };

Menu.pageCourante = "seq_sec";

Menu.init = function () {
    return;

};
Menu.affExoArpege = function () {

    Ihm_Manche.razNomNote();
    //

    document.querySelector("#totale_div").style.top = "20px";
    Ihm_Manche.modeDetailAccHide();
    // Suppression des styles dynamiques - laisser le CSS gérer le positionnement

}

Menu.cacheExoArpege = function () {
    //
}

//
Menu.affSeq = function () {

    JoueExo.stop();

    document.querySelector("#totale_div").style.top = "-15px";
    // Suppression des styles dynamiques - laisser le CSS gérer le positionnement
    Ihm_PianoAcc_Bouton.pianoLeftBoxShow()
    //
    Partoche.affPartoche();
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
    max = max || 360;
    sat = sat || 60;
    lum = lum || 61;
    a = a || 1;

    var c = Math.round((v / max) * 359) % 360;
    var c2 = (c + 180) % 360;

    c = comp ? c2 : c;

    return "hsla(" + c + ", " + sat + "%, " + lum + "%, " + a + ")";
}


