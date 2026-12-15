/*
 * Console de débogage à l'écran, chargée seulement avec ?debug=1 (voir index.html).
 * Écrit en ES5 : doit tourner sur de très vieux navigateurs, même si eruda échoue.
 * À charger AVANT eruda.js et avant tous les autres scripts.
 */
(function () {
  'use strict';

  var journal = [];
  var erreurs = []; // rappelées à la fin, pour tenir sur une seule capture
  var boite = null;

  // Panneau de secours, utilisé seulement si eruda ne démarre pas
  function afficheSecours() {
    if (!boite) {
      boite = document.createElement('pre');
      boite.id = 'debugSecours';
      boite.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:60%;overflow:auto;z-index:2147483647;' +
        'margin:0;padding:8px;background:#fff;color:#900;font:12px/1.4 monospace;white-space:pre-wrap;';
      document.documentElement.appendChild(boite);
    }
    boite.textContent = journal.join('\n');
  }

  function note(txt, erreur) {
    journal.push(txt);
    if (erreur) erreurs.push(txt);
    if (window.eruda && window.DEBUG_ERUDA_OK) {
      if (erreur) console.error(txt); else console.log(txt);
    } else if (boite) {
      afficheSecours();
    }
  }

  // Erreurs JS et fichiers non chargés (la phase de capture voit aussi les <script>, <img>...)
  window.addEventListener('error', function (e) {
    var c = e.target;
    if (c && c !== window && c.tagName) {
      note('[FICHIER NON CHARGÉ] ' + (c.src || c.href || c.tagName), true);
    } else {
      note('[ERREUR] ' + e.message + '\n  ' + String(e.filename || '').split('/').slice(-2).join('/') +
        ' ligne ' + e.lineno + ':' + e.colno, true);
    }
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    note('[PROMESSE REJETÉE] ' + (r && (r.stack || r.message) || r), true);
  });

  function syntaxe(code) {
    try { new Function(code); return 'oui'; } catch (e) { return 'NON'; }
  }
  function css(prop, val) {
    return window.CSS && CSS.supports && CSS.supports(prop, val) ? 'oui' : 'NON';
  }

  function infos() {
    var ua = navigator.userAgent;
    var chrome = /Chrome\/(\d+)/.exec(ua);
    var android = /Android ([\d.]+)/.exec(ua);
    return [
      '=== INFOS TÉLÉPHONE ===',
      'Android ' + (android ? android[1] : '?') + ' / moteur Chrome ' + (chrome ? chrome[1] : '?'),
      'Écran ' + window.innerWidth + 'x' + window.innerHeight + ' (x' + window.devicePixelRatio + ')',
      'JS  ?. : ' + syntaxe('var a;return a?.b') + ' | {...a} : ' + syntaxe('var a={};return {...a}') +
        ' | async : ' + syntaxe('return async function(){}'),
      'CSS inset : ' + css('inset', '0') + ' | min() : ' + css('width', 'min(1px,2px)') +
        ' | clamp() : ' + css('width', 'clamp(1px,2px,3px)'),
      'Audio : ' + (window.AudioContext ? 'oui' : window.webkitAudioContext ? 'webkit' : 'NON') +
        ' | indexedDB : ' + (window.indexedDB ? 'oui' : 'NON')
    ].join('\n');
  }

  // Appelé par index.html juste après eruda.js
  window.demarreDebug = function () {
    try {
      window.eruda.init({ tool: ['console', 'network', 'resources', 'info'], defaults: { displaySize: 60, transparency: 1 } });
      window.DEBUG_ERUDA_OK = true;
    } catch (e) {
      journal.push('[eruda indisponible] ' + e);
    }
  };

  window.addEventListener('load', function () {
    // Laisse le temps au préchargement des sons (1 s) d'échouer ou de réussir
    window.setTimeout(function () {
      note(infos());
      note('Audio : ' + (window.AMP && window.AMP.actx ? window.AMP.actx.state : 'non créé') +
        ' | textes : ' + (window.TutorielTextes ? 'oui' : 'NON'));
      var n = erreurs.length;
      note(n ? '=== ' + n + ' ERREUR(S) ===\n' + erreurs.slice(0, 5).join('\n') : '=== AUCUNE ERREUR AU DÉMARRAGE ===');
      if (window.DEBUG_ERUDA_OK) {
        window.eruda.show();
        window.eruda.show('console');
      } else {
        afficheSecours();
      }
    }, 2500);
  });
})();
