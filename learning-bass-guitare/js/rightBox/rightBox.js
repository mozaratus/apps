// Force le masquage total de la rightBox (display: none)
RightBox.forceHide = function () {
    var rido = document.getElementById('ridoRightBox');
    if (rido) {
        rido.style.display = "none";
    }
}
function RightBox() { }

var choixInstru_o = {
    "choixIns_B4": "Basse 4 Cordes",
    "choixIns_B5": "Basse 5 Cordes",
    "choixIns_B6": "Basse 6 Cordes",
    "choixIns_G": "Guitare",
    "choixIns_V": "Violon",
    "choixIns_Bj": "Banjo"
};

//
RightBox.rightBoxCreateBool = false;
//
RightBox.ridoVisuBool = false;
RightBox.visuActive = '';
RightBox.premierPassage = true;
RightBox.winActif = "";

var tailleIcone = 32;
RightBox.btnReglage = null;
RightBox.btnAudio = null;
RightBox.btnDebgg = null;
RightBox.topBoxMax = 290;
RightBox.topBoxMin = 54;
RightBox.ridoRightBoxStyle = {}
RightBox.statusRightBox = {}
// margeIcone = marge RightBox
var margeIcone = 10 // 2 * 5
/**
 * Crée les <div> html : 
 * la colonne à droite...
 */

RightBox.creeHTML = function () {
    var html = '';
    html += '<div id="introChoix">';
    html += '<div class="instrument">';
    html += '    <div class="unSelectCase" id="choixIns_B4"';
    html += '>';
    html += '        <img src="img/accueil/Basse4Cordes.png" alt="" />';
    html += '        <!-- <span>Basse 4 Cordes</span> -->';
    html += '    </div>';

    html += '    <div class="unSelectCase" id="choixIns_B5"';
    html += '>';
    html += '        <img src="img/accueil/Basse5Cordes.png" alt="" />';
    html += '        <!-- <span>Basse 5 Cordes</span> -->';
    html += '    </div>';
    html += '    <div class="unSelectCase" id="choixIns_B6"';
    html += '>';
    html += '        <img src="img/accueil/basse6Cordes.png" alt="" />';
    html += '        <!-- <span>Basse 6 Cordes</span> -->';
    html += '    </div>';
    html += '    <!-- <hr /> -->';
    html += '    <div class="unSelectCase" id="choixIns_Bj"';
    html += '>';
    html += '        <img src="img/accueil/banjo.png" alt="" />';
    html += '        <!-- <span>Banjo</span> -->';
    html += '    </div>';

    html += '    <div class="unSelectCase" id="choixIns_G" ';
    html += '>';
    html += '        <img src="img/accueil/guitare.png" alt="" />';
    html += '        <!-- <span>Guitare</span> -->';
    html += '    </div>';
    html += '    <div class="unSelectCase" id="choixIns_V" ';
    html += '>';
    html += '        <img src="img/accueil/violon.png" alt="" />';
    html += '        <!-- <span>Violon</span> -->';
    html += '    </div>';
    html += '    <hr />';
    html += '    <div class="gaucheDroite">';
    html += '        <div class="unSelectCase" id="choixGD_Gauche"';
    html += '>';
    html += '            <img src="img/icone/gaucherBassisteIco.svg" />';
    html += '            <!-- <span>&#9756;</span>Gaucher -->';
    html += '        </div>';
    html += '        <div class="unSelectCase" id="choixGD_Droite"';
    html += '>';
    html += '            <img src="img/icone/droitierBassisteIco.svg" />';
    html += '            <!-- <span>&#9758;</span>Droitier -->';
    html += '        </div>';
    html += '    </div>';

    html += '    <div id="hautBas_div">';
    html += '        <div class="" id="choix_hautBas_div_B"';
    html += '>';
    html += '            <span><img src="img/icone/choix_Bas.svg"></span>';
    html += '        </div>';
    html += '        <div class="" id="choix_hautBas_div_H"';
    html += '>';
    html += '            <span><img src="img/icone/choix_Haut.svg"></span>';
    html += '        </div>';
    html += '    </div>';
    html += '</div>';
    html += '</div>';


    html += '<section id="paramSet_sec">';
    html += '<div>';
    html += '    <label>&#128264; &#127928;</label> <!-- audio / guitare -->';
    html += '    <input type="range" min="1" max="100" value="50" id="range_BassVol"';
    html += '    />';
    html += '    <span>50%</span>';
    html += '</div>';

    html += '<div>';
    html += '    <label>&#128264; &#127929;</label><!-- MIDI -->';
    html += '    <input type="range" min="1" max="100" value="1" id="range_midiVol"';
    html += '    />';
    html += '    <span>1%</span>';
    html += '</div>';

    html += '<div>';
    html += '    <label>&#128264; &#9202;</label><!-- Métronome -->';
    html += '    <input type="range" min="1" max="100" value="10" id="range_metronomeVol"';
    html += '    />';
    html += '    <span>10%</span>';
    html += '</div>';
    html += '<hr />';
    html += '<div>';
    html += '    <label>&#127928; &#127908;</label>';
    html += '    <input type="range" min="1" max="100" value="30" id="range_microVol"';
    html += '    />';
    html += '    <span>30%</span>';
    html += '</div>';

    html += '</section>';

    // **** // ADD
    RightBox.statusRightBox = document.querySelector("#statusRightBox");
    RightBox.statusRightBox.innerHTML = html;
    RightBox.ridoRightBoxStyle = document.querySelector("#ridoRightBox").style;



    // on retarde les event...
    // ----------------------- Event click choix Instru...
    window.setTimeout(() => {
        RightBox.lesEvents();
    }, 500);
}

