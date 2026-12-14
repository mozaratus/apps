/**
 * database.js
 * 
 * Ce module gère la persistance des données de l'application en utilisant IndexedDB.
 * Il permet de sauvegarder, charger et gérer les partitions dans une base de données
 * locale du navigateur.
 * 
 * La base de données "8455DB" contient une table "db_8455_008" qui stocke :
 * - id : identifiant unique auto-incrémenté
 * - date : date de création/modification
 * - name : nom de la partition
 * - partoche : données de la partition
 * 
 * Fonctions principales :
 * - initDB : Initialise la connexion à la base de données
 * - loadAllPartocheHead : Charge toutes les partitions
 * - insertPartoche : Insère une nouvelle partition
 * - updatePartoche : Met à jour une partition existante
 * - loadPartoche : Charge une partition spécifique
 * - delPartoche : Supprime une partition
 * - creePremierPassage : Crée les partitions par défaut
 */

function Sqll() {}

Sqll.table = "db_8455_008";
Sqll._date = 0;
Sqll.db = null;

// Ouverture de la base au démarrage
Sqll.initDB = function (callback) {
  const request = indexedDB.open("8455DB", 1);

  request.onupgradeneeded = function (event) {
    const db = event.target.result;
    if (!db.objectStoreNames.contains(Sqll.table)) {
      const store = db.createObjectStore(Sqll.table, { keyPath: "id", autoIncrement: true });
      store.createIndex("date", "date", { unique: false });
      store.createIndex("name", "name", { unique: false });
    }
  };

  request.onsuccess = function (event) {
    Sqll.db = event.target.result;
    if (callback) callback();
  };

  request.onerror = function (event) {
    console.error("Erreur d'ouverture de la base de données:", event.target.error);
  };
};

Sqll.loadAllPartocheHead = function () {
  const d = new Date();
  Sqll._date = d.getFullYear() + "_" + d.getMonth() + "_" + d.getDate();

  Sqll.initDB(() => {
    const transaction = Sqll.db.transaction([Sqll.table], "readonly");
    const store = transaction.objectStore(Sqll.table);

    const request = store.getAll();

    request.onsuccess = function () {
      const results = request.result;
      if (!results.length) {
        Sqll.creePremierPassage();
        try { localStorage.setItem(Sqll.CLE_PRESETS_VERSION, String(Sqll.PRESETS_VERSION)); } catch (e) {}
      } else if (Sqll.ajoutePresetsManquants(results)) {
        // Les nouveaux morceaux par défaut ont été ajoutés : la liste se recharge à la fin de l'ajout.
      } else {
        const out_arr = results.map(row => ({ id: row.id, nom: row.name, partoche: row.partoche, isPreset: !!row.isPreset }));
        CloodSql.loadAllPartocheHead_FromSqll(out_arr);
      }
    };
  });
};

/**
 * Version de la liste des morceaux par défaut (CloodSql.liste_arr).
 * À augmenter quand on ajoute ou retouche des morceaux par défaut. Au prochain lancement, UNE fois :
 *  - les morceaux manquants (par nom) sont ajoutés ;
 *  - les morceaux par défaut déjà présents et jamais modifiés (mêmes accords, sans rythme propre)
 *    sont remplacés par la nouvelle version (ex. v3 : rythmes variés par accord).
 * Les morceaux de l'utilisateur, et les morceaux par défaut qu'il a modifiés, ne sont pas touchés.
 * Un morceau par défaut supprimé ensuite par l'utilisateur ne revient pas (sauf « Réinitialiser »).
 */
Sqll.PRESETS_VERSION = 3;
Sqll.CLE_PRESETS_VERSION = "improBasseGuitare_presets_version";

/** Vrai si la grille enregistrée est l'ancienne version intacte du morceau par défaut. */
Sqll._presetIntact = function (row, morceau) {
  var arr = CloodSql.transformTxt3Arr(row.partoche);
  if (!arr || arr.length !== morceau.p.length) return false;
  for (var i = 0; i < arr.length; i++) {
    var a = arr[i], b = morceau.p[i];
    if (a.rythme) return false; // déjà une version avec rythmes, ou retouché par l'utilisateur
    if (a.fdtal !== b.fdtal || parseInt(a.numMode, 10) !== b.numMode || Number(a.duree) !== b.duree) return false;
  }
  return true;
};

