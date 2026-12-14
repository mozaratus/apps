/**
 * Console Logger - Système de logs personnalisé réutilisable
 * Permet d'afficher les logs dans une fenêtre dédiée au lieu de la console
 */
class ConsoleLogger {
    constructor(options = {}) {
        this.options = {
            enabled: true,
            maxEntries: 1000,
            autoScroll: true,
            showTimestamp: true,
            defaultLevel: 'info',
            ...options
        };
        
        this.entries = [];
        this.element = null;
        this.contentElement = null;
        this.floatButton = null;
        this.isCollapsed = false;
        this.enabledCategories = new Set(['info', 'error', 'warn', 'success']);
        this.enabledModules = new Set(['all']);
        
        this.init();
    }
    
    init() {
        // Attendre que le DOM soit prêt
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.createFloatButton();
                this.createDOM();
                this.bindEvents();
                this.log('info', 'Console Logger initialisé', 'system');
            });
        } else {
            // Attendre un peu plus pour s'assurer que tout est chargé
            setTimeout(() => {
                this.createFloatButton();
                this.createDOM();
                this.bindEvents();
                this.log('info', 'Console Logger initialisé', 'system');
            }, 100);
        }
    }
    
    createFloatButton() {
        // Créer le bouton flottant
        this.floatButton = document.createElement('div');
        this.floatButton.className = 'console-logger-float';
        this.floatButton.innerHTML = '📊';
        this.floatButton.title = 'Ouvrir la console de logs (Ctrl+Shift+S)';
        document.body.appendChild(this.floatButton);
        
        // Événement pour ouvrir la console
        this.floatButton.addEventListener('click', () => this.show());
    }
    
    createDOM() {
        // Créer l'élément principal
        this.element = document.createElement('div');
        this.element.className = 'console-logger';
        this.element.innerHTML = `
            <div class="console-logger-toggle" title="Réduire/Agrandir">◀</div>
            <div class="console-logger-clear" title="Effacer les logs">×</div>
            <div class="console-logger-copy" title="Copier les logs">📋</div>
            <div class="console-logger-close" title="Fermer la console">✕</div>
            <div class="console-logger-content"></div>
        `;
        
        this.contentElement = this.element.querySelector('.console-logger-content');
        document.body.appendChild(this.element);
    }
    
    bindEvents() {
        // Bouton toggle
        const toggleBtn = this.element.querySelector('.console-logger-toggle');
        toggleBtn.addEventListener('click', () => this.toggle());
        
        // Bouton clear
        const clearBtn = this.element.querySelector('.console-logger-clear');
        clearBtn.addEventListener('click', () => this.clear());
        
        // Bouton copy
        const copyBtn = this.element.querySelector('.console-logger-copy');
        copyBtn.addEventListener('click', () => this.copyToClipboard());
        
        // Bouton close
        const closeBtn = this.element.querySelector('.console-logger-close');
        closeBtn.addEventListener('click', () => this.hide());
        
        // Raccourcis clavier
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'L') {
                e.preventDefault();
                this.toggle();
            }
            if (e.ctrlKey && e.shiftKey && e.key === 'C') {
                e.preventDefault();
                this.clear();
            }
            if (e.ctrlKey && e.shiftKey && e.key === 'P') {
                e.preventDefault();
                this.copyToClipboard();
            }
            if (e.ctrlKey && e.shiftKey && e.key === 'H') {
                e.preventDefault();
                this.hide();
            }
            if (e.ctrlKey && e.shiftKey && e.key === 'S') {
                e.preventDefault();
                this.show();
            }
        });
    }
    
    toggle() {
        this.isCollapsed = !this.isCollapsed;
        this.element.classList.toggle('collapsed', this.isCollapsed);
        
        const toggleBtn = this.element.querySelector('.console-logger-toggle');
        toggleBtn.textContent = this.isCollapsed ? '▶' : '◀';
        toggleBtn.title = this.isCollapsed ? 'Agrandir' : 'Réduire';
    }
    
    show() {
        this.element.classList.remove('hidden');
        this.element.classList.remove('collapsed');
        this.isCollapsed = false;
        
        const toggleBtn = this.element.querySelector('.console-logger-toggle');
        toggleBtn.textContent = '◀';
        toggleBtn.title = 'Réduire';
        
        // Cacher le bouton flottant
        if (this.floatButton) {
            this.floatButton.classList.remove('visible');
        }
    }
    
    hide() {
        this.element.classList.add('hidden');
        
        // Afficher le bouton flottant
        if (this.floatButton) {
            this.floatButton.classList.add('visible');
        }
    }
    
    clear() {
        this.entries = [];
        this.contentElement.innerHTML = '';
        this.log('info', 'Logs effacés', 'system');
    }
    
    copyToClipboard() {
        try {
            // Créer le texte à copier
            const textToCopy = this.entries.map(entry => {
                let line = '';
                if (entry.timestamp) {
                    line += `[${entry.timestamp}] `;
                }
                line += `[${entry.category}] [${entry.module}] ${entry.message}`;
                return line;
            }).join('\n');
            
            // Copier dans le presse-papiers
            navigator.clipboard.writeText(textToCopy).then(() => {
                // Feedback visuel
                const copyBtn = this.element.querySelector('.console-logger-copy');
                copyBtn.classList.add('copied');
                copyBtn.textContent = '✓';
                copyBtn.title = 'Copié !';
                
                setTimeout(() => {
                    copyBtn.classList.remove('copied');
                    copyBtn.textContent = '📋';
                    copyBtn.title = 'Copier les logs';
                }, 2000);
                
                this.log('success', 'Logs copiés dans le presse-papiers', 'system');
            }).catch(err => {
                this.log('error', 'Erreur lors de la copie: ' + err.message, 'system');
            });
        } catch (err) {
            this.log('error', 'Erreur lors de la copie: ' + err.message, 'system');
        }
    }
    
    log(level, message, category = 'info', module = 'general') {
        if (!this.options.enabled) return;
        
        // Vérifier si le niveau et le module sont activés
        if (!this.enabledCategories.has(level) && !this.enabledCategories.has('all')) return;
        if (!this.enabledModules.has(module) && !this.enabledModules.has('all')) return;
        
        const timestamp = this.options.showTimestamp ? new Date().toLocaleTimeString() : '';
        const entry = {
            level,
            message: String(message),
            category,
            module,
            timestamp,
            time: Date.now()
        };
        
        this.entries.push(entry);
        
        // Limiter le nombre d'entrées
        if (this.entries.length > this.options.maxEntries) {
            this.entries.shift();
        }
        
        this.renderEntry(entry);
        
        // Auto-scroll
        if (this.options.autoScroll) {
            this.scrollToBottom();
        }
    }
    
    renderEntry(entry) {
        const entryElement = document.createElement('div');
        entryElement.className = `console-logger-entry ${entry.level}`;
        
        let content = '';
        if (entry.timestamp) {
            content += `<span class="console-logger-timestamp">[${entry.timestamp}]</span> `;
        }
        content += `<span class="console-logger-category">[${entry.category}]</span> `;
        content += `<span class="console-logger-module">[${entry.module}]</span> `;
        content += entry.message;
        
        entryElement.innerHTML = content;
        this.contentElement.appendChild(entryElement);
    }
    
    scrollToBottom() {
        this.contentElement.scrollTop = this.contentElement.scrollHeight;
    }
    
    // Méthodes de log par niveau
    debug(message, category = 'debug', module = 'general') {
        this.log('debug', message, category, module);
    }
    
    info(message, category = 'info', module = 'general') {
        this.log('info', message, category, module);
    }
    
    warn(message, category = 'warn', module = 'general') {
        this.log('warn', message, category, module);
    }
    
    error(message, category = 'error', module = 'general') {
        this.log('error', message, category, module);
    }
    
    success(message, category = 'success', module = 'general') {
        this.log('success', message, category, module);
    }
    
    // Méthodes spécialisées pour les catégories
    music(message, module = 'music') {
        this.log('music', message, 'music', module);
    }
    
    timer(message, module = 'timer') {
        this.log('timer', message, 'timer', module);
    }
    
    button(message, module = 'button') {
        this.log('button', message, 'button', module);
    }
    
    exercise(message, module = 'exercise') {
        this.log('exercise', message, 'exercise', module);
    }
    
    decompte(message, module = 'decompte') {
        this.log('decompte', message, 'decompte', module);
    }
    
    // Configuration
    enableCategory(category) {
        this.enabledCategories.add(category);
    }
    
    disableCategory(category) {
        this.enabledCategories.delete(category);
    }
    
    enableModule(module) {
        this.enabledModules.add(module);
    }
    
    disableModule(module) {
        this.enabledModules.delete(module);
    }
    
    setMaxEntries(max) {
        this.options.maxEntries = max;
        while (this.entries.length > max) {
            this.entries.shift();
        }
        this.refresh();
    }
    
    refresh() {
        this.contentElement.innerHTML = '';
        this.entries.forEach(entry => this.renderEntry(entry));
        if (this.options.autoScroll) {
            this.scrollToBottom();
        }
    }
    
    // Export des logs
    export() {
        return this.entries.map(entry => ({
            ...entry,
            time: new Date(entry.time).toISOString()
        }));
    }
    
    // Sauvegarde/restauration
    save() {
        localStorage.setItem('consoleLoggerState', JSON.stringify({
            entries: this.entries,
            enabledCategories: Array.from(this.enabledCategories),
            enabledModules: Array.from(this.enabledModules),
            isCollapsed: this.isCollapsed
        }));
    }
    
    load() {
        const saved = localStorage.getItem('consoleLoggerState');
        if (saved) {
            const state = JSON.parse(saved);
            this.entries = state.entries || [];
            this.enabledCategories = new Set(state.enabledCategories || ['all']);
            this.enabledModules = new Set(state.enabledModules || ['all']);
            this.isCollapsed = state.isCollapsed || false;
            this.refresh();
            this.toggle(); // Appliquer l'état collapsed
        }
    }
}

