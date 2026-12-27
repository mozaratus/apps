//var ihm_audioIn_o = null;
window.onTest_b = false;

window.onload = init_IHM;

let mancheResizeTimeout = null;
function planifieRedessinerManche() {
    clearTimeout(mancheResizeTimeout);
    mancheResizeTimeout = setTimeout(reDessineMancheResize, 300);
}

window.addEventListener('resize', planifieRedessinerManche);
window.addEventListener('orientationchange', planifieRedessinerManche);

// function supportsAudioType(type) {
//     let audio;

//     // Allow user to create shortcuts, i.e. just "mp3"
//     let formats = {
//         mp3: 'audio/mpeg',
//         mp4: 'audio/mp4',
//         ogg: 'audio/ogg',
//     };

//     if (!audio) {
//         audio = document.createElement('audio')
//     }

//     return audio.canPlayType(formats[type] || type);
// }
// LogManager.debug("MP4 " + supportsAudioType('mp4'));
// LogManager.debug("MP3 " + supportsAudioType('mp3'));
// LogManager.debug("OGG " + supportsAudioType('ogg'));

// var aAa = document.createElement('audio');
// return !!(aAa.canPlayType && aAa.canPlayType('audio/mpeg;').replace(/no/, ''));

window.addEventListener('keydown', (event) => {
    const nomTouche = event.key;

    switch (nomTouche) {
        case 'Control':
            return;
            break;
        case 'j':
        case 'J':
            AudioIN.onOff();
            break;
        case ' ':
            Ihm_glob.playClick();
            break;
        case 'Backspace':
        case 'Escape':
            Ihm_listeExo.affDiv();
            break;
    }

    // if (nomTouche === 'p' || nomTouche === 'P') {
    //     document.querySelector('#piano_img').click();
    // }


    // if (event.ctrlKey) {
    //     // Même si event.key n'est pas 'Control' (par ex., 'a' is pressed),
    //     // event.ctrlKey peut être true si la touche Ctrl est pressée dans le même temps.
    //     //alert(`Combinaison de ctrlKey + ${nomTouche}`);
    // } else {
    //     //alert(`Touche pressée ${nomTouche}`);
    // }
}, false);



/* window.onwheel 
var scale = 0, posX = 0, posY = 0;

window.onwheel = function (e) {
    // e.preventDefault();
    if (e.deltaY % 1 !== 0) {
        //  e.preventDefault();

    }

    if (e.ctrlKey) {
        //        e.preventDefault();
        // scale augmente si on rapproche les doigts
        scale = (e.deltaY).toFixed(2);
        posX = e.deltaX * 2;
        posY = e.deltaY * 2;
    }

    LogManager.debug("scale : " + scale + " PosX : " + posX);
};
*/

//-----------------------------------------------------
// INIT de l'appli
//-----------------------------------------------------

function init_IHM() {
    // Cette fonction est maintenant gérée par AppInitializer
    // Garder pour compatibilité mais ne rien faire
    console.log('ℹ️ init_IHM() appelé - maintenant géré par AppInitializer');
    
    // Ne plus masquer la splash screen ici
    // Elle sera masquée par AppInitializer à la fin de l'initialisation
} // fin init


var waitDeja_b = false;
async function waitUneSecondePlayStop() {
    waitDeja_b = true;
    await onPatiente1s();

    //if (Partoche.msDownRangeSpeed_b) {
    AMP.stopPartoche();
    AMP.playPartoche();
    //}
    waitDeja_b = false;
}
function onPatiente1s() {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve(true);
        }, 1000);
    });
}

/*
// fonction qui retourne une Promise, après l'éxécution d'une tempos de 2s.
function resolveAfter2Seconds(x) {
    document.querySelector('#yop').innerHTML = "X = ";
    return new Promise(resolve => {
        setTimeout(() => {
            resolve(x);
        }, 2000);
    });
}

// la fonction f1 est Asynchrone, et contient await, qui va permettre
// d'attendre que la fonction resolveAfter2Seconds aie fait son boulot.
async function f1() {
    var x = await resolveAfter2Seconds(10);
    document.querySelector('#yop').innerHTML = "X = " + x; // 10
}
*/

function reDessineMancheResize() {
    // Utiliser la nouvelle fonction de gestion du redimensionnement
    if (typeof Ihm_Manche !== 'undefined' && Ihm_Manche.handleResize) {
        Ihm_Manche.handleResize();
    } else {
        // Fallback vers l'ancienne méthode
        Ihm_Manche.initWidth();
        reDessineManche();
    }
}
/**
 * 
 * cas : pour IhmRightBox(0) ou défaut(1) ?
 */
