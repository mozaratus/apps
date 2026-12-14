/**
 * Mode Debug - Force la réussite de tous les exercices
 * Permet de tester rapidement sans se soucier des erreurs
 * 
 * UTILISATION:
 * - debugModeEnable() : Active le mode debug (toujours réussi)
 * - debugModeDisable() : Désactive le mode debug (retour à la normale)
 * - debugModeStatus() : Affiche le statut actuel
 */

(function() {
    'use strict';
    
    // Sauvegarde des valeurs originales
    let originalNivPassage = null;
    let debugModeActive = false;
    
    function debugModeEnable() {
        if (debugModeActive) {
            console.log('⚠️ Mode debug déjà actif');
            return;
        }
        
        // Sauvegarder les valeurs originales
        if (typeof Ihm_listeExo !== 'undefined' && Ihm_listeExo.nivPassage_arr) {
            originalNivPassage = [...Ihm_listeExo.nivPassage_arr];
            
            // Modifier pour accepter 0% (toujours réussi)
            Ihm_listeExo.nivPassage_arr = ["0", "0", "0", "0", "0"];
            
            debugModeActive = true;
            console.log('🎯 MODE DEBUG ACTIVÉ');
            console.log('   - Tous les exercices seront considérés comme réussis');
            console.log('   - Valeurs originales sauvegardées:', originalNivPassage);
            console.log('   - Nouvelles valeurs:', Ihm_listeExo.nivPassage_arr);
            console.log('   - Utilisez debugModeDisable() pour revenir à la normale');
            
            // Afficher un indicateur visuel
            showDebugIndicator();
            
        } else {
            console.error('❌ Ihm_listeExo.nivPassage_arr non disponible');
        }
    }
    
    function debugModeDisable() {
        if (!debugModeActive) {
            console.log('⚠️ Mode debug déjà désactivé');
            return;
        }
        
        // Restaurer les valeurs originales
        if (originalNivPassage && typeof Ihm_listeExo !== 'undefined') {
            Ihm_listeExo.nivPassage_arr = originalNivPassage;
            
            debugModeActive = false;
            console.log('🔒 MODE DEBUG DÉSACTIVÉ');
            console.log('   - Retour aux valeurs normales:', Ihm_listeExo.nivPassage_arr);
            console.log('   - Maximum 2 erreurs autorisées par exercice');
            
            // Masquer l'indicateur visuel
            hideDebugIndicator();
            
        } else {
            console.error('❌ Impossible de restaurer les valeurs originales');
        }
    }
    
    function debugModeStatus() {
        console.log('📊 STATUT DU MODE DEBUG');
        console.log('=======================');
        console.log('   - Mode actif:', debugModeActive ? '✅ OUI' : '❌ NON');
        
        if (typeof Ihm_listeExo !== 'undefined' && Ihm_listeExo.nivPassage_arr) {
            console.log('   - Valeurs actuelles:', Ihm_listeExo.nivPassage_arr);
            
            if (originalNivPassage) {
                console.log('   - Valeurs originales:', originalNivPassage);
            }
            
            // Interpréter les valeurs
            const currentValues = Ihm_listeExo.nivPassage_arr;
            if (currentValues.every(val => val === "0")) {
                console.log('   - Mode: 🎯 TOUJOURS RÉUSSI (0% requis)');
            } else if (currentValues.every(val => val === "100")) {
                console.log('   - Mode: 🔒 NORMAL (100% requis)');
            } else {
                console.log('   - Mode: ⚠️ CUSTOM (valeurs personnalisées)');
            }
        } else {
            console.log('   - Ihm_listeExo.nivPassage_arr non disponible');
        }
    }
    
    function showDebugIndicator() {
        // Créer un indicateur visuel
        let indicator = document.getElementById('debug-mode-indicator');
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'debug-mode-indicator';
            indicator.style.cssText = `
                position: fixed;
                top: 10px;
                right: 10px;
                background: #ff6b6b;
                color: white;
                padding: 8px 12px;
                border-radius: 5px;
                font-size: 12px;
                font-weight: bold;
                z-index: 10000;
                box-shadow: 0 2px 10px rgba(0,0,0,0.3);
                cursor: pointer;
            `;
            indicator.innerHTML = '🎯 DEBUG MODE';
            indicator.title = 'Mode debug actif - Cliquez pour désactiver';
            
            indicator.addEventListener('click', debugModeDisable);
            document.body.appendChild(indicator);
        }
    }
    
    function hideDebugIndicator() {
        const indicator = document.getElementById('debug-mode-indicator');
        if (indicator) {
            indicator.remove();
        }
    }
    
    // Fonction pour forcer la réussite d'un exercice spécifique
    function debugForceSuccess(exerciseNumber, difficulty) {
        if (!debugModeActive) {
            console.log('⚠️ Mode debug non actif. Utilisez debugModeEnable() d\'abord.');
            return;
        }
        
        if (typeof JoueExo !== 'undefined' && typeof Ihm_listeExo !== 'undefined') {
            // Simuler une réussite parfaite
            JoueExo.notesBienJouees = JoueExo.totalNotesAJouer;
            JoueExo.notesMalJouees = 0;
            
            console.log(`🎯 Exercice ${exerciseNumber}.${difficulty} forcé comme réussi`);
            console.log(`   - Notes bien jouées: ${JoueExo.notesBienJouees}/${JoueExo.totalNotesAJouer}`);
            console.log(`   - Pourcentage: 100%`);
        } else {
            console.error('❌ JoueExo ou Ihm_listeExo non disponible');
        }
    }
    
    // Fonction pour activer le mode debug avec tolérance personnalisée
    function debugModeCustom(tolerance) {
        if (typeof Ihm_listeExo !== 'undefined' && Ihm_listeExo.nivPassage_arr) {
            originalNivPassage = [...Ihm_listeExo.nivPassage_arr];
            
            // Modifier pour accepter le pourcentage de tolérance
            const toleranceValue = Math.max(0, Math.min(100, tolerance));
            Ihm_listeExo.nivPassage_arr = [
                toleranceValue.toString(),
                toleranceValue.toString(),
                toleranceValue.toString(),
                toleranceValue.toString(),
                toleranceValue.toString()
            ];
            
            debugModeActive = true;
            console.log(`🎯 MODE DEBUG CUSTOM ACTIVÉ`);
            console.log(`   - Tolérance: ${toleranceValue}%`);
            console.log(`   - Nouvelles valeurs:`, Ihm_listeExo.nivPassage_arr);
            
            showDebugIndicator();
        }
    }
    
    // Exposer les fonctions globalement
    window.debugModeEnable = debugModeEnable;
    window.debugModeDisable = debugModeDisable;
    window.debugModeStatus = debugModeStatus;
    window.debugForceSuccess = debugForceSuccess;
    window.debugModeCustom = debugModeCustom;
    
    // Afficher les instructions au chargement
    setTimeout(() => {
        console.log('🎯 MODE DEBUG DISPONIBLE');
        console.log('========================');
        console.log('   - debugModeEnable() : Active le mode debug (toujours réussi)');
        console.log('   - debugModeDisable() : Désactive le mode debug (retour à la normale)');
        console.log('   - debugModeStatus() : Affiche le statut actuel');
        console.log('   - debugModeCustom(50) : Active avec 50% de tolérance');
        console.log('   - debugForceSuccess(1, 0) : Force la réussite de l\'exercice 1.0');
        console.log('');
        console.log('💡 Pour un test rapide, tapez: debugModeEnable()');
    }, 2000);
    
})(); 