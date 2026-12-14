/**
 * Diagnostic simple pour identifier les problèmes d'affichage
 */

console.log('🔍 DIAGNOSTIC SIMPLE - Démarrage...');

// Vérifier les éléments essentiels
function checkEssentialElements() {
    console.log('📋 Vérification des éléments essentiels...');
    
    const elements = [
        'splashScreen_div',
        'main',
        'manche_sec',
        'cordeFretDiams_div',
        'flecheCercleCan',
        'topExo',
        'listeExos_div'
    ];
    
    elements.forEach(id => {
        const element = document.getElementById(id);
        console.log(`${element ? '✅' : '❌'} ${id}: ${element ? 'TROUVÉ' : 'MANQUANT'}`);
    });
}

// Vérifier les objets JavaScript essentiels
function checkEssentialObjects() {
    console.log('🔧 Vérification des objets JavaScript...');
    
    const objects = [
        'Ihm_Manche',
        'Manche',
        'Ihm_glob',
        'JoueExo',
        'Ihm_listeExo'
    ];
    
    objects.forEach(objName => {
        const obj = window[objName];
        console.log(`${obj ? '✅' : '❌'} ${objName}: ${obj ? 'DÉFINI' : 'MANQUANT'}`);
    });
}

// Vérifier les styles CSS
function checkStyles() {
    console.log('🎨 Vérification des styles...');
    
    const splashScreen = document.getElementById('splashScreen_div');
    const main = document.getElementById('main');
    
    if (splashScreen) {
        const splashStyle = window.getComputedStyle(splashScreen);
        console.log('📱 SplashScreen - display:', splashStyle.display, 'opacity:', splashStyle.opacity);
    }
    
    if (main) {
        const mainStyle = window.getComputedStyle(main);
        console.log('📱 Main - display:', mainStyle.display, 'visibility:', mainStyle.visibility);
    }
}

// Fonction principale de diagnostic
function runDiagnostic() {
    console.log('🚀 === DIAGNOSTIC COMPLET ===');
    
    checkEssentialElements();
    checkEssentialObjects();
    checkStyles();
    
    console.log('📊 État du document:', document.readyState);
    console.log('🌐 URL:', window.location.href);
    
    // Vérifier s'il y a des erreurs dans la console
    const originalError = console.error;
    const errors = [];
    
    console.error = function(...args) {
        errors.push(args.join(' '));
        originalError.apply(console, args);
    };
    
    setTimeout(() => {
        console.log('❌ Erreurs détectées:', errors.length);
        errors.forEach((error, index) => {
            console.log(`  ${index + 1}. ${error}`);
        });
        
        // Restaurer console.error
        console.error = originalError;
    }, 2000);
}

// Exécuter le diagnostic après un délai
setTimeout(runDiagnostic, 1000);

// Exposer la fonction globalement
window.runDiagnostic = runDiagnostic; 