function reDessineManche() { //cas) {
    if (JoueExo._recupInProgress) {
        console.log('[PERF][redraw] Skipping redraw - recupBaseExoSmart in progress');
        return;
    }
    
    try {
        console.log('🎸 reDessineManche() appelé');
        
        // Vérifier que les objets nécessaires sont disponibles
        if (typeof Ihm_Manche === 'undefined') {
            console.error('❌ Ihm_Manche non disponible');
            return;
        }
        if (typeof Manche === 'undefined') {
            console.error('❌ Manche non disponible');
            return;
        }
        if (typeof Ihm_ChIC === 'undefined') {
            console.error('❌ Ihm_ChIC non disponible');
            return;
        }
        
        // Réinitialiser les éléments du manche (nécessaire pour divCercle)
        Ihm_Manche.init();
        console.log('✅ Ihm_Manche.init() terminé');
        
        Ihm_ChIC.swap4_5C(Manche.nomInstrument);
        console.log('✅ Ihm_ChIC.swap4_5C() terminé');

        // Redessiner la géométrie du manche (frettes, cordes, diamants) avec la
        // largeur courante. Indispensable après un changement d'orientation :
        // la largeur du conteneur change, mais les positions des frettes sont
        // des valeurs absolues calculées au dessin précédent.
        Ihm_Manche.dessinFrettes();
        Ihm_Manche.dessinCordes();
        console.log('✅ Frettes et cordes redessinées');

        // Afficher l'accord en se basant sur l'exercice courant si on est en page exo
        // Garder l'affichage si le mode pratique est actif (géré par JouePratique)
        if (typeof JouePratique !== 'undefined' && JouePratique.isPratiqueActive) {
            console.log('[ACCORD][redraw] Mode pratique actif, on ne modifie pas l\'accord affiché');
        } else if (Menu.pageCourante === 'exoArpege_sec' && typeof JoueExo !== 'undefined' && JoueExo.exoS && JoueExo.exoS[JoueExo.numExo]) {
            try {
                const exo = JoueExo.exoS[JoueExo.numExo];
                // Source canonique: la première note de l'exercice
                const fundamental = exo.notes_arr[0].replace(/\d+/, '');
                const modeName = (exo && exo.nom) ? exo.nom : 'Maj';
                
                console.log('[ACCORD][DEBUG] exo.numExo:', JoueExo.numExo);
                console.log('[ACCORD][DEBUG] exoSClone notes:', JoueExo.exoSClone?.[JoueExo.numExo]?.notes_arr);
                console.log('[ACCORD][DEBUG] exoS notes (modifiées):', exo?.notes_arr);
                console.log('[ACCORD][DEBUG] fundamental calculée:', fundamental);
                // Recherche dynamique du mode dans Partoche.typeAcc_arr
                let idx = 0;
                if (Array.isArray(Partoche.typeAcc_arr)) {
                    idx = Partoche.typeAcc_arr.findIndex(m => m && (m.mode === modeName || (modeName === 'M7' && m.mode === '7M') || (modeName === '7M' && m.mode === 'M7')));
                    if (idx < 0) idx = 0;
                }
                Partoche.numModeSelect = idx;
                console.log('[ACCORD][redraw] exo=', JoueExo.numExo, 'modeName=', modeName, 'idx=', idx, 'fundamental=', fundamental);
                if (fundamental && typeof Manche.afficheAccord === 'function' && Array.isArray(Partoche.typeAcc_arr)) {
                    console.log('[ACCORD][redraw] appelle Manche.afficheAccord avec', {fundamental, mode: Partoche.typeAcc_arr[idx]?.mode});
                    Manche.afficheAccord({
                        note: fundamental,
                        arr: exo.notes_arr.map(n => n.replace(/\d+/, '')), // Utiliser les vraies notes de l'exercice
                        mode: exo.nom
                    }, true); // forceNoTranspose = true pour les exercices
                }
            } catch(_e) { /* ne pas écraser l'accord si erreur */ }
        } else {
            if (!JoueExo || !JoueExo._recupInProgress) {
                // Si on est sur la page exercice, ne pas afficher l'accord (éviter le conflit)
                if (Menu.pageCourante === 'exoArpege_sec') {
                    console.log('[ACCORD][redraw] Accord non affiché ici - déjà géré par l\'affichage d\'exercice');
                } else {
                    // Accord déjà affiché par l'exercice, pas besoin de le réafficher
                }
            } else {
                console.log('[GUARD] afficheAccord sauté pendant recupBaseExoSmart');
            }
        }
        console.log('✅ Affichage accord terminé');
        // if (cas) {
        //     Ihm_Manche.cerclesPos_arrow();
        // }
        //--------------------
        switch (Menu.pageCourante) {
            case 'exoArpege_sec':
                // Ihm_Manche.affDetailAccExo();
                // SUPPRIMÉ: Code de lancement automatique qui causait des problèmes
                //document.querySelector("#exoArpege_div div.actif").click();
                break;
        }
        try {
            Ihm_exo.posAccTxt();
        } catch (error) { }

        // 🎯 PROTECTION COMPLÈTE : Ne pas créer la flèche en mode pratique
        if (typeof JouePratique !== 'undefined' && JouePratique.isPratiqueActive) {
            console.log('🎯 [PROTECTION] Mode pratique actif - creeNotesEtAcc() et cercles_arrowHide() BLOQUÉS');
            
            // 🎯 PROTECTION SUPPLÉMENTAIRE : Empêcher la suppression des boutons d'accords
            const boutonsAccords = document.querySelectorAll('.bouton-accord');
            if (boutonsAccords.length > 0) {
                console.log(`🎯 [PROTECTION] ${boutonsAccords.length} boutons d'accords préservés`);
            }
        } else {
            Ihm_Manche.creeNotesEtAcc();
            // Diagnostic : afficher la structure de Manche.frette_corde_notes_arr
            Ihm_Manche.cercles_arrowHide();
        }
        
        // Réafficher les notes de l'exercice en cours si on est dans un exercice
        // 🎯 PROTECTION COMPLÈTE : Ne pas interférer avec le mode pratique
        if (Menu.pageCourante === 'exoArpege_sec' && typeof JoueExo !== 'undefined' && JoueExo.majCerclesManche && 
            !(typeof JouePratique !== 'undefined' && JouePratique.isPratiqueActive)) {
            try {
                JoueExo.majCerclesManche();
                
                // Repositionner le cercle flecheCercleCan sur la note courante
                // (avant le Play, bassPartoche_idx n'existe pas : on reprend la dernière note pointée)
                if (typeof Ihm_Manche.cerclesPos_arrow === 'function') {
                    Ihm_Manche.cerclesPos_arrow(Ihm_Manche.idxFleche);
                }
            } catch (error) {
                console.warn('⚠️ Erreur lors de la réaffichage des notes:', error);
            }
        } else if (typeof JouePratique !== 'undefined' && JouePratique.isPratiqueActive) {
            console.log('🎯 [PROTECTION] Mode pratique actif - JoueExo.majCerclesManche() et cerclesPos_arrow() BLOQUÉS');
        }
        
    } catch (error) {
        console.error('❌ Erreur dans reDessineManche():', error);
    }
}
//----------------------------------------------
function dessineManche() {

    try {
        console.log('🎸 dessineManche() appelé');
        
        // Vérifier que Ihm_Manche est disponible
        if (typeof Ihm_Manche === 'undefined') {
            console.error('❌ Ihm_Manche non disponible dans dessineManche');
            return;
        }
        
        // Ihm_Manche.initWidth();
        Ihm_Manche.init();
        console.log('✅ Ihm_Manche.init() terminé');
        
        Ihm_Manche.dessinFrettes();
        console.log('✅ Ihm_Manche.dessinFrettes() terminé');
        
        Ihm_Manche.dessinCordes();
        console.log('✅ Ihm_Manche.dessinCordes() terminé');
        //
        Ihm_Manche.creeNotesEtAcc();
        console.log('✅ Ihm_Manche.creeNotesEtAcc() terminé');
        
        // Vérifier que le manche est visible après le dessin
        const mancheSec = document.querySelector('#manche_sec');
        if (mancheSec) {
            const rect = mancheSec.getBoundingClientRect();
            console.log('🎸 Manche position:', rect.x, rect.y, rect.width, rect.height);
            console.log('🎸 Manche visible:', rect.width > 0 && rect.height > 0);
            
            // Vérifier s'il y a des éléments qui cachent le manche
            const elementsAbove = document.elementsFromPoint(rect.x + rect.width/2, rect.y + rect.height/2);
            const mancheIndex = elementsAbove.indexOf(mancheSec);
            if (mancheIndex > 0) {
                console.warn('⚠️ Éléments au-dessus du manche:', elementsAbove.slice(0, mancheIndex).map(el => el.tagName + (el.id ? '#' + el.id : '') + (el.className ? '.' + el.className : '')));
            } else {
                console.log('✅ Manche au premier plan');
            }
        } else {
            console.error('❌ #manche_sec non trouvé après dessin');
        }

        switch (Menu.pageCourante) {
            case 'exoArpege_sec':
                // Ihm_Manche.affDetailAccExo();
                // SUPPRIMÉ: Code de lancement automatique qui causait des problèmes
                //document.querySelector("#exoArpege_div div.actif").click();
                break;
            case 'seq_sec':
                Ihm_Manche.affDetailAcc();
                break;
            default:
                // Page par défaut : afficher la liste des exercices
                break;
        }
        
    } catch (error) {
        console.error('❌ Erreur dans dessineManche():', error);
    }
}

