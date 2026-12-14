// js/LogManager.js
class LogManager {
    static LEVELS = { NONE: 0, ERROR: 1, WARN: 2, INFO: 3, DEBUG: 4, ALL: 5 };
    static currentLevel = LogManager.LEVELS.ERROR; // Par défaut : erreurs uniquement

    static setLevel(level) {
        LogManager.currentLevel = level;
    }
    static error(...args) { if (LogManager.currentLevel >= LogManager.LEVELS.ERROR) console.error(...args); }
    static warn(...args) { if (LogManager.currentLevel >= LogManager.LEVELS.WARN) console.warn(...args); }
    static info(...args) { if (LogManager.currentLevel >= LogManager.LEVELS.INFO) console.info(...args); }
    static debug(...args) { if (LogManager.currentLevel >= LogManager.LEVELS.DEBUG) console.log(...args); }
}
window.LogManager = LogManager;