// Instance globale
window.ConsoleLogger = ConsoleLogger;
window.consoleLogger = new ConsoleLogger({
    enabled: true,
    maxEntries: 500,
    autoScroll: true,
    showTimestamp: true
});

// Configuration initiale - Activer seulement les catégories pertinentes par défaut
// (problèmes actuels: décompte, timer, exercise). Toujours garder warn/error.
window.consoleLogger.enabledCategories = new Set(['error', 'warn', 'decompte', 'timer', 'exercise']);
window.consoleLogger.enabledModules = new Set(['all']);

// Raccourcis globaux pour faciliter l'utilisation
window.clog = {
    debug: (msg, cat, mod) => window.consoleLogger.debug(msg, cat, mod),
    info: (msg, cat, mod) => window.consoleLogger.info(msg, cat, mod),
    warn: (msg, cat, mod) => window.consoleLogger.warn(msg, cat, mod),
    error: (msg, cat, mod) => window.consoleLogger.error(msg, cat, mod),
    success: (msg, cat, mod) => window.consoleLogger.success(msg, cat, mod),
    music: (msg, mod) => window.consoleLogger.music(msg, mod),
    timer: (msg, mod) => window.consoleLogger.timer(msg, mod),
    button: (msg, mod) => window.consoleLogger.button(msg, mod),
    exercise: (msg, mod) => window.consoleLogger.exercise(msg, mod),
    decompte: (msg, mod) => window.consoleLogger.decompte(msg, mod)
};

