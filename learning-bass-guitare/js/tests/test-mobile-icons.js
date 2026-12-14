/**
 * Test des icônes sur mobile
 * =========================
 * 
 * Script pour vérifier et corriger la taille des icônes
 * sur les appareils mobiles.
 */

class MobileIconsTester {
    constructor() {
        this.results = {
            settingsButton: {},
            modalTabs: {},
            modalTitle: {},
            responsive: {}
        };
    }
    
    /**
     * Test complet des icônes mobiles
     */
    async runFullTest() {
        console.log('📱 === TEST ICÔNES MOBILES ===');
        console.log('==============================');
        
        // Test 1: Bouton paramètres
        await this.testSettingsButton();
        
        // Test 2: Onglets de la modale
        await this.testModalTabs();
        
        // Test 3: Titre de la modale
        await this.testModalTitle();
        
        // Test 4: Responsive design
        await this.testResponsiveDesign();
        
        // Affichage des résultats
        this.displayResults();
        
        return this.results;
    }
    
    /**
     * Test 1: Bouton paramètres
     */
    async testSettingsButton() {
        console.log('\n1️⃣ Test du bouton paramètres...');
        
        const results = {
            exists: false,
            size: {},
            iconSize: {},
            position: {},
            responsive: false
        };
        
        const button = document.querySelector('.settings-button');
        if (button) {
            results.exists = true;
            
            // Mesurer la taille du bouton
            const rect = button.getBoundingClientRect();
            results.size = {
                width: rect.width,
                height: rect.height,
                expected: this.getExpectedButtonSize()
            };
            
            // Mesurer l'icône
            const icon = button.querySelector('img');
            if (icon) {
                const iconRect = icon.getBoundingClientRect();
                results.iconSize = {
                    width: iconRect.width,
                    height: iconRect.height,
                    expected: this.getExpectedIconSize()
                };
            }
            
            // Vérifier la position
            results.position = {
                top: rect.top,
                left: rect.left,
                expected: this.getExpectedButtonPosition()
            };
            
            // Vérifier si la taille est appropriée pour l'écran
            results.responsive = this.isButtonSizeAppropriate(results.size);
            
            console.log('📊 Bouton paramètres:', results);
        } else {
            console.log('❌ Bouton paramètres non trouvé');
        }
        
        this.results.settingsButton = results;
        return results;
    }
    
    /**
     * Test 2: Onglets de la modale
     */
    async testModalTabs() {
        console.log('\n2️⃣ Test des onglets de la modale...');
        
        const results = {
            exists: false,
            tabs: [],
            iconSizes: {},
            responsive: false
        };
        
        const tabs = document.querySelectorAll('.modal-tab');
        if (tabs.length > 0) {
            results.exists = true;
            
            tabs.forEach((tab, index) => {
                const tabInfo = {
                    index,
                    size: tab.getBoundingClientRect(),
                    icon: null
                };
                
                const icon = tab.querySelector('img');
                if (icon) {
                    const iconRect = icon.getBoundingClientRect();
                    tabInfo.icon = {
                        width: iconRect.width,
                        height: iconRect.height,
                        expected: this.getExpectedTabIconSize()
                    };
                }
                
                results.tabs.push(tabInfo);
            });
            
            // Vérifier si les icônes sont bien dimensionnées
            results.iconSizes = this.analyzeIconSizes(results.tabs);
            results.responsive = this.areTabIconsAppropriate(results.iconSizes);
            
            console.log('📊 Onglets modale:', results);
        } else {
            console.log('❌ Onglets modale non trouvés');
        }
        
        this.results.modalTabs = results;
        return results;
    }
    
