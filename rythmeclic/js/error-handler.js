/**
 * ErrorHandler - Module de gestion d'erreurs réutilisable
 * Capture et affiche les erreurs serveur (MySQL, PHP, etc.) dans la console
 * 
 * @author RythmeClicApp
 * @version 1.0.0
 */

class ErrorHandler {
    constructor(options = {}) {
        this.debugMode = options.debugMode || false;
        this.logToConsole = options.logToConsole !== false; // true par défaut
        this.showUserNotifications = options.showUserNotifications !== false; // true par défaut
        this.errorCount = 0;
        this.maxErrors = options.maxErrors || 10; // Limite pour éviter le spam
        
        // Styles pour la console
        this.styles = {
            error: 'color: #ff4444; font-weight: bold;',
            warning: 'color: #ff8800; font-weight: bold;',
            info: 'color: #0088ff; font-weight: bold;',
            success: 'color: #00aa00; font-weight: bold;',
            mysql: 'color: #ff6600; font-weight: bold; background: #fff5f0; padding: 2px 4px; border-radius: 3px;',
            php: 'color: #8892bf; font-weight: bold; background: #f0f0ff; padding: 2px 4px; border-radius: 3px;',
            http: 'color: #ff4444; font-weight: bold; background: #fff0f0; padding: 2px 4px; border-radius: 3px;'
        };
        
        this.init();
    }
    
    init() {
        if (this.logToConsole) {
            this.log('🚀 ErrorHandler initialisé', 'info');
        }
    }
    
    /**
     * Capture une erreur HTTP/API
     * @param {Error} error - L'erreur capturée
     * @param {Object} context - Contexte de l'erreur (URL, méthode, données, etc.)
     */
    captureHttpError(error, context = {}) {
        this.errorCount++;
        
        if (this.errorCount > this.maxErrors) {
            this.log(`⚠️ Trop d'erreurs (${this.errorCount}), arrêt de l'affichage`, 'warning');
            return;
        }
        
        const errorInfo = {
            type: 'HTTP_ERROR',
            message: error.message,
            status: this.extractHttpStatus(error),
            url: context.url || 'URL inconnue',
            method: context.method || 'GET',
            timestamp: new Date().toISOString(),
            context: context
        };
        
        this.logError(errorInfo);
        this.analyzeError(errorInfo);
    }
    
    /**
     * Capture une erreur de réponse API
     * @param {Object} response - Réponse de l'API
     * @param {Object} context - Contexte de l'erreur
     */
    captureApiResponseError(response, context = {}) {
        this.errorCount++;
        
        if (this.errorCount > this.maxErrors) {
            this.log(`⚠️ Trop d'erreurs (${this.errorCount}), arrêt de l'affichage`, 'warning');
            return;
        }
        
        const errorInfo = {
            type: 'API_RESPONSE_ERROR',
            message: response.error || 'Erreur de réponse API',
            status: response.status || 'UNKNOWN',
            data: response.data || null,
            timestamp: new Date().toISOString(),
            context: context
        };
        
        this.logError(errorInfo);
        this.analyzeError(errorInfo);
    }
    
    /**
     * Capture une erreur MySQL spécifique
     * @param {string} sqlError - Message d'erreur MySQL
     * @param {Object} context - Contexte de l'erreur
     */
    captureMySQLError(sqlError, context = {}) {
        this.errorCount++;
        
        if (this.errorCount > this.maxErrors) {
            this.log(`⚠️ Trop d'erreurs (${this.errorCount}), arrêt de l'affichage`, 'warning');
            return;
        }
        
        const errorInfo = {
            type: 'MYSQL_ERROR',
            message: sqlError,
            errorCode: this.extractMySQLErrorCode(sqlError),
            timestamp: new Date().toISOString(),
            context: context
        };
        
        this.logError(errorInfo);
        this.analyzeError(errorInfo);
    }
    
