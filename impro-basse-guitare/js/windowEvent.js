/**
 * windowEvent.js
 * 
 * Ce module gère les événements de la fenêtre et l'initialisation de l'application.
 * Il coordonne le chargement des différents composants et gère les interactions
 * avec l'interface utilisateur.
 * 
 * Variables globales principales :
 * - JoueExo.play_b : État de lecture des exercices
 * - Ihm_exo.delayBPM : Délai en BPM
 * - Ihm_exo.delayBPMCroche : Délai pour les croches
 * - JoueExo.speedBpm : Vitesse en BPM
 * 
 * Fonctions principales :
 * 
 * initEventListeners()
 * - Appelé par : Événement DOMContentLoaded
 * - Fonction : Initialise les écouteurs d'événements de la fenêtre
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * init_IHM()
 * - Appelé par : Événement window.onload
 * - Fonction : Initialise l'interface utilisateur
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * waitUneSecondePlayStop()
 * - Appelé par : Changements de vitesse
 * - Fonction : Gère la pause entre les changements de vitesse
 * - Paramètres : Aucun
 * - Retour : Promise
 * 
 * reDessineMancheResize()
 * - Appelé par : Événement window.onresize
 * - Fonction : Redessine le manche lors du redimensionnement
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * reDessineManche()
 * - Appelé par : Divers événements de mise à jour
 * - Fonction : Redessine le manche
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * setCookies()
 * - Appelé par : Bouton de gestion des cookies
 * - Fonction : Enregistre les préférences dans les cookies
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * getLesCookies()
 * - Appelé par : init_IHM()
 * - Fonction : Récupère les préférences depuis les cookies
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * Tablette.init()
 * - Appelé par : init_IHM()
 * - Fonction : Initialise les paramètres pour tablette
 * - Paramètres : Aucun
 * - Retour : Aucun
 */

/**
 * 
 */
function JoueExo() { }
JoueExo.play_b = false;

function Ihm_exo() { }
Ihm_exo.delayBPM = 60;
Ihm_exo.delayBPMCroche = Math.round(Ihm_exo.delayBPM / 2);
Ihm_exo.pianoPartoche_idx = 0;
JoueExo.speedBpm = 120;

// screen.orientation.lock("landscape");

// Centralisation des gestionnaires d'événements pour WindowEvent
function initEventListeners() {
  // Gestionnaire pour le redimensionnement de la fenêtre
  window.onresize = reDessineMancheResize;

  // Gestionnaire pour le chargement de la fenêtre
  window.onload = init_IHM;

  // Gestionnaire pour les cookies
  const setCookiesBtn = document.querySelector("#setCookiesBtn");
  if (setCookiesBtn) {
    setCookiesBtn.addEventListener("click", function() {
      setCookies();
    });
  }
}

document.addEventListener('DOMContentLoaded', initEventListeners);

//-----------------------------------------------------
// INIT de l'appli
//-----------------------------------------------------

var hhh = 0;
var ratio = 0;

