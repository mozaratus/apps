/**
 * Gestion de la modale des paramètres (Instruments / Audio).
 *
 * Même fonctionnement que #settingsButton dans learningStrings :
 * ouverture d'une fenêtre à onglets, sans masquer les éléments de la page.
 * La logique des instruments reste celle d'ImproBasseGuitare
 * (choixInstru / choixInstruGD / choixHautBas).
 */
(function () {
  'use strict';

  var modal = null;

  function getModal() {
    if (!modal) modal = document.getElementById('settingsModal');
    return modal;
  }

  function markSelected(element, selector) {
    if (!element) return;
    document.querySelectorAll(selector).forEach(function (card) {
      card.classList.remove('selectCase');
      card.classList.remove('selected');
      card.classList.add('unSelectCase');
    });
    element.classList.remove('unSelectCase');
    element.classList.add('selectCase');
  }

  /** Synchronise l'aspect des cartes avec l'état réel du manche. */
  function refreshInstrumentSelection() {
    if (typeof Manche === 'undefined') return;

    var instrument = document.getElementById(Manche.nomInstrument);
    if (instrument) markSelected(instrument, '#settingsModal [id^="choixIns_"]');

    var hand = Manche.sens === 'left' ? 'choixGD_Gauche' : 'choixGD_Droite';
    var handCard = document.getElementById(hand);
    if (handCard) markSelected(handCard, '#settingsModal [id^="choixGD_"]');
  }

  /** Les curseurs reprennent les valeurs courantes (sauvegardées par setCookies). */
  function refreshAudioSliders() {
    function setSlider(id, value, suffix) {
      var slider = document.getElementById(id);
      if (!slider || value === null || value === undefined || isNaN(value)) return;
      slider.value = value;
      var display = slider.nextSibling && slider.nextSibling.nextSibling;
      if (display) display.textContent = value + (suffix || '%');
    }

    if (typeof AMP !== 'undefined') {
      var midi = AMP.volumeMidi;
      if (midi !== undefined) {
        setSlider('range_midiVol', Math.round((midi > 10 ? midi / 10 : midi) * 10));
      }
      if (window.Batterie && typeof Batterie.getMaster === 'function') {
        setSlider('range_metronomeVol', Batterie.getMaster()); // = volume général de la batterie
      } else if (AMP.volumeMetronome !== undefined) {
        setSlider('range_metronomeVol', Math.round(AMP.volumeMetronome * 100));
      }
    }
  }

  function switchTab(tabName) {
    if (!getModal()) return;

    getModal().querySelectorAll('.modal-tab').forEach(function (button) {
      button.classList.toggle('active', button.dataset.tab === tabName);
    });
    getModal().querySelectorAll('.modal-tab-content').forEach(function (pane) {
      pane.classList.toggle('active', pane.id === tabName + '-tab');
    });

    if (tabName === 'instruments') refreshInstrumentSelection();
    if (tabName === 'audio') refreshAudioSliders();
    if (window.Batterie) {
      if (tabName === 'batterie') {
        var host = document.getElementById('batterie-host');
        if (host && !host.hasChildNodes()) Batterie.construireReglages(host);
        Batterie.majBoutonEcoute();
      } else {
        Batterie.arreterEcoute();
      }
    }
  }

  /** Libellés posés par ce fichier (onglets Batterie et Mes autres apps) et drapeaux des langues */
  function majLibelles(element) {
    // Libellé et contenu de l'onglet « Mes autres apps » dans la langue courante
    var batLabel = document.getElementById('batterieTabLabel');
    if (batLabel && window.Batterie) batLabel.textContent = Batterie.texte('tab');
    var batVol = document.getElementById('batterieVolLabel'); // onglet Audio : ex « Métronome »
    if (batVol && window.Batterie) batVol.textContent = Batterie.texte('tab');
    if (window.AccordeurImpro) window.AccordeurImpro.construire(); // onglet Accordeur
    if (window.AutresApps) {
      window.AutresApps.applyLabels(element);
      window.AutresApps.render(document.getElementById('autres-apps-host'));
    }
  }

  function majLangues() {
    var hote = document.getElementById('langue-host');
    if (!hote || !window.LangueMenu || !window.LanguageDetector) return;
    window.LangueMenu.render(hote, {
      langues: LanguageDetector.supportedLanguages,
      courante: function () { return (window.TutorielTextes && TutorielTextes.currentLang) || 'fr'; },
      choisir: function (code) {
        LanguageDetector.chooseLanguage(code);
        majLibelles(getModal());
      }
    });
  }

  function openSettingsModal(tabName) {
    var element = getModal();
    if (!element) return;
    element.style.display = 'block';
    majLibelles(element);
    majLangues();
    switchTab(tabName || 'instruments');
    // Évite le conflit : le tuto ne doit pas être lancé par-dessus les paramètres
    var tbtn = document.getElementById('tutorialStartButton');
    if (tbtn && !(window.Tutoriel && Tutoriel.isActive)) tbtn.style.display = 'none';
  }

  function closeSettingsModal() {
    var element = getModal();
    if (!element) return;
    element.style.display = 'none';
    if (window.Batterie) Batterie.arreterEcoute();
    if (typeof setCookies === 'function') setCookies();
    var tbtn = document.getElementById('tutorialStartButton');
    if (tbtn && !(window.Tutoriel && Tutoriel.isActive)) tbtn.style.display = '';
  }

  function selectInstrument(instrument) {
    var card = document.querySelector('#settingsModal [data-instrument="' + instrument + '"]');
    markSelected(card, '#settingsModal [id^="choixIns_"]');
    var target = document.getElementById('choixIns_' + instrument);
    if (target && typeof choixInstru === 'function') choixInstru(target);
  }

  function selectHandedness(handedness) {
    var card = document.querySelector('#settingsModal [data-handedness="' + handedness + '"]');
    markSelected(card, '#settingsModal [id^="choixGD_"]');
    var target = document.getElementById('choixGD_' + handedness);
    if (target && typeof choixInstruGD === 'function') choixInstruGD(target);
  }

  function selectPosition(position) {
    var card = document.querySelector('#settingsModal [data-position="' + position + '"]');
    markSelected(card, '#settingsModal [id^="choix_hautBas_div_"]');
    var target = document.getElementById('choix_hautBas_div_' + (position === 'Haut' ? 'H' : 'B'));
    if (target && typeof choixHautBas === 'function') {
      choixHautBas(target, position === 'Haut' ? 'haut' : 'bas');
    }
  }

  window.SettingsModal = {
    open: openSettingsModal,
    close: closeSettingsModal,
    switchTab: switchTab
  };
  window.openSettingsModal = openSettingsModal;
  window.closeSettingsModal = closeSettingsModal;
  window.switchTab = switchTab;
  window.selectInstrument = selectInstrument;
  window.selectHandedness = selectHandedness;
  window.selectPosition = selectPosition;

  document.addEventListener('DOMContentLoaded', function () {
    var element = getModal();
    if (!element) return;

    element.style.display = 'none';

    element.addEventListener('click', function (event) {
      if (event.target === element) closeSettingsModal();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && element.style.display !== 'none') closeSettingsModal();
    });

    refreshInstrumentSelection();
    refreshAudioSliders();
  });
})();