    /**
     * Test 3: Titre de la modale
     */
    async testModalTitle() {
        console.log('\n3️⃣ Test du titre de la modale...');
        
        const results = {
            exists: false,
            size: {},
            iconSize: {},
            responsive: false
        };
        
        const title = document.querySelector('.modal-title');
        if (title) {
            results.exists = true;
            
            // Mesurer la taille du titre
            const rect = title.getBoundingClientRect();
            results.size = {
                width: rect.width,
                height: rect.height,
                fontSize: window.getComputedStyle(title).fontSize
            };
            
            // Mesurer l'icône du titre
            const icon = title.querySelector('img');
            if (icon) {
                const iconRect = icon.getBoundingClientRect();
                results.iconSize = {
                    width: iconRect.width,
                    height: iconRect.height,
                    expected: this.getExpectedTitleIconSize()
                };
            }
            
            // Vérifier si la taille est appropriée
            results.responsive = this.isTitleSizeAppropriate(results.size, results.iconSize);
            
            console.log('📊 Titre modale:', results);
        } else {
            console.log('❌ Titre modale non trouvé');
        }
        
        this.results.modalTitle = results;
        return results;
    }
    
    /**
     * Test 4: Responsive design
     */
    async testResponsiveDesign() {
        console.log('\n4️⃣ Test du responsive design...');
        
        const results = {
            screenSize: {},
            breakpoints: {},
            mediaQueries: {},
            recommendations: []
        };
        
        // Obtenir la taille de l'écran
        results.screenSize = {
            width: window.innerWidth,
            height: window.innerHeight,
            devicePixelRatio: window.devicePixelRatio
        };
        
        // Vérifier les breakpoints
        results.breakpoints = {
            isMobile: window.innerWidth <= 768,
            isSmallMobile: window.innerWidth <= 480,
            isTinyMobile: window.innerWidth <= 360
        };
        
        // Vérifier les media queries
        results.mediaQueries = this.checkMediaQueries();
        
        // Générer des recommandations
        results.recommendations = this.generateRecommendations(results);
        
        console.log('📊 Responsive design:', results);
        
        this.results.responsive = results;
        return results;
    }
    
    /**
     * Obtenir la taille attendue du bouton selon l'écran
     */
    getExpectedButtonSize() {
        const width = window.innerWidth;
        if (width <= 360) return { width: 35, height: 35 };
        if (width <= 480) return { width: 40, height: 40 };
        if (width <= 768) return { width: 45, height: 45 };
        return { width: 50, height: 50 };
    }
    
    /**
     * Obtenir la taille attendue de l'icône selon l'écran
     */
    getExpectedIconSize() {
        const width = window.innerWidth;
        if (width <= 360) return { width: 20, height: 20 };
        if (width <= 480) return { width: 22, height: 22 };
        if (width <= 768) return { width: 25, height: 25 };
        return { width: 30, height: 30 };
    }
    
    /**
     * Obtenir la taille attendue des icônes d'onglets
     */
    getExpectedTabIconSize() {
        const width = window.innerWidth;
        if (width <= 360) return { width: 14, height: 14 };
        if (width <= 480) return { width: 16, height: 16 };
        if (width <= 768) return { width: 18, height: 18 };
        return { width: 24, height: 24 };
    }
    
    /**
     * Obtenir la taille attendue de l'icône du titre
     */
    getExpectedTitleIconSize() {
        const width = window.innerWidth;
        if (width <= 360) return { width: 18, height: 18 };
        if (width <= 480) return { width: 20, height: 20 };
        return { width: 24, height: 24 };
    }
    
    /**
     * Obtenir la position attendue du bouton
     */
    getExpectedButtonPosition() {
        const width = window.innerWidth;
        if (width <= 360) return { top: 8, left: 8 };
        if (width <= 480) return { top: 10, left: 10 };
        if (width <= 768) return { top: 15, left: 15 };
        return { top: 20, left: 20 };
    }
    
    /**
     * Vérifier si la taille du bouton est appropriée
     */
    isButtonSizeAppropriate(size) {
        const expected = this.getExpectedButtonSize();
        const tolerance = 5; // Tolérance de 5px
        
        return Math.abs(size.width - expected.width) <= tolerance &&
               Math.abs(size.height - expected.height) <= tolerance;
    }
    
