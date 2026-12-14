/**
 * TEST AFFICHAGE ET POSITIONNEMENT #paramSet_sec
 * ==============================================
 * 
 * Ce script teste que #paramSet_sec :
 * 1. Est masqué au démarrage
 * 2. S'affiche au clic sur .btn.audio
 * 3. Se positionne sous le bouton audio
 * 4. N'a pas de styles inline
 */

function testParamSetDisplay() {
    console.log('🧪 TEST AFFICHAGE #paramSet_sec');
    console.log('==============================');
    
    // 1. Vérifier l'état initial
    console.log('\n1️⃣ État initial...');
    const paramSetSec = document.getElementById('paramSet_sec');
    if (paramSetSec) {
        const isHidden = paramSetSec.style.display === 'none' || 
                        paramSetSec.classList.contains('paramset-hidden') ||
                        getComputedStyle(paramSetSec).display === 'none';
        
        if (isHidden) {
            console.log('✅ #paramSet_sec est masqué au démarrage');
        } else {
            console.log('❌ #paramSet_sec n\'est pas masqué au démarrage');
        }
        
        // Vérifier les styles inline
        const hasInlineStyles = paramSetSec.style.cssText.length > 0;
        if (!hasInlineStyles) {
            console.log('✅ #paramSet_sec n\'a pas de styles inline');
        } else {
            console.log('❌ #paramSet_sec a des styles inline:', paramSetSec.style.cssText);
        }
    } else {
        console.log('❌ #paramSet_sec non trouvé');
    }
    
    // 2. Simuler le clic sur le bouton audio
    console.log('\n2️⃣ Test du clic sur .btn.audio...');
    const audioButton = document.querySelector('.btn.audio');
    if (audioButton) {
        console.log('✅ Bouton audio trouvé');
        
        // Simuler le clic
        audioButton.click();
        
        // Attendre un peu puis vérifier
        setTimeout(() => {
            if (paramSetSec) {
                const isVisible = paramSetSec.style.display === 'block' || 
                                paramSetSec.classList.contains('paramset-visible') ||
                                getComputedStyle(paramSetSec).display === 'block';
                
                if (isVisible) {
                    console.log('✅ #paramSet_sec s\'affiche au clic sur audio');
                } else {
                    console.log('❌ #paramSet_sec ne s\'affiche pas au clic sur audio');
                }
                
                // Vérifier le positionnement
                const rect = paramSetSec.getBoundingClientRect();
                const buttonRect = audioButton.getBoundingClientRect();
                
                console.log(`📍 Position #paramSet_sec: top=${rect.top}, left=${rect.left}`);
                console.log(`📍 Position bouton audio: top=${buttonRect.top}, left=${buttonRect.left}`);
                
                if (rect.top > buttonRect.bottom) {
                    console.log('✅ #paramSet_sec est positionné sous le bouton audio');
                } else {
                    console.log('❌ #paramSet_sec n\'est pas sous le bouton audio');
                }
            }
        }, 500);
        
    } else {
        console.log('❌ Bouton audio non trouvé');
    }
    
    // 3. Vérifier les classes CSS
    console.log('\n3️⃣ Vérification des classes CSS...');
    if (paramSetSec) {
        console.log('Classes actuelles:', paramSetSec.className);
        
        const hasParamsetClasses = paramSetSec.className.includes('paramset-');
        if (hasParamsetClasses) {
            console.log('✅ Classes paramset- trouvées');
        } else {
            console.log('❌ Classes paramset- manquantes');
        }
    }
    
    // 4. Vérifier les styles CSS appliqués
    console.log('\n4️⃣ Styles CSS appliqués...');
    if (paramSetSec) {
        const computedStyle = getComputedStyle(paramSetSec);
        console.log('display:', computedStyle.display);
        console.log('position:', computedStyle.position);
        console.log('top:', computedStyle.top);
        console.log('right:', computedStyle.right);
        console.log('z-index:', computedStyle.zIndex);
    }
}

// Fonction pour forcer l'affichage de paramSet_sec
function showParamSet() {
    console.log('🔧 Affichage forcé de #paramSet_sec...');
    
    const paramSetSec = document.getElementById('paramSet_sec');
    if (paramSetSec) {
        paramSetSec.className = 'paramset-visible paramset-positioned';
        console.log('✅ #paramSet_sec affiché');
    } else {
        console.log('❌ #paramSet_sec non trouvé');
    }
}

// Fonction pour masquer paramSet_sec
function hideParamSet() {
    console.log('🔧 Masquage de #paramSet_sec...');
    
    const paramSetSec = document.getElementById('paramSet_sec');
    if (paramSetSec) {
        paramSetSec.className = 'paramset-hidden';
        console.log('✅ #paramSet_sec masqué');
    } else {
        console.log('❌ #paramSet_sec non trouvé');
    }
}

// Fonction pour vérifier les styles inline dans tout le DOM
function checkInlineStyles() {
    console.log('🔍 VÉRIFICATION DES STYLES INLINE');
    console.log('==================================');
    
    const elementsWithInlineStyles = document.querySelectorAll('[style]');
    console.log(`Éléments avec styles inline: ${elementsWithInlineStyles.length}`);
    
    elementsWithInlineStyles.forEach((element, index) => {
        if (index < 10) { // Limiter l'affichage
            console.log(`${index + 1}. ${element.tagName}#${element.id || 'no-id'}: ${element.style.cssText}`);
        }
    });
    
    if (elementsWithInlineStyles.length > 10) {
        console.log(`... et ${elementsWithInlineStyles.length - 10} autres éléments`);
    }
}

// Exposer les fonctions globalement
window.testParamSetDisplay = testParamSetDisplay;
window.showParamSet = showParamSet;
window.hideParamSet = hideParamSet;
window.checkInlineStyles = checkInlineStyles;

console.log('🧪 Script de test d\'affichage #paramSet_sec chargé');
console.log('Commandes disponibles:');
console.log('  - testParamSetDisplay() : Test complet');
console.log('  - showParamSet() : Afficher #paramSet_sec');
console.log('  - hideParamSet() : Masquer #paramSet_sec');
console.log('  - checkInlineStyles() : Vérifier les styles inline'); 