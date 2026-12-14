/**
 * TEST #paramSet_sec DANS #statusRightBox
 * ======================================
 * 
 * Ce script vérifie que #paramSet_sec fonctionne correctement
 * dans #statusRightBox et non comme élément séparé
 */

function testParamSetInStatusRightBox() {
    console.log('🧪 TEST #paramSet_sec DANS #statusRightBox');
    console.log('==========================================');
    
    // 1. Vérifier la structure
    console.log('\n1️⃣ Structure du DOM...');
    
    const ridoRightBox = document.getElementById('ridoRightBox');
    const statusRightBox = document.getElementById('statusRightBox');
    const paramSetSec = document.getElementById('paramSet_sec');
    
    if (ridoRightBox) {
        console.log('✅ #ridoRightBox trouvé');
    } else {
        console.log('❌ #ridoRightBox non trouvé');
        return;
    }
    
    if (statusRightBox) {
        console.log('✅ #statusRightBox trouvé');
        console.log(`   Parent: ${statusRightBox.parentElement ? statusRightBox.parentElement.id : 'pas de parent'}`);
    } else {
        console.log('❌ #statusRightBox non trouvé');
        return;
    }
    
    if (paramSetSec) {
        console.log('✅ #paramSet_sec trouvé');
        console.log(`   Parent: ${paramSetSec.parentElement ? paramSetSec.parentElement.id : 'pas de parent'}`);
        
        // Vérifier s'il est dans statusRightBox
        if (paramSetSec.parentElement === statusRightBox) {
            console.log('✅ #paramSet_sec est bien dans #statusRightBox');
        } else {
            console.log('❌ #paramSet_sec n\'est PAS dans #statusRightBox');
            console.log(`   Il est dans: ${paramSetSec.parentElement ? paramSetSec.parentElement.id : 'body'}`);
        }
    } else {
        console.log('❌ #paramSet_sec non trouvé');
    }
    
    // 2. Vérifier qu'il n'y a qu'un seul paramSet_sec
    console.log('\n2️⃣ Vérification des doublons...');
    
    const allParamSets = document.querySelectorAll('#paramSet_sec');
    console.log(`Nombre de #paramSet_sec trouvés: ${allParamSets.length}`);
    
    if (allParamSets.length === 1) {
        console.log('✅ Un seul #paramSet_sec trouvé (correct)');
    } else if (allParamSets.length === 0) {
        console.log('⚠️ Aucun #paramSet_sec trouvé');
    } else {
        console.log(`❌ ${allParamSets.length} #paramSet_sec trouvés (il y a des doublons)`);
        
        allParamSets.forEach((paramSet, index) => {
            console.log(`   ${index + 1}. Parent: ${paramSet.parentElement ? paramSet.parentElement.id : 'body'}`);
        });
    }
    
    // 3. Vérifier l'état initial
    console.log('\n3️⃣ État initial...');
    
    if (paramSetSec) {
        const isHidden = paramSetSec.style.display === 'none' || 
                        paramSetSec.classList.contains('paramset-hidden') ||
                        getComputedStyle(paramSetSec).display === 'none';
        
        if (isHidden) {
            console.log('✅ #paramSet_sec est masqué au démarrage');
        } else {
            console.log('❌ #paramSet_sec n\'est pas masqué au démarrage');
        }
        
        console.log('Classes actuelles:', paramSetSec.className);
    }
    
    // 4. Tester l'affichage
    console.log('\n4️⃣ Test d\'affichage...');
    
    const audioButton = document.querySelector('.btn.audio');
    if (audioButton) {
        console.log('✅ Bouton audio trouvé');
        
        // Simuler le clic
        audioButton.click();
        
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
                const statusRect = statusRightBox.getBoundingClientRect();
                const buttonRect = audioButton.getBoundingClientRect();
                
                console.log(`📍 Position #statusRightBox: top=${statusRect.top}, left=${statusRect.left}`);
                console.log(`📍 Position bouton audio: top=${buttonRect.top}, left=${buttonRect.left}`);
                
                if (statusRect.top > buttonRect.bottom) {
                    console.log('✅ #statusRightBox est positionné sous le bouton audio');
                } else {
                    console.log('❌ #statusRightBox n\'est pas sous le bouton audio');
                }
            }
        }, 500);
        
    } else {
        console.log('❌ Bouton audio non trouvé');
    }
    
    // 5. Vérifier les ranges
    console.log('\n5️⃣ Vérification des ranges...');
    
    const ranges = ['range_BassVol', 'range_midiVol', 'range_metronomeVol', 'range_microVol'];
    ranges.forEach(rangeId => {
        const range = document.querySelector(`#${rangeId}`);
        if (range) {
            console.log(`✅ ${rangeId} trouvé`);
        } else {
            console.log(`❌ ${rangeId} non trouvé`);
        }
    });
}

