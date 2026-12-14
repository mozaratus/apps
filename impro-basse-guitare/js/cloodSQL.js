/**
 * cloodSQL.js
 * 
 * Ce module gère l'importation et l'exportation des partitions, ainsi que leur
 * synchronisation avec le stockage local. Il permet de sauvegarder et charger
 * des partitions depuis des fichiers texte.
 * 
 * Variables globales principales :
 * - recup_arr : Tableau des partitions récupérées
 * - liste_arr : Liste des partitions disponibles
 * - nbP : Nombre de partitions
 * - numPSelect : Index de la partition sélectionnée
 * - actionEncours : Action en cours
 * - bdd_arr : Tableau de la base de données
 * - filename : Nom du fichier en cours
 * 
 * Fonctions principales :
 * 
 * CloodSql.initUpdate()
 * - Appelé par : Initialisation de l'application
 * - Fonction : Initialise les données
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * CloodSql.read_file_evt(evt)
 * - Appelé par : Sélection d'un fichier
 * - Fonction : Lit un fichier de partition
 * - Paramètres : 
 *   - evt : Event (événement de sélection de fichier)
 * - Retour : Aucun
 * 
 * CloodSql.initEvent()
 * - Appelé par : Initialisation de l'application
 * - Fonction : Initialise les écouteurs d'événements
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * CloodSql.exportDb2TxtFile()
 * - Appelé par : Bouton d'exportation
 * - Fonction : Exporte les partitions en fichier texte
 * - Paramètres : Aucun
 * - Retour : Aucun
 * 
 * CloodSql.updateBDAfterImport(data)
 * - Appelé par : Importation de fichier
 * - Fonction : Met à jour la base après import
 * - Paramètres : 
 *   - data : string (données importées)
 * - Retour : Aucun
 * 
 * CloodSql.savePartoche_arrAsJsonSql(arr)
 * - Appelé par : Sauvegarde d'une partition
 * - Fonction : Sauvegarde une partition en JSON
 * - Paramètres : 
 *   - arr : Array (données de la partition)
 * - Retour : Aucun
 * 
 * CloodSql.loadAllPartocheHead_FromSqll(arr)
 * - Appelé par : Chargement des partitions
 * - Fonction : Charge les en-têtes des partitions
 * - Paramètres : 
 *   - arr : Array (données des partitions)
 * - Retour : Aucun
 * 
 * CloodSql.loadPartoche4Arr_FromSqll(name, partoche)
 * - Appelé par : Sélection d'une partition
 * - Fonction : Charge une partition spécifique
 * - Paramètres : 
 *   - name : string (nom de la partition)
 *   - partoche : string (données de la partition)
 * - Retour : Aucun
 */

function CloodSql() {}

CloodSql.recup_arr = []
CloodSql.liste_arr = [];
CloodSql.nbP = 0;
CloodSql.numPSelect = 0;
CloodSql.actionEncours = "";
CloodSql.modif4Update_b = false;
CloodSql.bdd_arr = [];
CloodSql.filename = "";
CloodSql.isSaving = false;

/**
 * Traductions pour les boutons BDD / partitions et leurs info-bulles (8 langues supportées)
 */
