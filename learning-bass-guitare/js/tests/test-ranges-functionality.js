/**
 * TEST DES RANGES - VÉRIFICATION FONCTIONNALITÉ
 * =============================================
 * 
 * Ce script teste que les ranges dans paramSet_sec fonctionnent correctement
 */

function testRangesFunctionality() {
    console.log('🧪 TEST DES RANGES - Démarrage...');
    
    const results = {
        elementsFound: {},
        handlersConnected: {},
        valuesUpdated: {},
        audioObjects: {}
    };
    
    // 1. Vérifier que les éléments existent
    console.log('🔍 1. Vérification des éléments...');
    
    const ranges = [
        { id: 'range_BassVol', name: 'Bass Volume', expectedValue: 50 },
        { id: 'range_midiVol', name: 'MIDI Volume', expectedValue: 1 },
        { id: 'range_metronomeVol', name: 'Métronome Volume', expectedValue: 10 },
        { id: 'range_microVol', name: 'Micro Volume', expectedValue: 30 }
    ];
    
    ranges.forEach(range => {
        const element = document.querySelector(`#${range.id}`);
        results.elementsFound[range.id] = !!element;
        
        if (element) {
            console.log(`   ✅ ${range.name} trouvé`);
            
            // Vérifier la valeur initiale
            const currentValue = parseInt(element.value);
            results.valuesUpdated[range.id] = currentValue === range.expectedValue;
            
            if (currentValue === range.expectedValue) {
                console.log(`   ✅ Valeur initiale correcte: ${currentValue}%`);
            } else {
                console.log(`   ❌ Valeur incorrecte: ${currentValue}% (attendu: ${range.expectedValue}%)`);
            }
            
            // Vérifier le span associé
            const span = element.nextSibling.nextSibling;
            if (span && span.tagName === 'SPAN') {
                const spanValue = parseInt(span.innerHTML);
                if (spanValue === currentValue) {
                    console.log(`   ✅ Span affiche correctement: ${spanValue}%`);
                } else {
                    console.log(`   ❌ Span incorrect: ${span.innerHTML} (attendu: ${currentValue}%)`);
                }
            } else {
                console.log(`   ❌ Span non trouvé pour ${range.name}`);
            }
            
        } else {
            console.log(`   ❌ ${range.name} non trouvé`);
        }
    });
    
    // 2. Vérifier les objets audio
    console.log('🔊 2. Vérification des objets audio...');
    
    if (typeof AudioIN !== 'undefined') {
        results.audioObjects.AudioIN = true;
        console.log('   ✅ AudioIN disponible');
        console.log(`   📊 AudioIN.volumeOut: ${AudioIN.volumeOut}`);
        console.log(`   📊 AudioIN.volumeIn: ${AudioIN.volumeIn}`);
    } else {
        results.audioObjects.AudioIN = false;
        console.log('   ❌ AudioIN non disponible');
    }
    
    if (typeof AMP !== 'undefined') {
        results.audioObjects.AMP = true;
        console.log('   ✅ AMP disponible');
        console.log(`   📊 AMP.volumeMidi: ${AMP.volumeMidi}`);
        console.log(`   📊 AMP.volumeMetronome: ${AMP.volumeMetronome}`);
    } else {
        results.audioObjects.AMP = false;
        console.log('   ❌ AMP non disponible');
    }
    
    // 3. Tester les gestionnaires d'événements
    console.log('🎛️ 3. Test des gestionnaires d\'événements...');
    
    ranges.forEach(range => {
        const element = document.querySelector(`#${range.id}`);
        if (element) {
            // Simuler un changement de valeur
            const originalValue = element.value;
            const testValue = Math.min(100, parseInt(originalValue) + 10);
            
            // Créer un événement de changement
            const event = new Event('change', { bubbles: true });
            element.value = testValue;
            element.dispatchEvent(event);
            
            // Vérifier que le span a été mis à jour
            setTimeout(() => {
                const span = element.nextSibling.nextSibling;
                if (span && span.innerHTML === testValue + "%") {
                    console.log(`   ✅ ${range.name} - Gestionnaire fonctionne`);
                    results.handlersConnected[range.id] = true;
                } else {
                    console.log(`   ❌ ${range.name} - Gestionnaire ne fonctionne pas`);
                    results.handlersConnected[range.id] = false;
                }
                
                // Restaurer la valeur originale
                element.value = originalValue;
                element.dispatchEvent(new Event('change', { bubbles: true }));
            }, 100);
        }
    });
    
    // 4. Résumé des résultats
    setTimeout(() => {
        console.log('📊 RÉSUMÉ DES TESTS:');
        console.log('==================');
        
        const allElementsFound = Object.values(results.elementsFound).every(found => found);
        const allHandlersWorking = Object.values(results.handlersConnected).every(working => working);
        const allValuesCorrect = Object.values(results.valuesUpdated).every(correct => correct);
        
        console.log(`Éléments trouvés: ${allElementsFound ? '✅' : '❌'}`);
        console.log(`Gestionnaires fonctionnels: ${allHandlersWorking ? '✅' : '❌'}`);
        console.log(`Valeurs correctes: ${allValuesCorrect ? '✅' : '❌'}`);
        console.log(`Objets audio: ${results.audioObjects.AudioIN && results.audioObjects.AMP ? '✅' : '⚠️'}`);
        
        if (allElementsFound && allHandlersWorking && allValuesCorrect) {
            console.log('🎉 TOUS LES TESTS RÉUSSIS ! Les ranges fonctionnent correctement.');
        } else {
            console.log('⚠️ Certains tests ont échoué. Vérifiez les logs ci-dessus.');
        }
        
        return results;
    }, 200);
    
    return results;
}

