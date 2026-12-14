/**
 * 🎯 Gestionnaire de logs intelligent
 * Utilise les techniques avancées de console pour des logs plus propres
 */

// Protection contre la redéclaration
if (typeof window.LogManager !== 'undefined') {
    console.warn('⚠️ LogManager déjà déclaré, utilisation de l\'instance existante');
} else {
    class LogManager {
    constructor() {
        this.counters = {};
        this.timers = {};
        this.groups = {};
        this.silentMode = false;
        this.debugMode = false;
    }
    
    /**
     * Log simple avec émoji
     */
    log(emoji, message, data = null) {
        if (this.silentMode) return;
        
        const logMessage = `${emoji} ${message}`;
        if (data) {
            console.log(logMessage, data);
        } else {
            console.log(logMessage);
        }
    }
    
    /**
     * Log avec compteur (évite les répétitions)
     */
    countLog(emoji, message, data = null) {
        if (this.silentMode) return;
        
        const key = `${emoji}-${message}`;
        console.count(key);
        
        if (data) {
            console.log('  →', data);
        }
    }
    
    /**
     * Log avec timer
     */
    timeLog(emoji, message, timerName = null) {
        if (this.silentMode) return;
        
        const name = timerName || `${emoji}-${message}`;
        console.time(name);
        this.timers[name] = true;
    }
    
    timeEnd(emoji, message, timerName = null) {
        if (this.silentMode) return;
        
        const name = timerName || `${emoji}-${message}`;
        if (this.timers[name]) {
            console.timeEnd(name);
            delete this.timers[name];
        }
    }
    
    /**
     * Groupe de logs
     */
    group(emoji, title, collapsed = false) {
        if (this.silentMode) return;
        
        const groupName = `${emoji} ${title}`;
        if (collapsed) {
            console.groupCollapsed(groupName);
        } else {
            console.group(groupName);
        }
        this.groups[groupName] = true;
    }
    
    groupEnd() {
        if (this.silentMode) return;
        
        console.groupEnd();
    }
    
    /**
     * Table pour afficher des données structurées
     */
    table(emoji, title, data) {
        if (this.silentMode) return;
        
        console.log(`${emoji} ${title}:`);
        console.table(data);
    }
    
    /**
     * Assertion pour les tests
     */
    assert(emoji, condition, message) {
        if (this.silentMode) return;
        
        console.assert(condition, `${emoji} ${message}`);
    }
    
    /**
     * Trace pour le debugging
     */
    trace(emoji, message) {
        if (this.silentMode || !this.debugMode) return;
        
        console.log(`${emoji} ${message}`);
        console.trace();
    }
    
    /**
     * Log conditionnel (seulement en mode debug)
     */
    debug(emoji, message, data = null) {
        if (this.silentMode || !this.debugMode) return;
        
        this.log(emoji, message, data);
    }
    
    /**
     * Log d'erreur
     */
    error(emoji, message, error = null) {
        const logMessage = `${emoji} ${message}`;
        if (error) {
            console.error(logMessage, error);
        } else {
            console.error(logMessage);
        }
    }
    
    /**
     * Log d'avertissement
     */
    warn(emoji, message, data = null) {
        const logMessage = `${emoji} ${message}`;
        if (data) {
            console.warn(logMessage, data);
        } else {
            console.warn(logMessage);
        }
    }
    
    /**
     * Log d'information
     */
    info(emoji, message, data = null) {
        if (this.silentMode) return;
        
        const logMessage = `${emoji} ${message}`;
        if (data) {
            console.info(logMessage, data);
        } else {
            console.info(logMessage);
        }
    }
    
    /**
     * Log de succès
     */
    success(emoji, message, data = null) {
        if (this.silentMode) return;
        
        this.log(emoji, message, data);
    }
    
    /**
     * Log de statut (pour les états)
     */
    status(emoji, title, status) {
        if (this.silentMode) return;
        
        const statusEmoji = status ? '✅' : '❌';
        console.log(`${emoji} ${title}: ${statusEmoji} ${status}`);
    }
    
    /**
     * Log de progression
     */
    progress(emoji, title, current, total) {
        if (this.silentMode) return;
        
        const percentage = Math.round((current / total) * 100);
        console.log(`${emoji} ${title}: ${current}/${total} (${percentage}%)`);
    }
    
    /**
     * Log de performance
     */
    performance(emoji, operation, duration) {
        if (this.silentMode) return;
        
        const color = duration < 100 ? '🟢' : duration < 500 ? '🟡' : '🔴';
        console.log(`${emoji} ${operation}: ${color} ${duration}ms`);
    }
    
    /**
     * Activer/désactiver le mode silencieux
     */
    setSilentMode(enabled) {
        this.silentMode = enabled;
        if (enabled) {
            console.log('🔇 LogManager: Mode silencieux activé');
        } else {
            console.log('🔊 LogManager: Mode silencieux désactivé');
        }
    }
    
    /**
     * Activer/désactiver le mode debug
     */
    setDebugMode(enabled) {
        this.debugMode = enabled;
        if (enabled) {
            console.log('🐛 LogManager: Mode debug activé');
        } else {
            console.log('🐛 LogManager: Mode debug désactivé');
        }
    }
    
    /**
     * Nettoyer la console
     */
    clear() {
        console.clear();
        console.log('🧹 Console nettoyée');
    }
    
    /**
     * Obtenir le statut du LogManager
     */
    getStatus() {
        return {
            silentMode: this.silentMode,
            debugMode: this.debugMode,
            activeTimers: Object.keys(this.timers).length,
            activeGroups: Object.keys(this.groups).length
        };
    }
}

// Instance globale
const logManager = new LogManager();
} // Fin de la protection contre la redéclaration

