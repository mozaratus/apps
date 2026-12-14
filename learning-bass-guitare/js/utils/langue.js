var langLg = null;
if (navigator.userLanguage) //Si InternetExplorer v. < 11
    langLg = navigator.userLanguage;
else
    langLg = navigator.language;

//        LogManager.debug("Langue : " + langLg);
switch (langLg) {
    case "fr-FR":
    case "fr":
        document.location.href = 'francais.html';
        break;
    case "en-EN":
    case "en":
        document.location.href = 'english.html';
        break;
    case "es-ES":
    case "es":
        document.location.href = 'espagnol.html';
        break;
    case "de-DE":
    case "de":
        document.location.href = 'deutch.html';
        break;
    default:
        document.location.href = 'english.html';
}
