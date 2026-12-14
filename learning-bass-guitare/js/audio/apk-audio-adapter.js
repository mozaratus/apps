/**
 * APK Audio Adapter - Adaptateur pour intégrer le module APK Audio Fix
 * avec le système audio existant de l'application
 */

class APKAudioAdapter {
    constructor() {
        this.isInitialized = false;
        this.originalAudioIN = null;
        this.originalAudioManager = null;
        
        // Attendre que le DOM soit chargé
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }
    
    /**
     * Initialise l'adaptateur
     */
    init() {
        console.log('🔧 Initialisation APK Audio Adapter...');
        
        // Attendre que les modules audio soient chargés
        this.waitForAudioModules().then(() => {
            this.patchAudioModules();
            this.setupEventListeners();
            this.isInitialized = true;
            
            console.log('✅ APK Audio Adapter initialisé');
        });
    }
    
    /**
     * Attend que les modules audio soient chargés
     */
    async waitForAudioModules() {
        let attempts = 0;
        const maxAttempts = 50; // 5 secondes
        
        while (attempts < maxAttempts) {
            if (window.AudioIN && window.AudioManager) {
                return true;
            }
            
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        
        console.warn('⚠️ Modules audio non trouvés après 5 secondes');
        return false;
    }
    
    /**
     * Patch les modules audio existants
     */
    patchAudioModules() {
        // Sauvegarder les fonctions originales
        this.originalAudioIN = {
            on: window.AudioIN?.on,
            off: window.AudioIN?.off,
            audioActif_b: window.AudioIN?.audioActif_b,
            ok_b: window.AudioIN?.ok_b
        };
        
        this.originalAudioManager = {
            start: window.AudioManager?.start,
            stop: window.AudioManager?.stop
        };
        
        // Patch AudioIN
        if (window.AudioIN) {
            this.patchAudioIN();
        }
        
        // Patch AudioManager
        if (window.AudioManager) {
            this.patchAudioManager();
        }
        
        console.log('🔧 Modules audio patchés pour APK');
    }
    
    /**
     * Patch le module AudioIN
     */
    patchAudioIN() {
        const originalOn = window.AudioIN.on;
        const originalOff = window.AudioIN.off;
        
        // Remplacer la fonction on
        window.AudioIN.on = async function() {
            console.log('🎤 AudioIN.on appelé - redirection vers APK Audio Fix');
            
            try {
                // Utiliser le module APK Audio Fix
                if (window.APKAudioFix) {
                    const success = await window.APKAudioFix.startAudioCapture();
                    
                    if (success) {
                        window.AudioIN.audioActif_b = true;
                        window.AudioIN.ok_b = true;
                        
                        // Mettre à jour l'interface
                        if (window.affGrosseNotejouee_sec) {
                            affGrosseNotejouee_sec.style.opacity = "1";
                        }
                        
                        if (window.Ihm_glob && window.Ihm_glob.btnPlay) {
                            Ihm_glob.btnPlay.classList.add('shdowRed');
                        }
                        
                        console.log('✅ AudioIN activé via APK Audio Fix');
                    } else {
                        console.warn('⚠️ Échec activation audio via APK Audio Fix');
                        window.AudioIN.audioActif_b = false;
                        window.AudioIN.ok_b = false;
                    }
                } else {
                    // Fallback vers la fonction originale
                    console.warn('⚠️ APK Audio Fix non disponible, utilisation de la fonction originale');
                    return originalOn.call(this);
                }
                
            } catch (error) {
                console.error('❌ Erreur lors de l\'activation audio:', error);
                window.AudioIN.audioActif_b = false;
                window.AudioIN.ok_b = false;
            }
        };
        
        // Remplacer la fonction off
        window.AudioIN.off = function() {
            console.log('🔇 AudioIN.off appelé - redirection vers APK Audio Fix');
            
            try {
                // Utiliser le module APK Audio Fix
                if (window.APKAudioFix) {
                    window.APKAudioFix.stopAudioCapture();
                }
                
                window.AudioIN.audioActif_b = false;
                
                // Mettre à jour l'interface
                // if (window.affGrosseNotejouee_sec) {
                //     affGrosseNotejouee_sec.style.opacity = ".21";
                // }
                
                if (window.Ihm_glob && window.Ihm_glob.btnPlay) {
                    Ihm_glob.btnPlay.classList.remove('shdowRed');
                }
                
                if (window.Ihm_Manche) {
                    Ihm_Manche.cacheNoteJouees();
                }
                
                console.log('✅ AudioIN désactivé via APK Audio Fix');
                
            } catch (error) {
                console.error('❌ Erreur lors de la désactivation audio:', error);
                // Fallback vers la fonction originale
                return originalOff.call(this);
            }
        };
    }
    
    /**
     * Patch le module AudioManager
     */
    patchAudioManager() {
        if (!window.AudioManager) return;
        
        const originalStart = window.AudioManager.prototype?.start;
        const originalStop = window.AudioManager.prototype?.stop;
        
        if (originalStart) {
            window.AudioManager.prototype.start = async function() {
                console.log('🎤 AudioManager.start appelé - redirection vers APK Audio Fix');
                
                try {
                    if (window.APKAudioFix) {
                        const success = await window.APKAudioFix.startAudioCapture();
                        
                        if (success) {
                            this.isActive = true;
                            this.isRunning = true;
                            console.log('✅ AudioManager activé via APK Audio Fix');
                        } else {
                            console.warn('⚠️ Échec activation AudioManager via APK Audio Fix');
                            this.isActive = false;
                            this.isRunning = false;
                        }
                    } else {
                        // Fallback vers la fonction originale
                        return originalStart.call(this);
                    }
                    
                } catch (error) {
                    console.error('❌ Erreur lors de l\'activation AudioManager:', error);
                    this.isActive = false;
                    this.isRunning = false;
                }
            };
        }
        
        if (originalStop) {
            window.AudioManager.prototype.stop = function() {
                console.log('🔇 AudioManager.stop appelé - redirection vers APK Audio Fix');
                
                try {
                    if (window.APKAudioFix) {
                        window.APKAudioFix.stopAudioCapture();
                    }
                    
                    this.isActive = false;
                    this.isRunning = false;
                    console.log('✅ AudioManager désactivé via APK Audio Fix');
                    
                } catch (error) {
                    console.error('❌ Erreur lors de la désactivation AudioManager:', error);
                    // Fallback vers la fonction originale
                    return originalStop.call(this);
                }
            };
        }
    }
    
    /**
     * Configure les écouteurs d'événements
     */
    setupEventListeners() {
        // Écouter les événements de fréquence détectée
        window.addEventListener('frequencyDetected', (event) => {
            const { frequency, note } = event.detail;
            
            // Mettre à jour l'affichage
            this.updateDisplay(frequency, note);
        });
        
        // Écouter les changements d'état du microphone
        if (window.APKAudioFix) {
            window.APKAudioFix.eventEmitter?.on('stateChanged', (state) => {
                console.log('🎤 État microphone changé:', state);
            });
        }
    }
    
    /**
     * Met à jour l'affichage avec les données audio
     */
    updateDisplay(frequency, note) {
        // Mettre à jour l'affichage de la note
        if (window.Diapa && window.Diapa.updateAffNote) {
            let html = `${Math.floor(frequency || 0)}Hz<br />${note?.name || "?"}`;
            
            // Ajouter la fréquence de référence si disponible
            const freqRef = this.getReferenceFrequency(note?.name);
            if (freqRef) {
                html += `<br />(${freqRef}Hz)`;
            }
            
            Diapa.updateAffNote(html);
        }
        
        // Mettre à jour la position du doigt si nécessaire
        if (window.Ihm_Manche && window.Ihm_Manche.calcPosDoigt) {
            Ihm_Manche.calcPosDoigt();
        }
    }
    
    /**
     * Obtient la fréquence de référence pour une note
     */
    getReferenceFrequency(noteName) {
        // Tableau des fréquences de référence (A4 = 440Hz)
        const referenceFrequencies = {
            'C': 261.63, 'C#': 277.18, 'D': 293.66, 'D#': 311.13,
            'E': 329.63, 'F': 349.23, 'F#': 369.99, 'G': 392.00,
            'G#': 415.30, 'A': 440.00, 'A#': 466.16, 'B': 493.88
        };
        
        return referenceFrequencies[noteName] || 440;
    }
    
    /**
     * Obtient les informations de diagnostic
     */
    getDiagnosticInfo() {
        const info = {
            adapterInitialized: this.isInitialized,
            apkAudioFixAvailable: !!window.APKAudioFix,
            audioINPatched: !!window.AudioIN,
            audioManagerPatched: !!window.AudioManager
        };
        
        if (window.APKAudioFix) {
            Object.assign(info, window.APKAudioFix.getDiagnosticInfo());
        }
        
        return info;
    }
    
    /**
     * Teste la compatibilité APK
     */
    testAPKCompatibility() {
        console.log('🧪 Test de compatibilité APK...');
        
        const tests = {
            apkDetection: window.APKAudioFix?.isAPK || false,
            mobileDetection: window.APKAudioFix?.isMobile || false,
            audioSupport: window.APKAudioFix?.checkAudioSupport() || false,
            fallbackMode: window.APKAudioFix?.fallbackMode || false
        };
        
        console.log('📊 Résultats des tests:', tests);
        
        return tests;
    }
    
    /**
     * Force l'activation du mode fallback
     */
    forceFallbackMode() {
        if (window.APKAudioFix) {
            window.APKAudioFix.enableFallbackMode();
            console.log('🔄 Mode fallback forcé');
        }
    }
    
    /**
     * Restaure les fonctions originales
     */
    restoreOriginalFunctions() {
        if (this.originalAudioIN && window.AudioIN) {
            window.AudioIN.on = this.originalAudioIN.on;
            window.AudioIN.off = this.originalAudioIN.off;
            window.AudioIN.audioActif_b = this.originalAudioIN.audioActif_b;
            window.AudioIN.ok_b = this.originalAudioIN.ok_b;
        }
        
        if (this.originalAudioManager && window.AudioManager) {
            window.AudioManager.prototype.start = this.originalAudioManager.start;
            window.AudioManager.prototype.stop = this.originalAudioManager.stop;
        }
        
        console.log('🔄 Fonctions audio originales restaurées');
    }
}

// Créer l'instance globale
window.APKAudioAdapter = new APKAudioAdapter();

// Exporter pour utilisation
if (typeof module !== 'undefined' && module.exports) {
    module.exports = APKAudioAdapter;
} 