RightBox.init = function () {
    LogManager.debug("\nRightBox.init");
    RightBox.creeHTML();

    // var encoursAffNoteJoue_b = false;
    document.querySelector(".btn.reglage").addEventListener("click", function () {
        event.stopPropagation();
        RightBox.fermeOuvreRido('reglage');
    });
    document.querySelector(".btn.audio").addEventListener("click", function () {
        event.stopPropagation();
        RightBox.fermeOuvreRido('audio');
    });
    document.querySelector(".btn.diapa").addEventListener("click", function () {
        event.stopPropagation();
        RightBox.fermeOuvreRido('diapa');
    });

    // Multi Event
    function addListenerMulti(el, s, fn) {
        s.split(' ').forEach(e => el.addEventListener(e, fn, false));
    }

    addListenerMulti(
        document.querySelector("#range_midiVol"),
        'change mousemove onkeydown',
        function () {
            var v = 1 * this.value;
            AMP.volumeMidi = v / 10;
            // LogManager.debug("AMP.volumeMidi : " + AMP.volumeMidi);
            this.nextSibling.nextSibling.innerHTML = v + "%";
        }
    );
    // Volumie MIDI (piano)

    // $('#range_midiVol').on('change mousemove onkeydown', function () {
    //     var v = 1 * $(this).val();
    //     AMP.volumeMidi = v / 10;
    //     // LogManager.debug("AMP.volumeMidi : " + AMP.volumeMidi);
    //     $(this).next().html(v + "%");
    // });

    addListenerMulti(
        document.querySelector("#range_BassVol"),
        'change mousemove onkeydown',
        function () {
            var v = 1 * this.value;
            // LogManager.debug("BASS : %o", this.value);
            // LogManager.debug(" v " + v);
            AudioIN.volumeOut = v / 10;
            this.nextSibling.nextSibling.innerHTML = v + "%";
            // LogManager.debug("next : %o", this.nextSibling.nextSibling);
        }
    );

    // $('#range_BassVol').on('change mousemove onkeydown', function () {
    //     var v = 1 * $(this).val();
    //     AudioIN.volumeOut = v / 10; //Math.round(v / 10);
    //     // LogManager.debug("AudioIN.volumeOut : " + AudioIN.volumeOut);
    //     $(this).next().html(v + "%");
    // });


    // Volumie Métronome
    // $('#range_metronomeVol').on('change mousemove onkeydown', function () {
    //     var v = 1 * $(this).val();
    //     try {
    //         AMP.volumeMetronome = v / 100;
    //     } catch (e) { }
    //     $(this).next().html(v + "%");
    // });
    addListenerMulti(
        document.querySelector("#range_metronomeVol"),
        'change mousemove onkeydown',
        function () {
            var v = 1 * this.value;
            AMP.volumeMetronome = v / 100;
            this.nextSibling.nextSibling.innerHTML = v + "%";
        }
    );

    // Volumie Microphone
    // $('#range_microVol').on('change mousemove onkeydown', function () {
    //     var v = 1 * $(this).val();
    //     try {
    //         AudioIN.volumeIn = v / 100;
    //         AudioIN.gain_node.gain.value = AudioIN.volumeIn;
    //     } catch (e) { }
    //     $(this).next().html(v + "%");
    // });
    addListenerMulti(
        document.querySelector("#range_microVol"),
        'change mousemove onkeydown',
        function () {
            var v = 1 * this.value;
            try {
                AudioIN.volumeIn = v / 100;
                AudioIN.gain_node.gain.value = AudioIN.volumeIn;
            } catch (e) { }
            this.nextSibling.nextSibling.innerHTML = v + "%";
        }
    );

    // Volumie Accord/Piano
    addListenerMulti(
        document.querySelector("#range_accordVol"),
        'change mousemove onkeydown',
        function () {
            var v = 1 * this.value;
            AMP.volumeMidi = v / 100;
            this.nextSibling.nextSibling.innerHTML = v + "%";
            
            // Jouer un son de test (accord Am) si TestAudio est disponible
            if (typeof TestAudio !== 'undefined' && TestAudio.playPiano && typeof AMP !== 'undefined' && AMP.instruPiano) {
                try {
                    const currentTime = AMP.actx ? AMP.actx.currentTime : 0;
                    const volumePercent = v / 100;
                    
                    // Accord Am : A(57), C(60), E(64)
                    const notes = [57, 60, 64];
                    
                    notes.forEach(note => {
                        if (typeof AMP.instruPiano.then === 'function') {
                            AMP.instruPiano.then(function (piano) {
                                piano.play(note, currentTime, { gain: volumePercent * 0.3 })
                                    .stop(currentTime + 0.8);
                            });
                        } else if (typeof AMP.instruPiano.play === 'function') {
                            AMP.instruPiano.play(note, currentTime, { gain: volumePercent * 0.3 })
                                .stop(currentTime + 0.8);
                        }
                    });
                } catch (error) {
                    console.log('🔧 Erreur lors du test audio accord:', error);
                }
            }
        }
    );
};



