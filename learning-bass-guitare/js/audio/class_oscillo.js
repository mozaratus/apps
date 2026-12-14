

var Oscillo = function () {
};

Oscillo.nbPassage = 0;
Oscillo.caTourne = false;
Oscillo.freq = 0;
Oscillo.margeOscillo = 10;
Oscillo.requestF = null;
/**
 * 
 * @returns {undefined}
 */
Oscillo.init = function () {
};

Oscillo.ondes_draw_fx = function () {
    // visuArr(Oscillo.caTourne);

    // Dessin de l'onde dans le canvas ou pas...
    Diapa.visu_ctx.clearRect(0, 0, Diapa.canvas.width, Diapa.canvas.height);

    Diapa.visu_ctx.lineWidth = 1;
    Diapa.visu_ctx.strokeStyle = '#FFF';

    var sliceWidth = Diapa.canvas.width / (AudioIN.bufferLength / 4);
    var x = 0;
    var oldX, oldY;
    var k = Diapa.canvas.height / 2 + Oscillo.margeOscillo / 2;

    Diapa.visu_ctx.beginPath();
    for (var i = 0; i < AudioIN.bufferLength / 2; i += 2) {
        var v = AudioIN.frequencyBins[i] / 128.0;
        var y = v * k;
        if (i) {
            Diapa.visu_ctx.moveTo(oldX, oldY);
            Diapa.visu_ctx.lineTo(x, y);
        }
        oldX = x;
        oldY = y;
        x += sliceWidth;
    }
    Diapa.visu_ctx.stroke();


    //---------------------------------------------------------
    // On mémorise      noté jouée 
    // if (AudioIN.freq_actu.amplitude > AudioIN.dbAmpCut) {
    Diapa.note_span.innerHTML = AudioIN.noteFromPitch(AudioIN.freq_actu.freq); //Oscillo.freq);


    // boucle sur anim ou pas...
    if (Oscillo.caTourne && AudioIN.audioActif_b) {
        Oscillo.requestF = requestAnimationFrame(Oscillo.ondes_draw_fx);
    } else {
        cancelAnimationFrame(Oscillo.requestF); //Oscillo.ondes_draw_fx);
        LogManager.debug("cancelAnimationFrame");
    }
};








