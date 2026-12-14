/**
 * NETTOYAGE DES STYLES INLINE
 * ===========================
 * 
 * Script pour nettoyer les styles inline du HTML
 * et les déplacer vers les fichiers CSS appropriés
 */

class InlineStylesCleanup {
    constructor() {
        this.inlineStyles = new Map();
        this.cssRules = [];
        this.processedElements = new Set();
    }
    
    /**
     * Initialiser le nettoyage
     */
    init() {
        console.log('🧹 Initialisation du nettoyage des styles inline...');
        
        // Analyser tous les styles inline
        this.analyzeInlineStyles();
        
        // Générer les règles CSS
        this.generateCSSRules();
        
        // Appliquer les nouvelles règles CSS
        this.applyCSSRules();
        
        // Supprimer les styles inline
        this.removeInlineStyles();
        
        console.log('✅ Nettoyage des styles inline terminé');
    }
    
    /**
     * Analyser tous les styles inline
     */
    analyzeInlineStyles() {
        const elementsWithInlineStyles = document.querySelectorAll('[style]');
        console.log(`🔍 ${elementsWithInlineStyles.length} éléments avec styles inline trouvés`);
        
        elementsWithInlineStyles.forEach((element, index) => {
            const style = element.getAttribute('style');
            if (style && style.trim()) {
                const selector = this.generateSelector(element);
                const styles = this.parseInlineStyles(style);
                
                this.inlineStyles.set(selector, {
                    element: element,
                    styles: styles,
                    originalStyle: style
                });
                
                console.log(`📝 Élément ${index + 1}: ${selector} - ${Object.keys(styles).length} propriétés`);
            }
        });
    }
    
    /**
     * Générer un sélecteur CSS pour un élément
     */
    generateSelector(element) {
        if (element.id) {
            return `#${element.id}`;
        }
        
        let selector = element.tagName.toLowerCase();
        
        if (element.className) {
            const classes = element.className.split(' ').filter(c => c.trim());
            classes.forEach(cls => {
                selector += `.${cls}`;
            });
        }
        
        // Ajouter un attribut data pour l'unicité
        const uniqueId = this.generateUniqueId();
        element.setAttribute('data-cleanup-id', uniqueId);
        selector += `[data-cleanup-id="${uniqueId}"]`;
        
        return selector;
    }
    
    /**
     * Générer un ID unique
     */
    generateUniqueId() {
        return 'cleanup_' + Math.random().toString(36).substr(2, 9);
    }
    
    /**
     * Parser les styles inline
     */
    parseInlineStyles(styleString) {
        const styles = {};
        const declarations = styleString.split(';');
        
        declarations.forEach(declaration => {
            const trimmed = declaration.trim();
            if (trimmed) {
                const colonIndex = trimmed.indexOf(':');
                if (colonIndex > 0) {
                    const property = trimmed.substring(0, colonIndex).trim();
                    const value = trimmed.substring(colonIndex + 1).trim();
                    styles[property] = value;
                }
            }
        });
        
        return styles;
    }
    
    /**
     * Générer les règles CSS
     */
    generateCSSRules() {
        this.inlineStyles.forEach((data, selector) => {
            const rule = this.createCSSRule(selector, data.styles);
            this.cssRules.push(rule);
        });
        
        console.log(`📋 ${this.cssRules.length} règles CSS générées`);
    }
    
    /**
     * Créer une règle CSS
     */
    createCSSRule(selector, styles) {
        let rule = `${selector} {\n`;
        
        Object.entries(styles).forEach(([property, value]) => {
            rule += `    ${property}: ${value};\n`;
        });
        
        rule += '}';
        return rule;
    }
    
    /**
     * Appliquer les nouvelles règles CSS
     */
    applyCSSRules() {
        if (this.cssRules.length === 0) {
            console.log('ℹ️ Aucune règle CSS à appliquer');
            return;
        }
        
        // Créer une feuille de style temporaire
        const styleSheet = document.createElement('style');
        styleSheet.id = 'cleanup-inline-styles';
        styleSheet.textContent = this.cssRules.join('\n\n');
        
        document.head.appendChild(styleSheet);
        
        console.log('✅ Règles CSS appliquées');
    }
    
    /**
     * Supprimer les styles inline
     */
    removeInlineStyles() {
        let removedCount = 0;
        
        this.inlineStyles.forEach((data, selector) => {
            if (data.element && data.element.hasAttribute('style')) {
                data.element.removeAttribute('style');
                removedCount++;
                this.processedElements.add(data.element);
            }
        });
        
        console.log(`🗑️ ${removedCount} styles inline supprimés`);
    }
    
    /**
     * Nettoyer les éléments spécifiques
     */
    cleanupSpecificElements() {
        // Nettoyer les éléments avec display: block/none
        this.cleanupDisplayStyles();
        
        // Nettoyer les éléments avec position: absolute
        this.cleanupPositionStyles();
        
        // Nettoyer les éléments avec width/height fixes
        this.cleanupDimensionStyles();
    }
    