RightBox.rightBoxCreate = function () {
    RightBox.rightBoxCreateBool = true

    var visu = document.getElementById("statusRightBox");
    visu.scrollTop = visu.scrollHeight;
    //
    statusRightBox.style.marginLeft = 143 + "px"; //(tailleIcone + margeIcone) + "px";
    statusRightBox.style.width = 0; //(290 - tailleIcone) + "px";

    RightBox.btnReglage = document.querySelector(".btn.reglage");
    RightBox.btnAudio = document.querySelector(".btn.audio");
    RightBox.btnDiapa = document.querySelector(".btn.diapa");
    RightBox.diapa_div = document.querySelector("#diapa_div");
    //

};
RightBox.razShowBox = function (event) {
    console.log('🎛️ razShowBox appelé - événement:', event ? event.type : 'pas d\'événement');

    // Ne pas fermer si le clic est dans la fenêtre de réglages
    if (event && event.target) {
        const statusRightBox = document.querySelector("#statusRightBox");
        const ridoRightBox = document.querySelector("#ridoRightBox");
        
        if (statusRightBox && statusRightBox.contains(event.target)) {
            console.log('🎛️ Clic dans la fenêtre de réglages - ne pas fermer');
            return;
        }
        
        if (ridoRightBox && ridoRightBox.contains(event.target)) {
            console.log('🎛️ Clic dans RightBox - ne pas fermer');
            return;
        }
        
        console.log('🎛️ Clic à l\'extérieur - fermeture autorisée');
    }

    if (RightBox.ridoVisuBool) {
        console.log('🎛️ Fermeture de RightBox');
        RightBox.fermeOuvreRido("close");
        RightBox.removeListener();
    }
}
RightBox.addListener = function () {
    // Éviter d'ajouter plusieurs listeners
    if (RightBox.bodyListenerAdded) {
        console.log('🎛️ Listener de fermeture déjà ajouté');
        return;
    }
    
    // Ajouter un délai pour éviter la fermeture immédiate
    setTimeout(() => {
        console.log('🎛️ Ajout du listener de fermeture sur le body');
        document.querySelector("body").addEventListener("click", RightBox.razShowBox);
        RightBox.bodyListenerAdded = true;
    }, 500); // Augmenté à 500ms
}
RightBox.removeListener = function () {
    document.querySelector("body").removeEventListener("click", RightBox.razShowBox);
    RightBox.bodyListenerAdded = false;
    console.log('🎛️ Listener de fermeture supprimé');
}

/**
 * 
 */

