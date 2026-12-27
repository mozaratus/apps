/**
 * 
 * IHM gérant l'affichage de la note, la freq et le Canvas lié au Micro.
 * 
 * @constructor
 */
function Ihm_AudioIN() { }

Ihm_AudioIN.canvasWidth = 260;
Ihm_AudioIN.canvasHeight = 40;
Ihm_AudioIN.onOff_btn = null;
Ihm_AudioIN.infoNoteFreq_span = null;
Ihm_AudioIN.diapa_div = null;
Ihm_AudioIN.canvas = null;
Ihm_AudioIN.visu_ctx = null;
Ihm_AudioIN.openCanvas_b = true;
Ihm_AudioIN.numClignote = 0;
Ihm_AudioIN.clignoteTimerId = null;

/**
 * 
 * @param {baliseHTML} _dad : le parent de l'IHM Audio.
 */
Ihm_AudioIN.init = function (_dad) {

}

/*
 * 
 * Crée le formulaire de gestion de l'entrée Audio
 * Crée le canvas pour l'afffichage de l'onde.
 * 
 * EVENT on/off
 * onclick='AudioIN.onOff()
 * 
 */
Ihm_AudioIN.creeHtml = function () {


}