/** Renvoie true si des morceaux ont été ajoutés ou mis à jour (la liste est alors rechargée). */
Sqll.ajoutePresetsManquants = function (existing) {
  var vue = 0;
  try { vue = parseInt(localStorage.getItem(Sqll.CLE_PRESETS_VERSION), 10) || 0; } catch (e) {}
  if (vue >= Sqll.PRESETS_VERSION || !CloodSql.liste_arr || !CloodSql.liste_arr.length) return false;
  try { localStorage.setItem(Sqll.CLE_PRESETS_VERSION, String(Sqll.PRESETS_VERSION)); } catch (e) {}

  var noms = existing.map(function (r) { return r.name; });
  var manquants = [];
  var aMettreAJour = [];
  CloodSql.liste_arr.forEach(function (m) {
    if (noms.indexOf(m.n) === -1) { manquants.push(m); return; }
    var aDesRythmes = m.p.some(function (acc) { return !!acc.rythme; });
    if (!aDesRythmes) return;
    existing.forEach(function (row) {
      if (row.name === m.n && Sqll._presetIntact(row, m)) aMettreAJour.push({ row: row, morceau: m });
    });
  });
  if (!manquants.length && !aMettreAJour.length) return false;

  Sqll.initDB(function () {
    var transaction = Sqll.db.transaction([Sqll.table], "readwrite");
    var store = transaction.objectStore(Sqll.table);
    manquants.forEach(function (morceau) {
      store.add({ date: Sqll._date, name: morceau.n, partoche: CloodSql.transformArr2Txt(morceau.p), isPreset: true });
    });
    aMettreAJour.forEach(function (maj) {
      maj.row.partoche = CloodSql.transformArr2Txt(maj.morceau.p);
      maj.row.isPreset = true;
      store.put(maj.row);
    });
    transaction.oncomplete = function () { Sqll.loadAllPartocheHead(); };
    transaction.onerror = function (event) {
      console.error("Erreur lors de la mise à jour des morceaux par défaut:", event.target.error);
      Sqll.loadAllPartocheHead();
    };
  });
  return true;
};

Sqll.insertPartoche = function (name, partoche) {
  return new Promise((resolve, reject) => {
    Sqll.initDB(() => {
      const transaction = Sqll.db.transaction([Sqll.table], "readwrite");
      const store = transaction.objectStore(Sqll.table);

      const request = store.add({
        date: Sqll._date,
        name: name,
        partoche: partoche
      });

      request.onsuccess = function (event) {
        resolve(event.target.result);
      };

      request.onerror = function (event) {
        reject(event.target.error);
      };
    });
  });
};

Sqll.updatePartoche = function (id, name, partoche) {
  Sqll.initDB(() => {
    const transaction = Sqll.db.transaction([Sqll.table], "readwrite");
    const store = transaction.objectStore(Sqll.table);

    const request = store.get(id);
    request.onsuccess = function () {
      const data = request.result;
      if (data) {
        data.name = name;
        data.partoche = partoche;
        store.put(data).onsuccess = () => CloodSql.affListe();
      }
    };
  });
};

Sqll.loadPartoche = function (id) {
  Sqll.initDB(() => {
    const transaction = Sqll.db.transaction([Sqll.table], "readonly");
    const store = transaction.objectStore(Sqll.table);

    const request = store.get(id);
    request.onsuccess = function () {
      const data = request.result;
      if (data) {
        CloodSql.loadPartoche4Arr_FromSqll(data.name, data.partoche);
      }
    };
  });
};

Sqll.delPartoche = function (id) {
  Sqll.initDB(() => {
    const transaction = Sqll.db.transaction([Sqll.table], "readwrite");
    const store = transaction.objectStore(Sqll.table);

    const request = store.delete(id);
    request.onsuccess = () => {
      CloodSql.affListe();
    };
  });
};

Sqll.creePremierPassage = function () {
  if (!CloodSql.liste_arr || CloodSql.liste_arr.length === 0) {
    CloodSql.loadAllPartocheHead_FromSqll([]);
    return;
  }

  Sqll.initDB(() => {
    const transaction = Sqll.db.transaction([Sqll.table], "readwrite");
    const store = transaction.objectStore(Sqll.table);

    CloodSql.liste_arr.forEach((morceau) => {
      store.add({
        date: Sqll._date,
        name: morceau.n,
        partoche: CloodSql.transformArr2Txt(morceau.p),
        isPreset: true
      });
    });

    transaction.oncomplete = function () {
      Sqll.loadAllPartocheHead();
      if (typeof RightBox !== "undefined" && RightBox.clignoteMenuTop) {
        RightBox.clignoteMenuTop();
      }
    };

    transaction.onerror = function (event) {
      console.error("Erreur lors de la création des partitions par défaut:", event.target.error);
    };
  });
};

/**
 * Restaure les partitions par défaut (presets) sans supprimer les partitions personnelles
 */
Sqll.resetPresets = function (callback) {
  if (!CloodSql.liste_arr || CloodSql.liste_arr.length === 0) {
    if (callback) callback();
    return;
  }

  Sqll.initDB(() => {
    const transaction = Sqll.db.transaction([Sqll.table], "readwrite");
    const store = transaction.objectStore(Sqll.table);
    const getAllReq = store.getAll();

    getAllReq.onsuccess = function () {
      const existing = getAllReq.result || [];

      CloodSql.liste_arr.forEach((morceau) => {
        const presetTxt = CloodSql.transformArr2Txt(morceau.p);
        const match = existing.find(r => r.name === morceau.n);

        if (match) {
          match.partoche = presetTxt;
          match.isPreset = true;
          match.date = Sqll._date;
          store.put(match);
        } else {
          store.add({
            date: Sqll._date,
            name: morceau.n,
            partoche: presetTxt,
            isPreset: true
          });
        }
      });
    };

    transaction.oncomplete = function () {
      CloodSql.actionEncours = "RESET_PRESETS";
      Sqll.loadAllPartocheHead();
      if (callback) callback();
    };

    transaction.onerror = function (event) {
      console.error("Erreur lors de la réinitialisation des presets:", event.target.error);
    };
  });
};