RightBox.showBox = function () {

    window.setTimeout(() => {
        RightBox.ridoRightBoxStyle.opacity = 1;
    }, 400);
    RightBox.ridoRightBoxStyle.display = "block";
}
RightBox.hideBox = function () {
    // Masque complètement la rightBox pendant l'exercice
    RightBox.ridoRightBoxStyle.display = "none";
    RightBox.ridoRightBoxStyle.opacity = 0.2;
}
//
RightBox.fermeOuvreRido = function (qui) {
    console.log('🎛️ fermeOuvreRido appelé avec:', qui);

    // Éviter les appels multiples pour le même état
    if (RightBox.visuActive === qui && RightBox.ridoVisuBool) {
        console.log('🎛️ État déjà actif, ignoré');
        return;
    }

    RightBox.winActif = qui;
    RightBox.addListener();

    if (!RightBox.rightBoxCreateBool) {
        RightBox.rightBoxCreate();
    }

    if (qui === "close") {
        Diapa.stop();

        TestAudio.stop();
        Ihm_listeExo.divOpaque();
        Ihm_Manche.ptiMancheHide();
        //
        RightBox.ridoVisuBool = false;
    } else if (RightBox.visuActive === qui) {
        RightBox.ridoVisuBool = false;
    } else {
        if (!RightBox.ridoVisuBool) {
            RightBox.ridoVisuBool = true;
            Ihm_listeExo.divTransparent();
        }
    }

    switch (qui) {
        case "reglage":
            if (paramSet_sec) paramSet_sec.className = "paramset-hidden";
            if (introChoix) introChoix.className = "intro-visible";
            if (diapa_div) diapa_div.className = "diapa-hidden";

            if (RightBox.btnReglage) RightBox.btnReglage.className = "btn reglage active";
            if (RightBox.btnAudio) RightBox.btnAudio.className = "btn audio";
            if (RightBox.btnDiapa) RightBox.btnDiapa.className = "btn diapa";

            if (statusRightBox) statusRightBox.className = "status-reglage";
            break;
            
        case "audio":
        case "audioJack":
            if (paramSet_sec) paramSet_sec.className = "paramset-visible paramset-positioned";
            if (introChoix) introChoix.className = "intro-hidden";
            if (diapa_div) diapa_div.className = "diapa-hidden";

            if (RightBox.btnReglage) RightBox.btnReglage.className = "btn reglage";
            if (RightBox.btnAudio) RightBox.btnAudio.className = "btn audio active";
            if (RightBox.btnDiapa) RightBox.btnDiapa.className = "btn diapa";

            if (statusRightBox) statusRightBox.className = "status-audio";
            break;
            
        case "diapa":
            if (paramSet_sec) paramSet_sec.className = "paramset-hidden";
            if (introChoix) introChoix.className = "intro-hidden";
            if (diapa_div) diapa_div.className = "diapa-visible";

            if (RightBox.btnReglage) RightBox.btnReglage.className = "btn reglage";
            if (RightBox.btnAudio) RightBox.btnAudio.className = "btn audio";
            if (RightBox.btnDiapa) RightBox.btnDiapa.className = "btn diapa active";

            if (statusRightBox) statusRightBox.className = "status-diapa";
            break;
    }


    if (RightBox.ridoVisuBool) {
        // OUVRE
        Ihm_listeExo.divTransparent();

        // JoueExo.raz();
        // JoueExo.generationArray();
        // //
        // checkSuite();

        RightBox.statusRightBox.style.display = 'block';
        RightBox.visuActive = qui;
        // fleche manche
        Ihm_Manche.flc_ctx.clearRect(0, 0, Ihm_Manche.flc.width, Ihm_Manche.flc.height);
        // if (top_b) {
        document.querySelector('#ridoRightBox .poignee').style.left = "0px";

        // $("#ridoRightBox").css('height', 380 + 'px');

        // 210 à gérer selon la hauteur
        //$("#ridoRightBox").css('top', 0 + "px");
        RightBox.statusRightBox.style.width = 310 + 'px';
        RightBox.statusRightBox.style.opacity = 1;
        RightBox.statusRightBox.style.marginLeft = -10 + "px";
        RightBox.statusRightBox.style.marginTop = "-10px";

        //
        Diapa.stop();
        if (RightBox.visuActive === 'reglage') {
            Ihm_Manche.ptiMancheShow();
        } else {
            Ihm_Manche.ptiMancheHide();
        }
        if (RightBox.visuActive === 'diapa') {
            Diapa.init();
        }


    } else {
        // FERME
        Diapa.stop();
        Ihm_listeExo.divOpaque();
        Ihm_Manche.ptiMancheHide();

        window.setTimeout(() => {
            RightBox.statusRightBox.style.display = 'none';
        }, 1000);
        //
        cookiesFx();

        document.querySelector('#ridoRightBox .poignee').style.left = "0px";

        RightBox.visuActive = "";
        if (RightBox.btnReglage) RightBox.btnReglage.className = "btn reglage";
        if (RightBox.btnAudio) RightBox.btnAudio.className = "btn audio";
        if (RightBox.btnDiapa) RightBox.btnDiapa.className = "btn diapa";
        
        // Utiliser les classes CSS au lieu des styles inline
        if (RightBox.ridoRightBoxStyle) RightBox.ridoRightBoxStyle.className = "rido-closed";
        if (RightBox.statusRightBox) RightBox.statusRightBox.className = "status-closed";

    }


}