// Fonction pour tester manuellement un range spécifique
function testSpecificRange(rangeId, newValue) {
    console.log(`🧪 Test manuel du range ${rangeId} avec la valeur ${newValue}...`);
    
    const element = document.querySelector(`#${rangeId}`);
    if (!element) {
        console.log(`❌ Range ${rangeId} non trouvé`);
        return false;
    }
    
    // Sauvegarder la valeur originale
    const originalValue = element.value;
    
    // Changer la valeur
    element.value = newValue;
    
    // Déclencher l'événement
    const event = new Event('change', { bubbles: true });
    element.dispatchEvent(event);
    
    // Vérifier le résultat
    setTimeout(() => {
        const span = element.nextSibling.nextSibling;
        if (span && span.innerHTML === newValue + "%") {
            console.log(`✅ Range ${rangeId} fonctionne correctement`);
            
            // Restaurer la valeur originale
            element.value = originalValue;
            element.dispatchEvent(new Event('change', { bubbles: true }));
            
            return true;
        } else {
            console.log(`❌ Range ${rangeId} ne fonctionne pas`);
            return false;
        }
    }, 100);
}

// Fonction pour afficher l'état actuel des ranges
function showRangesStatus() {
    console.log('📊 ÉTAT ACTUEL DES RANGES:');
    console.log('========================');
    
    const ranges = [
        { id: 'range_BassVol', name: 'Bass Volume' },
        { id: 'range_midiVol', name: 'MIDI Volume' },
        { id: 'range_metronomeVol', name: 'Métronome Volume' },
        { id: 'range_microVol', name: 'Micro Volume' }
    ];
    
    ranges.forEach(range => {
        const element = document.querySelector(`#${range.id}`);
        if (element) {
            const span = element.nextSibling.nextSibling;
            console.log(`${range.name}: ${element.value}% (affiché: ${span ? span.innerHTML : 'N/A'})`);
        } else {
            console.log(`${range.name}: Élément non trouvé`);
        }
    });
    
    // Afficher les valeurs des objets audio
    if (typeof AudioIN !== 'undefined') {
        console.log(`AudioIN.volumeOut: ${AudioIN.volumeOut}`);
        console.log(`AudioIN.volumeIn: ${AudioIN.volumeIn}`);
    }
    
    if (typeof AMP !== 'undefined') {
        console.log(`AMP.volumeMidi: ${AMP.volumeMidi}`);
        console.log(`AMP.volumeMetronome: ${AMP.volumeMetronome}`);
    }
}

// Exposer les fonctions globalement
window.testRangesFunctionality = testRangesFunctionality;
window.testSpecificRange = testSpecificRange;
window.showRangesStatus = showRangesStatus;

console.log('🧪 Script de test des ranges chargé');
console.log('Commandes disponibles:');
console.log('  - testRangesFunctionality() : Test complet des ranges');
console.log('  - testSpecificRange("range_BassVol", 75) : Test d\'un range spécifique');
console.log('  - showRangesStatus() : Afficher l\'état actuel'); 