    /**
     * Nettoyer les styles display
     */
    cleanupDisplayStyles() {
        const displayElements = document.querySelectorAll('[style*="display"]');
        
        displayElements.forEach(element => {
            const style = element.getAttribute('style');
            if (style && (style.includes('display: block') || style.includes('display: none'))) {
                const displayValue = style.includes('display: block') ? 'block' : 'none';
                
                // Créer une classe CSS
                const className = `display-${displayValue}-${this.generateUniqueId()}`;
                element.classList.add(className);
                
                // Ajouter la règle CSS
                const rule = `.${className} { display: ${displayValue} !important; }`;
                this.addCSSRule(rule);
                
                // Supprimer le style inline
                const newStyle = style.replace(/display:\s*(block|none);?/g, '').trim();
                if (newStyle) {
                    element.setAttribute('style', newStyle);
                } else {
                    element.removeAttribute('style');
                }
            }
        });
    }
    
    /**
     * Nettoyer les styles de position
     */
    cleanupPositionStyles() {
        const positionElements = document.querySelectorAll('[style*="position"]');
        
        positionElements.forEach(element => {
            const style = element.getAttribute('style');
            if (style && style.includes('position: absolute')) {
                // Créer une classe CSS
                const className = `position-absolute-${this.generateUniqueId()}`;
                element.classList.add(className);
                
                // Ajouter la règle CSS
                const rule = `.${className} { position: absolute !important; }`;
                this.addCSSRule(rule);
                
                // Supprimer le style inline
                const newStyle = style.replace(/position:\s*absolute;?/g, '').trim();
                if (newStyle) {
                    element.setAttribute('style', newStyle);
                } else {
                    element.removeAttribute('style');
                }
            }
        });
    }
    
    /**
     * Nettoyer les styles de dimensions
     */
    cleanupDimensionStyles() {
        const dimensionElements = document.querySelectorAll('[style*="width"], [style*="height"]');
        
        dimensionElements.forEach(element => {
            const style = element.getAttribute('style');
            if (style) {
                const widthMatch = style.match(/width:\s*([^;]+);?/);
                const heightMatch = style.match(/height:\s*([^;]+);?/);
                
                if (widthMatch || heightMatch) {
                    // Créer une classe CSS
                    const className = `dimensions-${this.generateUniqueId()}`;
                    element.classList.add(className);
                    
                    // Construire la règle CSS
                    let rule = `.${className} {`;
                    if (widthMatch) rule += ` width: ${widthMatch[1]} !important;`;
                    if (heightMatch) rule += ` height: ${heightMatch[1]} !important;`;
                    rule += ' }';
                    
                    this.addCSSRule(rule);
                    
                    // Supprimer les styles inline
                    let newStyle = style;
                    if (widthMatch) newStyle = newStyle.replace(/width:\s*[^;]+;?/g, '');
                    if (heightMatch) newStyle = newStyle.replace(/height:\s*[^;]+;?/g, '');
                    newStyle = newStyle.trim();
                    
                    if (newStyle) {
                        element.setAttribute('style', newStyle);
                    } else {
                        element.removeAttribute('style');
                    }
                }
            }
        });
    }
    
    /**
     * Ajouter une règle CSS
     */
    addCSSRule(rule) {
        let styleSheet = document.getElementById('cleanup-inline-styles');
        if (!styleSheet) {
            styleSheet = document.createElement('style');
            styleSheet.id = 'cleanup-inline-styles';
            document.head.appendChild(styleSheet);
        }
        
        styleSheet.textContent += '\n' + rule;
    }
    
    /**
     * Générer un rapport de nettoyage
     */
    generateReport() {
        const report = {
            totalElements: this.inlineStyles.size,
            processedElements: this.processedElements.size,
            cssRulesGenerated: this.cssRules.length,
            remainingInlineStyles: document.querySelectorAll('[style]').length
        };
        
        console.log('📊 RAPPORT DE NETTOYAGE DES STYLES INLINE');
        console.log('==========================================');
        console.log(`Total d'éléments avec styles inline: ${report.totalElements}`);
        console.log(`Éléments traités: ${report.processedElements}`);
        console.log(`Règles CSS générées: ${report.cssRulesGenerated}`);
        console.log(`Styles inline restants: ${report.remainingInlineStyles}`);
        
        return report;
    }
}

// Initialiser le nettoyage
const inlineStylesCleanup = new InlineStylesCleanup();

// Exposer globalement
window.inlineStylesCleanup = inlineStylesCleanup;

// Auto-initialisation
document.addEventListener('DOMContentLoaded', () => {
    // Attendre un peu pour que tous les scripts soient chargés
    setTimeout(() => {
        inlineStylesCleanup.init();
        inlineStylesCleanup.cleanupSpecificElements();
        inlineStylesCleanup.generateReport();
    }, 1000);
});

console.log('🧹 Script de nettoyage des styles inline chargé');
