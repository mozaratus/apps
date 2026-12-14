/**
 * VÉRIFICATION DES IDs DES RANGES
 * ==============================
 * 
 * Ce script vérifie que tous les ranges ont les bons IDs
 */

function checkRangeIds() {
    console.log('🔍 VÉRIFICATION DES IDs DES RANGES');
    console.log('==================================');
    
    const expectedRanges = [
        { id: 'range_BassVol', name: 'Bass Volume', expectedValue: 50 },
        { id: 'range_midiVol', name: 'MIDI Volume', expectedValue: 1 },
        { id: 'range_metronomeVol', name: 'Métronome Volume', expectedValue: 10 },
        { id: 'range_microVol', name: 'Micro Volume', expectedValue: 30 }
    ];
    
    let allFound = true;
    
    expectedRanges.forEach(range => {
        const element = document.querySelector(`#${range.id}`);
        
        if (element) {
            console.log(`✅ ${range.name} (${range.id}) trouvé`);
            console.log(`   Valeur: ${element.value}% (attendu: ${range.expectedValue}%)`);
            
            // Vérifier le span associé
            const span = element.nextSibling.nextSibling;
            if (span && span.tagName === 'SPAN') {
                console.log(`   Span: ${span.innerHTML}`);
            } else {
                console.log(`   ❌ Span non trouvé`);
            }
            
            // Vérifier les attributs
            console.log(`   min: ${element.min}, max: ${element.max}, value: ${element.value}`);
            
        } else {
            console.log(`❌ ${range.name} (${range.id}) NON TROUVÉ`);
            allFound = false;
        }
        
        console.log('---');
    });
    
    // Vérifier s'il y a d'autres ranges non attendus
    const allRanges = document.querySelectorAll('input[type="range"]');
    console.log(`🔍 Total des ranges trouvés: ${allRanges.length}`);
    
    allRanges.forEach((range, index) => {
        console.log(`Range ${index + 1}: id="${range.id}", value="${range.value}"`);
    });
    
    if (allFound) {
        console.log('🎉 TOUS LES RANGES ONT LES BONS IDs !');
    } else {
        console.log('⚠️ Certains ranges manquent ou ont des IDs incorrects');
    }
    
    return allFound;
}

// Fonction pour forcer la mise à jour des ranges
function forceUpdateRanges() {
    console.log('🔧 FORÇAGE DE LA MISE À JOUR DES RANGES...');
    
    // Vérifier si le correcteur RightBox est disponible
    if (window.rightBoxErrorFix && window.rightBoxErrorFix.createMissingElements) {
        console.log('✅ Correcteur RightBox trouvé, mise à jour...');
        window.rightBoxErrorFix.createMissingElements();
        console.log('✅ Mise à jour terminée');
    } else {
        console.log('❌ Correcteur RightBox non trouvé');
    }
}

// Fonction pour tester les ranges manuellement
function testRangeById(rangeId) {
    console.log(`🧪 Test manuel du range ${rangeId}...`);
    
    const element = document.querySelector(`#${rangeId}`);
    if (!element) {
        console.log(`❌ Range ${rangeId} non trouvé`);
        return false;
    }
    
    console.log(`✅ Range ${rangeId} trouvé`);
    console.log(`   Valeur actuelle: ${element.value}%`);
    console.log(`   min: ${element.min}, max: ${element.max}`);
    
    // Tester le changement de valeur
    const originalValue = element.value;
    const testValue = Math.min(100, parseInt(originalValue) + 10);
    
    console.log(`   Test avec la valeur: ${testValue}%`);
    
    // Changer la valeur
    element.value = testValue;
    
    // Déclencher l'événement
    const event = new Event('change', { bubbles: true });
    element.dispatchEvent(event);
    
    // Vérifier le span
    setTimeout(() => {
        const span = element.nextSibling.nextSibling;
        if (span && span.innerHTML === testValue + "%") {
            console.log(`   ✅ Span mis à jour: ${span.innerHTML}`);
        } else {
            console.log(`   ❌ Span non mis à jour: ${span ? span.innerHTML : 'N/A'}`);
        }
        
        // Restaurer la valeur originale
        element.value = originalValue;
        element.dispatchEvent(new Event('change', { bubbles: true }));
        
        console.log(`   ✅ Valeur restaurée: ${originalValue}%`);
    }, 100);
    
    return true;
}

// Exposer les fonctions globalement
window.checkRangeIds = checkRangeIds;
window.forceUpdateRanges = forceUpdateRanges;
window.testRangeById = testRangeById;

console.log('🔍 Script de vérification des IDs des ranges chargé');
console.log('Commandes disponibles:');
console.log('  - checkRangeIds() : Vérifier tous les IDs');
console.log('  - forceUpdateRanges() : Forcer la mise à jour');
console.log('  - testRangeById("range_BassVol") : Tester un range spécifique'); 