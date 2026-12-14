/**
 * Gestionnaire de visualisation audio pour l'onglet diapason
 * Affiche la fréquence et la note en temps réel
 */

class DiapasonVisualization {
    constructor() {
        this.isActive = false;
        this.animationFrame = null;
        this.frequencyValue = null;
        this.noteValue = null;
        this.frequencyFill = null;
        this.statusText = null;
        
        // Propriétés pour la stabilité de l'affichage
        this.lastValidFrequency = null;
        this.lastValidNote = null;
        this.lastValidTime = 0;
        
        this.init();
    }
    
    init() {
        // Récupérer les éléments DOM
        this.frequencyValue = document.getElementById('frequency-value');
        this.noteValue = document.getElementById('note-value');
        this.frequencyFill = document.getElementById('frequency-fill');
        this.statusText = document.getElementById('diapason-status');
        
        console.log('🎵 DiapasonVisualization initialisé');
        if (!window.DEBUG_PITCH) {
            window.DEBUG_PITCH = true; // activer logs debug fréquence
            console.log('🔎 DEBUG_PITCH activé');
        }
    }
    
    /**
     * Démarrer la visualisation
     */
    /**
     * Les paramètres (donc l'accordeur) sont-ils réellement affichés ?
     * Tant que ce n'est pas le cas, on ne détecte ni n'écrit aucune valeur.
     */
    isSettingsVisible() {
        const modal = document.getElementById('settingsModal');
        if (modal && window.getComputedStyle(modal).display !== 'none') return true;
        return !!(window.ModalSettings && window.ModalSettings.isOpen);
    }

    async start() {
        if (this.isActive) return;
        if (!this.isSettingsVisible()) return; // paramètres fermés : rien à afficher
        
        console.log('🎵 Démarrage visualisation diapason');
        this.isActive = true;
        this.updateDisplay('--', '--', 0);
        this.statusText.textContent = window.LanguageManager?.get('settings.diapason.status.inactive')
            || 'Microphone inactif';
        this.statusText.className = 'status-text inactive';
        this.startMonitoring();
    }
    

    
    /**
     * Arrêter la visualisation
     */
    stop() {
        if (!this.isActive) return;
        
        console.log('🎵 Arrêt visualisation diapason');
        this.isActive = false;
        
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
        
        this.statusText.textContent = window.LanguageManager?.get('settings.diapason.status.inactive')
            || 'Microphone inactif';
        this.statusText.className = 'status-text inactive';
        
        // Réinitialiser l'affichage
        this.updateDisplay('--', '--', 0);
    }
    
    /**
     * Démarrer le monitoring en temps réel
     */
    startMonitoring() {
        const monitor = () => {
            if (!this.isActive) return;
            
            // Filet de sécurité : paramètres fermés → on arrête tout (le micro reste actif)
            if (!this.isSettingsVisible()) {
                this.stop();
                return;
            }
            
            try {
                // Uniquement AudioIN comme source
                if (typeof AudioIN !== 'undefined' && AudioIN.audioActif_b && AudioIN.analyserNode) {
                    this.monitorWithAudioIN();
                } else {
                    this.updateDisplay('--', '--', 0);
                    this.statusText.textContent = window.LanguageManager?.get('settings.diapason.status.inactive')
                        || 'Microphone inactif';
                    this.statusText.className = 'status-text inactive';
                }
            } catch (error) {
                console.warn('⚠️ Erreur monitoring diapason:', error);
                this.updateDisplay('--', '--', 0);
                this.statusText.textContent = window.LanguageManager?.get('settings.diapason.status.error')
                    || 'Erreur de monitoring';
                this.statusText.className = 'status-text error';
            }
            
            // Continuer le monitoring avec une fréquence fixe (60 FPS)
            this.animationFrame = requestAnimationFrame(monitor);
        };
        
        // Démarrer immédiatement
        monitor();
    }
    
