/**
 * Script de diagnostic pour identifier les erreurs de syntaxe
 * Usage: Ajouter ?debug=syntax à l'URL pour activer
 */

class SyntaxChecker {
    constructor() {
        this.isActive = false;
        this.errors = [];
    }

    start() {
        if (this.isActive) return;
        
        this.isActive = true;
        console.log('🔍 SyntaxChecker activé');
        
        // Intercepter les erreurs de syntaxe
        window.addEventListener('error', (event) => {
            if (event.filename && event.filename.includes('ihm_listeExo.js')) {
                this.logError(event);
            }
        });
        
        // Vérifier le fichier spécifiquement
        this.checkFile();
    }

    stop() {
        this.isActive = false;
        console.log('🔍 SyntaxChecker désactivé');
    }

    logError(event) {
        const error = {
            message: event.message,
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno,
            error: event.error
        };
        
        this.errors.push(error);
        
        console.error('🚨 ERREUR SYNTAXE DÉTECTÉE:', error);
        console.error('📍 Fichier:', error.filename);
        console.error('📍 Ligne:', error.lineno, 'Colonne:', error.colno);
        console.error('📍 Message:', error.message);
        
        // Afficher le contexte autour de l'erreur
        this.showContext(error);
    }

    showContext(error) {
        console.log('🔍 Contexte de l\'erreur:');
        
        // Essayer de récupérer le contenu autour de la ligne problématique
        if (error.lineno) {
            console.log(`📍 Ligne ${error.lineno}: [CONTEXTE NON DISPONIBLE]`);
            console.log('💡 Suggestion: Vérifiez les apostrophes non échappées dans cette ligne');
        }
    }

    checkFile() {
        console.log('🔍 Vérification du fichier ihm_listeExo.js...');
        
        // Vérifier les patterns problématiques courants
        const problematicPatterns = [
            /console\.(log|warn|error)\s*\(\s*'[^']*'[^']*'/, // Apostrophes non échappées
            /"[^"]*'[^"]*"/, // Mélange de guillemets
            /'[^']*"[^']*'/, // Mélange de guillemets inversé
            /\(\s*[^)]*'[^)]*'[^)]*\)/, // Parenthèses avec apostrophes
        ];
        
        console.log('🔍 Patterns problématiques recherchés:', problematicPatterns.length);
        
        // Essayer de charger le fichier pour vérification
        fetch('js/ihm/ihm_listeExo.js')
            .then(response => response.text())
            .then(content => {
                console.log('✅ Fichier chargé pour vérification');
                this.analyzeContent(content);
            })
            .catch(error => {
                console.error('❌ Impossible de charger le fichier pour vérification:', error);
            });
    }

    analyzeContent(content) {
        const lines = content.split('\n');
        console.log(`📄 Fichier analysé: ${lines.length} lignes`);
        
        // Chercher les lignes avec des apostrophes non échappées
        lines.forEach((line, index) => {
            const lineNumber = index + 1;
            
            // Pattern pour détecter les apostrophes non échappées dans les chaînes
            const apostrophePattern = /console\.(log|warn|error)\s*\(\s*'[^']*'[^']*'/;
            if (apostrophePattern.test(line)) {
                console.warn(`⚠️ Ligne ${lineNumber}: Apostrophe potentiellement problématique`);
                console.warn(`   Contenu: ${line.trim()}`);
            }
            
            // Pattern pour détecter les parenthèses non fermées
            const openParens = (line.match(/\(/g) || []).length;
            const closeParens = (line.match(/\)/g) || []).length;
            if (openParens !== closeParens) {
                console.warn(`⚠️ Ligne ${lineNumber}: Parenthèses déséquilibrées (${openParens} ouvertes, ${closeParens} fermées)`);
                console.warn(`   Contenu: ${line.trim()}`);
            }
        });
    }

    getErrors() {
        return this.errors;
    }

    clearErrors() {
        this.errors = [];
    }
}

// Créer l'instance globale
window.syntaxChecker = new SyntaxChecker();

// Activer automatiquement si le paramètre debug=syntax est présent
if (window.location.search.includes('debug=syntax')) {
    window.syntaxChecker.start();
}

// Exposer les fonctions globalement
window.startSyntaxCheck = () => window.syntaxChecker.start();
window.stopSyntaxCheck = () => window.syntaxChecker.stop();
window.getSyntaxErrors = () => window.syntaxChecker.getErrors();
window.clearSyntaxErrors = () => window.syntaxChecker.clearErrors();

console.log('🔍 SyntaxChecker chargé - Utilisez ?debug=syntax pour activer');
