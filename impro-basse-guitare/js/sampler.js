/**
 * sampler.js : lecteur d'échantillons pour la basse, le piano et la guitare.
 *
 * Remplace soundfont-player (anciens fichiers *-ogg.js en base64).
 * Les sons sont de vrais fichiers OGG dans www/sons/instruments/, livrés
 * dans l'APK : tout fonctionne hors ligne.
 *
 * Un échantillon toutes les 3 notes ; les notes intermédiaires sont
 * obtenues en changeant légèrement la vitesse de lecture (au plus
 * 1 demi-ton et demi d'écart).
 *
 * Utilisation (même forme que l'ancien Soundfont.instrument) :
 *   Sampler.instrument(ctx, 'piano').then(function (piano) {
 *     piano.play(60, ctx.currentTime, { gain: 1 }).stop(ctx.currentTime + 2);
 *   });
 * La note peut être un numéro MIDI (60) ou un nom ('C4', 'Db4', 'C#4').
 *
 * Crédits des sons :
 * - Piano : Salamander Grand Piano, Alexander Holm, licence CC BY 3.0.
 * - Basse : basse électrique de « tonejs-instruments », Nicholaus Brosowsky,
 *   licence CC BY 3.0.
 */
var Sampler = (function () {
  'use strict';

  var DOSSIER = 'sons/instruments/';

  // gain : réglé pour garder à peu près le même volume que les anciens sons.
  var INSTRUMENTS = {
    basse: {
      notes: ['E1', 'G1', 'As1', 'Cs2', 'E2', 'G2', 'As2', 'Cs3',
              'E3', 'G3', 'As3', 'Cs4', 'E4', 'G4', 'As4', 'Cs5'],
      gain: 0.18,
      release: 0.25
    },
    piano: {
      notes: ['C1', 'Ds1', 'Fs1', 'A1', 'C2', 'Ds2', 'Fs2', 'A2',
              'C3', 'Ds3', 'Fs3', 'A3', 'C4', 'Ds4', 'Fs4', 'A4',
              'C5', 'Ds5', 'Fs5', 'A5', 'C6', 'Ds6', 'Fs6', 'A6', 'C7'],
      gain: 0.45,
      release: 0.6
    },
    guitare: {
      notes: ['E2', 'G2', 'As2', 'Cs3', 'E3', 'G3', 'As3', 'Cs4', 'E4', 'G4', 'As4', 'Cs5'],
      gain: 0.16,
      release: 0.2
    }
  };

  var DEMI_TONS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  // 'C4' -> 60, 'Cs4' / 'C#4' -> 61, 'Db4' -> 61
  function versMidi(note) {
    if (typeof note === 'number') return note;
    var m = /^([A-Ga-g])(s|#|b)?(-?\d)$/.exec(String(note));
    if (!m) return NaN;
    var n = DEMI_TONS[m[1].toUpperCase()];
    if (m[2] === 's' || m[2] === '#') n += 1;
    if (m[2] === 'b') n -= 1;
    return n + (parseInt(m[3], 10) + 1) * 12;
  }

  // Sortie commune à tous les sons (piano, basse, guitare, batterie). Joués ensemble, ils dépassent le
  // niveau maximal et le téléphone couperait net les pointes (grésillement) : au-dessus de 0,7,
  // elles sont arrondies. En dessous, le son n'est pas modifié.
  var MARGE = 3; // la courbe couvre des pointes jusqu'à 3 fois le niveau maximal
  var melange = null, melangeCtx = null;
  function mixage(ctx) {
    if (melangeCtx === ctx && melange) return melange;
    var courbe = new Float32Array(3001);
    for (var i = 0; i < courbe.length; i++) {
      var v = (i / 1500 - 1) * MARGE, a = Math.abs(v);
      courbe[i] = a <= 0.7 ? v : (v < 0 ? -1 : 1) * (0.7 + 0.29 * Math.tanh((a - 0.7) / 0.29));
    }
    var arrondi = ctx.createWaveShaper();
    arrondi.curve = courbe;
    arrondi.connect(ctx.destination);
    melange = ctx.createGain();
    melange.gain.value = 1 / MARGE;
    melange.connect(arrondi);
    melangeCtx = ctx;
    return melange;
  }

  // Un bus par contexte audio : un limiteur doux évite la saturation
  // quand plusieurs notes se superposent (accords).
  var bus = null, busCtx = null;
  function sortie(ctx) {
    if (busCtx === ctx && bus) return bus;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 6;
    comp.ratio.value = 8;
    comp.attack.value = 0.003;
    comp.release.value = 0.2;
    comp.connect(mixage(ctx));
    bus = comp;
    busCtx = ctx;
    return bus;
  }

  function charger(ctx, url) {
    return fetch(url)
      .then(function (r) {
        if (!r.ok) throw new Error('Son introuvable : ' + url);
        return r.arrayBuffer();
      })
      .then(function (b) {
        // forme à rappel : compatible avec les anciens WebView
        return new Promise(function (ok, ko) { ctx.decodeAudioData(b, ok, ko); });
      });
  }

  function creerLecteur(ctx, def, tampons) {
    var tries = tampons.slice().sort(function (a, b) { return a.midi - b.midi; });

    function plusProche(midi) {
      var meilleur = tries[0];
      for (var i = 1; i < tries.length; i++) {
        if (Math.abs(tries[i].midi - midi) < Math.abs(meilleur.midi - midi)) meilleur = tries[i];
      }
      return meilleur;
    }

    var actives = [];

    function play(note, quand, options) {
      var midi = versMidi(note);
      var opts = options || {};
      var debut = Math.max(quand || 0, ctx.currentTime);
      var vide = { stop: function () { return vide; } };
      if (isNaN(midi)) return vide;

      var ech = plusProche(midi);
      var src = ctx.createBufferSource();
      src.buffer = ech.buffer;
      // × (La de référence / 440) : tout joue en 432 Hz quand l'utilisateur le choisit (onglet Accordeur)
      src.playbackRate.value = Math.pow(2, (midi - ech.midi) / 12) * ((window.LS_REF_A4 || 440) / 440);

      var release = typeof opts.release === 'number' ? opts.release : def.release;
      var volume = (typeof opts.gain === 'number' ? opts.gain : 1) * def.gain;
      var env = ctx.createGain();
      env.gain.setValueAtTime(0, debut);
      env.gain.linearRampToValueAtTime(volume, debut + 0.005);

      src.connect(env);
      env.connect(sortie(ctx));
      src.start(debut);

      var voix = {
        stop: function (quandStop) {
          if (voix._arretee) return voix;
          voix._arretee = true;
          var t = Math.max(quandStop || 0, ctx.currentTime, debut + 0.01);
          try {
            env.gain.cancelScheduledValues(t);
            env.gain.setValueAtTime(volume, t);
            // extinction progressive (pas de clic)
            env.gain.setTargetAtTime(0, t, release / 4);
            src.stop(t + release + 0.05);
          } catch (e) {}
          return voix;
        }
      };
      src.onended = function () {
        try { env.disconnect(); } catch (e) {}
        var i = actives.indexOf(voix);
        if (i >= 0) actives.splice(i, 1);
      };
      actives.push(voix);
      if (typeof opts.duration === 'number') voix.stop(debut + opts.duration);
      return voix;
    }

    function stop(quand) {
      actives.slice().forEach(function (v) { v.stop(quand); });
    }

    return { play: play, start: play, stop: stop };
  }

  var cache = {};

  /**
   * Charge un instrument ('basse', 'piano' ou 'guitare') et renvoie une promesse
   * de lecteur. Les chargements sont mis en cache par contexte audio.
   */
  function instrument(ctx, nom) {
    var def = INSTRUMENTS[nom];
    if (!def) return Promise.reject(new Error('Instrument inconnu : ' + nom));
    var cle = nom;
    if (cache[cle] && cache[cle].ctx === ctx) return cache[cle].promesse;

    var promesse = Promise.all(def.notes.map(function (n) {
      return charger(ctx, DOSSIER + nom + '/' + n + '.ogg').then(function (buffer) {
        return { midi: versMidi(n), buffer: buffer };
      });
    })).then(function (tampons) {
      return creerLecteur(ctx, def, tampons);
    });
    promesse.catch(function () { delete cache[cle]; });
    cache[cle] = { ctx: ctx, promesse: promesse };
    return promesse;
  }

  return { instrument: instrument, versMidi: versMidi, mixage: mixage };
})();