    /**
     * Analyser les tailles des icônes
     */
    analyzeIconSizes(tabs) {
        const sizes = tabs.map(tab => tab.icon).filter(Boolean);
        const widths = sizes.map(icon => icon.width);
        const heights = sizes.map(icon => icon.height);
        
        return {
            min: { width: Math.min(...widths), height: Math.min(...heights) },
            max: { width: Math.max(...widths), height: Math.max(...heights) },
            average: { 
                width: widths.reduce((a, b) => a + b, 0) / widths.length,
                height: heights.reduce((a, b) => a + b, 0) / heights.length
            },
            expected: this.getExpectedTabIconSize()
        };
    }
    
    /**
     * Vérifier si les icônes d'onglets sont appropriées
     */
    areTabIconsAppropriate(iconSizes) {
        const expected = iconSizes.expected;
        const tolerance = 3; // Tolérance de 3px
        
        return Math.abs(iconSizes.average.width - expected.width) <= tolerance &&
               Math.abs(iconSizes.average.height - expected.height) <= tolerance;
    }
    
    /**
     * Vérifier si la taille du titre est appropriée
     */
    isTitleSizeAppropriate(size, iconSize) {
        if (!iconSize.expected) return true;
        
        const tolerance = 3;
        return Math.abs(iconSize.width - iconSize.expected.width) <= tolerance &&
               Math.abs(iconSize.height - iconSize.expected.height) <= tolerance;
    }
    
    /**
     * Vérifier les media queries
     */
    checkMediaQueries() {
        const results = {};
        
        // Tester différentes largeurs
        const testWidths = [360, 480, 768, 1024];
        
        testWidths.forEach(width => {
            // Simuler la largeur d'écran
            const originalWidth = window.innerWidth;
            Object.defineProperty(window, 'innerWidth', {
                writable: true,
                configurable: true,
                value: width
            });
            
            // Déclencher un événement resize
            window.dispatchEvent(new Event('resize'));
            
            // Attendre un peu pour que les styles se mettent à jour
            setTimeout(() => {
                const button = document.querySelector('.settings-button');
                const tabs = document.querySelectorAll('.modal-tab img');
                
                results[width] = {
                    buttonSize: button ? button.getBoundingClientRect() : null,
                    tabIconSizes: Array.from(tabs).map(tab => tab.getBoundingClientRect())
                };
            }, 100);
            
            // Restaurer la largeur originale
            Object.defineProperty(window, 'innerWidth', {
                writable: true,
                configurable: true,
                value: originalWidth
            });
        });
        
        return results;
    }
    
    /**
     * Générer des recommandations
     */
    generateRecommendations(responsive) {
        const recommendations = [];
        
        if (responsive.screenSize.width <= 360) {
            recommendations.push('📱 Écran très petit détecté - Vérifier que les icônes ne sont pas trop grandes');
        }
        
        if (responsive.screenSize.width <= 480) {
            recommendations.push('📱 Écran petit détecté - Optimiser la taille des icônes pour la lisibilité');
        }
        
        if (responsive.screenSize.devicePixelRatio > 2) {
            recommendations.push('📱 Écran haute densité détecté - Vérifier la netteté des icônes');
        }
        
        return recommendations;
    }
    
