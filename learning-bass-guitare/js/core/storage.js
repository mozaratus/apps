
function destroyClickedElement(event) {
    document.body.removeChild(event.target);
}
/*
function initStorage() {
    //   Si le localStorage est vide,
    if (localStorage.getItem("flutes") === null) {
        console.debug("premier passage");
        // premier accès au site, onsauvegarde les flutes étalons des références.
        //   Si le localStorage est vide,      
        // localStorage.setItem("flutes", JSON.stringify(lesFlutes_arr));
        //LogManager.debug("flutes : " + localStorage.getItem("flutes") + " %o", lesFlutes_arr);

    } else {
        console.debug("récup local storage pour les flûtes");
        // ou on récupère celle sauvegardée en locale
        lesFlutes_arr = JSON.parse(localStorage.getItem("flutes"));
        //console.debug("Les flutes en 'local storage' dans le navigateur : " + localStorage.getItem("flutes"));
    }

}
*/
/**
 * Sauvegarde un champs texte dans le localStorage
 */
function saveDataBrowser() {
    window.localStorage.setItem('value', document.getElementById("inputTextToSave").value);
    window.localStorage.setItem('timestamp', (new Date()).getTime());
}


/**
 * Sauvegarder des données format JSON sur le pc client,
 * via une conversion en objet blob. 
 */
function saveArrAsJsonFile() {
    // conversion des objets en Json.
    var f = "[";
    for (var i = 0, max = Partoche.partoche_arr.length; i < max; i++) {
        f += "\n" + JSON.stringify(Partoche.partoche_arr[i]) + ",";
    }
    f = f.substring(0, f.length - 1) + "]";
    LogManager.debug("f : " + f);
    var textToSave = f; //JSON.stringify(f);

    //création d'un objet blob (données brutes en string)
    var textToSaveAsBlob = new Blob([textToSave], { type: "text/plain" });
    // création d'une variable destinée a crée un objet URL pour lancer le téléchargement
    var textToSaveAsURL = window.URL.createObjectURL(textToSaveAsBlob);
    //création d'une variable sauvergarder en tant que (valeur du champ de Sauvegarder sous)
    var fileNameToSaveAs = document.getElementById("inputFileNameToSaveAs").value;

    // création d'un nouvel élément "a" nommé download
    var downloadLink = document.createElement("a");
    // création d'un déclencheur de téléchargement
    downloadLink.download = fileNameToSaveAs;
    //récupération de son contenu
    downloadLink.innerHTML = "Sauvegarder la partition.";
    //création d'un lien de téléchargement
    downloadLink.href = textToSaveAsURL;
    // au clic , lance la méthode destroyClickedElement
    downloadLink.onclick = destroyClickedElement;
    downloadLink.style.display = "none";
    // l'ajoute à la fin du corps du document
    document.body.appendChild(downloadLink);
    // simulation du click pour le téléchargement totomatique.
    downloadLink.click();
}

function read_file_evt(evt) {
    read_File(evt.target.files[0]);
}

function read_file_fx(f) {
    //    LogManager.debug(f);
    // $.get(f, function (data) {
    //     Partoche.partoche_arr = JSON.parse(data);
    //     // {"fdtal":"C","numMode":3},
    //     Partoche.affPartoche();

    //     noteSelect = Partoche.partoche_arr[0].fdtal;

    //     numModeSelect = Partoche.partoche_arr[0].numMode;

    // }, 'text');
}
/**
 * Fonction permettant le chargement d'un fichier texte
 * écrit dans le champ inputTextToSave.
 * event créer dans le INIT.
 * 
 * @param {type} evt
 */
function read_File(f) {

    LogManager.debug("f : %o", f);

    if (f) {
        var r = new FileReader();
        r.onload = function (e) {
            Partoche.partoche_arr = JSON.parse(e.target.result);

            Partoche.affPartoche();

            window.localStorage.setItem('partoche', e.target.result);
        };
        r.readAsText(f);
    } else {
        alert("Impossible de lire le fichier.");
    }
}


