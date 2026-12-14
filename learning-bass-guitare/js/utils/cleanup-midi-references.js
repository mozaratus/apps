/**
 * NETTOYAGE DES RÉFÉRENCES MIDI OBSOLÈTES
 * =======================================
 * 
 * Ce script supprime les références au volume MIDI qui ne sont plus utilisées
 * dans l'application Learning Strings
 */

class MidiCleanup {
    constructor() {
        this.cleanedReferences = [];
        this.errors = [];
    }

    /**
     * Nettoyer les références MIDI dans l'interface
     */
    cleanupInterface() {
        console.log('🧹 Nettoyage des références MIDI dans l\'interface...');
        
        try {
            // Supprimer les éléments MIDI de l'interface
            const midiElements = document.querySelectorAll('[id*="midi"], [id*="Midi"], [id*="MIDI"]');
            midiElements.forEach(element => {
                if (element.id.includes('midiVol') || element.id.includes('MidiVol') || element.id.includes('MIDI')) {
                    console.log(`🗑️ Suppression de l'élément MIDI: ${element.id}`);
                    element.remove();
                    this.cleanedReferences.push(`Interface: ${element.id}`);
                }
            });

            // Supprimer les événements MIDI dans rightBox
            this.cleanupRightBoxEvents();
            
            console.log('✅ Interface nettoyée');
        } catch (error) {
            console.error('❌ Erreur lors du nettoyage de l\'interface:', error);
            this.errors.push(`Interface: ${error.message}`);
        }
    }

    /**
     * Nettoyer les événements MIDI dans rightBox
     */
    cleanupRightBoxEvents() {
        try {
            // Supprimer les événements de test MIDI
            const midiVolSlider = document.getElementById('range_midiVol');
            if (midiVolSlider) {
                // Supprimer les événements
                midiVolSlider.removeEventListener('mouseover', window.TestAudio?.playPiano);
                midiVolSlider.removeEventListener('mouseout', window.TestAudio?.stop);
                console.log('🗑️ Événements MIDI supprimés de rightBox');
                this.cleanedReferences.push('RightBox: Événements MIDI');
            }
        } catch (error) {
            console.error('❌ Erreur lors du nettoyage des événements rightBox:', error);
            this.errors.push(`RightBox: ${error.message}`);
        }
    }

    /**
     * Nettoyer les variables globales MIDI
     */
    cleanupGlobalVariables() {
        console.log('🧹 Nettoyage des variables globales MIDI...');
        
        try {
            // Supprimer AMP.volumeMidi si il existe
            if (typeof AMP !== 'undefined' && AMP.volumeMidi !== undefined) {
                console.log('🗑️ Suppression de AMP.volumeMidi');
                delete AMP.volumeMidi;
                this.cleanedReferences.push('Global: AMP.volumeMidi');
            }

            // Supprimer les fonctions de test MIDI
            if (typeof TestAudio !== 'undefined' && TestAudio.playPiano) {
                console.log('🗑️ Suppression de TestAudio.playPiano');
                delete TestAudio.playPiano;
                this.cleanedReferences.push('Global: TestAudio.playPiano');
            }

            console.log('✅ Variables globales nettoyées');
        } catch (error) {
            console.error('❌ Erreur lors du nettoyage des variables globales:', error);
            this.errors.push(`Global: ${error.message}`);
        }
    }

    /**
     * Nettoyer le localStorage
     */
    cleanupLocalStorage() {
        console.log('🧹 Nettoyage du localStorage MIDI...');
        
        try {
            const midiKeys = ['volumeMidi', 'midiVolume', 'MIDI_volume'];
            
            midiKeys.forEach(key => {
                if (localStorage.getItem(key)) {
                    console.log(`🗑️ Suppression de localStorage: ${key}`);
                    localStorage.removeItem(key);
                    this.cleanedReferences.push(`localStorage: ${key}`);
                }
            });

            console.log('✅ localStorage nettoyé');
        } catch (error) {
            console.error('❌ Erreur lors du nettoyage du localStorage:', error);
            this.errors.push(`localStorage: ${error.message}`);
        }
    }

    /**
     * Vérifier qu'il ne reste plus de références MIDI
     */
    checkRemainingReferences() {
        console.log('🔍 Vérification des références MIDI restantes...');
        
        const remainingReferences = [];
        
        // Vérifier les éléments DOM
        const midiElements = document.querySelectorAll('[id*="midi"], [id*="Midi"], [id*="MIDI"]');
        midiElements.forEach(element => {
            if (element.id.includes('midiVol') || element.id.includes('MidiVol') || element.id.includes('MIDI')) {
                remainingReferences.push(`DOM: ${element.id}`);
            }
        });

        // Vérifier les variables globales
        if (typeof AMP !== 'undefined' && AMP.volumeMidi !== undefined) {
            remainingReferences.push('Global: AMP.volumeMidi');
        }

        if (typeof TestAudio !== 'undefined' && TestAudio.playPiano) {
            remainingReferences.push('Global: TestAudio.playPiano');
        }

        // Vérifier le localStorage
        const midiKeys = ['volumeMidi', 'midiVolume', 'MIDI_volume'];
        midiKeys.forEach(key => {
            if (localStorage.getItem(key)) {
                remainingReferences.push(`localStorage: ${key}`);
            }
        });

        if (remainingReferences.length === 0) {
            console.log('✅ Aucune référence MIDI restante trouvée');
        } else {
            console.log('⚠️ Références MIDI restantes:', remainingReferences);
        }

        return remainingReferences;
    }

    /**
     * Exécuter le nettoyage complet
     */
    run() {
        console.log('🚀 === DÉBUT DU NETTOYAGE MIDI ===');
        
        this.cleanupInterface();
        this.cleanupGlobalVariables();
        this.cleanupLocalStorage();
        
        const remaining = this.checkRemainingReferences();
        
        console.log('\n📋 === RÉSULTATS DU NETTOYAGE ===');
        console.log(`✅ Références nettoyées: ${this.cleanedReferences.length}`);
        console.log(`❌ Erreurs: ${this.errors.length}`);
        console.log(`⚠️ Références restantes: ${remaining.length}`);
        
        if (this.cleanedReferences.length > 0) {
            console.log('\n🗑️ Références supprimées:');
            this.cleanedReferences.forEach(ref => console.log(`  - ${ref}`));
        }
        
        if (this.errors.length > 0) {
            console.log('\n❌ Erreurs rencontrées:');
            this.errors.forEach(error => console.log(`  - ${error}`));
        }
        
        if (remaining.length > 0) {
            console.log('\n⚠️ Références restantes:');
            remaining.forEach(ref => console.log(`  - ${ref}`));
        }
        
        console.log('\n🎉 === NETTOYAGE MIDI TERMINÉ ===');
        
        return {
            cleaned: this.cleanedReferences.length,
            errors: this.errors.length,
            remaining: remaining.length
        };
    }
}

// Instance globale
const midiCleanup = new MidiCleanup();

// Fonctions globales
window.midiCleanup = midiCleanup;

/**
 * Lancer le nettoyage MIDI
 */
function cleanupMidiReferences() {
    return midiCleanup.run();
}

/**
 * Vérifier les références MIDI restantes
 */
function checkMidiReferences() {
    return midiCleanup.checkRemainingReferences();
}

console.log('🧹 MidiCleanup chargé - Utilisez cleanupMidiReferences() pour nettoyer les références MIDI');