    /**
     * Monitoring avec AudioIN
     */
    monitorWithAudioIN() {
        try {
            // Lire la fréquence calculée par AudioIN (HPS + interpolation)
            let frequency = 0;
            let amplitude = -Infinity;
            try {
                const fobj = (typeof AudioIN !== 'undefined' && AudioIN.freq_actu) ? AudioIN.freq_actu : { freq: 0, amplitude: -Infinity };
                frequency = fobj.freq || 0;
                amplitude = parseFloat(fobj.amplitude) || -Infinity;
                // Logs réduits
            } catch (_e) {}
            
            // Seuil minimal pour éviter le bruit (assoupli)
            if (amplitude > -100 && frequency > 50 && frequency < 2000) {
                // Convertir la fréquence en note
                const noteInfo = AudioIN.noteFromPitch(frequency);
                
                // Sauvegarder les valeurs valides
                this.lastValidFrequency = Math.round(frequency);
                this.lastValidNote = noteInfo.nom;
                this.lastValidTime = Date.now();
                
                // Mettre à jour l'affichage
                this.updateDisplay(
                    this.lastValidFrequency,
                    this.lastValidNote,
                    this.calculateFrequencyBar(frequency)
                );
                

                
                this.statusText.className = 'status-text active';
            } else {
                // Garder l'affichage précédent si on a une note valide récemment
                if (this.lastValidFrequency && this.lastValidNote) {
                    const timeSinceLastValid = Date.now() - this.lastValidTime;
                    if (timeSinceLastValid < 1000) { // Garder 1 seconde
                        this.updateDisplay(
                            this.lastValidFrequency,
                            this.lastValidNote,
                            this.calculateFrequencyBar(this.lastValidFrequency)
                        );
                        this.statusText.className = 'status-text active';
                    } else {
                        this.updateDisplay('--', '--', 0);
                        this.statusText.textContent = window.LanguageManager?.get('settings.diapason.status.waitingForSound')
                            || 'Microphone actif - en attente de signal';
                        this.statusText.className = 'status-text active';
                    }
                } else {
                    this.updateDisplay('--', '--', 0);
                    this.statusText.textContent = window.LanguageManager?.get('settings.diapason.status.waitingForSound')
                        || 'Microphone actif - en attente de signal';
                    this.statusText.className = 'status-text active';
                }
            }
        } catch (error) {
            console.warn('⚠️ Erreur monitoring AudioIN:', error);
            throw error;
        }
    }
    
    /**
     * Monitoring avec le système de fallback
     */
    monitorWithFallback() {
        try {
            if (!microphoneFix.analyser) {
                throw new Error('Analyseur fallback non disponible');
            }
            
            // Obtenir les données de fréquence
            const bufferLength = microphoneFix.analyser.frequencyBinCount;
            const frequencyData = new Float32Array(bufferLength);
            const timeData = new Uint8Array(bufferLength);
            
            microphoneFix.analyser.getFloatFrequencyData(frequencyData);
            microphoneFix.analyser.getByteTimeDomainData(timeData);
            
            // Fallback: si AudioIN indisponible, utiliser calcul FFT local (héritage)
            let frequency = 0;
            let amplitude = -Infinity;
            try {
                if (typeof AudioIN !== 'undefined' && AudioIN.freq_actu && AudioIN.freq_actu.freq) {
                    frequency = AudioIN.freq_actu.freq;
                    amplitude = parseFloat(AudioIN.freq_actu.amplitude) || -Infinity;
                } else {
                    const info = (typeof AudioIN !== 'undefined' && typeof AudioIN.calculateHertzLegacy === 'function')
                        ? AudioIN.calculateHertzLegacy(frequencyData)
                        : { freq: 0, amplitude: -Infinity };
                    frequency = info.freq || 0;
                    amplitude = info.amplitude || -Infinity;
                }
                if (window.DEBUG_PITCH) {
                    console.log(`[DIA:FALLBACK] ${Number(frequency).toFixed(2)} Hz (amp ${amplitude})`);
                }
            } catch (_e) {}
            
            // Seuils plus permissifs pour l'affichage initial
            const amplitudeOk = amplitude > -120; // avant: -60
            const frequencyOk = frequency > 50 && frequency < 2000; // avant: 80..2000
            
            if (amplitudeOk && frequencyOk) {
                // Note simplifiée (approximation) robuste
                const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
                let noteIndex = Math.round(12 * Math.log2(frequency / 440));
                noteIndex = ((noteIndex % 12) + 12) % 12; // modulo positif
                const noteName = noteNames[noteIndex];
                
                // Sauvegarder les valeurs valides
                this.lastValidFrequency = Math.round(frequency);
                this.lastValidNote = noteName;
                this.lastValidTime = Date.now();
                
                // Mettre à jour l'affichage
                this.updateDisplay(
                    this.lastValidFrequency,
                    this.lastValidNote,
                    this.calculateFrequencyBar(frequency)
                );
                

                
                this.statusText.className = 'status-text active';
            } else {
                // Garder l'affichage précédent si on a une note valide récemment
                if (this.lastValidFrequency && this.lastValidNote) {
                    const timeSinceLastValid = Date.now() - this.lastValidTime;
                    if (timeSinceLastValid < 1500) { // garder un peu plus longtemps
                        this.updateDisplay(
                            this.lastValidFrequency,
                            this.lastValidNote,
                            this.calculateFrequencyBar(this.lastValidFrequency)
                        );
                        this.statusText.className = 'status-text active';
                    } else {
                        this.updateDisplay('--', '--', 0);
                        this.statusText.textContent = window.LanguageManager?.get('diapason.waitingForSignal') || '';
                        this.statusText.className = 'status-text inactive';
                    }
                } else {
                    this.updateDisplay('--', '--', 0);
                    this.statusText.textContent = window.LanguageManager?.get('diapason.waitingForSignal') || '';
                    this.statusText.className = 'status-text inactive';
                }
            }
        } catch (error) {
            console.warn('⚠️ Erreur monitoring fallback:', error);
            throw error;
        }
    }
    