//----------------------------------------
// Cookie
//
var version = "008";
// Cookies
function cookiesFx() {
    var dateNum = new Date();
    dateNum.setFullYear(dateNum.getFullYear() + 1);
    var expires = "expires=" + dateNum.toGMTString();
    //
    // LogManager.debug("SET AMP.volumeMidi : " + AMP.volumeMidi);

    document.cookie = "version=" + version + "; " + expires;
    document.cookie = "opacity_sty=" + escape(Manche.opacity_sty) + "; " + expires;
    document.cookie = "nomInstrument=" + escape(Manche.nomInstrument) + "; " + expires;
    document.cookie = "gaucheDroite=" + escape(Manche.sens) + "; " + expires;
    document.cookie = "volumeMidi=" + escape(AMP.volumeMidi) + "; " + expires;
    document.cookie = "range_metronomeVol=" + escape(AMP.volumeMetronome * 100) + "; " + expires;
    document.cookie = "range_BassVol=" + escape(AudioIN.volumeOut) + "; " + expires;
    document.cookie = "trsp_val=" + escape(AMP.trsp_val) + "; " + expires;
    document.cookie = "range_microVol=" + escape(AudioIN.volumeIn * 100) + "; " + expires;

    // Haut Bas
    var hb = "";
    if (Manche.grosseCordeEnHaut_b) {
        hb = "haut";
    } else {
        hb = "bas";
    }
    document.cookie = "hautBas=" + escape(hb) + "; " + expires;

}