    /**
     * Capture une erreur PHP
     * @param {string} phpError - Message d'erreur PHP
     * @param {Object} context - Contexte de l'erreur
     */
    capturePHPError(phpError, context = {}) {
        this.errorCount++;
        
        if (this.errorCount > this.maxErrors) {
            this.log(`⚠️ Trop d'erreurs (${this.errorCount}), arrêt de l'affichage`, 'warning');
            return;
        }
        
        const errorInfo = {
            type: 'PHP_ERROR',
            message: phpError,
            timestamp: new Date().toISOString(),
            context: context
        };
        
        this.logError(errorInfo);
        this.analyzeError(errorInfo);
    }
    
    /**
     * Affiche l'erreur dans la console avec formatage
     * @param {Object} errorInfo - Informations de l'erreur
     */
    logError(errorInfo) {
        if (!this.logToConsole) return;
        
        const { type, message, timestamp, context } = errorInfo;
        
        // En-tête de l'erreur
        console.group(`🚨 ${type} - ${timestamp}`);
        
        // Message principal
        console.log(`%c${message}`, this.getStyleForType(type));
        
        // Détails du contexte
        if (context.url) {
            console.log(`📍 URL: ${context.url}`);
        }
        if (context.method) {
            console.log(`🔧 Méthode: ${context.method}`);
        }
        if (context.data) {
            console.log('📤 Données envoyées:', context.data);
        }
        if (context.response) {
            console.log('📥 Réponse reçue:', context.response);
        }
        if (context.userId) {
            console.log(`👤 Utilisateur ID: ${context.userId}`);
        }
        
        // Stack trace si disponible
        if (context.stack) {
            console.log('📚 Stack trace:', context.stack);
        }
        
        console.groupEnd();
    }
    
    /**
     * Analyse l'erreur et propose des solutions
     * @param {Object} errorInfo - Informations de l'erreur
     */
    analyzeError(errorInfo) {
        const { type, message, errorCode } = errorInfo;
        
        let solution = '';
        
        switch (type) {
            case 'MYSQL_ERROR':
                solution = this.analyzeMySQLError(message, errorCode);
                break;
            case 'HTTP_ERROR':
                solution = this.analyzeHttpError(message, errorInfo.status);
                break;
            case 'API_RESPONSE_ERROR':
                solution = this.analyzeApiError(message, errorInfo.status);
                break;
        }
        
        if (solution && this.logToConsole) {
            console.log(`💡 %cSuggestion: ${solution}`, this.styles.info);
        }
    }
    
    /**
     * Analyse les erreurs MySQL courantes
     * @param {string} message - Message d'erreur MySQL
     * @param {string} errorCode - Code d'erreur MySQL
     * @returns {string} Suggestion de solution
     */
    analyzeMySQLError(message, errorCode) {
        if (errorCode === '1062') {
            return 'Contrainte unique violée. Vérifiez les données envoyées et la structure de la base.';
        }
        if (errorCode === '1064') {
            return 'Erreur de syntaxe SQL. Vérifiez la requête générée.';
        }
        if (errorCode === '1044') {
            return 'Accès refusé à la base de données. Vérifiez les permissions utilisateur.';
        }
        if (errorCode === '1146') {
            return 'Table inexistante. Vérifiez le nom de la table et la structure de la base.';
        }
        if (errorCode === '1054') {
            return 'Colonne inexistante. Vérifiez le nom des colonnes dans la requête.';
        }
        return 'Erreur MySQL non reconnue. Vérifiez la structure de la base et les données.';
    }
    
    /**
     * Analyse les erreurs HTTP courantes
     * @param {string} message - Message d'erreur HTTP
     * @param {string} status - Code de statut HTTP
     * @returns {string} Suggestion de solution
     */
    analyzeHttpError(message, status) {
        if (status === '404') {
            return 'Endpoint API introuvable. Vérifiez l\'URL et la configuration du serveur.';
        }
        if (status === '400') {
            return 'Requête malformée. Vérifiez les données envoyées au serveur.';
        }
        if (status === '500') {
            return 'Erreur serveur interne. Vérifiez les logs PHP et la configuration.';
        }
        if (status === '403') {
            return 'Accès interdit. Vérifiez les permissions et l\'authentification.';
        }
        return 'Erreur HTTP non reconnue. Vérifiez la configuration réseau et serveur.';
    }
    