// Facade minimaliste Logger
window.Logger = {
    debug: (msg, mod) => window.clog.debug(msg, 'debug', mod || 'general'),
    info: (msg, mod) => window.clog.info(msg, 'info', mod || 'general'),
    warn: (msg, mod) => window.clog.warn(msg, 'warn', mod || 'general'),
    error: (msg, mod) => window.clog.error(msg, 'error', mod || 'general'),
    success: (msg, mod) => window.clog.success(msg, 'success', mod || 'general'),
    timer: (msg, mod) => window.clog.timer(msg, mod || 'timer'),
    decompte: (msg, mod) => window.clog.decompte(msg, mod || 'decompte'),
    exercise: (msg, mod) => window.clog.exercise(msg, mod || 'exercise'),
    // N'activer que les sujets problème (décompte, timer, exercise) + warn/error
    enableOnlyProblems() {
        window.consoleLogger.enabledCategories = new Set(['error', 'warn', 'decompte', 'timer', 'exercise']);
    },
    // Activer tout rapidement (debug massif)
    enableAll() {
        window.consoleLogger.enabledCategories = new Set(['all']);
    },
    // Config fine
    setCategories(list) {
        if (Array.isArray(list) && list.length) {
            window.consoleLogger.enabledCategories = new Set(list);
        }
    }
};

// Neutraliser console.log/info/debug pour réduire l'overhead
if (!window.__consoleSilenced) {
    window.__consoleSilenced = true;
    try {
        console._orig = { log: console.log, info: console.info, debug: console.debug };
        console.log = function () { };
        console.info = function () { };
        console.debug = function () { };
    } catch (_) { }
}

// Désactiver la sauvegarde automatique pour éviter de garder les logs entre les sessions
// window.addEventListener('beforeunload', () => {
//     window.consoleLogger.save();
// });

// Charger l'état au démarrage (mais vider les logs)
window.addEventListener('load', () => {
    // window.consoleLogger.load(); // Désactivé pour éviter de charger les anciens logs
    window.consoleLogger.clear(); // Vider les logs au démarrage
});

// Fonction de récupération globale
window.showConsoleLogger = () => {
    if (window.consoleLogger) {
        // Vérifier si la fenêtre existe mais est cachée
        const existing = document.querySelector('.console-logger');
        if (existing) {
            // Si elle existe, juste l'afficher
            window.consoleLogger.show();
            window.consoleLogger.log('info', 'Console Logger affichée', 'system');
        } else {
            // Si elle n'existe pas, la recréer
            window.consoleLogger.createFloatButton();
            window.consoleLogger.createDOM();
            window.consoleLogger.bindEvents();
            window.consoleLogger.log('info', 'Console Logger recréé', 'system');
        }
        return true;
    }
    return false;
};

// Raccourci global pour afficher la console
window.clogShow = () => window.showConsoleLogger();

// Raccourci global pour cacher la console
window.clogHide = () => {
    if (window.consoleLogger) {
        window.consoleLogger.hide();
        return true;
    }
    return false;
}; 