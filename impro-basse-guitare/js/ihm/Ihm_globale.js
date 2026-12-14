/**
 * 
 */
function Ihm_glob() {}

Ihm_glob.btnPlay = {};
Ihm_glob.imgBtnPlay = {};
Ihm_glob.btnTrspUp = {};
Ihm_glob.btnTrspDwn = {};
Ihm_glob.btnOctaveUp = {};
Ihm_glob.btnOctaveDwn = {};

Ihm_glob.tId = 0;
//
Ihm_glob.timerIDReClick = 0;
Ihm_glob.delaiNextClickOk_b = true;


//
Ihm_glob.init = function() {
  Ihm_glob.btnPlay = document.querySelector("#cadreSpeedPlay_div .btnJoueExo");
  Ihm_glob.imgBtnPlay = document.querySelector("#cadreSpeedPlay_div .btnJoueExo img");
  Ihm_glob.btnTrspUp = document.querySelector("#cadreSpeedPlay_div .btnTranspUp");
  Ihm_glob.btnTrspDwn = document.querySelector("#cadreSpeedPlay_div .btnTranspDwn");
  Ihm_glob.btnOctaveUp = document.querySelector(".octave-controls .btnOctaveUp");
  Ihm_glob.btnOctaveDwn = document.querySelector(".octave-controls .btnOctaveDwn");

  // document.querySelector("#titreP").addEventListener("click", function(event) {
  //   event.stopPropagation();
  //   CloodSql.cssUpdateBtnON();
  // });

  Ihm_glob.btnTrspUp.addEventListener("click", function() {
    Partoche.transpose("up");
  });
  Ihm_glob.btnTrspDwn.addEventListener("click", function() {
    Partoche.transpose("dwn");
  });

  Ihm_glob.btnOctaveUp.addEventListener("click", function() {
    Partoche.transposeOctave("up");
  });

  Ihm_glob.btnOctaveDwn.addEventListener("click", function() {
    Partoche.transposeOctave("dwn");
  });

  document.querySelector("#disquette").addEventListener("click", function(event) {
    // event.preventDefault();
    event.stopPropagation();

    if (sauvegarde_sec.style.display === 'none') {
      Ihm_glob.afficheSauvegarde();
    } else {
      // default
      // document.querySelector(".dureeP_div").style.display = "none";
      // document.querySelector(".ihmPlay").style.display = "block";
      //
      // // console.log("cache S 3");
      Ihm_glob.cacheSauvegarde();
    }
  });


  //
  Ihm_glob.initEvent3Btn();
}

/**
 * Positionne l'input à côté du bouton play.
 */
Ihm_glob.reposInput = function() {

  var a = document.querySelector("#titreP").style;
  a.backgroundColor = "transparent";
  a.color = "#FFA500";
  //
  disquette.style.backgroundColor = ""; // hsl(202, 97%, 75%)
  disquette.style.transform = 'scale(1)';
}

//
Ihm_glob.afficheSauvegarde = function() {
  disquette.style.backgroundColor = "hsl(202, 97%, 75%)";
  disquette.style.transform = 'scale(1.5)';
  // Affiche sauvegarde
  sauvegarde_sec.style.display = 'block';

  var titre = document.querySelector("#titreP").style;
  titre.backgroundColor = "transparent";
  titre.color = "#FFA500";
  
  window.addEventListener('click', Ihm_glob.cacheSauvegarde);
}

//
Ihm_glob.cacheSauvegarde = function() {
  Ihm_glob.reposInput();

  sauvegarde_sec.style.display = "none";

  window.removeEventListener('click', Ihm_glob.cacheSauvegarde);
}


/**
 * Les 3 boutons de la modal, plus qq boutons...
 */