function getLesCookies() {
    //lecture des cookies
    var cookies = document.cookie.split(/; /);
    //LogManager.debug("cookies : " + cookies);
    var hb = null;
    //
    for (var i = 0; i < cookies.length; i++) {
        cookies[i] = cookies[i].split(/=/);
        cookies[i][1] = unescape(cookies[i][1]);

        switch (cookies[i][0]) {
            case 'version':
                if (version !== cookies[i][1]) {
                    cookiesFx();
                    alert("Version : " + version + " / " + cookies[i][1]);
                }
                break;

            case 'opacity_sty':
                Manche.opacity_sty = cookies[i][1];
                Manche.setOpacity(Manche.opacity_sty);
                break;
            case 'nomInstrument':
                Manche.nomInstrument = cookies[i][1];
                updateChoixInstru();
                break;
            case 'gaucheDroite':
                Manche.sens = cookies[i][1];
                updateChoixGD();
                break;
            case 'hautBas':
                hb = cookies[i][1];
                break;
            case 'trsp_val':
                AMP.trsp_val = 1 * cookies[i][1];;
                //upDwn_span.innerHTML = AMP.trsp_val;
                break;
            case 'leftBoxSM':
                // Ihm_PianoAcc_Bouton.leftBoxSousManche_b = cookies[i][1];
                // document.querySelector("#sousLeManche_cb").checked = Ihm_PianoAcc_Bouton.leftBoxSousManche_b;
                // Ihm_PianoAcc_Bouton.initLB_SousMouPas();
                break;
            case 'range_BassVol':
                var v = cookies[i][1] * 1.0;
                //v = Math.round(v * 10);
                AudioIN.volumeOut = v;
                var v1 = Math.round(v * 10);

                document.querySelector("#range_BassVol").value = v1;
                document.querySelector("#range_BassVol").nextSibling.nextSibling.innerHTML = v1 + "%";
                break;
            case 'range_metronomeVol':
                var v = cookies[i][1] * 1;
                const rangeNode = document.querySelector("#range_metronomeVol");
                if (rangeNode) {
                    rangeNode.value = v;
                    if (rangeNode.nextSibling && rangeNode.nextSibling.nextSibling) {
                        rangeNode.nextSibling.nextSibling.innerHTML = v + "%";
                    }
                }
                AMP.volumeMetronome = v / 100;
                try { localStorage.setItem('volumeMetronome', String(v)); } catch(_e) {}
                break;
            case 'range_microVol':
                var v = cookies[i][1] * 1;

                document.querySelector("#range_microVol").value = v;
                document.querySelector("#range_microVol").nextSibling.nextSibling.innerHTML = v + "%";

                try {
                    AudioIN.volumeIn = v / 100;
                    AudioIN.gain_node.gain.value = AudioIN.volumeIn;
                } catch (e) { }
                break;

            case 'volumeMidi':
                // de 0 à 10
                var v0 = cookies[i][1] * 1.0;
                AMP.volumeMidi = v0;
                var v1 = Math.round(v0 * 10);
                document.querySelector("#range_midiVol").value = v1;
                document.querySelector("#range_midiVol").nextSibling.nextSibling.innerHTML = v1 + "%";
                break;
            case 'range_accordVol':
                var v = cookies[i][1] * 1;
                const accordRangeNode = document.querySelector("#range_accordVol");
                if (accordRangeNode) {
                    accordRangeNode.value = v;
                    if (accordRangeNode.nextSibling && accordRangeNode.nextSibling.nextSibling) {
                        accordRangeNode.nextSibling.nextSibling.innerHTML = v + "%";
                    }
                }
                AMP.volumeMidi = v / 100;
                try { localStorage.setItem('volumeAccord', String(v)); } catch(_e) {}
                break;
        }
    }
    //
    //    Ihm_ChIC.swap4_5C(Manche.nomInstrument);
    //dessineManche();
    Ihm_ChIC.permuteHautBas(hb);
    //
    read_file_fx("partoche/partoche_2516.txt");
    //
    // affiche le premier exo
    // window.setTimeout(function () {
    //     //    document.querySelector("#exoArpege_div div.actif").click();
    // }, 500);
}

