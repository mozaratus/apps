/**
 * 
 */
function Confirm() {}

Confirm.numAcc = -1;
Confirm.numPartoche = -1;
Confirm.pass = 0;


/**
 * 
 */
Confirm.prompt = function(_title, _msg, ok_fx, ko_fx) {

  Confirm.send(_title, _msg, ok_fx, ko_fx);
  // Mode prompt : bouton OK (saisie) visible, bouton confirmation masqué
  document.querySelector(".doAction").style.display = "none";
  document.querySelector(".okAction").style.display = "";
  filname_id.focus();
}


/**
 * 
 */
Confirm.send = function(_title, _msg, ok_fx, ko_fx) {
  Confirm.pass++;

  var dBox = document.querySelector('.dialog-overlay');
  var title = dBox.querySelector('.dialog h3');
  var msg = dBox.querySelector('.dialog p');
  title.innerHTML = _title;
  msg.innerHTML = _msg;

  function apparait() {
    dBox.style.display = "block";
    window.setTimeout(() => {
      //     dBox.style.right = "0px";
    }, 1);
  }
  apparait();

  function disparait() {
    //  dBox.style.right = "-2000px";
    // window.setTimeout(() => {
    dBox.style.display = "none";
    // }, 250);
  }

  // CORRECTION : Supprimer les anciens event listeners avant d'en ajouter de nouveaux
  const doActionBtn = document.querySelector('.doAction');
  const cancelActionBtn = document.querySelector('.cancelAction');
  const okActionBtn = document.querySelector('.okAction');
  
  // Supprimer les anciens event listeners
  doActionBtn.replaceWith(doActionBtn.cloneNode(true));
  cancelActionBtn.replaceWith(cancelActionBtn.cloneNode(true));
  okActionBtn.replaceWith(okActionBtn.cloneNode(true));
  
  // Récupérer les nouveaux éléments
  const newDoActionBtn = document.querySelector('.doAction');
  const newCancelActionBtn = document.querySelector('.cancelAction');
  const newOkActionBtn = document.querySelector('.okAction');

  // Mode confirmation par défaut : 1 bouton confirmer (doAction) + annuler
  newDoActionBtn.style.display = "";
  newOkActionBtn.style.display = "none";
  
  newDoActionBtn.addEventListener('click', function(event) {
    event.stopPropagation();
    disparait();
    // // console.log("ok_fx " + Confirm.pass);
    if (Confirm.numPartoche !== -1 || Confirm.numAcc !== -1) {
      ok_fx();
    }
  });
  
  newCancelActionBtn.addEventListener('click', function(event) {
    event.stopPropagation();
    disparait()
    ko_fx();
    document.querySelector(".doAction").style.display = "inline-block";
    document.querySelector(".okAction").style.display = "none";
  });
  
  newOkActionBtn.addEventListener('click', function(event) {
    event.stopPropagation();
    disparait()
    ok_fx();
    document.querySelector(".doAction").style.display = "";
    document.querySelector(".okAction").style.display = "none";
  });

  // Un clic sur l'arrière-plan annule, comme le bouton rouge.
  dBox.onclick = function(event) {
    if (event.target === dBox) {
      disparait();
      ko_fx();
      document.querySelector(".doAction").style.display = "";
      document.querySelector(".okAction").style.display = "none";
    }
  };
}