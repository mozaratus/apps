/**
 * 🔍 Diagnostic post-exercice
 * 
 * Vérifie l'état de l'application après la fin d'un exercice
 */

function exercisePostDiagnostic() {
    console.log('🔍 === DIAGNOSTIC POST-EXERCICE ===');
    
    // 1. Vérifier l'état de JoueExo
    console.log('\n📊 État de JoueExo:');
    if (typeof JoueExo !== 'undefined') {
        console.log(`   - play_b: ${JoueExo.play_b}`);
        console.log(`   - numExo: ${JoueExo.numExo}`);
        console.log(`   - totalNotesAccExo: ${JoueExo.totalNotesAccExo}`);
        console.log(`   - totalNotesAJouer: ${JoueExo.totalNotesAJouer}`);
        console.log(`   - noteEncours: ${JoueExo.noteEncours}`);
    } else {
        console.log('   ❌ JoueExo non disponible');
    }
    
    // 2. Vérifier l'état du décompte
    console.log('\n⏱️ État de Decompte:');
    if (typeof Decompte !== 'undefined') {
        console.log(`   - pos: ${Decompte.pos}`);
        console.log(`   - active: ${Decompte.active}`);
    } else {
        console.log('   ❌ Decompte non disponible');
    }
    
    // 3. Vérifier l'état de Ihm_exo
    console.log('\n🎯 État de Ihm_exo:');
    if (typeof Ihm_exo !== 'undefined') {
        console.log(`   - BPMnbBeat: ${Ihm_exo.BPMnbBeat}`);
        console.log(`   - bassPartoche_idx: ${Ihm_exo.bassPartoche_idx}`);
        console.log(`   - noteEncours: ${Ihm_exo.noteEncours}`);
        console.log(`   - pointeurPartoche_idx: ${Ihm_exo.pointeurPartoche_idx}`);
    } else {
        console.log('   ❌ Ihm_exo non disponible');
    }
    
    // 4. Vérifier le bouton play
    console.log('\n▶️ Bouton play:');
    const btnPlay = document.querySelector('.btnJoueExo.playStop img');
    if (btnPlay) {
        console.log(`   - src: ${btnPlay.src}`);
        console.log(`   - alt: ${btnPlay.alt}`);
    } else {
        console.log('   ❌ Bouton play non trouvé');
    }
    
    // 5. Vérifier le bouton play container
    console.log('\n▶️ Bouton play container:');
    const btnPlayContainer = document.querySelector('.btnJoueExo.playStop a img');
    if (btnPlayContainer) {
        console.log(`   - src: ${btnPlayContainer.src}`);
        console.log(`   - alt: ${btnPlayContainer.alt}`);
    } else {
        console.log('   ❌ Bouton play container non trouvé');
    }
    
    // 6. Vérifier Ihm_glob
    console.log('\n🎛️ Ihm_glob:');
    if (typeof Ihm_glob !== 'undefined') {
        console.log(`   - imgBtnPlay: ${Ihm_glob.imgBtnPlay ? 'Présent' : 'Absent'}`);
        console.log(`   - btnPlay: ${Ihm_glob.btnPlay ? 'Présent' : 'Absent'}`);
    } else {
        console.log('   ❌ Ihm_glob non disponible');
    }
    
    // 7. Vérifier les éléments rotatifs sur le manche
    console.log('\n🔄 Éléments rotatifs sur le manche:');
    const rotatingElements = document.querySelectorAll('.rotating, .animate-rotate');
    console.log(`   - Nombre d'éléments: ${rotatingElements.length}`);
    
    // 8. Vérifier le bip de tempo
    console.log('\n🔊 Bip de tempo:');
    if (typeof AMP !== 'undefined') {
        console.log(`   - AudioManager instances: ${AMP.audioManager ? 'Présent' : 'Absent'}`);
    } else {
        console.log('   ❌ AMP non disponible');
    }
    
    // 9. Vérifier les timers actifs
    console.log('\n⏰ Timers actifs:');
    if (window.TimerManager && typeof window.TimerManager.getActiveTimers === 'function') {
        const activeTimers = window.TimerManager.getActiveTimers();
        if (activeTimers) {
            console.log(`   - Timeouts: ${activeTimers.timeouts ? activeTimers.timeouts.length : 0}`);
            console.log(`   - Intervals: ${activeTimers.intervals ? activeTimers.intervals.length : 0}`);
            
            if (activeTimers.intervals && activeTimers.intervals.length > 0) {
                console.log('   - Intervals actifs:');
                activeTimers.intervals.forEach(timer => {
                    console.log(`     * ${timer.name} (ID: ${timer.id})`);
                });
            }
        }
    } else {
        console.log('   ❌ TimerManager non disponible');
    }
    
    // 10. Vérifier les erreurs dans la console
    console.log('\n❌ Erreurs récentes:');
    const errorCount = document.querySelectorAll('.error, .console-error').length;
    console.log(`   - Erreurs détectées: ${errorCount}`);
    
    console.log('\n✅ Diagnostic terminé');
}

// Fonction globale
window.exercisePostDiagnostic = exercisePostDiagnostic;

console.log('🔍 Diagnostic post-exercice chargé'); 