Ihm_glob.initEvent3Btn = function() {
  // 3Btn
  // document.querySelector("#btn_fermeSeq0").addEventListener("click", function (event) {
  //     Ihm_listeExo.affDiv();
  // });
  // document.querySelector(".btnJoueExo.modal").addEventListener("click", function (event) {
  //     Ihm_glob.playClick();
  // });
  // document.querySelector(".btnJoueExo.modal1").addEventListener("click", function (event) {
  //     Ihm_glob.stopClick();
  // });
  //++
  // document.querySelector(".btn_fermeSeq.arrow").addEventListener("click", function (event) {
  //     Ihm_listeExo.affDiv();
  // });
  document.querySelector(".btnJoueExo.playStop").addEventListener("click", function(event) {
    Ihm_glob.playClick();
  });

}

Ihm_glob.modal3Btn_Hide = function() {
    document.querySelector(".modalCadre3Btn_div").style.display = "none";
    if (Ihm_glob.tId) {
      window.clearInterval(Ihm_glob.tId);
    }
}

Ihm_glob.modal3Btn_Show = function() {
    if (Ihm_glob.tId) {
      window.clearInterval(Ihm_glob.tId);
      document.querySelector(".modalCadre3Btn_div .decompte").innerHTML = 4;
    }
    document.querySelector(".modalCadre3Btn_div").style.display = "block";

    var val = 4;

    function decompte4321() {
        document.querySelector(".modalCadre3Btn_div .decompte").innerHTML = val;
        val--;
        if (val < 0) {
            Ihm_glob.playClick();
        }
    }

    Ihm_glob.tId = window.setInterval(() => {
        decompte4321();
    }, 750);
}

Ihm_glob.result_Show = function() {
  document.querySelector(".modalCadre3Btn_div").style.display = "block";
  //
  Ihm_score.updateScore();

}
Ihm_glob.hideIhm_P = function() {
  // // console.log("hideIhm_P FX ");
  document.querySelector(".btnTranspUp").style.display = "none";
  document.querySelector(".btnTranspDwn").style.display = "none";
  document.querySelector(".ihmPlay").style.display = "none";
  document.querySelector(".dureeP_div").style.display = "none";
  // document.querySelector(".switchScale_div").style.display = "none";
  disquette.style.display = "none";
  // Cacher aussi les contrôles d'octave pendant la lecture
  const octave = document.querySelector(".octave-controls");
  if (octave) octave.style.display = "none";
  document.body.classList.add("is-playing");
  // Quitter le mode déplacement si actif
  if (typeof Partoche !== 'undefined' && Partoche.reorderMode && typeof Partoche.toggleReorderMode === 'function') {
    Partoche.toggleReorderMode(true);
  }
}

Ihm_glob.showIhm_P = function() {
    // // console.log("showIhm_P FX ");
    document.querySelector(".btnTranspUp").style.display = "block";
    document.querySelector(".btnTranspDwn").style.display = "block";
    document.querySelector(".ihmPlay").style.display = "block";
    document.querySelector(".dureeP_div").style.display = "block";
    // document.querySelector(".switchScale_div").style.display = "block";
    disquette.style.display = "block";
    // Réafficher les contrôles d'octave
    const octave = document.querySelector(".octave-controls");
    if (octave) octave.style.display = ""; // laisse le CSS (flex) reprendre
    document.body.classList.remove("is-playing");
  }
  /******************************************************************
   * 
   * Bouton play/stop de l'IHM
   * 
   */
// Correction pour conserver la largeur du bouton play/stop et mise à jour des boutons de transposition
Ihm_glob.playClick = function() {
  Ihm_glob.hideIhm_P();
  Partoche.cacheChoixNote();

  // Alterner entre play et stop
  if (!JoueExo.play_b) {
    Ihm_glob.btnPlay.classList.add('playing');
    Decompte.stop();
  } else {
    Ihm_glob.btnPlay.classList.remove('playing');
  }

  try {
    window.clearInterval(Partoche.scrolleTimerId);
  } catch (e) {}

  Partoche.selectAButton(0);
  Decompte.init();
  
  // Utiliser requestAnimationFrame pour une meilleure synchronisation
  requestAnimationFrame(() => {
    AMP.playPartocheIHM();
  });
};

/**
 * Cache la fenêtre et remet le bouton play.
 */
Ihm_glob.stopClick = function() {
  Ihm_glob.showIhm_P();
  Ihm_glob.btnPlay.classList.remove('playing');
};