function init_IHM() {
  ratio = (window.devicePixelRatio || 1);
  Ihm_glob.init();

  // on prend l'plus p'tit.
  if (window.screen.availHeight < window.screen.availWidth) {
    hhh = window.screen.availHeight;
  } else {
    hhh = window.screen.availWidth;
  }

  // Forcer l'opacité de la poignée dès le démarrage
  var menuTop = document.querySelector('#ridoRightBox .menuTop');
  if (menuTop) {
    menuTop.style.opacity = "1";
    menuTop.style.transition = "none";
    menuTop.querySelectorAll('.btn, #tonalite').forEach(el => {
      el.style.opacity = "1";
      el.style.transition = "none";
    });
  }

  // ordi     ratio  : 1.
  // phone    ratio  : 3,    360 / 640
  // tablette ration : 2,     768 / 1024

  // APK Phone et Tab 
  //      img default  : 1024 / 500
  //          promo    : 180 / 120
  //          banniere : 1280 / 720

  // FORMAT
  // hhh = 200;
  if (hhh < 360 || ratio === 3) {
    // smartphone
    Ihm_PianoAcc_Bouton.posYPiano = -36;
    Ihm_PianoAcc_Bouton.posYCadre = 84;
    manche_sec.style.top = "35px";
    // Décalage du seq_sec selon la hauteur d'écran
    if (window.innerHeight <= 600) {
      seq_sec.style.top = "250px"; // +20px pour petits écrans
    } else {
      seq_sec.style.top = "195px";
    }
    tonalite.style.left = "168px";
    ridoRightBox.style.top = "0px";
    // paartoche_div.style.height = "130px";
    paartoche_div.style.marginBottom = "0px";
  } else {
    // tablette, pc
    manche_sec.style.top = "100px";
    //
    seq_sec.style.top = "280px";
    Ihm_PianoAcc_Bouton.posYPiano = -36;
    Ihm_PianoAcc_Bouton.posYCadre = 130;
    ridoRightBox.style.top = "10px";
    paartoche_div.style.height = "412px";
  }

  Ihm_PianoAcc_Bouton.posYManche = seq_sec.style.top;


  Ihm_Manche.initWidth();

  // tablette ou pas ?
  Tablette.init();
  //
  CloodSql.initUpdate();
  CloodSql.initEvent();

  //--------------------
  // IHM rightBox (qui est passé au top, avec les icônes : guitare, HP)
  //
  RightBox.init();
  RightBox.rightBoxCreate();

  //
  // Cookie
  getLesCookies();
  //
  RightBox.allumeCaseInstrument(eval(Manche.nomInstrument));
  RightBox.choixGaucheDroite();

  //-------------------------------
  Partoche.init();
  // init Midi
  AMP.init();
  // micro
  // AudioIN.init();


  Ihm_Manche.modeNoteCouleur = 0;

  // Manche.nbFrettes = 13;
  reDessineManche(); //1);
  //
  // !!!
  Menu.pageCourante = "seq_sec";
  //

  // on cache TOUTES les <section>
  document.querySelector(".cadreRef").style.display = 'none';
  document.querySelectorAll("[class^='pour_']").forEach(el => {
    el.style.display = "none";
  });

  //   document.querySelector(".pour_" + Menu.pageCourante).style.display = 'block';

  // Les cadre avec les modes et les notes (petit piano)
  Ihm_PianoAcc_Bouton.creationBoutonsChoixNotes();
  // Ihm_PianoAcc_Bouton.hideCadre();

  //
  var v = Math.round(60000 / (1 * Partoche.rangeBPM.value));

  Partoche.speedPartoche = v * 4; // on lit une mesure
  Partoche.dureeMetronome = Partoche.speedPartoche / 4;
  Ihm_exo.delayBPM = v;
  Ihm_exo.delayBPMCroche = Math.round(Ihm_exo.delayBPM / 2);

  // if (hhh < 360 || ratio === 3) {
  //   RightBox.clignotePoignee();
  // }


  window.setTimeout(() => {
    var p = document.querySelector('#ridoRightBox .menuTop').style;
    window.clearInterval(RightBox.clignotePoigneeTId);
    // Forcer l'opacité à 1 pour garder la poignée toujours visible
    p.opacity = "1";
  }, 5000);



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

  Ihm_Manche.initWidth();
  if (RightBox.visuActive === 'reglage') {
    Ihm_Manche.ptiMancheShow();
  }
  dessineManche(); //1);
  var titreAccord = document.querySelector("#paartoche_div h4");
  if (titreAccord) titreAccord.click();
}
/**
 * 
 * cas : pour IhmRightBox(0) ou défaut(1) ?
 */