CloodSql.i18n = {
  fr: {
    newPartition: "Nouvelle partition vierge",
    saveAsPartition: "Enregistrer le morceau actuel sous…",
    resetPresets: "Réinitialiser les morceaux par défaut",
    exportDb: "Exporter toutes les partitions",
    importDb: "Importer des partitions",
    presetBadge: "Morceau par défaut (protégé)",
    saveAsTitle: "Enregistrer la partition actuelle",
    copySuffix: " (copie)",
    resetTitle: "Réinitialiser les morceaux par défaut ?",
    resetDesc: "Les morceaux d'origine seront restaurés. Vos morceaux personnels ne seront pas supprimés.",
    insertChord: "Insérer un accord",
    closeEditor: "Fermer l'éditeur",
    newPartitionTitle: "Nouvelle partition",
    newPartitionDefaultName: "Nouvelle partition",
    renamePartitionTitle: "Renommer la partition",
    transposeUp: "Transposer vers le haut",
    transposeDown: "Transposer vers le bas",
    octaveUp: "Octave supérieure",
    octaveDown: "Octave inférieure",
    confirm: "Confirmer",
    cancel: "Annuler",
    settings: "Paramètres",
    close: "Fermer",
    instruments: "Instruments",
    audio: "Audio",
    volumes: "Volumes",
    accordPiano: "Accord / Piano",
    metronome: "Métronome",
    importError: "Erreur lors de l'import du fichier. Vérifiez le format.",
    leftHanded: "Gaucher",
    rightHanded: "Droitier",
    bass4: "Basse 4 Cordes",
    bass5: "Basse 5 Cordes",
    guitar: "Guitare",
    untitled: "Sans titre",
    jamPractice: "Pratique",
    jamTempoAuto: "Tempo +5 BPM à chaque tour",
    jamKeyCycle: "Changer de tonalité à chaque tour (par quartes)",
    jamRootless: "Piano sans fondamentale (tu joues la basse)"
  },
  en: {
    newPartition: "New blank chart",
    saveAsPartition: "Save current chart as…",
    resetPresets: "Reset the default songs",
    exportDb: "Export all charts",
    importDb: "Import charts",
    presetBadge: "Default song (protected)",
    saveAsTitle: "Save current chart",
    copySuffix: " (copy)",
    resetTitle: "Reset default songs?",
    resetDesc: "The original songs will be restored. Your personal songs will not be deleted.",
    insertChord: "Insert a chord",
    closeEditor: "Close editor",
    newPartitionTitle: "New chart",
    newPartitionDefaultName: "New chart",
    renamePartitionTitle: "Rename chart",
    transposeUp: "Transpose up",
    transposeDown: "Transpose down",
    octaveUp: "Octave up",
    octaveDown: "Octave down",
    confirm: "Confirm",
    cancel: "Cancel",
    settings: "Settings",
    close: "Close",
    instruments: "Instruments",
    audio: "Audio",
    volumes: "Volumes",
    accordPiano: "Chord / Piano",
    metronome: "Metronome",
    importError: "Error importing file. Check the format.",
    leftHanded: "Left-handed",
    rightHanded: "Right-handed",
    bass4: "4-string Bass",
    bass5: "5-string Bass",
    guitar: "Guitar",
    untitled: "Untitled",
    jamPractice: "Practice",
    jamTempoAuto: "Tempo +5 BPM on each loop",
    jamKeyCycle: "Change key on each loop (in fourths)",
    jamRootless: "Piano without the root (you play the bass)"
  },
  it: {
    newPartition: "Nuovo spartito vuoto",
    saveAsPartition: "Salva gli accordi attuali come…",
    resetPresets: "Ripristina i brani predefiniti",
    exportDb: "Esporta tutti gli spartiti",
    importDb: "Importa spartiti",
    presetBadge: "Brano predefinito (protetto)",
    saveAsTitle: "Salva lo spartito attuale",
    copySuffix: " (copia)",
    resetTitle: "Ripristinare i brani predefiniti?",
    resetDesc: "I brani originali verranno ripristinati. I tuoi brani personali non saranno eliminati.",
    insertChord: "Inserisci un accordo",
    closeEditor: "Chiudi editor",
    newPartitionTitle: "Nuovo spartito",
    newPartitionDefaultName: "Nuovo spartito",
    renamePartitionTitle: "Rinomina spartito",
    transposeUp: "Trasponi su",
    transposeDown: "Trasponi giù",
    octaveUp: "Ottava su",
    octaveDown: "Ottava giù",
    confirm: "Conferma",
    cancel: "Annulla",
    settings: "Impostazioni",
    close: "Chiudi",
    instruments: "Strumenti",
    audio: "Audio",
    volumes: "Volumi",
    accordPiano: "Accordo / Piano",
    metronome: "Metronomo",
    importError: "Errore durante l'importazione del file. Controlla il formato.",
    leftHanded: "Mancino",
    rightHanded: "Destrorso",
    bass4: "Basso 4 corde",
    bass5: "Basso 5 corde",
    guitar: "Chitarra",
    untitled: "Senza titolo",
    jamPractice: "Pratica",
    jamTempoAuto: "Tempo +5 BPM a ogni giro",
    jamKeyCycle: "Cambia tonalità a ogni giro (per quarte)",
    jamRootless: "Piano senza fondamentale (suoni tu il basso)"
  },
  de: {
    newPartition: "Neue leere Partitur",
    saveAsPartition: "Aktuelle Akkorde speichern unter…",
    resetPresets: "Standard-Songs zurücksetzen",
    exportDb: "Alle Partituren exportieren",
    importDb: "Partituren importieren",
    presetBadge: "Standard-Song (geschützt)",
    saveAsTitle: "Aktuelle Partitur speichern",
    copySuffix: " (Kopie)",
    resetTitle: "Standard-Songs zurücksetzen?",
    resetDesc: "Die Original-Songs werden wiederhergestellt. Ihre eigenen Songs bleiben erhalten.",
    insertChord: "Akkord einfügen",
    closeEditor: "Editor schließen",
    newPartitionTitle: "Neue Partitur",
    newPartitionDefaultName: "Neue Partitur",
    renamePartitionTitle: "Partitur umbenennen",
    transposeUp: "Nach oben transponieren",
    transposeDown: "Nach unten transponieren",
    octaveUp: "Oktave höher",
    octaveDown: "Oktave tiefer",
    confirm: "Bestätigen",
    cancel: "Abbrechen",
    settings: "Einstellungen",
    close: "Schließen",
    instruments: "Instrumente",
    audio: "Audio",
    volumes: "Lautstärke",
    accordPiano: "Akkord / Klavier",
    metronome: "Metronom",
    importError: "Fehler beim Import der Datei. Bitte Format prüfen.",
    leftHanded: "Linkshänder",
    rightHanded: "Rechtshänder",
    bass4: "4-saitiger Bass",
    bass5: "5-saitiger Bass",
    guitar: "Gitarre",
    untitled: "Ohne Titel",
    jamPractice: "Üben",
    jamTempoAuto: "Tempo +5 BPM pro Durchlauf",
    jamKeyCycle: "Tonart pro Durchlauf wechseln (in Quarten)",
    jamRootless: "Klavier ohne Grundton (du spielst den Bass)"
  },
  es: {
    newPartition: "Nueva partitura en blanco",
    saveAsPartition: "Guardar los acordes actuales como…",
    resetPresets: "Restablecer las canciones predeterminadas",
    exportDb: "Exportar todas las partituras",
    importDb: "Importar partituras",
    presetBadge: "Canción predeterminada (protegida)",
    saveAsTitle: "Guardar la partitura actual",
    copySuffix: " (copia)",
    resetTitle: "¿Restablecer las canciones predeterminadas?",
    resetDesc: "Se restaurarán las canciones originales. Tus canciones personales no se eliminarán.",
    insertChord: "Insertar un acorde",
    closeEditor: "Cerrar editor",
    newPartitionTitle: "Nueva partitura",
    newPartitionDefaultName: "Nueva partitura",
    renamePartitionTitle: "Renombrar partitura",
    transposeUp: "Transponer hacia arriba",
    transposeDown: "Transponer hacia abajo",
    octaveUp: "Subir octava",
    octaveDown: "Bajar octava",
    confirm: "Confirmar",
    cancel: "Cancelar",
    settings: "Ajustes",
    close: "Cerrar",
    instruments: "Instrumentos",
    audio: "Audio",
    volumes: "Volúmenes",
    accordPiano: "Acorde / Piano",
    metronome: "Metrónomo",
    importError: "Error al importar el archivo. Comprueba el formato.",
    leftHanded: "Zurdo",
    rightHanded: "Diestro",
    bass4: "Bajo de 4 cuerdas",
    bass5: "Bajo de 5 cuerdas",
    guitar: "Guitarra",
    untitled: "Sin título",
    jamPractice: "Práctica",
    jamTempoAuto: "Tempo +5 BPM en cada vuelta",
    jamKeyCycle: "Cambiar de tonalidad en cada vuelta (por cuartas)",
    jamRootless: "Piano sin fundamental (tú tocas el bajo)"
  },
  zh: {
    newPartition: "新建空白乐谱",
    saveAsPartition: "将当前和弦另存为…",
    resetPresets: "重置默认曲目",
    exportDb: "导出所有乐谱",
    importDb: "导入乐谱",
    presetBadge: "默认曲目（已保护）",
    saveAsTitle: "保存当前乐谱",
    copySuffix: " (副本)",
    resetTitle: "重置默认曲目？",
    resetDesc: "将恢复原始曲目。您的个人曲目不会被删除。",
    insertChord: "插入和弦",
    closeEditor: "关闭编辑器",
    newPartitionTitle: "新建乐谱",
    newPartitionDefaultName: "新建乐谱",
    renamePartitionTitle: "重命名乐谱",
    transposeUp: "向上移调",
    transposeDown: "向下移调",
    octaveUp: "升高八度",
    octaveDown: "降低八度",
    confirm: "确认",
    cancel: "取消",
    settings: "设置",
    close: "关闭",
    instruments: "乐器",
    audio: "音频",
    volumes: "音量",
    accordPiano: "和弦 / 钢琴",
    metronome: "节拍器",
    importError: "导入文件时出错。请检查格式。",
    leftHanded: "左手",
    rightHanded: "右手",
    bass4: "4弦贝斯",
    bass5: "5弦贝斯",
    guitar: "吉他",
    untitled: "无标题",
    jamPractice: "练习",
    jamTempoAuto: "每轮速度 +5 BPM",
    jamKeyCycle: "每轮换调（按四度）",
    jamRootless: "钢琴不弹根音（由你弹贝斯）"
  },
  hi: {
    newPartition: "नया खाली चार्ट",
    saveAsPartition: "वर्तमान कॉर्ड्स को नए नाम से सहेजें…",
    resetPresets: "डिफ़ॉल्ट गाने रीसेट करें",
    exportDb: "सभी चार्ट निर्यात करें",
    importDb: "चार्ट आयात करें",
    presetBadge: "डिफ़ॉल्ट गाना (सुरक्षित)",
    saveAsTitle: "वर्तमान चार्ट सहेजें",
    copySuffix: " (कॉपी)",
    resetTitle: "डिफ़ॉल्ट गाने रीसेट करें?",
    resetDesc: "मूल गाने पुनर्स्थापित किए जाएंगे। आपके व्यक्तिगत गाने नहीं हटाए जाएंगे।",
    insertChord: "एक कॉर्ड डालें",
    closeEditor: "एडिटर बंद करें",
    newPartitionTitle: "नया चार्ट",
    newPartitionDefaultName: "नया चार्ट",
    renamePartitionTitle: "चार्ट का नाम बदलें",
    transposeUp: "ऊपर ट्रांसपोज़ करें",
    transposeDown: "नीचे ट्रांसपोज़ करें",
    octaveUp: "ऑक्टेव ऊपर",
    octaveDown: "ऑक्टेव नीचे",
    confirm: "पुष्टि करें",
    cancel: "रद्द करें",
    settings: "सेटिंग्स",
    close: "बंद करें",
    instruments: "वाद्य यंत्र",
    audio: "ऑडियो",
    volumes: "वॉल्यूम",
    accordPiano: "कॉर्ड / पियानो",
    metronome: "मेट्रोनोम",
    importError: "फ़ाइल आयात करते समय त्रुटि। प्रारूप जांचें।",
    leftHanded: "बाएं हाथ",
    rightHanded: "दाएं हाथ",
    bass4: "4-स्ट्रिंग बेस",
    bass5: "5-स्ट्रिंग बेस",
    guitar: "गिटार",
    untitled: "शीर्षकहीन",
    jamPractice: "अभ्यास",
    jamTempoAuto: "हर चक्र में टेम्पो +5 BPM",
    jamKeyCycle: "हर चक्र में की बदलें (चौथे स्वर से)",
    jamRootless: "पियानो बिना रूट नोट (बेस आप बजाएँ)"
  },
  ar: {
    newPartition: "مقطوعة فارغة جديدة",
    saveAsPartition: "حفظ التآلفات الحالية باسم…",
    resetPresets: "إعادة تعيين المقطوعات الافتراضية",
    exportDb: "تصدير جميع المقطوعات",
    importDb: "استيراد المقطوعات",
    presetBadge: "مقطوعة افتراضية (محمية)",
    saveAsTitle: "حفظ المقطوعة الحالية",
    copySuffix: " (نسخة)",
    resetTitle: "إعادة تعيين المقطوعات الافتراضية؟",
    resetDesc: "ستتم استعادة المقطوعات الأصلية. لن يتم حذف مقطوعاتك الشخصية.",
    insertChord: "إدراج توافق",
    closeEditor: "إغلاق المحرر",
    newPartitionTitle: "مقطوعة جديدة",
    newPartitionDefaultName: "مقطوعة جديدة",
    renamePartitionTitle: "إعادة تسمية المقطوعة",
    transposeUp: "نقل للأعلى",
    transposeDown: "نقل للأسفل",
    octaveUp: "أوكتاف أعلى",
    octaveDown: "أوكتاف أدنى",
    confirm: "تأكيد",
    cancel: "إلغاء",
    settings: "الإعدادات",
    close: "إغلاق",
    instruments: "الآلات",
    audio: "الصوت",
    volumes: "مستويات الصوت",
    accordPiano: "توافق / بيانو",
    metronome: "الميترونوم",
    importError: "خطأ أثناء استيراد الملف. تحقق من التنسيق.",
    leftHanded: "أعسر",
    rightHanded: "أيمن",
    bass4: "باس 4 أوتار",
    bass5: "باس 5 أوتار",
    guitar: "غيتار",
    untitled: "بدون عنوان",
    jamPractice: "تمرين",
    jamTempoAuto: "الإيقاع +5 BPM في كل دورة",
    jamKeyCycle: "تغيير المقام في كل دورة (بالرابعات)",
    jamRootless: "البيانو بدون النغمة الأساسية (أنت تعزف الباص)"
  }
};