    /**
     * Mettre à jour l'affichage
     */
    updateDisplay(frequency, note, barWidth) {
        // Accordeur à disque rotatif (remplace l'ancien affichage)
        if (window.TunerDial) {
            if (typeof frequency === 'number' && frequency > 0) {
                window.TunerDial.setFrequency(frequency);
            } else {
                window.TunerDial.reset();
            }
        }

        // Anciens éléments (masqués, conservés pour compatibilité)
        if (this.frequencyValue) {
            this.frequencyValue.textContent = (typeof frequency === 'number') ? Math.round(frequency) : frequency;
            this.frequencyValue.classList.add('changing');
            setTimeout(() => {
                this.frequencyValue.classList.remove('changing');
            }, 300);
        }
        
        // Mettre à jour la note
        if (this.noteValue) {
            this.noteValue.textContent = note;
            this.noteValue.classList.add('changing');
            setTimeout(() => {
                this.noteValue.classList.remove('changing');
            }, 300);
        }
        
        // Mettre à jour la barre de fréquence
        if (this.frequencyFill) {
            this.frequencyFill.style.width = barWidth + '%';
        }
    }
    
    /**
     * Calculer la largeur de la barre de fréquence
     */
    calculateFrequencyBar(frequency) {
        // Plage de fréquences musicales (80Hz - 2000Hz)
        const minFreq = 80;
        const maxFreq = 2000;
        const normalizedFreq = Math.max(0, Math.min(100, 
            ((frequency - minFreq) / (maxFreq - minFreq)) * 100
        ));
        return Math.round(normalizedFreq);
    }
    

}

// Instance globale
let diapasonVisualization = null;

// Fonction d'initialisation
function initDiapasonVisualization() {
    if (!diapasonVisualization) {
        diapasonVisualization = new DiapasonVisualization();
    }
}

// Fonction pour démarrer la visualisation
async function startDiapasonVisualization() {
    if (diapasonVisualization) {
        await diapasonVisualization.start();
    }
}

// Fonction pour arrêter la visualisation
function stopDiapasonVisualization() {
    if (diapasonVisualization) {
        diapasonVisualization.stop();
    }
}

// Initialiser au chargement de la page
document.addEventListener('DOMContentLoaded', function() {
    // Initialiser après un délai pour s'assurer que tous les éléments sont chargés
    setTimeout(initDiapasonVisualization, 1000);
});

// Démarrer la visualisation quand l'onglet diapason est activé
function switchTab(tabName) {
    // Code existant pour changer d'onglet
    const tabContents = document.querySelectorAll('.modal-tab-content');
    tabContents.forEach(tab => tab.classList.remove('active'));
    
    const tabButtons = document.querySelectorAll('.modal-tab');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    
    const selectedTab = document.getElementById(tabName + '-tab');
    const selectedButton = document.querySelector(`[onclick*="${tabName}"]`);
    
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    if (selectedButton) {
        selectedButton.classList.add('active');
    }
    
    // Démarrer/arrêter la visualisation selon l'onglet
    if (tabName === 'diapa') {
        setTimeout(() => {
            if (diapasonVisualization) {
                diapasonVisualization.start();
            }
        }, 100);
    } else {
        if (diapasonVisualization) {
            diapasonVisualization.stop();
        }
    }
} 