    /**
     * Analyse les erreurs API courantes
     * @param {string} message - Message d'erreur API
     * @param {string} status - Code de statut
     * @returns {string} Suggestion de solution
     */
    analyzeApiError(message, status) {
        if (message.includes('duplicate')) {
            return 'Données en double détectées. Vérifiez les contraintes uniques.';
        }
        if (message.includes('validation')) {
            return 'Données invalides. Vérifiez le format des données envoyées.';
        }
        if (message.includes('database')) {
            return 'Erreur de base de données. Vérifiez la connexion et les permissions.';
        }
        return 'Erreur API non reconnue. Vérifiez la logique métier côté serveur.';
    }
    
    /**
     * Extrait le code d'erreur MySQL du message
     * @param {string} message - Message d'erreur MySQL
     * @returns {string} Code d'erreur
     */
    extractMySQLErrorCode(message) {
        const match = message.match(/SQLSTATE\[(\d+)\]/);
        return match ? match[1] : 'UNKNOWN';
    }
    
    /**
     * Extrait le code de statut HTTP de l'erreur
     * @param {Error} error - Erreur HTTP
     * @returns {string} Code de statut
     */
    extractHttpStatus(error) {
        if (error.message.includes('404')) return '404';
        if (error.message.includes('400')) return '400';
        if (error.message.includes('500')) return '500';
        if (error.message.includes('403')) return '403';
        return 'UNKNOWN';
    }
    
    /**
     * Obtient le style CSS pour un type d'erreur
     * @param {string} type - Type d'erreur
     * @returns {string} Style CSS
     */
    getStyleForType(type) {
        switch (type) {
            case 'MYSQL_ERROR': return this.styles.mysql;
            case 'PHP_ERROR': return this.styles.php;
            case 'HTTP_ERROR': return this.styles.http;
            case 'API_RESPONSE_ERROR': return this.styles.error;
            default: return this.styles.error;
        }
    }
    
    /**
     * Log simple avec style
     * @param {string} message - Message à afficher
     * @param {string} type - Type de log (error, warning, info, success)
     */
    log(message, type = 'info') {
        if (!this.logToConsole) return;
        
        const style = this.styles[type] || this.styles.info;
        console.log(`%c${message}`, style);
    }
    
    /**
     * Affiche une notification utilisateur
     * @param {string} message - Message à afficher
     * @param {string} type - Type de notification
     */
    showUserNotification(message, type = 'error') {
        if (!this.showUserNotifications) return;
        
        // Créer une notification simple
        const notification = document.createElement('div');
        notification.className = `error-notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: bold;
            z-index: 10000;
            max-width: 300px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            animation: slideIn 0.3s ease-out;
        `;
        
        // Couleurs selon le type
        switch (type) {
            case 'error':
                notification.style.backgroundColor = '#ff4444';
                break;
            case 'warning':
                notification.style.backgroundColor = '#ff8800';
                break;
            case 'success':
                notification.style.backgroundColor = '#00aa00';
                break;
            default:
                notification.style.backgroundColor = '#0088ff';
        }
        
        document.body.appendChild(notification);
        
        // Auto-suppression après 5 secondes
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOut 0.3s ease-in';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }
        }, 5000);
    }
    
    /**
     * Réinitialise le compteur d'erreurs
     */
    resetErrorCount() {
        this.errorCount = 0;
        this.log('🔄 Compteur d\'erreurs réinitialisé', 'info');
    }
    
    /**
     * Active/désactive le mode debug
     * @param {boolean} enabled - État du mode debug
     */
    setDebugMode(enabled) {
        this.debugMode = enabled;
        this.log(`🔧 Mode debug ${enabled ? 'activé' : 'désactivé'}`, 'info');
    }
}

// Styles CSS pour les animations
const errorHandlerStyles = `
@keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
}

@keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
}
`;

// Injecter les styles CSS
if (typeof document !== 'undefined') {
    const styleSheet = document.createElement('style');
    styleSheet.textContent = errorHandlerStyles;
    document.head.appendChild(styleSheet);
}

// Export pour utilisation dans d'autres modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ErrorHandler;
} else if (typeof window !== 'undefined') {
    window.ErrorHandler = ErrorHandler;
} 