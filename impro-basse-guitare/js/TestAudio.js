
// https://cindyjs.org/dist/snapshot/soundfonts/

function TestAudio() { }

TestAudio.timerId = 0;
/**
 * Stop test.
 */
TestAudio.stop = function () {
  try {
    window.clearInterval(TestAudio.timerId);
  } catch (error) { }
}

/**
 * play le métronome en boucle... jusqu'à Stop
 */
TestAudio.playMetro = function () {
  TestAudio.stop();
  //
  TestAudio.timerId = window.setInterval(() => {

    AMP.metronome_fx();
  }, 500);
}

/**
 * Pour le Test de volume de la basse
 */
TestAudio.playBass = function () {
  TestAudio.stop();
  //
  TestAudio.timerId = window.setInterval(() => {

    // Avoir une note de référence pour le test !!!!
    // AMP.instruBass.
    AMP.instruMonof.then(function (bass) {
      bass.play(36, AMP.actx.currentTime, { gain: AudioIN.volumeOut })
        .stop(AMP.actx.currentTime + .75);
    });
  }, 1000);
}

/**
 * Pour le Test du volume MIDI
 */
TestAudio.playPiano = function () {
  TestAudio.stop();
  //
  TestAudio.timerId = window.setInterval(() => {

    AMP.instruPiano.then(function (piano) {
      piano.play(36, AMP.actx.currentTime, { gain: AMP.volumeMidi })
        .stop(AMP.actx.currentTime + 0.75);
    });
  }, 1000);
}

