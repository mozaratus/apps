/**
 * decompte.js
 * 
 * Ce module gère l'affichage du décompte avant le début de la lecture
 * d'une partition. Il affiche une séquence de chiffres (4,3,2,1) avec
 * des animations de taille et d'opacité.
 * 
 * Variables globales principales :
 * - pos : Position actuelle dans le décompte
 * 
 * Fonctions principales :
 * 
 * Decompte.init()
 * - Appelé par : Démarrage du décompte
 * - Fonction : Initialise le décompte
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * Decompte.go()
 * - Appelé par : Timer du décompte
 * - Fonction : Avance le décompte d'une position
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * Decompte.start()
 * - Appelé par : Decompte.go()
 * - Fonction : Démarre l'animation du chiffre courant
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * Decompte.stop()
 * - Appelé par : Decompte.go()
 * - Fonction : Arrête le décompte et réinitialise l'affichage
 * - Paramètres : Aucun
 * - Retour : Aucun
 */

/**
 * Lié à la fenêtre modalDecompte4
 */
function Decompte() {}

Decompte.pos = 0;

Decompte.init = function() {
    Decompte.pos = 0;
    Decompte._lastGo = 0; // permettre au 1er tick de s'afficher immédiatement
}

/**
 * Affiche le décompte suivant 4,3,2,1... à chaque appel
 */
Decompte.go = function() {
    if (Decompte.pos === 1000) return;
    Decompte.pos++;

    // raz (on laisse l'overlay gérer l'affichage, mais on nettoie les états inline legacy)
    document.querySelectorAll(".modalDecompte4 span[class^='sp'] span").forEach(function(elem) {
        elem.style.display = "none";
        elem.style.fontSize = "100px";
        elem.style.opacity = "1";
    });
    // 
    if (Decompte.pos > 4) {
        Decompte.stop();
    } else {
        Decompte.start();
    }
}

/**
 * Les chiffres sont gros et passent à petit à la fin du timer
 */
Decompte.start = function() {
    var modal = document.querySelector(".modalDecompte4");
    if (modal) modal.style.display = "block";

    // Affichage via le composant réutilisable (animation "pop" + traînée)
    if (window.CountdownOverlay) {
        if (!Decompte._overlay) {
            Decompte._overlay = new window.CountdownOverlay({ container: '.modalDecompte4' });
        }
        Decompte._overlay.show(Decompte.pos);
        return;
    }

    // Fallback legacy (sans overlay)
    var spStyle = document.querySelector(".modalDecompte4 .sp" + Decompte.pos).style;
    spStyle.display = "block";

    var spStyleNum = document.querySelector(".modalDecompte4 .sp" + Decompte.pos + " span").style;
    spStyleNum.display = "block";

    window.setTimeout(() => {
        spStyleNum.fontSize = "10px";
        spStyleNum.opacity = "0.1";
    }, Ihm_exo.delayBPM / 2);
}

/**
 * On cache tout et remet les chiffres en gros, pret à repartir...
 */
Decompte.stop = function() {
    if (Decompte._overlay) {
        Decompte._overlay.hide();
    } else {
        var modal = document.querySelector(".modalDecompte4");
        if (modal) modal.style.display = "none";
    }

    // Nettoyage visuel (au cas où)
    document.querySelectorAll(".modalDecompte4 span[class^='sp']").forEach(function(elem) {
        elem.style.display = "none";
    });
    document.querySelectorAll(".modalDecompte4 span[class^='sp'] span").forEach(function(elem) {
        elem.style.fontSize = "160px";
        elem.style.opacity = "1";
        elem.style.display = "none";
    });
    // Remettre le sp1 prêt (compat)
    var sp1 = document.querySelector(".modalDecompte4 .sp1");
    if (sp1) sp1.style.display = "block";

    // 1000 indique la fin...
    Decompte.pos = 1000;
}