//-----------------------------------------------------------
// Les paramètres utilisateur
//


var choixInstruGD_o = {
    "choixGD_Gauche": "Gaucher",
    "choixGD_Droite": "Droitier"
};


var choixInstrument = null;
var choixGD = null;

RightBox.allumeCaseInstrument = function (div) {
    // $('div[id^="choixIns_"]').each(function () {
    //     $(this).removeClass('selectCase');
    //     $(this).addClass("unSelectCase");
    // });
    document.querySelectorAll('div[id^="choixIns_"]').forEach(element => {
        element.classList.remove('selectCase');
        element.classList.add("unSelectCase");
    });

    // on active celle du div cliqué.
    div.className = "selectCase";
    choixInstrument = div.id;
}

function choixInstru(div) {
    RightBox.allumeCaseInstrument(div);
    // on efface toutes les class
    checkSuite();
}

RightBox.choixGaucheDroite = function () {

    if (Manche.sens !== "left") {
        allumeCaseGaucheDroite(choixGD_Gauche);
    } else {
        allumeCaseGaucheDroite(choixGD_Droite);
    }
}

/**
 * Les deux boutons G / D
 * 
 * @param {balise} div 
 */
function allumeCaseGaucheDroite(div) {

    // $('div[id^="choixGD_"]').each(function () {
    //     $(this).removeClass('selectCase');
    //     $(this).addClass("unSelectCase");
    // });
    document.querySelectorAll('div[id^="choixGD_"]').forEach(element => {
        element.classList.remove('selectCase');
        element.classList.add("unSelectCase");
    });

    // on active celle du div cliqué.
    div.className = "selectCase";
    choixGD = div.id;
    if (choixGD === "choixGD_Gauche") {
        Manche.sens === 'left';
    } else {
        Manche.sens === 'right';
    }
}

/**
 * MAJ bouton choix G/D
 */
function updateChoixGD() {
    // $('div[id^="choixGD_"]').each(function () {
    //     $(this).removeClass('selectCase');
    //     $(this).addClass("unSelectCase");
    // });
    document.querySelectorAll('div[id^="choixGD_"]').forEach(element => {
        element.classList.remove('selectCase');
        element.classList.add("unSelectCase");
    });

    if (Manche.sens === 'left') {
        document.querySelector("#choixGD_Gauche").classList.add('selectCase');
    } else {
        document.querySelector("#choixGD_Droite").classList.add('selectCase');
    }
}


function choixInstruGD(div) {
    allumeCaseGaucheDroite(div);
    //
    JoueExo.raz();
    JoueExo.generationArray();
    //
    checkSuite();
}

function choixHautBas(leDiv, v) {
    leDiv.className = "selectCase";
    Ihm_ChIC.permuteHautBas(v);
    //
    JoueExo.raz();
    JoueExo.generationArray();
    //
    checkSuite();
}

/**
 * Style, class choix instrument
 * 
 * @param {balise} id : le bouton du choix de l'instrument 
 */
function updateChoixInstru(id) {
    document.querySelectorAll('div[id^="choixIns_"]').forEach(element => {
        element.classList.remove('selectCase');
        element.classList.add("unSelectCase");
    });

    // $('div[id^="choixIns_"]').each(function () {
    //     $(this).removeClass('selectCase');
    //     $(this).addClass("unSelectCase");
    // });

    document.querySelector("#" + Manche.nomInstrument).classList.add('selectCase');
}

