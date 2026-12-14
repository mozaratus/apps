/**
 * Script de diagnostic pour #ridoRightBox
 * Vérifie pourquoi l'élément #ridoRightBox a disparu
 */

(function() {
    'use strict';
    
    console.log('🔍 Diagnostic #ridoRightBox chargé');
    
    // Fonction pour diagnostiquer #ridoRightBox
    function diagnoseRidoRightBox() {
        console.log('\n=== DIAGNOSTIC #ridoRightBox ===');
        
        // 1. Vérifier si l'élément existe dans le DOM
        const ridoRightBox = document.querySelector('#ridoRightBox');
        
        if (!ridoRightBox) {
            console.error('❌ #ridoRightBox n\'existe pas dans le DOM');
            console.log('🔍 Recherche d\'éléments similaires...');
            
            // Chercher des éléments similaires
            const similarElements = document.querySelectorAll('[id*="rido"], [id*="Right"], [id*="right"]');
            if (similarElements.length > 0) {
                console.log('📋 Éléments similaires trouvés:');
                similarElements.forEach(el => {
                    console.log(`  - ${el.id}: ${el.tagName}`);
                });
            }
            
            // Vérifier si l'élément a été supprimé
            checkIfElementWasRemoved();
            return;
        }
        
        console.log('✅ #ridoRightBox trouvé dans le DOM');
        
        // 2. Vérifier les propriétés CSS
        const computedStyle = window.getComputedStyle(ridoRightBox);
        console.log('📊 Propriétés CSS:');
        console.log('  - display:', computedStyle.display);
        console.log('  - visibility:', computedStyle.visibility);
        console.log('  - opacity:', computedStyle.opacity);
        console.log('  - position:', computedStyle.position);
        console.log('  - top:', computedStyle.top);
        console.log('  - left:', computedStyle.left);
        console.log('  - width:', computedStyle.width);
        console.log('  - height:', computedStyle.height);
        console.log('  - z-index:', computedStyle.zIndex);
        
        // 3. Vérifier les styles inline
        console.log('📊 Styles inline:');
        console.log('  - style.cssText:', ridoRightBox.style.cssText);
        
        // 4. Vérifier les classes
        console.log('📊 Classes:', ridoRightBox.className);
        
        // 5. Vérifier les enfants
        const children = ridoRightBox.children;
        console.log(`📊 Enfants (${children.length}):`);
        for (let i = 0; i < children.length; i++) {
            const child = children[i];
            console.log(`  ${i + 1}. ${child.tagName} (${child.className})`);
        }
        
        // 6. Vérifier la poignée spécifiquement
        const poignee = ridoRightBox.querySelector('.poignee');
        if (poignee) {
            console.log('✅ .poignee trouvée');
            const poigneeStyle = window.getComputedStyle(poignee);
            console.log('  - display:', poigneeStyle.display);
            console.log('  - visibility:', poigneeStyle.visibility);
            console.log('  - width:', poigneeStyle.width);
        } else {
            console.error('❌ .poignee non trouvée');
        }
        
        // 7. Vérifier les boutons
        const buttons = ridoRightBox.querySelectorAll('.btn');
        console.log(`📊 Boutons trouvés: ${buttons.length}`);
        buttons.forEach((btn, index) => {
            console.log(`  ${index + 1}. ${btn.className}`);
        });
        
        // 8. Vérifier si l'élément est visible
        const isVisible = isElementVisible(ridoRightBox);
        console.log('👁️ Élément visible:', isVisible ? '✅ Oui' : '❌ Non');
        
        if (!isVisible) {
            console.log('🔧 Tentative de réparation...');
            repairRidoRightBox(ridoRightBox);
        }
    }
    
    // Fonction pour vérifier si un élément est visible
    function isElementVisible(element) {
        const rect = element.getBoundingClientRect();
        const style = window.getComputedStyle(element);
        
        return rect.width > 0 && 
               rect.height > 0 && 
               style.display !== 'none' && 
               style.visibility !== 'hidden' && 
               parseFloat(style.opacity) > 0;
    }
    
    // Fonction pour vérifier si l'élément a été supprimé
    function checkIfElementWasRemoved() {
        console.log('🔍 Vérification si l\'élément a été supprimé...');
        
        // Vérifier dans le HTML source
        const htmlSource = document.documentElement.outerHTML;
        if (htmlSource.includes('ridoRightBox')) {
            console.log('✅ #ridoRightBox présent dans le HTML source');
        } else {
            console.error('❌ #ridoRightBox absent du HTML source');
        }
        
        // Vérifier si RightBox a modifié l'élément
        if (typeof RightBox !== 'undefined') {
            console.log('📊 État de RightBox:');
            console.log('  - ridoRightBoxStyle:', RightBox.ridoRightBoxStyle);
            console.log('  - visuActive:', RightBox.visuActive);
            console.log('  - ridoVisuBool:', RightBox.ridoVisuBool);
        }
    }
    
    // Fonction pour réparer #ridoRightBox
    function repairRidoRightBox(element) {
        console.log('🔧 Réparation de #ridoRightBox...');
        
        try {
            // Forcer l'affichage
            element.style.display = 'block';
            element.style.visibility = 'visible';
            element.style.opacity = '1';
            element.style.width = '200px';
            element.style.height = 'auto';
            element.style.position = 'absolute';
            element.style.top = '5px';
            element.style.left = '5px';
            element.style.zIndex = '1000000';
            
            console.log('✅ Styles de base appliqués');
            
            // Réparer la poignée
            const poignee = element.querySelector('.poignee');
            if (poignee) {
                poignee.style.display = 'block';
                poignee.style.visibility = 'visible';
                poignee.style.width = '140px';
                console.log('✅ Poignée réparée');
            }
            
            // Réparer les boutons
            const buttons = element.querySelectorAll('.btn');
            buttons.forEach(btn => {
                btn.style.display = 'inline-block';
                btn.style.visibility = 'visible';
            });
            console.log(`✅ ${buttons.length} boutons réparés`);
            
        } catch (error) {
            console.error('❌ Erreur lors de la réparation:', error);
        }
    }
    
    // Fonction pour recréer #ridoRightBox si nécessaire
    function recreateRidoRightBox() {
        console.log('🔧 Recréation de #ridoRightBox...');
        
        const html = `
            <div id="ridoRightBox" style="position: absolute; top: 5px; left: 5px; z-index: 1000000; width: 200px;">
                <div class="poignee" style="background-color: rgba(0,0,0,0); position: relative; width: 140px;">
                    <div class="btn reglage" style="padding: 5px; cursor: pointer; display: inline-block; height: 41px; position: relative; top: 0px; padding-top: 13px;">
                        <span style="top: -9px; position: relative;">
                            <img src="img/icone/guitar.svg" width="30" alt="" />
                        </span>
                    </div>
                    <div class="btn audio" style="padding: 5px; cursor: pointer; display: inline-block; height: 41px; position: relative; top: -8px; left: 2px; padding-bottom: 5px;">
                        <span>
                            <img src="img/icone/speaker.svg" width="30" alt="" />
                        </span>
                    </div>
                    <div class="btn diapa" style="padding: 5px; cursor: pointer; display: inline-block; height: 41px; position: relative; top: -8px; left: -4px;">
                        <span>
                            <img src="img/icone/diapa.svg" width="30" alt="" />
                        </span>
                    </div>
                </div>
                <div id="statusRightBox" style="position: absolute; font-size: 0.75em; padding: 5px; background-color: rgba(0,0,0,.6); color: #FFF; border-radius: 8px; transition: all .2s ease-in-out; display: none; margin-left: 42px; width: 0px; opacity: 0;"></div>
            </div>
        `;
        
        // Insérer dans le body
        document.body.insertAdjacentHTML('beforeend', html);
        
        console.log('✅ #ridoRightBox recréé');
        
        // Réinitialiser RightBox
        if (typeof RightBox !== 'undefined') {
            RightBox.ridoRightBoxStyle = document.querySelector("#ridoRightBox").style;
            RightBox.statusRightBox = document.querySelector("#statusRightBox");
            console.log('✅ RightBox réinitialisé');
        }
    }
    
    // Attendre que le DOM soit prêt
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            setTimeout(diagnoseRidoRightBox, 1000);
        });
    } else {
        setTimeout(diagnoseRidoRightBox, 1000);
    }
    
    // Exposer les fonctions pour le débogage
    window.debugRidoRightBox = {
        diagnose: diagnoseRidoRightBox,
        repair: repairRidoRightBox,
        recreate: recreateRidoRightBox,
        isVisible: isElementVisible
    };
    
    console.log('💡 Utilisez debugRidoRightBox.diagnose() pour diagnostiquer #ridoRightBox');
    console.log('💡 Utilisez debugRidoRightBox.recreate() pour recréer #ridoRightBox');
    
})(); 