// Fonction pour forcer la mise à jour du paramSet_sec dans statusRightBox
function forceUpdateParamSetInStatusRightBox() {
    console.log('🔧 FORÇAGE DE LA MISE À JOUR DU paramSet_sec DANS statusRightBox...');
    
    const statusRightBox = document.getElementById('statusRightBox');
    const paramSetSec = document.getElementById('paramSet_sec');
    
    if (statusRightBox && paramSetSec) {
        // S'assurer que paramSet_sec est dans statusRightBox
        if (paramSetSec.parentElement !== statusRightBox) {
            console.log('🔧 Déplacement de paramSet_sec dans statusRightBox...');
            statusRightBox.appendChild(paramSetSec);
        }
        
        // Mettre à jour le contenu
        paramSetSec.innerHTML = `
            <div>
                <label>🔊 🎸</label>
                <input type="range" min="1" max="100" value="50" id="range_BassVol" />
                <span>50%</span>
            </div>
            <div>
                <label>🔊 🎹</label>
                <input type="range" min="1" max="100" value="1" id="range_midiVol" />
                <span>1%</span>
            </div>
            <div>
                <label>⏰ 🎸</label>
                <input type="range" min="1" max="100" value="10" id="range_metronomeVol" />
                <span>10%</span>
            </div>
            <hr />
            <div>
                <label>🎸 🎤</label>
                <input type="range" min="1" max="100" value="30" id="range_microVol" />
                <span>30%</span>
            </div>
        `;
        
        // Masquer au démarrage
        paramSetSec.className = 'paramset-hidden';
        
        console.log('✅ paramSet_sec mis à jour dans statusRightBox');
    } else {
        console.log('❌ statusRightBox ou paramSet_sec non trouvé');
    }
}

// Fonction pour nettoyer les doublons
function cleanParamSetDuplicates() {
    console.log('🧹 NETTOYAGE DES DOUBLONS paramSet_sec...');
    
    const allParamSets = document.querySelectorAll('#paramSet_sec');
    console.log(`Nombre de paramSet_sec trouvés: ${allParamSets.length}`);
    
    if (allParamSets.length > 1) {
        // Garder seulement le premier (celui dans statusRightBox)
        for (let i = 1; i < allParamSets.length; i++) {
            console.log(`🗑️ Suppression du doublon ${i + 1}`);
            allParamSets[i].remove();
        }
        console.log('✅ Doublons supprimés');
    } else {
        console.log('✅ Aucun doublon trouvé');
    }
}

// Exposer les fonctions globalement
window.testParamSetInStatusRightBox = testParamSetInStatusRightBox;
window.forceUpdateParamSetInStatusRightBox = forceUpdateParamSetInStatusRightBox;
window.cleanParamSetDuplicates = cleanParamSetDuplicates;

console.log('🧪 Script de test paramSet_sec dans statusRightBox chargé');
console.log('Commandes disponibles:');
console.log('  - testParamSetInStatusRightBox() : Test complet');
console.log('  - forceUpdateParamSetInStatusRightBox() : Forcer la mise à jour');
console.log('  - cleanParamSetDuplicates() : Nettoyer les doublons'); 