CloodSql.getLang = function() {
  if (typeof TutorielTextes !== "undefined" && TutorielTextes.currentLang && CloodSql.i18n[TutorielTextes.currentLang]) {
    return TutorielTextes.currentLang;
  }
  try {
    const saved = localStorage.getItem("improBasseGuitare_app_language") || localStorage.getItem("improBasseGuitare_tutoriel_lang") || localStorage.getItem("app_language") || localStorage.getItem("tutoriel_lang");
    if (saved && CloodSql.i18n[saved]) return saved;
  } catch (e) {}
  return "fr";
};

CloodSql.t = function(key) {
  const lang = CloodSql.getLang();
  return (CloodSql.i18n[lang] && CloodSql.i18n[lang][key]) || CloodSql.i18n.fr[key] || key;
};

/**
 * Applique les traductions déclarées dans le HTML :
 * data-i18n (texte), data-i18n-title, data-i18n-aria, data-i18n-alt, data-i18n-tooltip
 */
CloodSql.applyI18nAttributes = function(root) {
  const scope = root || document;
  const attrs = [
    ["data-i18n-title", "title"],
    ["data-i18n-aria", "aria-label"],
    ["data-i18n-alt", "alt"],
    ["data-i18n-tooltip", "data-tooltip"]
  ];
  scope.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = CloodSql.t(el.getAttribute("data-i18n"));
  });
  attrs.forEach(([dataAttr, target]) => {
    scope.querySelectorAll("[" + dataAttr + "]").forEach(el => {
      el.setAttribute(target, CloodSql.t(el.getAttribute(dataAttr)));
    });
  });
  try { document.documentElement.lang = CloodSql.getLang(); } catch (e) {}
};

CloodSql.applyButtonTooltips = function() {
  CloodSql.applyI18nAttributes();
  const map = [
    ["#newPartition", "newPartition"],
    ["#storageUp", "saveAsPartition"],
    ["#resetPresetsBtn", "resetPresets"],
    ["#dataSql2txtFile", "exportDb"],
    ["#readFile4Sql", "importDb"],
    [".valideEtNew", "insertChord"],
    [".valideEtFerme", "closeEditor"],
    [".btnTranspUp", "transposeUp"],
    [".btnTranspDwn", "transposeDown"],
    [".btnOctaveUp", "octaveUp"],
    [".btnOctaveDwn", "octaveDown"]
  ];
  map.forEach(([selector, key]) => {
    const el = document.querySelector(selector);
    if (el) {
      const label = CloodSql.t(key);
      el.setAttribute("title", label);
      el.setAttribute("data-tooltip", label);
      el.setAttribute("aria-label", label);
    }
  });

  // Textes UI statiques (paramètres / confirm)
  const textMap = [
    ["#settingsButton", "settings", "aria"],
    ["#settingsModal .modal-header h2 span", "settings", "text"],
    ["#settingsModal .modal-close", "close", "aria"],
    ["#settingsModal .modal-tab[data-tab='instruments'] span", "instruments", "text"],
    ["#settingsModal .modal-tab[data-tab='audio'] span", "audio", "text"],
    ["#settingsModal #instruments-tab .options-row .handedness-card[data-handedness='Droite'] span", "leftHanded", "text"],
    ["#settingsModal #instruments-tab .options-row .handedness-card[data-handedness='Gauche'] span", "rightHanded", "text"],
    ["#settingsModal #choixIns_B4 span", "bass4", "text"],
    ["#settingsModal #choixIns_B5 span", "bass5", "text"],
    ["#settingsModal #choixIns_G span", "guitar", "text"],
    ["#settingsModal #audio-tab h3 span", "volumes", "text"],
    [".dialog-overlay .doAction", "confirm", "aria"],
    [".dialog-overlay .okAction", "confirm", "aria"],
    [".dialog-overlay .cancelAction", "cancel", "aria"]
  ];
  textMap.forEach(([selector, key, mode]) => {
    const el = document.querySelector(selector);
    if (!el) return;
    const label = CloodSql.t(key);
    if (mode === "text") el.textContent = label;
    else {
      el.setAttribute("title", label);
      el.setAttribute("aria-label", label);
    }
  });

  // Re-appliquer aussi les libellés du tutoriel si dispo
  try {
    if (window.Tutoriel && typeof Tutoriel.applyLanguageToUI === 'function') {
      // évite boucle lourde: seulement labels boutons déjà gérés ailleurs
    }
  } catch (e) {}

  document.querySelectorAll("#listeLoadP_div .preset-badge").forEach(badge => {
    badge.setAttribute("title", CloodSql.t("presetBadge"));
  });
};

document.addEventListener("tutorialLanguageChanged", CloodSql.applyButtonTooltips);
document.addEventListener("languageDetected", CloodSql.applyButtonTooltips);
document.addEventListener("DOMContentLoaded", CloodSql.applyButtonTooltips);

/**
 * Indique si une partition fait partie des morceaux par défaut (presets)
 */
CloodSql.isPreset = function(partition) {
  if (!partition) return false;
  if (partition.isPreset === true) return true;
  return CloodSql.liste_arr.some(m => m.n === partition.nom);
};

CloodSql.isPresetId = function(id) {
  if (!id || id <= 0) return false;
  const partition = CloodSql.recup_arr.find(p => p.id === id);
  return CloodSql.isPreset(partition);
};


CloodSql.liste_arr.push({
  p: [
    { "fdtal": "D", "numMode": 3, "duree": 120 },
    { "fdtal": "G", "numMode": 2, "duree": 120 },
    { "fdtal": "C", "numMode": 4, "duree": 120 },
    { "fdtal": "C", "numMode": 4, "duree": 120 }
  ],
  n: 'II V I'
});

CloodSql.liste_arr.push({
  p: [
    { "fdtal": "B", "numMode": 5, "duree": 120 },
    { "fdtal": "E", "numMode": 2, "duree": 120 },
    { "fdtal": "A", "numMode": 3, "duree": 120 },
    { "fdtal": "A", "numMode": 3, "duree": 120 }
  ],
  n: 'II V I mineur'
});

CloodSql.liste_arr.push({
  p: [
    { "fdtal": "C", "numMode": 4, "duree": 120 },
    { "fdtal": "A", "numMode": 3, "duree": 120 },
    { "fdtal": "D", "numMode": 3, "duree": 120 },
    { "fdtal": "G", "numMode": 2, "duree": 120 }
  ],
  n: 'I VI II V'
});