function reDessineManche() { //cas) {
  Ihm_ChIC.swap4_5C(Manche.nomInstrument);

  Manche.afficheAccord(Manche.accAffiche_arr);

  Ihm_Manche.creeNotesEtAcc();
  // Ihm_Manche.cercles_arrowHide();
}
//----------------------------------------------
function dessineManche() {

  // Ihm_Manche.initWidth();
  Ihm_Manche.init();
  Ihm_Manche.dessinFrettes();
  Ihm_Manche.dessinCordes();
  //
  Ihm_Manche.creeNotesEtAcc();

  // switch (Menu.pageCourante) {
  //   case 'exoArpege_sec':
  //     // Ihm_Manche.affDetailAccExo();
  //     try {
  //       JoueExo.recupBaseExoSmart(JoueExo.numExo || 1);

  //     } catch (error) {
  //       console.warn(error);
  //     }
  //     //document.querySelector("#exoArpege_div div.actif").click();
  //     break;
  //   case 'seq_sec':
  //     //Ihm_Manche.affDetailAcc();
  //     break;
  // }

}

//----------------------------------------
// Cookie
//
var version = "0.11";
// Cookies
function setCookies() {
  var dateNum = new Date();
  dateNum.setFullYear(dateNum.getFullYear() + 1);
  var expires = "expires=" + dateNum.toGMTString();
  //
  // // // console.log("SET AMP.volumeMidi : " + AMP.volumeMidi);

  document.cookie = "version=" + version + "; " + expires;
  // document.cookie = "opacity_sty=" + escape(Manche.opacity_sty) + "; " + expires;
  document.cookie = "nomInstrument=" + escape(Manche.nomInstrument) + "; " + expires;
  document.cookie = "gaucheDroite=" + escape(Manche.sens) + "; " + expires;
  document.cookie = "volumeMidi=" + escape(AMP.volumeMidi) + "; " + expires;
  document.cookie = "range_metronomeVol=" + escape(AMP.volumeMetronome * 100) + "; " + expires;
  // document.cookie = "range_BassVol=" + escape(AudioIN.volumeOut) + "; " + expires;
  // document.cookie = "trsp_val=" + escape(AMP.trsp_val) + "; " + expires;
  // document.cookie = "range_microVol=" + escape(AudioIN.volumeIn * 100) + "; " + expires;

  // Haut Bas
  var hb = "";
  if (Manche.grosseCordeEnHaut_b) {
    hb = "haut";
  } else {
    hb = "bas";
  }
  document.cookie = "hautBas=" + escape(hb) + "; " + expires;

}
var premiereFois_b = true;