Sqll.updatePartocheName = function(id, newName) {
  console.log("=== updatePartocheName appelé ===");
  console.log("ID reçu:", id, "Type:", typeof id);
  console.log("Nouveau nom:", newName, "Type:", typeof newName);
  
  Sqll.initDB(() => {
    const transaction = Sqll.db.transaction([Sqll.table], "readwrite");
    const store = transaction.objectStore(Sqll.table);

    const request = store.get(id);
    request.onsuccess = function () {
      const data = request.result;
      console.log("Données trouvées dans la base:", data);
      
      if (data) {
        const oldName = data.name;
        data.name = newName;
        console.log("Mise à jour de", oldName, "vers", newName, "pour l'ID:", id);
        
        store.put(data).onsuccess = () => {
          console.log("✅ Nom de partition mis à jour avec succès:", newName, "pour l'ID:", id);
          CloodSql.affListe();
        };
      } else {
        console.error("❌ Partition non trouvée pour l'ID:", id);
        console.error("Tentative de mise à jour du nom:", newName);
      }
    };
    
    request.onerror = function() {
      console.error("❌ Erreur lors de la récupération de la partition ID:", id);
    };
  });
}

/**
 * Exporte toutes les partitions dans un fichier JSON
 */
Sqll.exportToFile = function() {
  Sqll.initDB(() => {
    const transaction = Sqll.db.transaction([Sqll.table], "readonly");
    const store = transaction.objectStore(Sqll.table);
    const request = store.getAll();

    request.onsuccess = function() {
      const data = request.result;
      const jsonStr = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = 'partitions_export.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };
  });
};

/**
 * Vérifie si un nom de partition existe déjà et retourne un nom unique
 */
Sqll.getUniqueName = function(baseName) {
  return new Promise((resolve) => {
    Sqll.initDB(() => {
      const transaction = Sqll.db.transaction([Sqll.table], "readonly");
      const store = transaction.objectStore(Sqll.table);
      const request = store.getAll();

      request.onsuccess = function() {
        const partitions = request.result;
        let newName = baseName;
        let counter = 2;

        // Vérifie si le nom existe déjà
        while (partitions.some(p => p.name === newName)) {
          newName = `${baseName} (${counter})`;
          counter++;
        }
        resolve(newName);
      };
    });
  });
};

/**
 * Importe des partitions depuis un fichier JSON
 */
Sqll.importFromFile = function(file) {
  const reader = new FileReader();
  
  reader.onload = async function(e) {
    try {
      const partitions = JSON.parse(e.target.result);
      
      if (!Array.isArray(partitions)) {
        throw new Error("Le fichier doit contenir un tableau de partitions");
      }

      for (const partition of partitions) {
        if (!partition.name || !partition.partoche) {
          console.warn("Partition invalide ignorée:", partition);
          continue;
        }

        // Génère un nom unique pour la partition
        const uniqueName = await Sqll.getUniqueName(partition.name);
        
        // Insère la partition avec le nom unique
        Sqll.insertPartoche(uniqueName, partition.partoche);
      }

      // Rafraîchit la liste des partitions
      Sqll.loadAllPartocheHead();
      
    } catch (error) {
      console.error("Erreur lors de l'import:", error);
      var msg = (window.CloodSql && CloodSql.t) ? CloodSql.t('importError') : "Import error. Check the file format.";
      alert(msg);
    }
  };

  reader.readAsText(file);
};

// Ajout des écouteurs d'événements pour les boutons d'import/export
document.addEventListener('DOMContentLoaded', function() {
  const exportBtn = document.querySelector('#dataSql2txtFile');
  const importBtn = document.querySelector('#readFile4Sql');
  const fileInput = document.querySelector('#fileToLoad');

  if (exportBtn) {
    exportBtn.addEventListener('click', function() {
      Sqll.exportToFile();
    });
  }

  if (importBtn && fileInput) {
    importBtn.addEventListener('click', function() {
      fileInput.click();
    });

    fileInput.addEventListener('change', function(e) {
      if (e.target.files.length > 0) {
        Sqll.importFromFile(e.target.files[0]);
        // Réinitialise l'input pour permettre de réimporter le même fichier
        e.target.value = '';
      }
    });
  }
});

CloodSql.cssUpdateBtnOn = function() {
  // ... existing code ...
};

CloodSql.cssUpdateBtnOff = function() {
  // ... existing code ...
  RightBox.clignoteMenuTop();
};