// Fonctions globales pour un accès facile (protection contre la redéclaration)
if (!window.log) window.log = (emoji, message, data) => logManager.log(emoji, message, data);
if (!window.logCount) window.logCount = (emoji, message, data) => logManager.countLog(emoji, message, data);
if (!window.logTime) window.logTime = (emoji, message, timerName) => logManager.timeLog(emoji, message, timerName);
if (!window.logTimeEnd) window.logTimeEnd = (emoji, message, timerName) => logManager.timeEnd(emoji, message, timerName);
if (!window.logGroup) window.logGroup = (emoji, title, collapsed) => logManager.group(emoji, title, collapsed);
if (!window.logGroupEnd) window.logGroupEnd = () => logManager.groupEnd();
if (!window.logTable) window.logTable = (emoji, title, data) => logManager.table(emoji, title, data);
if (!window.logAssert) window.logAssert = (emoji, condition, message) => logManager.assert(emoji, condition, message);
if (!window.logTrace) window.logTrace = (emoji, message) => logManager.trace(emoji, message);
if (!window.logDebug) window.logDebug = (emoji, message, data) => logManager.debug(emoji, message, data);
if (!window.logError) window.logError = (emoji, message, error) => logManager.error(emoji, message, error);
if (!window.logWarn) window.logWarn = (emoji, message, data) => logManager.warn(emoji, message, data);
if (!window.logInfo) window.logInfo = (emoji, message, data) => logManager.info(emoji, message, data);
if (!window.logSuccess) window.logSuccess = (emoji, message, data) => logManager.success(emoji, message, data);
if (!window.logStatus) window.logStatus = (emoji, title, status) => logManager.status(emoji, title, status);
if (!window.logProgress) window.logProgress = (emoji, title, current, total) => logManager.progress(emoji, title, current, total);
if (!window.logPerformance) window.logPerformance = (emoji, operation, duration) => logManager.performance(emoji, operation, duration);

// Contrôles globaux (protection contre la redéclaration)
if (!window.logSilent) window.logSilent = (enabled = true) => logManager.setSilentMode(enabled);
if (!window.logDebugMode) window.logDebugMode = (enabled = true) => logManager.setDebugMode(enabled);
if (!window.logClear) window.logClear = () => logManager.clear();
if (!window.logGetStatus) window.logGetStatus = () => logManager.getStatus();

console.log('🎯 LogManager chargé');
console.log('Utilisez logSilent() pour activer/désactiver les logs');
console.log('Utilisez logDebugMode() pour activer/désactiver le mode debug');
console.log('Utilisez logClear() pour nettoyer la console'); 