CloodSql.liste_arr.push({
  p: [
    { "fdtal": "A", "numMode": 2, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "A", "numMode": 2, "duree": 120, "rythme": "pop" },
    { "fdtal": "A", "numMode": 2, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "A", "numMode": 2, "duree": 120, "rythme": "pulsation" },
    { "fdtal": "D", "numMode": 2, "duree": 120, "rythme": "deuxBlanches" },
    { "fdtal": "D", "numMode": 2, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "A", "numMode": 2, "duree": 120, "rythme": "balancier" },
    { "fdtal": "A", "numMode": 2, "duree": 120, "rythme": "pop" },
    { "fdtal": "E", "numMode": 2, "duree": 120, "rythme": "balancier" },
    { "fdtal": "D", "numMode": 2, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "A", "numMode": 2, "duree": 120, "rythme": "deuxBlanches" },
    { "fdtal": "E", "numMode": 2, "duree": 120, "rythme": "pop" }
  ],
  n: 'Blues A7 (12)'
});

CloodSql.liste_arr.push({
  p: [
    { "fdtal": "A", "numMode": 3, "duree": 120, "rythme": "tenue" },
    { "fdtal": "A", "numMode": 3, "duree": 120, "rythme": "balancier" },
    { "fdtal": "A", "numMode": 3, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "A", "numMode": 3, "duree": 120, "rythme": "pop" },
    { "fdtal": "D", "numMode": 3, "duree": 120, "rythme": "deuxBlanches" },
    { "fdtal": "D", "numMode": 3, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "A", "numMode": 3, "duree": 120, "rythme": "tenue" },
    { "fdtal": "A", "numMode": 3, "duree": 120, "rythme": "pop" },
    { "fdtal": "F", "numMode": 2, "duree": 120, "rythme": "balancier" },
    { "fdtal": "E", "numMode": 2, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "A", "numMode": 3, "duree": 120, "rythme": "deuxBlanches" },
    { "fdtal": "E", "numMode": 2, "duree": 120, "rythme": "pop" }
  ],
  n: 'Blues Am7 (12)'
});

CloodSql.liste_arr.push({
  p: [
    { "fdtal": "C", "numMode": 0, "duree": 120, "rythme": "balancier" },
    { "fdtal": "G", "numMode": 0, "duree": 120, "rythme": "balancier" },
    { "fdtal": "A", "numMode": 1, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "F", "numMode": 0, "duree": 120, "rythme": "pop" }
  ],
  n: 'C G Am F'
});

CloodSql.liste_arr.push({
  p: [
    { "fdtal": "C", "numMode": 0, "duree": 120, "rythme": "pop" },
    { "fdtal": "A", "numMode": 1, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "F", "numMode": 0, "duree": 120, "rythme": "balancier" },
    { "fdtal": "G", "numMode": 0, "duree": 120, "rythme": "pulsation" }
  ],
  n: 'C Am F G'
});

CloodSql.liste_arr.push({
  p: [
    { "fdtal": "A", "numMode": 1, "duree": 120, "rythme": "tenue" },
    { "fdtal": "F", "numMode": 0, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "C", "numMode": 0, "duree": 120, "rythme": "balancier" },
    { "fdtal": "G", "numMode": 0, "duree": 120, "rythme": "pop" }
  ],
  n: 'Am F C G'
});

CloodSql.liste_arr.push({
  p: [
    { "fdtal": "A", "numMode": 1, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "G", "numMode": 0, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "F", "numMode": 0, "duree": 120, "rythme": "deuxBlanches" },
    { "fdtal": "E", "numMode": 0, "duree": 120, "rythme": "pulsation" }
  ],
  n: 'Am G F E'
});

CloodSql.liste_arr.push({
  p: [
    { "fdtal": "G", "numMode": 0, "duree": 120, "rythme": "pop" },
    { "fdtal": "C", "numMode": 0, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "D", "numMode": 0, "duree": 120, "rythme": "balancier" },
    { "fdtal": "D", "numMode": 0, "duree": 120, "rythme": "pulsation" }
  ],
  n: 'G C D'
});

CloodSql.liste_arr.push({
  p: [
    { "fdtal": "A", "numMode": 1, "duree": 120, "rythme": "balancier" },
    { "fdtal": "D", "numMode": 1, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "E", "numMode": 1, "duree": 120, "rythme": "deuxBlanches" },
    { "fdtal": "E", "numMode": 1, "duree": 120, "rythme": "pop" }
  ],
  n: 'Am Dm Em'
});

CloodSql.liste_arr.push({
  p: [
    { "fdtal": "D", "numMode": 3, "duree": 120, "rythme": "tenue" },
    { "fdtal": "D", "numMode": 3, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "G", "numMode": 2, "duree": 120, "rythme": "balancier" },
    { "fdtal": "G", "numMode": 2, "duree": 120, "rythme": "pop" }
  ],
  n: 'Dm7 G7'
});

CloodSql.liste_arr.push({
  p: [
    { "fdtal": "G", "numMode": 2, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "F", "numMode": 0, "duree": 120, "rythme": "pop" }
  ],
  n: 'G7 F'
});

CloodSql.liste_arr.push({
  p: [
    { "fdtal": "E", "numMode": 9, "duree": 120, "rythme": "tresillo" },
    { "fdtal": "E", "numMode": 9, "duree": 120, "rythme": "pop" }
  ],
  n: 'E7#9'
});

/**
 * INIT
 */
CloodSql.initUpdate = function() {
  // Initialiser le titre avec une valeur vide
  document.querySelector('#titreP').innerHTML = '';
  
  // Récupérer les données
  CloodSql.getLesData();
}


/**
 * Event déclenché par le input type file.
 */
CloodSql.read_file_evt = function(evt) {
  // // console.log("evt %o", evt);
  var f = evt.target.files[0];
  if (f) {
    var r = new FileReader();
    r.onload = function(e) {
      CloodSql.updateBDAfterImport(e.target.result);
    };
    r.readAsText(f);
  }
}



