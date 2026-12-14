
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
    if (typeof AMP !== 'undefined' && AMP.metronome_fx) {
      AMP.metronome_fx();
    }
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
    if (typeof AMP !== 'undefined' && AMP.instruMonof) {
      try {
        if (typeof AMP.instruMonof.then === 'function') {
          // Si c'est une Promise
          AMP.instruMonof.then(function (bass) {
            bass.play(36, AMP.actx.currentTime, { gain: AudioIN.volumeOut })
              .stop(AMP.actx.currentTime + .75);
          });
        } else if (typeof AMP.instruMonof.play === 'function') {
          // Si c'est un objet direct
          AMP.instruMonof.play(36, AMP.actx.currentTime, { gain: AudioIN.volumeOut })
            .stop(AMP.actx.currentTime + .75);
        }
      } catch (error) {
        console.log('🔧 Erreur lors du test audio Bass:', error);
      }
    }
  }, 1000);
}

/**
 * Pour le Test du volume MIDI
 */
TestAudio.playPiano = function () {
  TestAudio.stop();
  //
  TestAudio.timerId = window.setInterval(() => {

    if (typeof AMP !== 'undefined' && AMP.instruPiano) {
      try {
        if (typeof AMP.instruPiano.then === 'function') {
          // Si c'est une Promise
          AMP.instruPiano.then(function (piano) {
            piano.play(36, AMP.actx.currentTime, { gain: AMP.volumeMidi })
              .stop(AMP.actx.currentTime + 0.75);
          });
        } else if (typeof AMP.instruPiano.play === 'function') {
          // Si c'est un objet direct
          AMP.instruPiano.play(36, AMP.actx.currentTime, { gain: AMP.volumeMidi })
            .stop(AMP.actx.currentTime + 0.75);
        }
      } catch (error) {
        console.log('🔧 Erreur lors du test audio Piano:', error);
      }
    }
  }, 1000);
}