function getLesCookies() {
  // Nettoyage/migration localStorage (préfixe improBasseGuitare + suppression clés parasites/anciennes)
  try {
    var _migrate = {
      'app_language': 'improBasseGuitare_app_language',
      'tutoriel_lang': 'improBasseGuitare_tutoriel_lang',
      'tutoFini': 'improBasseGuitare_tutoFini',
      'ls_pratique_rythme': 'improBasseGuitare_ls_pratique_rythme',
      'ls_pratique_puls': 'improBasseGuitare_ls_pratique_puls',
      'ls_pratique_ref': 'improBasseGuitare_ls_pratique_ref',
      'ls_pratique_click': 'improBasseGuitare_ls_pratique_click',
      'ls_pratique_pulsVol': 'improBasseGuitare_ls_pratique_pulsVol'
    };
    Object.keys(_migrate).forEach(function(oldK){
      try {
        var v = localStorage.getItem(oldK);
        var newK = _migrate[oldK];
        if (v !== null && localStorage.getItem(newK) === null) localStorage.setItem(newK, v);
        localStorage.removeItem(oldK);
      } catch(e){}
    });
    // clé parasite signalée
    try { localStorage.removeItem('choixGD'); localStorage.removeItem('improBasseGuitare_choixGD'); } catch(e){}
  } catch(e) {}

  //lecture des cookies
  var cookies = document.cookie.split(/; /);
  //// // // console.log("cookies : " + cookies);
  // Haut Bas
  var hb = "";
  if (Manche.grosseCordeEnHaut_b) {
    hb = "haut";
  } else {
    hb = "bas";
  }
  //
  var cc = 0;
  var versionMismatch = false;
  var sawVersion = false;
  for (var i = 0; i < cookies.length; i++) {
    cookies[i] = cookies[i].split(/=/);
    cookies[i][1] = unescape(cookies[i][1]);

    switch (cookies[i][0]) {
      case 'version':
        sawVersion = true;
        if (version !== cookies[i][1]) {
          versionMismatch = true;
        }
        break;
    }
  }

  // Pas de cookie version ou version ancienne => reset des prefs sensibles
  // (corrige l'ancien bug gaucher/droitier qui a pu enregistrer un sens inversé)
  if (!sawVersion || versionMismatch) {
    versionMismatch = true;
    Manche.sens = "left"; // droitier par défaut
    Manche.grosseCordeEnHaut_b = false;
    try { localStorage.removeItem('choixGD'); localStorage.removeItem('improBasseGuitare_choixGD'); } catch(e){}
    setCookies();
  }

  cc = 0;
  for (var i = 0; i < cookies.length; i++) {
    // cookies[i] déjà splitté au-dessus
    var key = cookies[i][0];
    var val = cookies[i][1];

    switch (key) {
      case 'version':
        break;
      case 'nomInstrument':
        cc++;
        Manche.nomInstrument = val;
        updateChoixInstru();
        break;
      case 'gaucheDroite':
        cc++;
        if (!versionMismatch) {
          Manche.sens = val;
        } else {
          Manche.sens = "left"; // droitier par défaut (reset migration)
        }
        updateChoixGD();
        break;
      case 'hautBas':
        // Option haut/bas retirée : on force grosse corde en bas.
        cc++;
        hb = "bas";
        Manche.grosseCordeEnHaut_b = false;
        break;

      case 'range_BassVol':
        cc++;
        var v = cookies[i][1] * 1.0;
        //v = Math.round(v * 10);
        AudioIN.volumeOut = v;
        var v1 = Math.round(v * 10);

        // Ce curseur n'existe plus dans la modale (2 curseurs seulement).
        var bassSlider = document.querySelector("#range_BassVol");
        if (bassSlider && bassSlider.nextSibling && bassSlider.nextSibling.nextSibling) {
          bassSlider.value = v1;
          bassSlider.nextSibling.nextSibling.innerHTML = v1 + "%";
        }
        break;
      case 'range_metronomeVol':
        cc++;
        var v = cookies[i][1] * 1;

        document.querySelector("#range_metronomeVol").value = v;
        document.querySelector("#range_metronomeVol").nextSibling.nextSibling.innerHTML = v + "%";
        AMP.volumeMetronome = v / 100;
        break;
      case 'volumeMidi':
        cc++;
        // de 0 à 10
        var v0 = cookies[i][1] * 1.0;
        if (v0 > 10) {
          v0 = v0 / 10;
        }
        AMP.volumeMidi = v0;
        var v1 = Math.round(v0 * 10);
        document.querySelector("#range_midiVol").value = v1;
        document.querySelector("#range_midiVol").nextSibling.nextSibling.innerHTML = v1 + "%";
        break;
    }
  }
  // Forcer grosse corde en bas quel que soit le cookie (option retirée).
  Manche.grosseCordeEnHaut_b = false;
  hb = "bas";

  // Si un ancien instrument retiré (banjo/violon/basse 6) était mémorisé, fallback basse 4.
  if (Manche.nomInstrument === 'choixIns_Bj' || Manche.nomInstrument === 'choixIns_V' || Manche.nomInstrument === 'choixIns_B6') {
    Manche.nomInstrument = 'choixIns_B4';
  }

  if (!cc) {
    premiereFois_b = true;
  } else {
    premiereFois_b = false;
  }
  //
  //    Ihm_ChIC.swap4_5C(Manche.nomInstrument);
  //dessineManche();
  Ihm_ChIC.permuteHautBas(hb);
  //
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
  // // // console.log("navigator : %o", navigator);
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
              txt += "\n{";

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
              txt += "}\n";

            } else {
              txt += "\t" + key + " : " + a[key];
            }

          }
        }

      } else {
        txt += +"\n: " + a + "";
      }
    }
  }
  // // // console.log(txt);
}

// String.prototype.replaceAll = function (search, replacement) {
//     var target = this;
//     return target.replace(new RegExp(search, 'g'), replacement);
// };

// String.prototype.replaceAll = function (search, replacement) {
//     var target = this;
//     return target.split(search).join(replacement);
// };