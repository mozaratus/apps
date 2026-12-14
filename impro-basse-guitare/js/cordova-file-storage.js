/**
 * cordova-file-storage.js
 * 
 * Ce module gère le stockage des fichiers dans l'application Cordova.
 * Il fournit des fonctions pour écrire, lire et supprimer des fichiers
 * dans différents répertoires de l'appareil.
 * 
 * Variables globales principales :
 * - passage : Compteur pour la rotation des chemins de stockage
 * 
 * Fonctions principales :
 * 
 * fileStorage.write(name, data, path, useSandbox)
 * - Appelé par : Sauvegarde de fichiers
 * - Fonction : Écrit un fichier sur l'appareil
 * - Paramètres : 
 *   - name : string (nom du fichier)
 *   - data : string (contenu du fichier)
 *   - path : boolean (test de chemin)
 *   - useSandbox : boolean (utilise le sandbox protégé)
 * - Retour : Promise (chemin du fichier sauvegardé)
 * 
 * fileStorage.read(name, useSandbox)
 * - Appelé par : Lecture de fichiers
 * - Fonction : Lit un fichier depuis l'appareil
 * - Paramètres : 
 *   - name : string (nom du fichier)
 *   - useSandbox : boolean (utilise le sandbox protégé)
 * - Retour : Promise (contenu du fichier)
 * 
 * fileStorage.removeFile(name, useSandbox)
 * - Appelé par : Suppression de fichiers
 * - Fonction : Supprime un fichier de l'appareil
 * - Paramètres : 
 *   - name : string (nom du fichier)
 *   - useSandbox : boolean (utilise le sandbox protégé)
 * - Retour : Promise
 * 
 * fileStorage.removeDirectory(name, useSandbox)
 * - Appelé par : Suppression de répertoires
 * - Fonction : Supprime un répertoire de l'appareil
 * - Paramètres : 
 *   - name : string (nom du répertoire)
 *   - useSandbox : boolean (utilise le sandbox protégé)
 * - Retour : Promise
 */

var fileStorage = {

  passage: 0,
  /**
   * Saves a file on the device
   * @param {string} name - filename (can include sub folders)
   * @param {string} data - file contents
   * @param {boolean} path - test path...
   * @param {boolean} useSandbox - uses protected sandbox if true, otherwise external (default false)
   * @returns {Promise} executes .then with saved file path as first param
   */
  write: function(name, data, path, useSandbox) {

    var nameParts = name.split('/');
    var nameIndex = 0;

    var path_arr = ["file:///storage/emulated/0/Download/", cordova.file.externalApplicationStorageDirectory, cordova.file.dataDirectory, cordova.file.externalDataDirectory, cordova.file.sharedDirectory, cordova.file.documentsDirectory];

    var dir = path_arr[this.passage];

    if (this.passage >= path_arr.length) {
      this.passage = 0;
    }
    // if (path) {

    //   // dir = ;
    //   dir = "";
    //   //cordova.file.externalRootDirectory + 'download/';
    // } else {
    //   dir = (useSandbox) ? cordova.file.dataDirectory : cordova.file.externalDataDirectory;
    // }
    // // console.log("dir : " + dir);

    return new Promise(function(resolve, reject) {

      var fail = function(msg, error) {
        reject('Write failed on ' + msg + ', code: ' + error.code);
      };

      var fileUrl = '';

      var gotFileWriter = function(writer) {
        writer.onwrite = function() {
          resolve(fileUrl);
          //resolve(writer.localURL);
        };
        writer.onerror = fail.bind(null, 'gotFileWriter');
        writer.write(data);
      };

      var gotFileEntry = function(fileEntry) {
        fileUrl = fileEntry.toURL();
        fileEntry.createWriter(gotFileWriter, fail.bind(null, 'createWriter'));
      };

      var gotDirectory = function(directory) {

        nameIndex++;

        if (nameIndex === (nameParts.length - 1)) {
          directory.getFile(nameParts[nameIndex], { create: true, exclusive: false }, gotFileEntry, fail.bind(null, 'gotDirectory - getDirectory'));
        } else {
          directory.getDirectory(nameParts[nameIndex], { create: true }, gotDirectory, fail.bind(null, 'gotDirectory - getFile'));
        }
      };

      var gotFileSystem = function(fileSystem) {

        if (nameParts.length > 1) {
          fileSystem.getDirectory(nameParts[nameIndex], { create: true }, gotDirectory, fail.bind(null, 'gotFileSystem - getDirectory'));
        } else {
          fileSystem.getFile(name, { create: true, exclusive: false }, gotFileEntry, fail.bind(null, 'gotFileSystem - getFile'));
        }
      };

      window.resolveLocalFileSystemURL(dir, gotFileSystem, fail.bind(null, 'requestFileSystem'));
    });
  },


  /**
   * Reads a file from the device
   * @param {string} name - filename (can include sub folders)
   * @param {boolean} useSandbox - uses protected sandbox if true, otherwise external (default false)
   * @returns {Promise} executes .then with file content as first param
   */
  read: function(name, useSandbox) {

    var dir = (useSandbox) ? cordova.file.dataDirectory : cordova.file.externalDataDirectory;

    return new Promise(function(resolve, reject) {

      var fail = function(msg, error) {
        reject('Read failed on ' + msg + ', code: ' + error.code);
      };

      var gotFile = function(file) {

        var reader = new FileReader();

        reader.onloadend = function(evt) {
          resolve(evt.target.result);
        };

        reader.onerror = fail.bind(null, 'gotFile');

        reader.readAsText(file);
      };

      var gotFileEntry = function(fileEntry) {
        fileEntry.file(gotFile, fail.bind(null, 'gotFileEntry'));
      };

      window.resolveLocalFileSystemURL(dir + name, gotFileEntry, fail.bind(null, 'resolveLocalFileSystemURL'));
    });
  },

  /**
   * Removes a file from the device
   * @param {string} name - filename (can include sub folders)
   * @param {boolean} useSandbox - uses protected sandbox if true, otherwise external (default false)
   * @returns {Promise} .then is executed if successful otherwise .catch with error message
   */
  removeFile: function(name, useSandbox) {

    var dir = (useSandbox) ? cordova.file.dataDirectory : cordova.file.externalDataDirectory;

    return new Promise(function(resolve, reject) {

      var fail = function(msg, error) {
        reject('Remove file failed on ' + msg + ', code: ' + error.code);
      };

      var gotFileEntry = function(fileEntry) {
        fileEntry.remove(function() {
          resolve();
        }, fail.bind(null, 'remove'));
      };

      window.resolveLocalFileSystemURL(dir + name, gotFileEntry, fail.bind(null, 'resolveLocalFileSystemURL'));
    });
  },

  /**
   * Removes an entire directory from the device
   * @param {string} name - directory name/path to remove
   * @param {boolean} useSandbox - uses protected sandbox if true, otherwise external (default false)
   * @returns {Promise} .then is executed if successful otherwise .catch with error message
   */
  removeDirectory: function(name, useSandbox) {

    var dir = (useSandbox) ? cordova.file.dataDirectory : cordova.file.externalDataDirectory;

    return new Promise(function(resolve, reject) {

      var fail = function(msg, error) {
        reject('Remove directory failed on ' + msg + ', code: ' + error.code);
      };

      var gotDirectory = function(directory) {
        directory.removeRecursively(function() {
          resolve();
        }, fail.bind(null, 'removeRecursively'));
      };

      window.resolveLocalFileSystemURL(dir + name, gotDirectory, fail.bind(null, 'resolveLocalFileSystemURL'));
    });
  }
};