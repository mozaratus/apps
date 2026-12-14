/**
 * Les chemins vers les images.
 */
function Imgs() { }

Imgs.crayon = '<img src="img/icone/crayon.svg" width="25" alt="" />';



//---------------------------------
// Notes de musiques...
Imgs.croche = "<img src='img/icone/_croche.png' height='24' width='9' />";
Imgs.noire = "<img src='img/icone/_noire.png' height='24' width='9' />";
Imgs.noirePoint = "<img src='img/icone/_noire_pointee2.png' height='24' width='9' />";
Imgs.blanche = "<img src='img/icone/_blanche.png' height='24' width='9' />";


Imgs._croche = "<img src='img/icone/noteBlack/_croche.png' height='24' width='12' />";
Imgs._noire = "<img src='img/icone/noteBlack/_noire.png' height='24' width='9' />";
Imgs._noirePoint = "<img src='img/icone/noteBlack/_noire_pointee2.png' height='24' width='12' />";
Imgs._blanche = "<img src='img/icone/noteBlack/_blanche.png' height='24' width='9' />";
Imgs._blanchePoint = "<img src='img/icone/noteBlack/_blanche_pointee.png' height='24' width='12' />";
Imgs._ronde = "<img src='img/icone/noteBlack/_ronde.png' height='24' width='9' />";
Imgs.nbNotes = 6;

Imgs.recupImg = function (d) {
  var imgSolf;
  switch (1 * d) {
    case 30:
      imgSolf = Imgs._croche;
      break;
    case 60:
      imgSolf = Imgs._noire;
      break;
    case 90:
      imgSolf = Imgs._noirePoint;
      break;
    case 120:
      imgSolf = Imgs._blanche;
      break;
    case 180:
      imgSolf = Imgs._blanchePoint;
      break;
    case 240:
      imgSolf = Imgs._ronde;
      break;
    default:
      console.error("Solfege " + d);
      imgSolf = "???";
      break;
  }

  return imgSolf;
}