function checkSuite() {

    if (!choixInstrument) {
        choixInstrument = Manche.nomInstrument;
        Ihm_ChIC.allumeCaseInstrument(choixInstrument);
    }

    if (!choixGD) {
        if (Manche.sens !== "left") {
            choixGD = "choixGD_Gaucher";
        } else {
            choixGD = "choixGD_Droitier";
        }
        Ihm_ChIC.allumeCaseGaucheDroite(choixGD);
    }

    // Haut Bas
    if (Manche.grosseCordeEnHaut_b) {
        Ihm_ChIC.allumeIhm_HautBas("haut");
    } else {
        Ihm_ChIC.allumeIhm_HautBas("bas");
    }


    if (choixInstrument && choixGD) {
        var instru = eval("choixInstru_o." + choixInstrument);
        var positionJoueur = eval("choixInstruGD_o." + choixGD);

        //
        if (positionJoueur === "Gaucher") {
            swapGaucherDroitier(true)
        } else {
            swapGaucherDroitier(false)
        }

        switch (instru) {
            case "Basse 4 Cordes":
                Ihm_ChIC.swap4_5C("choixIns_B4");
                break;
            case "Basse 5 Cordes":
                Ihm_ChIC.swap4_5C("choixIns_B5");
                break;
            case "Basse 6 Cordes":
                Ihm_ChIC.swap4_5C("choixIns_B6");
                break;
            case "Guitare":
                Ihm_ChIC.swap4_5C("choixIns_G");
                break;
            case "Violon":
                Ihm_ChIC.swap4_5C("choixIns_V");
                break;
            case "Banjo":
                Ihm_ChIC.swap4_5C("choixIns_Bj");
                break;
        }

        // 
        // CORRECTION : Utiliser updateMiniCadres() pour régénérer les données
        if (typeof Ihm_exo !== 'undefined' && typeof Ihm_exo.updateMiniCadres === 'function') {
            Ihm_exo.updateMiniCadres();
        } else {
            Ihm_exo.creeCanvas();
        }
        //
        // reDessineManche();
    }
}

RightBox.lesEvents = function () {
    document.querySelector("#choixIns_B4").addEventListener("click", function (event) {
        event.stopPropagation();
        choixInstru(this);
    });
    document.querySelector("#choixIns_B5").addEventListener("click", function (event) {
        event.stopPropagation();
        choixInstru(this);
    });
    document.querySelector("#choixIns_B6").addEventListener("click", function (event) {
        event.stopPropagation();
        choixInstru(this);
    });
    document.querySelector("#choixIns_G").addEventListener("click", function (event) {
        event.stopPropagation();
        choixInstru(this);
    });
    document.querySelector("#choixIns_V").addEventListener("click", function (event) {
        event.stopPropagation();
        choixInstru(this);
    });
    document.querySelector("#choixIns_Bj").addEventListener("click", function (event) {
        event.stopPropagation();
        choixInstru(this);
    });
    //
    document.querySelector("#choixGD_Gauche").addEventListener("click", function (event) {
        event.stopPropagation();
        choixInstruGD(this);
    });
    document.querySelector("#choixGD_Droite").addEventListener("click", function (event) {
        event.stopPropagation();
        choixInstruGD(this);
    });
    //
    document.querySelector("#choix_hautBas_div_B").addEventListener("click", function (event) {
        event.stopPropagation();
        choixHautBas(this, 'bas');
    });
    document.querySelector("#choix_hautBas_div_H").addEventListener("click", function (event) {
        event.stopPropagation();
        choixHautBas(this, 'haut');
    });

    //----------------------------- RANGE
    document.querySelector("#range_BassVol").addEventListener("click", function (event) {
        event.stopPropagation();
    });
    document.querySelector("#range_BassVol").addEventListener("mouseover", function (event) {
        TestAudio.playBass();
    });
    document.querySelector("#range_BassVol").addEventListener("mouseout", function (event) {
        TestAudio.stop();
    });
    //
    document.querySelector("#range_midiVol").addEventListener("click", function (event) {
        event.stopPropagation();
    });
    document.querySelector("#range_midiVol").addEventListener("mouseover", function (event) {
        TestAudio.playPiano();
    });
    document.querySelector("#range_midiVol").addEventListener("mouseout", function (event) {
        TestAudio.stop();
    });
    //
    document.querySelector("#range_metronomeVol").addEventListener("click", function (event) {
        event.stopPropagation();
    });
    document.querySelector("#range_metronomeVol").addEventListener("mouseover", function (event) {
        TestAudio.playMetro();
    });
    document.querySelector("#range_metronomeVol").addEventListener("mouseout", function (event) {
        TestAudio.stop();
    });
    //
    document.querySelector("#range_microVol").addEventListener("click", function (event) {
        event.stopPropagation();
    });
}