// Event
CloodSql.initEvent = function() {
  //
  // Lecture partoche
  document.querySelector('#fileToLoad').addEventListener('click', CloodSql.read_file_evt, false);
  document.querySelector('#fileToLoad').addEventListener('change', CloodSql.read_file_evt, false);
  document.querySelector('#readFile4Sql').addEventListener('click', function(event) {
    event.stopPropagation();
    document.querySelector('#fileToLoad').click();
  });

  document.querySelector('#dataSql2txtFile').addEventListener('click', function(event) {
    event.stopPropagation();
    CloodSql.exportDb2TxtFile();
  });

  const resetPresetsBtn = document.querySelector('#resetPresetsBtn');
  if (resetPresetsBtn) {
    resetPresetsBtn.addEventListener('click', function(event) {
      event.stopPropagation();
      window.removeEventListener('click', Ihm_glob.cacheSauvegarde);

      const doActionBtn = document.querySelector('.doAction');
      const okActionBtn = document.querySelector('.okAction');
      if (doActionBtn) doActionBtn.style.display = 'inline-block';
      if (okActionBtn) okActionBtn.style.display = 'none';

      Confirm.send(
        "<img src='img/confirm/questionTriangle.svg' width='50' />",
        "<div class='titreEditP'>" + CloodSql.t("resetTitle") + "</div>" +
        "<p style='font-size:13px; margin:8px 0 0;'>" + CloodSql.t("resetDesc") + "</p>",
        function() {
          Sqll.resetPresets();
          window.addEventListener('click', Ihm_glob.cacheSauvegarde);
        },
        function() {
          window.addEventListener('click', Ihm_glob.cacheSauvegarde);
        }
      );
    });
  }

  CloodSql.applyButtonTooltips();

  // Nouvelle partition
  let isCreatingPartition = false; // Gère si un processus de création est en cours (pour éviter les doubles confirmations)
  let lastClickTime = 0; // Pour éviter les doubles clics très rapides sur le bouton

  document.querySelector('#newPartition').addEventListener('click', function(event) {
    const now = Date.now();
    // console.log("=== Clic sur newPartition ===");
    // console.log("Temps depuis dernier clic:", now - lastClickTime);
    // console.log("isCreatingPartition globale:", isCreatingPartition);

    event.stopPropagation();
    event.preventDefault(); // Empêcher l'action par défaut (potentiellement lier à l'évènement de confirmation) et la propagation.

    // Empêcher le double déclenchement de l'événement Clic trop rapide sur le bouton
    if (now - lastClickTime < 500) {
       // console.log("Clic bouton trop rapide, ignoré.");
       return;
    }
    lastClickTime = now;

    // Si un processus de création est déjà en cours (flag défini au début du prompt), ignorer ce clic.
    if (isCreatingPartition) {
      // console.log("Processus de création (prompt) déjà en cours, ignoré.");
      return;
    }

    // Définir le flag global juste avant d'ouvrir le prompt
    isCreatingPartition = true;
    // console.log("Flag isCreatingPartition défini à true avant prompt.");

    // console.log("=== Ouverture du prompt de création ===");

    // On retire l'écouteur de cache pour que le clic sur OK/Cancel du prompt ne le déclenche pas
    window.removeEventListener('click', Ihm_glob.cacheSauvegarde);

    // Désactiver temporairement le bouton pendant que le prompt est ouvert et que le processus s'exécute.
    const newPartitionBtn = document.querySelector('#newPartition');
    if(newPartitionBtn) newPartitionBtn.style.pointerEvents = 'none';
    // console.log("Bouton newPartition désactivé.");

    Confirm.prompt("<img src='img/confirm/questionTriangle.svg' width='50' />",
      "<div class='titreEditP'>" + CloodSql.t("newPartitionTitle") + "</div>" +
      "<input type='text' id='filname_id' value='" + CloodSql.t("newPartitionDefaultName").replace(/'/g, "&#39;") + "' />" +
      "<img class='mrc2smart' src='img/confirm/_moceauSmart.svg' width='260' />",
      // Callback de confirmation (quand l'utilisateur clique sur OK)
      async function() {
        // console.log("--- Début du callback de confirmation --- Nouvelle partition");
        // console.log("isCreatingPartition au début du callback:", isCreatingPartition);

        // *** Logique CRITIQUE pour éviter les doublons si le callback est appelé plusieurs fois ***
        // Si le flag global n'est PAS true ici, cela signifie que ce n'est pas le premier appel légitime
        // de ce callback pour ce cycle de création initié par le clic sur le bouton.
        // Dans ce cas, il s'agit d'une exécution redondante due au comportement du prompt.
        if (!isCreatingPartition) {
            console.warn("Callback confirmation appelé alors qu'isCreatingPartition est false. Ignoré.");
            // S'assurer que les flags et le bouton sont réinitialisés au cas où (normalement déjà fait par l'annulation).
            const btn = document.querySelector('#newPartition');
            if(btn) btn.style.pointerEvents = 'auto';
            window.addEventListener('click', Ihm_glob.cacheSauvegarde); // Ré-ajouter l'écouteur de cache
            // console.log("=== Processus création partition ignoré (état inattendu) ===");
            return;
        }

        // A partir d'ici, nous savons que c'est le premier appel légitime du callback pour ce cycle.

        const newName = document.getElementById('filname_id').value;
        // console.log("Confirmation de création - Nom:", newName);

        if (newName && newName.trim() !== '') {
          // Réinitialiser complètement Partoche.partoche_arr avec un seul accord C
          Partoche.partoche_arr = [{
            "fdtal": "C",
            "numMode": 0,
            "duree": 120,
            "octaveShift": 0
          }];

          // Mettre à jour le nom de la partition
          Partoche.nameP = newName;
          document.querySelector('#titreP').innerHTML = newName;

          // Sauvegarder la nouvelle partition
          CloodSql.actionEncours = "NEW";
          // console.log("Action en cours:", CloodSql.actionEncours);

          try {
            // Transformer les données en JSON
            const t = CloodSql.transformArr2Txt(Partoche.partoche_arr);

            // Insérer directement dans la base de données
            // console.log("Appel à Sqll.insertPartoche pour:", newName);
            const newId = await Sqll.insertPartoche(newName, t);
            CloodSql.numPSelect = newId;
            // console.log("Insertion terminée.");

            // --- Insertion réussie, réinitialiser le flag et réactiver le bouton ICI ---
            isCreatingPartition = false;
            // console.log("Flag isCreatingPartition défini à false IMMÉDIATEMENT après insertion.");
            const btn = document.querySelector('#newPartition');
            if(btn) btn.style.pointerEvents = 'auto';
            // console.log("Bouton newPartition réactivé après insertion.");

            // Attendre que la liste soit mise à jour après insertion
            window.setTimeout(() => {
              // console.log("Mise à jour de la liste des partitions...");
              CloodSql.getLesData();

              // Attendre que les données soient récupérées et la liste générée
              window.setTimeout(() => {
                // console.log("Liste mise à jour. Chargement de la dernière partition...");
                // Charger la dernière partition créée
                const lastPartition = CloodSql.recup_arr[CloodSql.recup_arr.length - 1];
                // console.log("Dernière partition dans recup_arr:", lastPartition ? lastPartition.id + " - " + lastPartition.nom : "non trouvée");

                if (lastPartition) {
                  // Mettre à jour l'index de la partition sélectionnée
                  CloodSql.numPSelect = lastPartition.id;

                  // Charger la partition et mettre à jour l'IHM
                  // console.log("Chargement et affichage de la partition ID:", lastPartition.id);
                  Sqll.loadPartoche(lastPartition.id);

                  // Mettre à jour l'affichage de la liste (pour l'élément sélectionné)
                  CloodSql.genereListeHTML();

                  // Forcer la mise à jour de l'affichage de la partoche
                  CloodSql.genereIhmPartoche();

                  // Faire défiler jusqu'à la nouvelle partition
                  const newPartitionElement = document.querySelector(`#FLoadP_${lastPartition.id}`);
                  if (newPartitionElement) {
                    newPartitionElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                  }
                } else {
                  console.warn("Aucune dernière partition trouvée dans recup_arr.");
                }

                // --- Fin du processus réussi (reste de l'UI) ---
                // Ré-ajouter l'écouteur de cache ici à la fin du processus asynchrone
                window.addEventListener('click', Ihm_glob.cacheSauvegarde); 
                // console.log("=== Fin processus création partition ===");
              }, 200); // Attendre un peu après getLesData
            }, 100); // Attendre un peu après l'insertion

            sauvegarde_sec.style.display = 'block'; // Afficher la liste des partitions
            listeLoadP_div.scrollTop = 100000; // Défiler vers le bas de la liste
          } catch (error) {
            console.error("Erreur lors de la création de la partition:", error);
            // --- Fin du processus avec erreur ---
            // Réinitialiser le flag global et réactiver le bouton en cas d'erreur
            isCreatingPartition = false;
            // console.log("Flag isCreatingPartition défini à false (erreur).");
            const btn = document.querySelector('#newPartition');
            if(btn) btn.style.pointerEvents = 'auto';
            // console.log("Bouton newPartition réactivé après erreur.");
            window.addEventListener('click', Ihm_glob.cacheSauvegarde); // Ré-ajouter l'écouteur de cache
            // console.log("=== Fin processus création partition avec erreur ===");
          }
        } else {
          // Nom vide ou invalide
          // console.log("Création annulée - Nom invalide");
          // --- Fin du processus annulé (nom invalide) ---
          // Réinitialiser le flag global et réactiver le bouton
          isCreatingPartition = false;
          // console.log("Flag isCreatingPartition défini à false (nom invalide).");
          const btn = document.querySelector('#newPartition');
          if(btn) btn.style.pointerEvents = 'auto';
          window.addEventListener('click', Ihm_glob.cacheSauvegarde);
          // console.log("=== Fin processus création partition annulée (nom invalide) ===");
          // Optionnel: Afficher un message d'erreur à l'utilisateur
        }
      },
      // Callback d'annulation (quand l'utilisateur clique sur Cancel)
      function() {
        // console.log("--- Début du callback d'annulation --- Nouvelle partition");
        // console.log("Création annulée par l'utilisateur");
        // --- Fin du processus annulé par l'utilisateur ---
        // Réinitialiser le flag global et réactiver le bouton
        isCreatingPartition = false;
        // console.log("Flag isCreatingPartition défini à false (annulé par utilisateur).");
        const btn = document.querySelector('#newPartition');
        if(btn) btn.style.pointerEvents = 'auto';
        window.addEventListener('click', Ihm_glob.cacheSauvegarde); // Ré-ajouter l'écouteur de cache
        // console.log("=== Création partition annulée ===");
      });
  });

  // Sauvegarder la partition actuellement affichée sous un nouveau nom (copie / variante)
  let isSavingAsPartition = false;
  const storageUpBtn = document.querySelector('#storageUp');
  if (storageUpBtn) {
    storageUpBtn.addEventListener('click', function(event) {
      event.stopPropagation();
      event.preventDefault();

      if (isSavingAsPartition) return;
      isSavingAsPartition = true;
      storageUpBtn.style.pointerEvents = 'none';

      window.removeEventListener('click', Ihm_glob.cacheSauvegarde);

      const currentTitle = (document.querySelector('#titreP') && document.querySelector('#titreP').textContent.trim()) || Partoche.nameP || CloodSql.t("untitled");
      const defaultCopyName = (currentTitle + CloodSql.t("copySuffix")).replace(/'/g, "&#39;");

      Confirm.prompt(
        "<img src='img/confirm/questionTriangle.svg' width='50' />",
        "<div class='titreEditP'>" + CloodSql.t("saveAsTitle") + "</div>" +
        "<input type='text' id='filname_id' value='" + defaultCopyName + "' />" +
        "<img class='mrc2smart' src='img/confirm/_moceauSmart.svg' width='260' />",
        async function() {
          if (!isSavingAsPartition) {
            storageUpBtn.style.pointerEvents = 'auto';
            window.addEventListener('click', Ihm_glob.cacheSauvegarde);
            return;
          }

          const newName = (document.getElementById('filname_id') && document.getElementById('filname_id').value || '').trim();
          if (!newName) {
            isSavingAsPartition = false;
            storageUpBtn.style.pointerEvents = 'auto';
            window.addEventListener('click', Ihm_glob.cacheSauvegarde);
            return;
          }

          try {
            Partoche.nameP = newName;
            const titreEl = document.querySelector('#titreP');
            if (titreEl) titreEl.innerHTML = newName;

            CloodSql.actionEncours = "NEW";
            const t = CloodSql.transformArr2Txt(Partoche.partoche_arr);
            const newId = await Sqll.insertPartoche(newName, t);

            isSavingAsPartition = false;
            storageUpBtn.style.pointerEvents = 'auto';

            CloodSql.numPSelect = newId;
            CloodSql.getLesData();

            window.setTimeout(() => {
              if (newId) {
                CloodSql.numPSelect = newId;
                CloodSql.genereListeHTML();
                const el = document.querySelector(`#FLoadP_${newId}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }
              window.addEventListener('click', Ihm_glob.cacheSauvegarde);
            }, 250);

            sauvegarde_sec.style.display = 'block';
            listeLoadP_div.scrollTop = 100000;
          } catch (error) {
            console.error("Erreur lors de l'enregistrement sous:", error);
            isSavingAsPartition = false;
            storageUpBtn.style.pointerEvents = 'auto';
            window.addEventListener('click', Ihm_glob.cacheSauvegarde);
          }
        },
        function() {
          isSavingAsPartition = false;
          storageUpBtn.style.pointerEvents = 'auto';
          window.addEventListener('click', Ihm_glob.cacheSauvegarde);
        }
      );
    });
  }
}



/**
 *  Sauvegarde sur le téléhpone tout le contenu de la BD
 */
CloodSql.exportDb2TxtFile = function() {

  var tt = "[";
  for (var a = 0, max = CloodSql.bdd_arr.length; a < max; a++) {
    // le nom
    tt += "[\"" + CloodSql.bdd_arr[a].nom + "\",";
    // la partoche en txt
    tt += CloodSql.bdd_arr[a].partoche;

    tt += "],"
  }
  tt = tt.substring(0, tt.length - 1);

  tt += "]";

  // // console.log("tt : " + tt);

  CloodSql.filename = "8455_" + Sqll._date + ".txt";

  var listeM = "";
  CloodSql.recup_arr.forEach(el => {
    listeM += "<div id='FLoadP_A" + el.id + "'>";
    listeM += "<div class='delBtnP_a'>X</div>";
    listeM += el.nom;
    listeM += "</div>";
  });

  window.removeEventListener('click', Ihm_glob.cacheSauvegarde);

  //
  Confirm.prompt("<img src='img/confirm/questionTriangle.svg' width='50' />",
    "<input type='text' id='filname_id' value='" + CloodSql.filename + "' />" +
    "<div class='titreDelP'>" +
    "</div>" +
    "<div id='listeMorceauSave'>" + listeM + "</div>" +
    "<img class='mrc2smart' src='img/confirm/_moceauSmart.svg' width='260' />" +
    "",
    function() {
      CloodSql.filename = filname_id.value;

      if (CloodSql.filename) {
        // // console.log("filename : " + CloodSql.filename);

        // call write with params, .then executes with the filePath once complete
        fileStorage.write(CloodSql.filename, tt, 0, 1).then(function(filePath) {
            // // console.log(filePath);
            // // console.log("partoches sauvegardées...");
            alert(filePath);
          })
          .catch(function(err) {
            // this executes if something went wrong
            console.warn(err);
            // // console.log("partoches ERROR sauvegarde...");
          });
        // // console.log("cache S 1");
        Ihm_glob.cacheSauvegarde();
      }
    },
    function() {
      // // console.log("\n\nCancel SEND");
      window.addEventListener('click', Ihm_glob.cacheSauvegarde);
    });



  //

}



/**
 * Récupère les infos depuis un ficher txt
 * et les INSER en BDD
 * 
 */
CloodSql.updateBDAfterImport = function(bd_txt) {
  // // console.log("bd_txt : " + bd_txt);
  var bd = eval(bd_txt); //JSON.parse(bd_txt);
  // // console.log("bd : %o", bd);

  for (let pp = 0; pp < bd.length; pp++) {
    t = CloodSql.transformArr2Txt(bd[pp][1]);
    // // console.log("t : " + t);
    Sqll.insertPartoche("_" + bd[pp][0], t);
  }
  window.setTimeout(() => {
    CloodSql.getLesData();
    Ihm_glob.afficheSauvegarde();

  }, 500);

}



//---------------------------------------------------
// get
CloodSql.getLesData = function() {

  // on récupère la partoche et les accords.
  CloodSql.recup_arr = [];

  Sqll.loadAllPartocheHead();
  //
}



/**
 * 
 */
CloodSql.cssUpdateBtnON = function() {
  CloodSql.modif4Update_b = true;
  const updateBtn = document.querySelector('.updateBtnP');
  if (updateBtn) {
    updateBtn.classList.add('modif');
  }
}
CloodSql.cssUpdateBtnOff = function() {
  CloodSql.modif4Update_b = false;
  const updateBtn = document.querySelector('.updateBtnP');
  if (updateBtn) {
    updateBtn.classList.remove('modif');
  }
}



/**
 *  * arr : {id:1, nom:'titre'}
 */
CloodSql.genereListeHTML = function(arr) {
  //-----------------------------------------------
  // rotation effectuée en ajoutant la class rota.
  //
  function rotation3D() {
    var zone = document.querySelector('.zoneRota');
    var face_b = false;
    zone.classList.forEach(cl => {
      if (cl === 'rota') face_b = true;
    });
    face_b ? zone.classList.remove("rota") : zone.classList.add("rota");
  }

  // Nettoyer les événements existants pour éviter les doublons
  function removeExistingEventListeners() {
    const existingElements = document.querySelectorAll("div[id^='FLoadP_']");
    existingElements.forEach(element => {
      const newElement = element.cloneNode(true);
      element.parentNode.replaceChild(newElement, element);
    });
  }

  if (arr !== undefined) {
    CloodSql.recup_arr = arr;
    // Ne pas modifier numPSelect ici car il contient déjà l'ID de la partition
  }
  var html = "";

  CloodSql.recup_arr.forEach(el => {
    const isPreset = CloodSql.isPreset(el);
    html += "<div id='FLoadP_" + el.id + "' data-n='" + el.id + "' class='cliclic" + (isPreset ? " preset-item" : "") + "'>";
    if (!isPreset) {
      html += "<div class='btnDelP cliclic' data-n='" + el.id + "'><img src='img/icone/poubs.svg' width='15' alt=''></div>";
      html += "<div class='btnEditP cliclic' data-n='" + el.id + "'><img src='img/icone/crayon.svg' width='22' alt=''></div>";
    } else {
      html += "<span class='preset-badge' title='" + CloodSql.t("presetBadge") + "'><img class='ui-icon ui-icon--badge' src='img/ui-icons/lock.png' alt='' aria-hidden='true'></span>";
    }

    if (CloodSql.numPSelect == el.id) {
      html += "<div class='zoneRota updateBtnP cliclic ";
      if (CloodSql.modif4Update_b) html += " modif ";
      html += "' data-n='" + el.id + "'>";
      html += "   <div class='face'><img src='img/icone/cloodUpLd.svg' width='20' alt=''></div>";
      html += "   <div class='back face'><img src='img/icone/FadingCircle2.gif' width='20' alt=''></div>";
      html += "</div>&nbsp;&nbsp;&nbsp;&nbsp;";
    }
    html += el.nom;
    html += "</div>";
  });

  listeLoadP_div.innerHTML = html;

  if (CloodSql.actionEncours === "UPDATE") {
    window.setTimeout(() => {
      rotation3D();
      window.setTimeout(() => {
        rotation3D();
      }, 1000);
    }, 1);
  }

  // Nettoyer les événements existants avant d'en ajouter de nouveaux
  removeExistingEventListeners();

  // Event pour la sélection d'une partition
  document.querySelectorAll("div[id^='FLoadP_']").forEach(element => {
    element.addEventListener("click", function(event) {
      CloodSql.actionEncours = "SELECT";
      event.stopPropagation();
      const partitionId = 1 * this.getAttribute('data-n');
      CloodSql.numPSelect = partitionId;
      console.log("Sélection de la partition ID:", partitionId);
      // Ne pas appeler genereListeHTML() ici pour éviter la récursion
      Sqll.loadPartoche(CloodSql.numPSelect);
    });
  });

  // Event pour la suppression d'une partition
  document.querySelectorAll("div[id^='FLoadP_'] .btnDelP").forEach(element => {
    element.addEventListener("click", function(event) {
      CloodSql.actionEncours = "DEL";
      event.stopPropagation();

      if (Confirm.numPartoche === -1) {
        Confirm.numAcc = -1;
        Confirm.numPartoche = 1 * this.getAttribute('data-n');

        var titre = "";
        CloodSql.recup_arr.forEach(el => {
          if (Confirm.numPartoche === el.id) {
            titre = el.nom;
          }
        });

        window.removeEventListener('click', Ihm_glob.cacheSauvegarde);

        Confirm.send("<img src='img/confirm/questionTriangle.svg' width='50' />",
          "<div class='titreDelP'>" +
          titre +
          "</div><img src='img/confirm/_moceauPoubs.svg' width='260' />" +
          "",
          function() {
            CloodSql.numPSelect = 0;
            CloodSql.delPartoche(Confirm.numPartoche);
            Confirm.numPartoche = -1;
          },
          function() {
            Confirm.numPartoche = -1;
            window.addEventListener('click', Ihm_glob.cacheSauvegarde);
          });
      }
    });
  });

  // Event pour l'édition du nom d'une partition
  document.querySelectorAll("div[id^='FLoadP_'] .btnEditP").forEach(element => {
    element.addEventListener("click", function(event) {
      event.stopPropagation();
      
      // SOLUTION SIMPLE : Récupérer l'ID et modifier la partition
      const id = 1 * this.getAttribute('data-n');
      const partition = CloodSql.recup_arr.find(el => el.id === id);
      
      console.log("=== Édition de partition ===");
      console.log("ID extrait de data-n:", this.getAttribute('data-n'));
      console.log("ID converti:", id, "Type:", typeof id);
      console.log("Partition trouvée:", partition);
      
      if (partition) {
        window.removeEventListener('click', Ihm_glob.cacheSauvegarde);
        
        // Variables locales simples
        const partitionId = id;
        const partitionName = partition.nom;
        
        console.log("=== Variables locales ===");
        console.log("partitionId:", partitionId);
        console.log("partitionName:", partitionName);
        
        Confirm.prompt("<img src='img/confirm/questionTriangle.svg' width='50' />",
          "<div class='titreEditP'>" + CloodSql.t("renamePartitionTitle") + "</div>" +
          "<input type='text' id='filname_id' value='" + partitionName + "' />" +
          "<img class='mrc2smart' src='img/confirm/_moceauSmart.svg' width='260' />",
          function() {
            const newName = document.getElementById('filname_id').value;
            if (newName && newName.trim() !== '') {
              console.log("=== Confirmation de renommage ===");
              console.log("ID de la partition:", partitionId, "Type:", typeof partitionId);
              console.log("Ancien nom:", partitionName);
              console.log("Nouveau nom:", newName);
              
              CloodSql.actionEncours = "UPDATE";
              Sqll.updatePartocheName(partitionId, newName);
            }
            window.addEventListener('click', Ihm_glob.cacheSauvegarde);
          },
          function() {
            window.addEventListener('click', Ihm_glob.cacheSauvegarde);
          });
      }
    });
  });

  // Event pour la mise à jour d'une partition
  document.querySelectorAll("div[id^='FLoadP_'] .updateBtnP").forEach(element => {
    element.addEventListener("click", function(event) {
      CloodSql.actionEncours = "UPDATE";
      event.stopPropagation();
      CloodSql.numPSelect = 1 * this.getAttribute('data-n');
      CloodSql.updatePartoche_db(CloodSql.numPSelect, Partoche.partoche_arr);
      CloodSql.cssUpdateBtnOff();
    });
  });
}

/**
 * UPDATE DB
 */
CloodSql.updatePartoche_db = function(id, arr) {
  // Vérifier que l'ID est valide
  if (!id || id <= 0) {
    console.error("ID de partition invalide:", id);
    return;
  }
  
  // Vérifier que la partition existe
  const partition = CloodSql.recup_arr.find(p => p.id === id);
  if (!partition) {
    console.error("Partition non trouvée pour l'ID:", id);
    return;
  }

  // Protéger les 3 morceaux par défaut contre l'écrasement automatique
  if (CloodSql.isPreset(partition)) {
    console.log("Partition par défaut protégée : sauvegarde ignorée pour", partition.nom);
    return;
  }
  
  Partoche.nameP = document.querySelector('#titreP').innerHTML;
  Sqll.updatePartoche(id, Partoche.nameP, CloodSql.transformArr2Txt(arr));
}



CloodSql.affListe = function() {
  console.log("=== Mise à jour de la liste des partitions ===");
  console.log("Action en cours:", CloodSql.actionEncours);
  console.log("Partitions actuelles:", CloodSql.recup_arr.map(p => `${p.id}: ${p.nom}`));
  CloodSql.getLesData();
}

/*****************************************************************
 * 
 * Toute la BDD
 * 
 * arr :{ 'id': row['id'], 'nom': row['name'], "partoche": row['partoche'] }, ...
 * 
 */
CloodSql.loadAllPartocheHead_FromSqll = function(arr) {
  CloodSql.bdd_arr = arr;

  console.log("=== Chargement des en-têtes de partitions ===");
  console.log("Données brutes reçues:", arr);
  console.log("Données formatées:", arr.map(p => `${p.id}: ${p.nom}`));
  console.log("Action en cours:", CloodSql.actionEncours);
  console.log("numPSelect avant:", CloodSql.numPSelect);
  console.log("recup_arr avant mise à jour:", CloodSql.recup_arr);

  if (CloodSql.actionEncours !== "DEL" && CloodSql.actionEncours !== "UPDATE" && CloodSql.actionEncours !== "NEW") {
    CloodSql.numPSelect = 0;
  }
  
  // Mettre à jour recup_arr avec les nouvelles données
  CloodSql.recup_arr = arr;
  console.log("recup_arr après mise à jour:", CloodSql.recup_arr);
  
  CloodSql.genereListeHTML(arr);

  // show
  if (CloodSql.actionEncours !== "DEL" && CloodSql.actionEncours !== "UPDATE" && CloodSql.actionEncours !== "NEW") {
    // Charger la première partition si disponible
    if (arr && arr.length > 0) {
      // Mettre à jour numPSelect avec l'ID de la première partition
      CloodSql.numPSelect = arr[0].id;
      Sqll.loadPartoche(arr[0].id);
    } else {
      // Si aucune partition n'est disponible, initialiser avec un titre vide
      document.querySelector('#titreP').innerHTML = '';
      CloodSql.numPSelect = 0;
    }
  }
  if (CloodSql.actionEncours === "NEW") {
    let targetIdx = arr.findIndex(p => p.id === CloodSql.numPSelect);
    if (targetIdx === -1 && arr.length > 0) {
      targetIdx = arr.length - 1;
      CloodSql.numPSelect = arr[targetIdx].id;
    }
    if (targetIdx !== -1) {
      CloodSql.genereListeHTML(arr);
      CloodSql.updateDataEtIhmRecup(targetIdx);
    }
  }

  console.log("numPSelect après:", CloodSql.numPSelect);
  splashScreen_div.style.display = "none";
}

/**
 * Récupère une partoche JSon et son nom.
 * Et l'affiche
 * Ferme la fenetre clood.
 * 
 * FX appelée au retour d'une requete SQL initée par Sqll.loadPartoche(id);
 */
CloodSql.loadPartoche4Arr_FromSqll = function(nom, p_arr_txt) {
  // // console.log("=== Chargement de la partition ===");
  // // console.log("Nom de la partition:", nom);
  // // console.log("Données reçues:", p_arr_txt);
  
  try {
    // Réinitialiser le tableau des accords
    Partoche.partoche_arr = [];
    // console.log("Partoche.partoche_arr réinitialisé");
    
    // Parser les données
    let parsedData;
    try {
      parsedData = JSON.parse(p_arr_txt);
      // console.log("Données parsées:", parsedData);
    } catch (parseError) {
      console.error("Erreur de parsing JSON:", parseError);
      // En cas d'erreur, créer une partition vide avec un accord C Majeur
      parsedData = [{
        "fdtal": "C",
        "numMode": 0,
        "duree": 120
      }];
 //     // console.log("Données par défaut créées:", parsedData);
    }
    
    // S'assurer que nous avons un tableau
    if (!Array.isArray(parsedData)) {
      console.error("Les données parsées ne sont pas un tableau:", parsedData);
      parsedData = [{
        "fdtal": "C",
        "numMode": 0,
        "duree": 120
      }];
   //   // console.log("Données corrigées:", parsedData);
    }
    
    // Transformer les données et valider chaque accord
    Partoche.partoche_arr = parsedData.map(accord => {
      if (!accord || typeof accord !== 'object') {
        console.warn("Accord invalide trouvé:", accord);
        return {
          "fdtal": "C",
          "numMode": 0,
          "duree": 120
        };
      }
      
      // S'assurer que numMode est un nombre valide
      const numMode = parseInt(accord.numMode, 10);
      if (isNaN(numMode)) {
        console.warn("numMode invalide trouvé:", accord.numMode);
        return {
          ...accord,
          numMode: 0
        };
      }
      
      return {
        ...accord,
        numMode: numMode
      };
    });
    
    // console.log("Partoche.partoche_arr final:", Partoche.partoche_arr);
    
    // Mettre à jour le nom et l'interface
    Partoche.nameP = nom;
    const titreP = document.querySelector('#titreP');
    titreP.innerHTML = nom;
    
    // CORRECTION : Ne pas chercher par nom, car numPSelect est déjà correctement défini
    // lors de l'appel à Sqll.loadPartoche(id). Le problème était que cette fonction
    // cherchait par nom et pouvait trouver la mauvaise partition si plusieurs avaient le même nom.
    console.log("Partition chargée:", nom, "ID actuel:", CloodSql.numPSelect);
    
    // Vérifier que l'ID actuel correspond bien à une partition existante
    const currentPartition = CloodSql.recup_arr.find(p => p.id === CloodSql.numPSelect);
    if (!currentPartition) {
      console.warn("Partition non trouvée pour l'ID actuel:", CloodSql.numPSelect);
      console.warn("Partitions disponibles:", CloodSql.recup_arr.map(p => `${p.id}: ${p.nom}`));
    }
    
    sauvegarde_sec.style.display = 'none';
    Ihm_glob.reposInput();
    
    CloodSql.genereIhmPartoche();
  } catch (error) {
    console.error("Erreur lors du chargement de la partition:", error);
    // En cas d'erreur, créer une partition vide avec un accord C Majeur
    Partoche.partoche_arr = [{
      "fdtal": "C",
      "numMode": 0,
      "duree": 120
    }];
    Partoche.nameP = nom;
    const titreP = document.querySelector('#titreP');
    titreP.innerHTML = nom;
    CloodSql.genereIhmPartoche();
  }
}




/**
 * Mise à jour de l'affichage pour une partoche : numP
 */
CloodSql.updateDataEtIhmRecup = function(numP) {
  Partoche.nameP = CloodSql.recup_arr[numP].nom;
  CloodSql.updateDataEtIhm(CloodSql.recup_arr[numP].partoche);
}


/**
 * DELETE une partoche
 * et Réaffiche
 */
CloodSql.delPartoche = function(numP_del) {
  Sqll.delPartoche(numP_del);

}
CloodSql.initUpdate_fromSqll = function() {
  Ihm_glob.afficheSauvegarde();
};


/**
 * Transform ARR => txt, et <=
 */
CloodSql.transformArr2Txt = function(arr) {
    // console.log("Données avant transformation:", arr);
    var f = "[";
    for (var i = 0, max = arr.length; i < max; i++) {
      // Préserver la structure complète de l'objet
      f += JSON.stringify(arr[i]) + ",";
    }
    f = f.substring(0, f.length - 1) + "]";
    // Ne pas transformer les clés pour éviter les problèmes
    return f;
}


/**
 * 
 */
CloodSql.transformTxt3Arr = function(p_arr_txt) {
    // console.log("Données avant transformation dans transformTxt3Arr:", p_arr_txt);
    
    try {
        const parsed = JSON.parse(p_arr_txt);
        // console.log("Données après parse dans transformTxt3Arr:", parsed);
        
        // S'assurer que nous avons un tableau
        if (!Array.isArray(parsed)) {
            console.error("Les données parsées ne sont pas un tableau:", parsed);
            return [];
        }
        
        // Transformer les données
        return parsed.map(accord => {
            if (!accord || typeof accord !== 'object') {
                console.error("Accord invalide:", accord);
                return null;
            }
            return {
                ...accord,
                numMode: parseInt(accord.numMode, 10)
            };
        }).filter(accord => accord !== null);
    } catch (error) {
        console.error("Erreur lors du parsing dans transformTxt3Arr:", error);
        console.error("Données qui ont causé l'erreur:", p_arr_txt);
        return [];
    }
}


/**
 * INSERT
 * Sauvegarde des données format JSON vers Sql client.
 */
CloodSql.savePartoche_arrAsJsonSql = function(arr) {
  return new Promise((resolve, reject) => {
    // Vérifier si une sauvegarde est déjà en cours
    if (CloodSql.isSaving) {
      // console.log("Une sauvegarde est déjà en cours");
      resolve();
      return;
    }
    
    // Marquer qu'une sauvegarde est en cours
    CloodSql.isSaving = true;
    
    // Récupérer le nom de la partition
    const name = document.querySelector('#titreP').innerHTML;
    
    // Transformer les données en JSON
    const t = CloodSql.transformArr2Txt(arr || Partoche.partoche_arr);

    // Insérer la nouvelle partition
    Sqll.insertPartoche(name, t);
    
    // Attendre que la partition soit insérée
    window.setTimeout(() => {
      CloodSql.getLesData();
      // Réinitialiser le flag de sauvegarde
      CloodSql.isSaving = false;
      resolve();
    }, 100);
  });
}


/**
 * Récupère la partoche txt et la met en arr
 * Crée la partoche HTML.
 */
CloodSql.updateDataEtIhm = function(p_arr_txt) {
  // // console.log("Données reçues:", p_arr_txt);
  
  try {
    const parsedData = JSON.parse(p_arr_txt);
    // console.log("Données après parse:", parsedData);
    
    // Transformer les données
    Partoche.partoche_arr = parsedData.map(accord => ({
      ...accord,
      numMode: parseInt(accord.numMode, 10)
    }));
    
    // // console.log("Partoche.partoche_arr après transformation:", Partoche.partoche_arr);
    
    if (CloodSql.actionEncours !== "DEL" && CloodSql.actionEncours !== "UPDATE") {
      CloodSql.genereIhmPartoche();
    }
  } catch (error) {
    console.error("Erreur lors du parsing des données:", error);
    console.error("Données qui ont causé l'erreur:", p_arr_txt);
  }
}


/**
 * Ferme la sauvegarde et met à jour la partition
 */
CloodSql.genereIhmPartoche = function() {
  Partoche.creePartocheHTML();
  try {
    document.querySelector("#partoche_" + Partoche.numAccEdit + " h4").click();
  } catch (error) {}

  // Partoche.titreUpdate(Partoche.nameP);
  // // console.log(" Name : " + Partoche.nameP);

  // // console.log("cache S 2");
  Ihm_glob.cacheSauvegarde();
  //
  AMP.fillARR_ScorePiano();

}