//-------------------------------------
function Tablette() { };

/**
 * Tablette ou pas tablette ?
 */
Tablette.init = function () {
    // LogManager.debug("navigator : %o", navigator);
    if (navigator.userAgent.match(/Android/i) ||
        navigator.userAgent.match(/webOS/i) ||
        navigator.userAgent.match(/iPhone/i) ||
        navigator.userAgent.match(/iPod/i)
    ) {
        // txt = " appareil mobile \n";
        Tablette.mobile_b = true;
    } else {
        // txt = " PAS mobile \n";
        Tablette.mobile_b = false;
    }
    //    Manche.delaiPreloadAudio = Tablette.mobile_b ? 1000 : 5;
    //    alert(txt);
}


// Load JS
function loadJs(url) {
    var script = document.createElement('script');
    script.src = url;
    script.setAttribute('async', 'true');
    document.querySelector("#theHead").appendChild(script);
}
function afficheArrARRConsole(arr) {
    //return "";
    var txt = "";
    for (let i = 0; i < arr.length; i++) {
        var a = arr[i];
        txt += " : " + a;
    }
    return txt;
}

function visuArr(arr) {

    // return "";
    var dateNum = new Date();
    var ms = dateNum.getMinutes() + " " + dateNum.getSeconds() + " " + dateNum.getMilliseconds();

    var txt = ms + "\n";
    if (typeof arr === 'string') {
        txt += arr;
    } else {
        for (let i = 0; i < arr.length; i++) {
            var a = arr[i];

            if (typeof (a) === "object") {
                txt += "\n[" + i + "]";

                for (var key in a) {
                    if (a.hasOwnProperty(key)) {

                        if (typeof (a[key]) === "object") {
                            txt += "\n@";

                            for (var k in a[key]) {
                                if (a[key].hasOwnProperty(k)) {
                                    var qq = a[key][k];

                                    if (typeof (qq) === "object") {
                                        //                                    txt += "\n";

                                        for (var kk in qq) {
                                            if (qq.hasOwnProperty(kk)) {

                                                txt += "\t(" + kk + ")" + qq[kk];
                                            }
                                        }

                                    } else {
                                        txt += "\t" + k + "|" + qq;
                                    }

                                }
                            }

                        } else {
                            txt += "\t" + key + " : " + a[key];
                        }

                    }
                }

            } else {
                txt += + "\n: " + a + "";
            }
        }
    }
}