    /**
     * Afficher les résultats finaux
     */
    displayResults() {
        console.log('\n📊 === RÉSULTATS ICÔNES MOBILES ===');
        console.log('====================================');
        
        const tests = [
            { name: 'Bouton paramètres', result: this.results.settingsButton.responsive },
            { name: 'Onglets modale', result: this.results.modalTabs.responsive },
            { name: 'Titre modale', result: this.results.modalTitle.responsive },
            { name: 'Responsive design', result: this.results.responsive.breakpoints.isMobile }
        ];
        
        tests.forEach(test => {
            const status = test.result ? '✅' : '❌';
            console.log(`${status} ${test.name}: ${test.result ? 'OK' : 'PROBLÈME'}`);
        });
        
        const successCount = tests.filter(t => t.result).length;
        const totalCount = tests.length;
        const percentage = Math.round(successCount/totalCount*100);
        
        console.log(`\n📈 Score global: ${successCount}/${totalCount} (${percentage}%)`);
        
        if (percentage === 100) {
            console.log('🎉 Parfait ! Les icônes sont bien dimensionnées sur mobile');
        } else if (percentage >= 75) {
            console.log('✅ Bon ! La plupart des icônes sont bien dimensionnées');
        } else {
            console.log('⚠️ Attention ! Certaines icônes nécessitent des ajustements');
        }
        
        // Afficher les recommandations
        if (this.results.responsive.recommendations.length > 0) {
            console.log('\n💡 RECOMMANDATIONS:');
            this.results.responsive.recommendations.forEach(rec => {
                console.log(rec);
            });
        }
    }
    
    /**
     * Test rapide
     */
    async quickTest() {
        console.log('⚡ Test rapide icônes mobiles...');
        
        const results = {
            screenWidth: window.innerWidth,
            isMobile: window.innerWidth <= 768,
            buttonExists: !!document.querySelector('.settings-button'),
            tabsExist: document.querySelectorAll('.modal-tab').length > 0,
            issues: []
        };
        
        // Vérifier les problèmes courants
        const button = document.querySelector('.settings-button');
        if (button) {
            const rect = button.getBoundingClientRect();
            if (rect.width > 50 || rect.height > 50) {
                results.issues.push('Bouton paramètres trop grand');
            }
        }
        
        const tabs = document.querySelectorAll('.modal-tab img');
        tabs.forEach(tab => {
            const rect = tab.getBoundingClientRect();
            if (rect.width > 24 || rect.height > 24) {
                results.issues.push('Icônes d\'onglets trop grandes');
            }
        });
        
        results.success = results.issues.length === 0;
        
        console.log('📊 Résultats test rapide:', results);
        return results;
    }
    
    /**
     * Corriger automatiquement les tailles
     */
    fixIconSizes() {
        console.log('🔧 Correction automatique des tailles d\'icônes...');
        
        const fixes = [];
        
        // Corriger le bouton paramètres
        const button = document.querySelector('.settings-button');
        if (button) {
            const expectedSize = this.getExpectedButtonSize();
            const expectedIconSize = this.getExpectedIconSize();
            
            button.style.width = expectedSize.width + 'px';
            button.style.height = expectedSize.height + 'px';
            
            const icon = button.querySelector('img');
            if (icon) {
                icon.style.width = expectedIconSize.width + 'px';
                icon.style.height = expectedIconSize.height + 'px';
            }
            
            fixes.push('Bouton paramètres corrigé');
        }
        
        // Corriger les icônes d'onglets
        const tabs = document.querySelectorAll('.modal-tab img');
        const expectedTabIconSize = this.getExpectedTabIconSize();
        
        tabs.forEach(tab => {
            tab.style.width = expectedTabIconSize.width + 'px';
            tab.style.height = expectedTabIconSize.height + 'px';
        });
        
        if (tabs.length > 0) {
            fixes.push(`${tabs.length} icônes d'onglets corrigées`);
        }
        
        console.log('✅ Corrections appliquées:', fixes);
        return fixes;
    }
}

// Exposer globalement
window.MobileIconsTester = MobileIconsTester;

// Fonction de test rapide
window.testMobileIconsQuick = async function() {
    const tester = new MobileIconsTester();
    return await tester.quickTest();
};

// Fonction de test complet
window.testMobileIconsFull = async function() {
    const tester = new MobileIconsTester();
    return await tester.runFullTest();
};

// Fonction de correction automatique
window.fixMobileIcons = function() {
    const tester = new MobileIconsTester();
    return tester.fixIconSizes();
};

console.log('📱 MobileIconsTester chargé - Utilisez testMobileIconsQuick() ou testMobileIconsFull()'); 