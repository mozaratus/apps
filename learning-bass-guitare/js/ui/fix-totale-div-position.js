/**
 * Script pour corriger le positionnement de #totale_div sous #topExo
 * Résout le problème de chevauchement sur les écrans étroits
 */

(function() {
    'use strict';
    
    let resizeTimeout;
    let isAdjusting = false;
    
    /**
     * Ajuste la position de #totale_div pour qu'il soit sous #topExo
     */
    function adjustTotaleDivPosition() {
        if (isAdjusting) return;
        isAdjusting = true;
        
        try {
            const topExo = document.getElementById('topExo');
            const totaleDiv = document.getElementById('totale_div');
            
            if (!topExo || !totaleDiv) {
                console.log('⚠️ #topExo ou #totale_div non trouvé');
                isAdjusting = false;
                return;
            }
            
            // Obtenir les dimensions de #topExo
            const topExoRect = topExo.getBoundingClientRect();
            const topExoHeight = topExoRect.height;
            const topExoBottom = topExoRect.bottom;
            
            // Calculer la marge nécessaire
            const windowWidth = window.innerWidth;
            let marginTop = 20; // Valeur par défaut
            
            if (windowWidth <= 480) {
                // Sur les écrans étroits, utiliser la hauteur réelle de #topExo
                marginTop = topExoHeight + 10; // 10px d'espacement
                console.log(`📱 Écran étroit (${windowWidth}px) - Hauteur #topExo: ${topExoHeight}px - Marge: ${marginTop}px`);
            } else if (windowWidth <= 768) {
                // Sur les écrans moyens, ajustement léger
                marginTop = Math.max(15, topExoHeight + 5);
                console.log(`📱 Écran moyen (${windowWidth}px) - Marge: ${marginTop}px`);
            } else {
                // Sur les écrans larges, position normale
                marginTop = 20;
                console.log(`🖥️ Écran large (${windowWidth}px) - Marge: ${marginTop}px`);
            }
            
            // Appliquer la marge
            totaleDiv.style.marginTop = marginTop + 'px';
            totaleDiv.style.top = '0';
            
            // Vérifier que #manche_sec est visible
            const mancheSec = document.getElementById('manche_sec');
            if (mancheSec) {
                const mancheRect = mancheSec.getBoundingClientRect();
                const isVisible = mancheRect.top > topExoBottom;
                
                if (!isVisible) {
                    console.warn('⚠️ #manche_sec toujours caché derrière #topExo');
                    // Augmenter la marge si nécessaire
                    const additionalMargin = topExoBottom - mancheRect.top + 10;
                    totaleDiv.style.marginTop = (marginTop + additionalMargin) + 'px';
                    console.log(`🔧 Marge augmentée de ${additionalMargin}px`);
                } else {
                    console.log('✅ #manche_sec visible sous #topExo');
                }
            }
            
        } catch (error) {
            console.error('❌ Erreur lors de l\'ajustement de #totale_div:', error);
        } finally {
            isAdjusting = false;
        }
    }
    
    /**
     * Fonction pour forcer l'ajustement immédiat
     */
    function forceAdjustTotaleDiv() {
        console.log('🔧 Ajustement forcé de #totale_div');
        adjustTotaleDivPosition();
    }
    
    /**
     * Fonction pour afficher les informations de débogage
     */
    function debugTotaleDivPosition() {
        const topExo = document.getElementById('topExo');
        const totaleDiv = document.getElementById('totale_div');
        const mancheSec = document.getElementById('manche_sec');
        
        console.log('🔍 DEBUG POSITION #totale_div');
        console.log('============================');
        
        if (topExo) {
            const topExoRect = topExo.getBoundingClientRect();
            console.log('📍 #topExo:');
            console.log(`   - Position: top=${topExoRect.top}px, bottom=${topExoRect.bottom}px`);
            console.log(`   - Taille: ${topExoRect.width}x${topExoRect.height}px`);
            console.log(`   - Z-index: ${getComputedStyle(topExo).zIndex}`);
        }
        
        if (totaleDiv) {
            const totaleRect = totaleDiv.getBoundingClientRect();
            console.log('📍 #totale_div:');
            console.log(`   - Position: top=${totaleRect.top}px, bottom=${totaleRect.bottom}px`);
            console.log(`   - Taille: ${totaleRect.width}x${totaleRect.height}px`);
            console.log(`   - Margin-top: ${getComputedStyle(totaleDiv).marginTop}`);
            console.log(`   - Z-index: ${getComputedStyle(totaleDiv).zIndex}`);
        }
        
        if (mancheSec) {
            const mancheRect = mancheSec.getBoundingClientRect();
            console.log('📍 #manche_sec:');
            console.log(`   - Position: top=${mancheRect.top}px, bottom=${mancheRect.bottom}px`);
            console.log(`   - Taille: ${mancheRect.width}x${mancheRect.height}px`);
            console.log(`   - Visible: ${mancheRect.top > 0}`);
        }
        
        console.log(`📱 Largeur écran: ${window.innerWidth}px`);
        console.log(`📱 Hauteur écran: ${window.innerHeight}px`);
    }
    
    /**
     * Initialise les événements de redimensionnement
     */
    function initResizeHandler() {
        // Gestionnaire de redimensionnement avec debounce
        window.addEventListener('resize', function() {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(function() {
                console.log('🔄 Redimensionnement détecté - ajustement de #totale_div');
                adjustTotaleDivPosition();
            }, 100);
        });
        
        // Gestionnaire pour les changements d'orientation
        window.addEventListener('orientationchange', function() {
            setTimeout(function() {
                console.log('📱 Changement d\'orientation - ajustement de #totale_div');
                adjustTotaleDivPosition();
            }, 500);
        });
    }
    
    /**
     * Initialise l'observateur de mutations pour détecter les changements dans #topExo
     */
    function initMutationObserver() {
        const topExo = document.getElementById('topExo');
        if (!topExo) return;
        
        const observer = new MutationObserver(function(mutations) {
            let shouldAdjust = false;
            
            mutations.forEach(function(mutation) {
                if (mutation.type === 'attributes' && 
                    (mutation.attributeName === 'style' || mutation.attributeName === 'class')) {
                    shouldAdjust = true;
                }
                if (mutation.type === 'childList') {
                    shouldAdjust = true;
                }
            });
            
            if (shouldAdjust) {
                console.log('🔄 Changement détecté dans #topExo - ajustement de #totale_div');
                setTimeout(adjustTotaleDivPosition, 50);
            }
        });
        
        observer.observe(topExo, {
            attributes: true,
            childList: true,
            subtree: true
        });
        
        console.log('👁️ Observateur de mutations initialisé pour #topExo');
    }
    
    /**
     * Initialise le script
     */
    function init() {
        // Attendre que le DOM soit prêt
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', function() {
                setTimeout(initAfterDOM, 100);
            });
        } else {
            setTimeout(initAfterDOM, 100);
        }
    }
    
    function initAfterDOM() {
        console.log('🔧 Initialisation du correcteur de position #totale_div');
        
        // Ajustement initial
        adjustTotaleDivPosition();
        
        // Initialiser les gestionnaires d'événements
        initResizeHandler();
        initMutationObserver();
        
        // Ajustement périodique supprimé - causait des boucles
        // setInterval(function() {
        //     if (window.innerWidth <= 480) {
        //         adjustTotaleDivPosition();
        //     }
        // }, 2000);
        
        console.log('✅ Correcteur de position #totale_div initialisé');
    }
    
    // Exposer les fonctions globalement
    window.adjustTotaleDivPosition = adjustTotaleDivPosition;
    window.forceAdjustTotaleDiv = forceAdjustTotaleDiv;
    window.debugTotaleDivPosition = debugTotaleDivPosition;
    
    // Initialiser le script
    init();
    
})(); 