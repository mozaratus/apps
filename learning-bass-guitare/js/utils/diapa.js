function Diapa() { }

Diapa.canvasHeight = 120;
Diapa.canvasWidth = 600;
Diapa.canvas = {};
Diapa.visu_ctx = {};

Diapa.init = function () {
  //  var leMain = document.querySelector("#main").getBoundingClientRect();


  // img
  var gnImg = document.querySelector("#affGrosseNotejouee_sec img").style;
  gnImg.width = "300px";//;(leMain.width / 2) + "px";

  var gn = document.querySelector("#affGrosseNotejouee_sec").style;
  gn.zIndex = 100000;
  gn.width = "300px"; //(leMain.width / 2) + "px";
  gn.left = "50%";
  gn.transform = "translateX(-50%)";
  var gnH1 = document.querySelector("#affGrosseNotejouee_sec h1").style;
  gnH1.fontSize = "5em";

  gnH1.left = "96px";
  gnH1.top = "240px";
  // Couleur modifiée pour vérification de déploiement
  gnH1.color = "#4AF";

  AudioIN.on();


  //       Ihm_AudioIN.visu_ctx.clearRect(0, 0, Ihm_AudioIN.canvas.width, Ihm_AudioIN.canvas.height);
  //   }
  //   //
  Ihm_Manche.calcPosDoigt();


}
Diapa.updateAffNote = function (n) {
  // Vérifier que n n'est pas undefined ou null
  if (n === undefined || n === null) {
    n = "";
  }
  
  const h1Element = document.querySelector("#affGrosseNotejouee_sec h1");
  if (h1Element) {
    h1Element.innerHTML = n;
  }
}

Diapa.stop = function () {
  try {
    var gn = document.querySelector("#affGrosseNotejouee_sec");
    if (gn) {
      gn.style.zIndex = 1000;
      gn.style.left = "auto";
      gn.style.transform = "translateX(0%)";
      gn.style.right = "225px";
      gn.style.width = "56px";
    }

    var gnImg = document.querySelector("#affGrosseNotejouee_sec img");
    if (gnImg) {
      gnImg.style.width = "86px";
    }

    var gnH1 = document.querySelector("#affGrosseNotejouee_sec h1");
    if (gnH1) {
      gnH1.style.fontSize = "1em";
      gnH1.style.left = "30px";
      // gnH1.style.left = "88px"; //gnDim.width / 3 + "px"; // + (.33 * gnDim.left)
      gnH1.style.top = "22px"; //gnDim.height / 5 + "px"; //  + (.33 * gnDim.height)//"120px";
      gnH1.style.color = "#000";
    }
    
    //   Oscillo.caTourne = false;
    // Ne pas couper le micro ici : le diapason/exos partagent la même entrée audio.
    // (L'ancienne coupure désactivait le micro au retour à l'accueil.)
  } catch (error) {
    console.warn('⚠️ Erreur dans Diapa.stop():', error);
  }
}

/**
* Appelé à l'init de l'app ou lors d'un redimensionnement de le fenêtre.
*/
Diapa.reDimCanvas = function () {
  // var leMain = document.querySelector("#main").getBoundingClientRect();

  // audioMicro_sec.style.width = (leMain.width - 50) + "px"; // - leMenu.width - 50) 

  // //    document.querySelector("#audioIn_canvas").setAttribute("width", Manche.width);

  // if (Ihm_AudioIN.openCanvas_b) {
  //   Ihm_AudioIN.diapa_div.style.display = "inline-block";
  // }
}


