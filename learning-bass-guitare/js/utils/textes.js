/**
 * SYSTÈME MULTILINGUE - Learning Strings
 * ======================================
 * 
 * Gestion centralisée de tous les textes de l'application
 * Détection automatique de la langue de l'utilisateur
 * Support pour français, anglais, espagnol, allemand
 */

class LanguageManager {
    constructor() {
        this.currentLanguage = 'fr'; // Langue par défaut
        this.fallbackLanguage = 'en'; // Langue de secours
        this.supportedLanguages = ['fr', 'en', 'es', 'de', 'it']; // couverture native demandée ; autres langues conservées dans les textes mais non auto-sélectionnées
        this.texts = {};

        this.init();
    }

    /**
     * Initialisation du gestionnaire de langues
     */
    init() {
        console.log('🌍 Initialisation du système multilingue...');

        // Charger les textes
        this.loadTexts();

        // Détecter la langue de l'utilisateur
        this.detectUserLanguage();

        // Appliquer la langue
        this.applyLanguage();

        console.log(`✅ Système multilingue initialisé - Langue: ${this.currentLanguage}`);
    }

    /**
     * Détecter la langue de l'utilisateur
     */
    detectUserLanguage() {
        // 1. Vérifier la langue sauvegardée
        const savedLanguage = localStorage.getItem('app_language');
        if (savedLanguage && this.supportedLanguages.includes(savedLanguage)) {
            this.currentLanguage = savedLanguage;
            console.log(`🌍 Langue restaurée depuis localStorage: ${this.currentLanguage}`);
            return;
        }

        // 2. Détecter la langue du navigateur
        const browserLanguage = navigator.language || navigator.userLanguage;
        if (browserLanguage) {
            const langCode = browserLanguage.split('-')[0].toLowerCase();
            if (this.supportedLanguages.includes(langCode)) {
                this.currentLanguage = langCode;
                console.log(`🌍 Langue détectée du navigateur: ${this.currentLanguage}`);
                return;
            }
        }

        // 3. Détecter par la langue du système (pour les APK)
        if (navigator.languages && navigator.languages.length > 0) {
            for (let lang of navigator.languages) {
                const langCode = lang.split('-')[0].toLowerCase();
                if (this.supportedLanguages.includes(langCode)) {
                    this.currentLanguage = langCode;
                    console.log(`🌍 Langue détectée du système: ${this.currentLanguage}`);
                    return;
                }
            }
        }

        // 4. Fallback vers la langue par défaut
        console.log(`🌍 Utilisation de la langue par défaut: ${this.currentLanguage}`);
    }

    /**
     * Charger tous les textes de l'application
     */
    loadTexts() {
        this.texts = {
            fr: {
                // Interface générale
                common: {
                    loading: "Chargement...",
                    error: "Erreur",
                    success: "Succès",
                    warning: "Attention",
                    cancel: "Annuler",
                    confirm: "Confirmer",
                    save: "Sauvegarder",
                    close: "Fermer",
                    back: "Retour",
                    next: "Suivant",
                    previous: "Précédent",
                    play: "Jouer",
                    stop: "Arrêter",
                    pause: "Pause",
                    settings: "Paramètres",
                    help: "Aide",
                    about: "À propos",
                    ready: "Prêt"
                },

                // Navigation
                navigation: {
                    home: "Accueil",
                    exercises: "Exercices",
                    instruments: "Instruments",
                    audio: "Audio",
                    diapason: "Diapason",
                    settings: "Paramètres"
                },

                // Instruments
                instruments: {
                    bass4: "Basse 4 Cordes",
                    bass5: "Basse 5 Cordes",
                    bass6: "Basse 6 Cordes",
                    banjo: "Banjo",
                    guitar: "Guitare",
                    violin: "Violon",
                    leftHanded: "Gaucher",
                    rightHanded: "Droitier",
                    highPosition: "Haut",
                    lowPosition: "Bas"
                },

                // Audio
                audio: {
                    volume: "Volume",
                    bassGuitarVolume: "Volume Basse/Guitare",
                    metronomeVolume: "Volume Métronome",
                    microphoneVolume: "Volume Microphone",
                    accordVolume: "Volume Accord",
                    exerciseMetronomeVolume: "Volume Métronome Exercice",
                    microphoneActive: "Microphone actif",
                    microphoneInactive: "Microphone inactif",
                    microphoneDenied: "Microphone refusé - Autorisez dans les paramètres",
                    microphonePermissionDenied: "Permission refusée - Allez dans Paramètres > Applications > Learning Strings Bass > Permissions > Microphone",
                    microphoneStep1: "Paramètres du téléphone",
                    microphoneStep1Desc: "Allez dans Paramètres > Applications > Learning Strings Bass",
                    microphoneStep2: "Permissions",
                    microphoneStep2Desc: "Touchez Permissions",
                    microphoneStep3: "Microphone",
                    microphoneStep3Desc: "Activez le Microphone",
                    microphoneStep4: "Retour",
                    microphoneStep4Desc: "Retournez à l'application et rechargez la page",
                    webAudioNotSupported: "Désolé, mais l'API Web Audio n'est pas supportée par votre navigateur. Veuillez envisager de mettre à jour vers la dernière version ou télécharger Google Chrome ou Mozilla Firefox...",
                    audioCaptureError: "Erreur lors de la capture audio",
                    audioContextError: "Erreur lors de la création du contexte audio",
                    audioInitializationError: "Erreur lors de l'initialisation audio",
                    loadingError: "Erreur de chargement",
                    audioInitialized: "Audio initialisé avec succès",
                    settingsSaved: "Paramètres sauvegardés",
                    audioTestSuccess: "Test audio réussi",
                    audioTestFailed: "Test audio échoué",
                    loadingAudio: "Chargement de l'audio...",
                    audioReady: "Audio prêt",
                    updatingSettings: "Mise à jour des paramètres...",
                    settingsUpdated: "Paramètres mis à jour",
                    loadingComponents: "Chargement des composants",
                    initializingAudio: "Initialisation audio...",
                    audioInitialized: "audio initialisé",
                    audioReady: "audio prêt"
                },

                // Exercices
                exercises: {
                    start: "Commencer",
                    pause: "Pause",
                    resume: "Reprendre",
                    stop: "Arrêter",
                    restart: "Recommencer",
                    score: "Score",
                    correctNotes: "Notes correctes",
                    incorrectNotes: "Notes incorrectes",
                    totalNotes: "Total des notes",
                    progress: "Progression",
                    level: "Niveau",
                    difficulty: "Difficulté",
                    beginner: "Débutant",
                    intermediate: "Intermédiaire",
                    advanced: "Avancé",
                    exerciseCompleted: "Exercice terminé",
                    exerciseFailed: "Exercice échoué",
                    timeRemaining: "Temps restant",
                    notesPlayed: "Notes jouées",
                    accuracy: "Précision",
                    speed: "Vitesse",
                    rhythm: "Rythme",
                    tempo: "Tempo",
                    bpm: "BPM",
                    // Types d'exercices
                    technique: "Technique",
                    harmonic: "Harmonique",
                    scale: "Gamme",
                    tech: "Tech",
                    top: "Top"
                },

                // Messages d'erreur
                errors: {
                    webAudioNotSupported: "Désolé, mais l'API Web Audio n'est pas supportée par votre navigateur. Veuillez envisager de mettre à jour vers la dernière version ou télécharger Google Chrome ou Mozilla Firefox...",
                    audioCaptureError: "Erreur lors de la capture audio",
                    getUserMediaNotSupported: "getUserMedia n'est pas supporté dans ce navigateur.",
                    fileReadError: "Impossible de lire le fichier.",
                    microphoneAccessError: "Erreur d'accès au microphone. Veuillez autoriser l'accès au microphone et recharger la page.",
                    microphoneHelpTitle: "Micro indisponible",
                    microphoneHelpText: "L'app n'arrive pas à utiliser le micro, donc elle ne peut pas entendre ta note. Ouvre les réglages du téléphone > Applications > Coach Manche > Autorisations, active le micro, puis relance l'exercice. Tu peux le tester dans Paramètres > Audio.",
                    microphoneHelpOk: "J'ai compris",
                    permissionDenied: "Permission refusée",
                    microphoneNotFound: "Aucun microphone détecté",
                    microphoneNotSupported: "Microphone non supporté",
                    generalError: "Une erreur s'est produite",
                    networkError: "Erreur de réseau",
                    loadingError: "Erreur de chargement"
                },

                // Messages de succès
                success: {
                    audioInitialized: "Audio initialisé avec succès",
                    settingsSaved: "Paramètres sauvegardés",
                    exerciseCompleted: "Exercice terminé",
                    progressSaved: "Progression sauvegardée",
                    permissionGranted: "Permission accordée"
                },

                // Messages d'information
                info: {
                    loadingAudio: "Chargement de l'audio...",
                    initializingMicrophone: "Initialisation du microphone...",
                    savingProgress: "Sauvegarde de la progression...",
                    updatingSettings: "Mise à jour des paramètres...",
                    microphoneTestInProgress: "Test du microphone en cours...",
                    permissionRequestInProgress: "Demande d'autorisation en cours...",
                    languageChange: "La langue sera appliquée immédiatement."
                },

                // Initialisation de l'application
                initialization: {
                    inProgress: "Initialisation en cours...",
                    loadingComponents: "Chargement des composants",
                    initializingAudio: "Initialisation audio...",
                    initializingMicrophone: "Initialisation microphone...",
                    initializingUI: "Mise en place de l'interface...",
                    initializingExercises: "Initialisation exercices...",
                    audioInitialized: "audio initialisé",
                    microphoneInitialized: "microphone initialisé",
                    uiInitialized: "interface prête",
                    exercisesInitialized: "exercices initialisés",
                    finalizingInitialization: "Finalisation de l'initialisation...",
                    hidingSplashScreen: "Masquage de l'écran de démarrage",
                    splashScreenHidden: "Écran de démarrage masqué",
                    applicationReady: "Application prête à l'utilisation"
                },

                // Diapason
                diapason: {
                    title: "Diapason",
                    waitingForMicrophone: "En attente du microphone...",
                    signalTooWeak: "Signal trop faible",
                    microphoneNotActive: "Microphone non actif",
                    monitoringActive: "Monitoring actif",
                    speakInMicrophone: "Parlez dans le microphone",
                    migrationInProgress: "Migration en cours...",
                    contentWillBeIntegrated: "Le contenu du diapason sera intégré ici."
                },

                // Paramètres
                settings: {
                    title: "Paramètres",
                    language: "Langue",
                    audio: "Audio",
                    instruments: "Instruments",
                    display: "Affichage",
                    performance: "Performance",
                    about: "À propos",
                    // Nouveaux éléments pour les réglages
                    modal: {
                        title: "Paramètres",
                        close: "Fermer",
                        loading: "Chargement...",
                        instruments: "Instruments",
                        audio: "Audio",
                        diapason: "Diapason"
                    },
                    instruments: {
                        title: "Instruments",
                        bass4: "Basse 4 Cordes",
                        bass5: "Basse 5 Cordes",
                        bass6: "Basse 6 Cordes",
                        banjo: "Banjo",
                        guitar: "Guitare",
                        violin: "Violon",
                        loading: "Chargement des instruments..."
                    },
                    handedness: {
                        title: "Maintenue",
                        left: "Gaucher",
                        right: "Droitier"
                    },
                    position: {
                        title: "Position",
                        high: "Haut",
                        low: "Bas"
                    },
                    audio: {
                        title: "Paramètres Audio",
                        volumes: "Volumes",
                        bassGuitar: "Basse/Guitare",
                        metronome: "Métronome",
                        microphone: "Microphone",
                        accord: "Accord",
                        loading: "Chargement des paramètres audio..."
                    },
                    diapason: {
                        title: "Diapason",
                        tunerAria: "Accordeur",
                        microphoneVisualization: "Visualisation Microphone",
                        connectMicrophone: "Connecter le microphone",
                        connectedMicrophone: "Microphone connecté",
                        connectingMicrophone: "Connexion au microphone...",
                        microphonePermissionError: "Connexion impossible. Vérifiez l’autorisation d’accès au microphone.",
                        frequency: "Fréquence",
                        note: "Note",
                        status: {
                            inactive: "Microphone inactif",
                            active: "Microphone actif",
                            connecting: "Connexion...",
                            error: "Erreur Microphone",
                            waitingForSound: "Microphone actif - en attente de signal"
                        },
                        tuner: {
                            idle: "Commencer à jouer",
                            ok: "Accordé OK",
                            low: "Trop bas",
                            high: "Trop haut",
                            cents: "cents"
                        },
                        playButton: "Jouer Diapason",
                        loading: "Chargement du diapason..."
                    }
                }
            },

            en: {
                // Interface générale
                common: {
                    loading: "Loading...",
                    error: "Error",
                    success: "Success",
                    warning: "Warning",
                    cancel: "Cancel",
                    confirm: "Confirm",
                    save: "Save",
                    close: "Close",
                    back: "Back",
                    next: "Next",
                    previous: "Previous",
                    play: "Play",
                    stop: "Stop",
                    pause: "Pause",
                    settings: "Settings",
                    help: "Help",
                    about: "About",
                    ready: "Ready"
                },

                // Navigation
                navigation: {
                    home: "Home",
                    exercises: "Exercises",
                    instruments: "Instruments",
                    audio: "Audio",
                    diapason: "Tuner",
                    settings: "Settings"
                },

                // Instruments
                instruments: {
                    bass4: "4-String Bass",
                    bass5: "5-String Bass",
                    bass6: "6-String Bass",
                    banjo: "Banjo",
                    guitar: "Guitar",
                    violin: "Violin",
                    leftHanded: "Left-handed",
                    rightHanded: "Right-handed",
                    highPosition: "High",
                    lowPosition: "Low"
                },

                // Audio
                audio: {
                    volume: "Volume",
                    bassGuitarVolume: "Bass/Guitar Volume",
                    metronomeVolume: "Metronome Volume",
                    microphoneVolume: "Microphone Volume",
                    accordVolume: "Chord Volume",
                    exerciseMetronomeVolume: "Exercise Metronome Volume",
                    microphoneActive: "Microphone active",
                    microphoneInactive: "Microphone inactive",
                    microphoneDenied: "Microphone denied - Allow in settings",
                    microphonePermissionDenied: "Permission denied - Go to Settings > Apps > Learning Strings Bass > Permissions > Microphone",
                    microphoneStep1: "Phone settings",
                    microphoneStep1Desc: "Go to Settings > Apps > Learning Strings Bass",
                    microphoneStep2: "Permissions",
                    microphoneStep2Desc: "Tap Permissions",
                    microphoneStep3: "Microphone",
                    microphoneStep3Desc: "Enable Microphone",
                    microphoneStep4: "Return",
                    microphoneStep4Desc: "Return to the app and reload the page",
                    webAudioNotSupported: "Sorry, but the Web Audio API is not supported by your browser. Please consider updating to the latest version or download Google Chrome or Mozilla Firefox...",
                    audioCaptureError: "Error during audio capture",
                    audioContextError: "Error creating audio context",
                    audioInitializationError: "Error during audio initialization",
                    loadingError: "Loading error",
                    audioInitialized: "Audio initialized successfully",
                    settingsSaved: "Settings saved",
                    audioTestSuccess: "Audio test successful",
                    audioTestFailed: "Audio test failed",
                    loadingAudio: "Loading audio...",
                    audioReady: "Audio ready",
                    updatingSettings: "Updating settings...",
                    settingsUpdated: "Settings updated",
                    loadingComponents: "Loading components",
                    initializingAudio: "Initializing audio...",
                    audioInitialized: "audio initialized",
                    audioReady: "audio ready"
                },

                // Exercices
                exercises: {
                    start: "Start",
                    pause: "Pause",
                    resume: "Resume",
                    stop: "Stop",
                    restart: "Restart",
                    score: "Score",
                    correctNotes: "Correct notes",
                    incorrectNotes: "Incorrect notes",
                    totalNotes: "Total notes",
                    progress: "Progress",
                    level: "Level",
                    difficulty: "Difficulty",
                    beginner: "Beginner",
                    intermediate: "Intermediate",
                    advanced: "Advanced",
                    exerciseCompleted: "Exercise completed",
                    exerciseFailed: "Exercise failed",
                    timeRemaining: "Time remaining",
                    notesPlayed: "Notes played",
                    accuracy: "Accuracy",
                    speed: "Speed",
                    rhythm: "Rhythm",
                    tempo: "Tempo",
                    bpm: "BPM",
                    // Types d'exercices
                    technique: "Technique",
                    harmonic: "Harmonic",
                    scale: "Scale",
                    tech: "Tech",
                    top: "Top"
                },

                // Messages d'erreur
                errors: {
                    webAudioNotSupported: "Sorry, but the Web Audio API is not supported by your browser. Please consider upgrading to the latest version or downloading Google Chrome or Mozilla Firefox...",
                    audioCaptureError: "Error capturing audio",
                    getUserMediaNotSupported: "getUserMedia not supported in this browser.",
                    fileReadError: "Unable to read file.",
                    microphoneAccessError: "Microphone access error. Please allow microphone access and reload the page.",
                    microphoneHelpTitle: "Microphone unavailable",
                    microphoneHelpText: "The app can't use the microphone, so it can't hear your note. Open your phone settings > Apps > Coach Manche > Permissions, turn on the microphone, then restart the exercise. You can test it in Settings > Audio.",
                    microphoneHelpOk: "Got it",
                    permissionDenied: "Permission denied",
                    microphoneNotFound: "No microphone detected",
                    microphoneNotSupported: "Microphone not supported",
                    generalError: "An error occurred",
                    networkError: "Network error",
                    loadingError: "Loading error"
                },

                // Messages de succès
                success: {
                    audioInitialized: "Audio initialized successfully",
                    settingsSaved: "Settings saved",
                    exerciseCompleted: "Exercise completed",
                    progressSaved: "Progress saved",
                    permissionGranted: "Permission granted"
                },

                // Messages d'information
                info: {
                    loadingAudio: "Loading audio...",
                    initializingMicrophone: "Initializing microphone...",
                    savingProgress: "Saving progress...",
                    updatingSettings: "Updating settings...",
                    microphoneTestInProgress: "Microphone test in progress...",
                    permissionRequestInProgress: "Permission request in progress...",
                    languageChange: "Language will be applied immediately."
                },

                // Initialisation de l'application
                initialization: {
                    inProgress: "Initialization in progress...",
                    loadingComponents: "Loading components",
                    initializingAudio: "Initializing audio...",
                    initializingMicrophone: "Initializing microphone...",
                    initializingUI: "Initializing interface...",
                    initializingExercises: "Initializing exercises...",
                    audioInitialized: "audio initialized",
                    microphoneInitialized: "microphone initialized",
                    uiInitialized: "interface initialized",
                    exercisesInitialized: "exercises initialized",
                    finalizingInitialization: "Finalizing initialization...",
                    hidingSplashScreen: "Hiding splash screen",
                    splashScreenHidden: "Splash screen hidden",
                    applicationReady: "Application ready for use"
                },

                // Diapason
                diapason: {
                    title: "Tuner",
                    waitingForMicrophone: "Waiting for microphone...",
                    signalTooWeak: "Signal Too Weak",
                    microphoneNotActive: "Microphone Not Active",
                    monitoringActive: "Monitoring Active",
                    speakInMicrophone: "Speak in microphone",
                    migrationInProgress: "Migration in progress...",
                    contentWillBeIntegrated: "Tuner content will be integrated here."
                },

                // Paramètres
                settings: {
                    title: "Settings",
                    language: "Language",
                    audio: "Audio",
                    instruments: "Instruments",
                    display: "Display",
                    performance: "Performance",
                    about: "About",
                    // Nouveaux éléments pour les réglages
                    modal: {
                        title: "Settings",
                        close: "Close",
                        loading: "Loading...",
                        instruments: "Instruments",
                        audio: "Audio",
                        diapason: "Diapason"
                    },
                    instruments: {
                        title: "Instruments",
                        bass4: "4-String Bass",
                        bass5: "5-String Bass",
                        bass6: "6-String Bass",
                        banjo: "Banjo",
                        guitar: "Guitar",
                        violin: "Violin",
                        loading: "Loading instruments..."
                    },
                    handedness: {
                        title: "Handedness",
                        left: "Left-handed",
                        right: "Right-handed"
                    },
                    position: {
                        title: "Position",
                        high: "High",
                        low: "Low"
                    },
                    audio: {
                        title: "Audio Settings",
                        volumes: "Volumes",
                        bassGuitar: "Bass/Guitar",
                        metronome: "Metronome",
                        microphone: "Microphone",
                        accord: "Chord",
                        loading: "Loading audio settings..."
                    },
                    diapason: {
                        title: "Diapason",
                        tunerAria: "Tuner",
                        microphoneVisualization: "Microphone Visualization",
                        connectMicrophone: "Connect microphone",
                        connectedMicrophone: "Microphone connected",
                        connectingMicrophone: "Connecting to microphone...",
                        microphonePermissionError: "Connection failed. Check microphone access permission.",
                        frequency: "Frequency",
                        note: "Note",
                        status: {
                            inactive: "Microphone inactive",
                            active: "Microphone active",
                            connecting: "Connecting...",
                            error: "Microphone error",
                            waitingForSound: "Microphone active - waiting for sound"
                        },
                        tuner: {
                            idle: "Start playing",
                            ok: "In tune OK",
                            low: "Too low",
                            high: "Too high",
                            cents: "cents"
                        },
                        playButton: "Play Diapason",
                        loading: "Loading diapason..."
                    }
                }
            },

            es: {
                // Interface générale
                common: {
                    loading: "Cargando...",
                    error: "Error",
                    success: "Éxito",
                    warning: "Advertencia",
                    cancel: "Cancelar",
                    confirm: "Confirmar",
                    save: "Guardar",
                    close: "Cerrar",
                    back: "Atrás",
                    next: "Siguiente",
                    previous: "Anterior",
                    play: "Reproducir",
                    stop: "Detener",
                    pause: "Pausa",
                    settings: "Configuración",
                    help: "Ayuda",
                    about: "Acerca de"
                },

                // Navigation
                navigation: {
                    home: "Inicio",
                    exercises: "Ejercicios",
                    instruments: "Instrumentos",
                    audio: "Audio",
                    diapason: "Diapasón",
                    settings: "Configuración"
                },

                // Instruments
                instruments: {
                    bass4: "Bajo 4 Cuerdas",
                    bass5: "Bajo 5 Cuerdas",
                    bass6: "Bajo 6 Cuerdas",
                    banjo: "Banjo",
                    guitar: "Guitarra",
                    violin: "Violín",
                    leftHanded: "Zurdo",
                    rightHanded: "Diestro",
                    highPosition: "Alto",
                    lowPosition: "Bajo"
                },

                // Audio
                audio: {
                    volume: "Volumen",
                    bassGuitarVolume: "Volumen Bajo/Guitarra",
                    metronomeVolume: "Volumen Metrónomo",
                    microphoneVolume: "Volumen Micrófono",
                    accordVolume: "Volumen Acorde",
                    exerciseMetronomeVolume: "Volumen Metrónomo Ejercicio",
                    microphoneActive: "Micrófono activo",
                    microphoneInactive: "Micrófono inactivo",
                    microphoneDenied: "Micrófono denegado - Permitir en configuración",
                    microphonePermissionDenied: "Permiso denegado - Ve a Configuración > Aplicaciones > Learning Strings Bass > Permisos > Micrófono",
                    microphoneStep1: "Configuración del teléfono",
                    microphoneStep1Desc: "Ve a Configuración > Aplicaciones > Learning Strings Bass",
                    microphoneStep2: "Permisos",
                    microphoneStep2Desc: "Haga clic en Permisos > Micrófono",
                    microphoneStep3: "Permitir",
                    microphoneStep3Desc: "Habilite \"Permitir\" para el acceso al micrófono",
                    microphoneStep4: "Reiniciar",
                    microphoneStep4Desc: "Cierre y vuelva a abrir la aplicación"
                },

                // Exercices
                exercises: {
                    start: "Comenzar",
                    pause: "Pausa",
                    resume: "Reanudar",
                    stop: "Detener",
                    restart: "Reiniciar",
                    score: "Puntuación",
                    correctNotes: "Notas Correctas",
                    incorrectNotes: "Notas Incorrectas",
                    totalNotes: "Total de Notas",
                    progress: "Progreso",
                    level: "Nivel",
                    difficulty: "Dificultad",
                    speed: "Velocidad",
                    bpm: "BPM",
                    tempo: "Tempo"
                },

                // Messages d'erreur
                errors: {
                    webAudioNotSupported: "Lo sentimos, pero la API Web Audio no es compatible con su navegador. Considere actualizar a la última versión o descargar Google Chrome o Mozilla Firefox...",
                    audioCaptureError: "Error al capturar audio",
                    getUserMediaNotSupported: "getUserMedia no es compatible con este navegador.",
                    fileReadError: "No se puede leer el archivo.",
                    microphoneAccessError: "Error de acceso al micrófono. Permita el acceso al micrófono y recargue la página.",
                    microphoneHelpTitle: "Micrófono no disponible",
                    microphoneHelpText: "La app no puede usar el micrófono, así que no oye tu nota. Abre los ajustes del teléfono > Aplicaciones > Coach Manche > Permisos, activa el micrófono y vuelve a empezar el ejercicio. Puedes probarlo en Ajustes > Audio.",
                    microphoneHelpOk: "Entendido",
                    permissionDenied: "Permiso denegado",
                    microphoneNotFound: "No se detectó micrófono",
                    microphoneNotSupported: "Micrófono no compatible",
                    generalError: "Ocurrió un error",
                    networkError: "Error de red",
                    loadingError: "Error de carga"
                },

                // Messages de succès
                success: {
                    audioInitialized: "Audio inicializado exitosamente",
                    settingsSaved: "Configuración guardada",
                    exerciseCompleted: "Ejercicio completado",
                    progressSaved: "Progreso guardado",
                    permissionGranted: "Permiso concedido"
                },

                // Messages d'information
                info: {
                    loadingAudio: "Cargando audio...",
                    initializingMicrophone: "Inicializando micrófono...",
                    savingProgress: "Guardando progreso...",
                    updatingSettings: "Actualizando configuración...",
                    microphoneTestInProgress: "Prueba de micrófono en progreso...",
                    permissionRequestInProgress: "Solicitud de permiso en progreso..."
                },

                // Diapason
                diapason: {
                    title: "Diapasón",
                    waitingForMicrophone: "Esperando el micrófono...",
                    signalTooWeak: "Señal demasiado débil",
                    microphoneNotActive: "Micrófono no activo",
                    monitoringActive: "Monitoreo activo",
                    speakInMicrophone: "Habla en el micrófono",
                    migrationInProgress: "Migración en progreso...",
                    contentWillBeIntegrated: "El contenido del diapasón se integrará aquí."
                },

                // Paramètres
                settings: {
                    title: "Configuración",
                    language: "Idioma",
                    audio: "Audio",
                    instruments: "Instrumentos",
                    display: "Pantalla",
                    performance: "Rendimiento",
                    about: "Acerca de",
                    diapason: {
                        tunerAria: "Afinador",
                        connectMicrophone: "Conectar el micrófono",
                        connectedMicrophone: "Micrófono conectado",
                        connectingMicrophone: "Conectando al micrófono...",
                        microphonePermissionError: "No se pudo conectar. Comprueba el permiso de acceso al micrófono.",
                        status: {
                            inactive: "Micrófono inactivo",
                            active: "Micrófono activo",
                            connecting: "Conectando...",
                            error: "Error de micrófono",
                            waitingForSound: "Micrófono conectado - esperando sonido"
                        },
                        tuner: {
                            idle: "Empieza a tocar",
                            ok: "Afinado OK",
                            low: "Muy bajo",
                            high: "Muy alto",
                            cents: "cents"
                        }
                    }
                }
            },

            de: {
                // Interface générale
                common: {
                    loading: "Laden...",
                    error: "Fehler",
                    success: "Erfolg",
                    warning: "Warnung",
                    cancel: "Abbrechen",
                    confirm: "Bestätigen",
                    save: "Speichern",
                    close: "Schließen",
                    back: "Zurück",
                    next: "Weiter",
                    previous: "Zurück",
                    play: "Abspielen",
                    stop: "Stoppen",
                    pause: "Pause",
                    settings: "Einstellungen",
                    help: "Hilfe",
                    about: "Über"
                },

                // Navigation
                navigation: {
                    home: "Startseite",
                    exercises: "Übungen",
                    instruments: "Instrumente",
                    audio: "Audio",
                    diapason: "Stimmgerät",
                    settings: "Einstellungen"
                },

                // Instruments
                instruments: {
                    bass4: "4-Saiten Bass",
                    bass5: "5-Saiten Bass",
                    bass6: "6-Saiten Bass",
                    banjo: "Banjo",
                    guitar: "Gitarre",
                    violin: "Geige",
                    leftHanded: "Linkshänder",
                    rightHanded: "Rechtshänder",
                    highPosition: "Hoch",
                    lowPosition: "Tief"
                },

                // Audio
                audio: {
                    volume: "Lautstärke",
                    bassGuitarVolume: "Bass/Gitarre Lautstärke",
                    metronomeVolume: "Metronom Lautstärke",
                    microphoneVolume: "Mikrofon Lautstärke",
                    accordVolume: "Akkord-Lautstärke",
                    exerciseMetronomeVolume: "Übung Metronom Lautstärke",
                    microphoneActive: "Mikrofon aktiv",
                    microphoneInactive: "Mikrofon inaktiv",
                    microphoneDenied: "Mikrofon verweigert - In Einstellungen aktivieren",
                    microphonePermissionDenied: "Berechtigung verweigert - Gehen Sie zu Einstellungen > Apps > Learning Strings Bass > Berechtigungen > Mikrofon",
                    microphoneStep1: "Telefon Einstellungen",
                    microphoneStep1Desc: "Gehen Sie zu Einstellungen > Apps > Learning Strings Bass",
                    microphoneStep2: "Berechtigungen",
                    microphoneStep2Desc: "Tippen Sie auf Berechtigungen",
                    microphoneStep3: "Mikrofon",
                    microphoneStep3Desc: "Aktivieren Sie das Mikrofon",
                    microphoneStep4: "Zurück",
                    microphoneStep4Desc: "Kehren Sie zur App zurück und laden Sie die Seite neu"
                },

                // Exercices
                exercises: {
                    start: "Starten",
                    pause: "Pause",
                    resume: "Fortsetzen",
                    stop: "Stoppen",
                    restart: "Neustart",
                    score: "Punktzahl",
                    correctNotes: "Richtige Noten",
                    incorrectNotes: "Falsche Noten",
                    totalNotes: "Gesamtnoten",
                    progress: "Fortschritt",
                    level: "Level",
                    difficulty: "Schwierigkeit",
                    speed: "Geschwindigkeit",
                    bpm: "BPM",
                    tempo: "Tempo"
                },

                // Messages d'erreur
                errors: {
                    webAudioNotSupported: "Entschuldigung, aber die Web Audio API wird von Ihrem Browser nicht unterstützt. Bitte erwägen Sie ein Upgrade auf die neueste Version oder laden Sie Google Chrome oder Mozilla Firefox herunter...",
                    audioCaptureError: "Fehler beim Aufnehmen von Audio",
                    getUserMediaNotSupported: "getUserMedia wird in diesem Browser nicht unterstützt.",
                    fileReadError: "Datei kann nicht gelesen werden.",
                    microphoneAccessError: "Mikrofon Zugriffsfehler. Bitte erlauben Sie den Mikrofonzugriff und laden Sie die Seite neu.",
                    microphoneHelpTitle: "Mikrofon nicht verfügbar",
                    microphoneHelpText: "Die App kann das Mikrofon nicht nutzen und hört deinen Ton deshalb nicht. Öffne die Telefoneinstellungen > Apps > Coach Manche > Berechtigungen, erlaube das Mikrofon und starte die Übung neu. Du kannst es unter Einstellungen > Audio testen.",
                    microphoneHelpOk: "Verstanden",
                    permissionDenied: "Berechtigung verweigert",
                    microphoneNotFound: "Kein Mikrofon erkannt",
                    microphoneNotSupported: "Mikrofon wird nicht unterstützt",
                    generalError: "Ein Fehler ist aufgetreten",
                    networkError: "Netzwerkfehler",
                    loadingError: "Ladefehler"
                },

                // Messages de succès
                success: {
                    audioInitialized: "Audio erfolgreich initialisiert",
                    settingsSaved: "Einstellungen gespeichert",
                    exerciseCompleted: "Übung abgeschlossen",
                    progressSaved: "Fortschritt gespeichert",
                    permissionGranted: "Berechtigung erteilt"
                },

                // Messages d'information
                info: {
                    loadingAudio: "Audio wird geladen...",
                    initializingMicrophone: "Mikrofon wird initialisiert...",
                    savingProgress: "Fortschritt wird gespeichert...",
                    updatingSettings: "Einstellungen werden aktualisiert...",
                    microphoneTestInProgress: "Mikrofon Test läuft...",
                    permissionRequestInProgress: "Berechtigungsanfrage läuft..."
                },

                // Diapason
                diapason: {
                    title: "Stimmgerät",
                    waitingForMicrophone: "Warten auf Mikrofon...",
                    signalTooWeak: "Signal zu schwach",
                    microphoneNotActive: "Mikrofon nicht aktiv",
                    monitoringActive: "Überwachung aktiv",
                    speakInMicrophone: "Sprechen Sie ins Mikrofon",
                    migrationInProgress: "Migration läuft...",
                    contentWillBeIntegrated: "Stimmgerät Inhalt wird hier integriert."
                },

                // Paramètres
                settings: {
                    title: "Einstellungen",
                    language: "Sprache",
                    audio: "Audio",
                    instruments: "Instrumente",
                    display: "Anzeige",
                    performance: "Leistung",
                    about: "Über",
                    diapason: {
                        tunerAria: "Stimmgerät",
                        connectMicrophone: "Mikrofon verbinden",
                        connectedMicrophone: "Mikrofon verbunden",
                        connectingMicrophone: "Mikrofon wird verbunden...",
                        microphonePermissionError: "Verbindung fehlgeschlagen. Prüfe die Mikrofonberechtigung.",
                        status: {
                            inactive: "Mikrofon inaktiv",
                            active: "Mikrofon aktiv",
                            connecting: "Verbindung...",
                            error: "Mikrofonfehler",
                            waitingForSound: "Mikrofon verbunden - wartet auf Signal"
                        },
                        tuner: {
                            idle: "Spiele los",
                            ok: "Gestimmt OK",
                            low: "Zu tief",
                            high: "Zu hoch",
                            cents: "Cent"
                        }
                    }
                }
            },

            ar: {
                common: {
                    loading: "جارٍ التحميل...",
                    error: "خطأ",
                    success: "نجاح",
                    warning: "تحذير",
                    cancel: "إلغاء",
                    confirm: "تأكيد",
                    save: "حفظ",
                    close: "إغلاق",
                    back: "رجوع",
                    next: "التالي",
                    previous: "السابق",
                    play: "تشغيل",
                    stop: "إيقاف",
                    pause: "إيقاف مؤقت",
                    settings: "الإعدادات",
                    help: "مساعدة",
                    about: "حول",
                    ready: "جاهز"
                },
                navigation: {
                    home: "الرئيسية",
                    exercises: "التمارين",
                    instruments: "الآلات",
                    audio: "الصوت",
                    diapason: "ضبط النغمة",
                    settings: "الإعدادات"
                },
                instruments: {
                    bass4: "باس 4 أوتار",
                    bass5: "باس 5 أوتار",
                    bass6: "باس 6 أوتار",
                    banjo: "بانجو",
                    guitar: "جيتار",
                    violin: "كمان",
                    leftHanded: "أعسر",
                    rightHanded: "أيمن",
                    highPosition: "عالي",
                    lowPosition: "منخفض"
                },
                audio: {
                    volume: "مستوى الصوت",
                    bassGuitarVolume: "مستوى صوت الباس/الجيتار",
                    metronomeVolume: "مستوى صوت المترونوم",
                    microphoneVolume: "مستوى صوت الميكروفون",
                    accordVolume: "مستوى صوت الكورد",
                    exerciseMetronomeVolume: "مستوى صوت مترونوم التمرين",
                    microphoneActive: "الميكروفون نشط",
                    microphoneInactive: "الميكروفون غير نشط",
                    microphoneDenied: "تم رفض الميكروفون - اسمح به في الإعدادات",
                    microphonePermissionDenied: "تم رفض الإذن - اذهب إلى الإعدادات > التطبيقات > Learning Strings Bass > الأذونات > الميكروفون",
                    microphoneStep1: "إعدادات الهاتف",
                    microphoneStep1Desc: "اذهب إلى الإعدادات > التطبيقات > Learning Strings Bass",
                    microphoneStep2: "الأذونات",
                    microphoneStep2Desc: "اضغط على الأذونات",
                    microphoneStep3: "الميكروفون",
                    microphoneStep3Desc: "فعّل الميكروفون",
                    microphoneStep4: "رجوع",
                    microphoneStep4Desc: "ارجع إلى التطبيق وأعد تحميل الصفحة",
                    webAudioNotSupported: "عذرًا، واجهة Web Audio API غير مدعومة في متصفحك. يُرجى التحديث إلى أحدث إصدار أو تنزيل Google Chrome أو Mozilla Firefox...",
                    audioCaptureError: "خطأ أثناء التقاط الصوت",
                    audioContextError: "خطأ أثناء إنشاء سياق الصوت",
                    audioInitializationError: "خطأ أثناء تهيئة الصوت",
                    loadingError: "خطأ في التحميل",
                    audioInitialized: "تم تهيئة الصوت بنجاح",
                    settingsSaved: "تم حفظ الإعدادات",
                    audioTestSuccess: "نجح اختبار الصوت",
                    audioTestFailed: "فشل اختبار الصوت",
                    loadingAudio: "جارٍ تحميل الصوت...",
                    audioReady: "الصوت جاهز",
                    updatingSettings: "جارٍ تحديث الإعدادات...",
                    settingsUpdated: "تم تحديث الإعدادات",
                    loadingComponents: "جارٍ تحميل المكونات",
                    initializingAudio: "جارٍ تهيئة الصوت...",
                    audioInitialized: "تم تهيئة الصوت",
                    audioReady: "الصوت جاهز"
                },
                exercises: {
                    start: "ابدأ",
                    pause: "إيقاف مؤقت",
                    resume: "استئناف",
                    stop: "إيقاف",
                    restart: "إعادة",
                    score: "النتيجة",
                    correctNotes: "النوتات الصحيحة",
                    incorrectNotes: "النوتات الخاطئة",
                    totalNotes: "إجمالي النوتات",
                    progress: "التقدم",
                    level: "المستوى",
                    difficulty: "الصعوبة",
                    beginner: "مبتدئ",
                    intermediate: "متوسط",
                    advanced: "متقدم",
                    exerciseCompleted: "اكتمل التمرين",
                    exerciseFailed: "فشل التمرين",
                    timeRemaining: "الوقت المتبقي",
                    notesPlayed: "النوتات المعزوفة",
                    accuracy: "الدقة",
                    speed: "السرعة",
                    rhythm: "الإيقاع",
                    tempo: "الإيقاع",
                    bpm: "BPM",
                    technique: "تقنية",
                    harmonic: "هارمونيك",
                    scale: "سلم",
                    tech: "تقنية",
                    top: "الأفضل"
                },
                errors: {
                    webAudioNotSupported: "عذرًا، واجهة Web Audio API غير مدعومة في متصفحك. يُرجى التحديث إلى أحدث إصدار أو تنزيل Google Chrome أو Mozilla Firefox...",
                    audioCaptureError: "خطأ في التقاط الصوت",
                    getUserMediaNotSupported: "getUserMedia غير مدعوم في هذا المتصفح.",
                    fileReadError: "تعذر قراءة الملف.",
                    microphoneAccessError: "خطأ في الوصول إلى الميكروفون. يُرجى السماح بالوصول إلى الميكروفون وإعادة تحميل الصفحة.",
                    microphoneHelpTitle: "الميكروفون غير متاح",
                    microphoneHelpText: "لا يستطيع التطبيق استخدام الميكروفون، لذا لا يسمع النغمة التي تعزفها. افتح إعدادات الهاتف > التطبيقات > Coach Manche > الأذونات، فعّل الميكروفون ثم أعد بدء التمرين. يمكنك اختباره من الإعدادات > الصوت.",
                    microphoneHelpOk: "فهمت",
                    permissionDenied: "تم رفض الإذن",
                    microphoneNotFound: "لم يتم اكتشاف ميكروفون",
                    microphoneNotSupported: "الميكروفون غير مدعوم",
                    generalError: "حدث خطأ",
                    networkError: "خطأ في الشبكة",
                    loadingError: "خطأ في التحميل"
                },
                success: {
                    audioInitialized: "تم تهيئة الصوت بنجاح",
                    settingsSaved: "تم حفظ الإعدادات",
                    exerciseCompleted: "اكتمل التمرين",
                    progressSaved: "تم حفظ التقدم",
                    permissionGranted: "تم منح الإذن"
                },
                info: {
                    loadingAudio: "جارٍ تحميل الصوت...",
                    initializingMicrophone: "جارٍ تهيئة الميكروفون...",
                    savingProgress: "جارٍ حفظ التقدم...",
                    updatingSettings: "جارٍ تحديث الإعدادات...",
                    microphoneTestInProgress: "جارٍ اختبار الميكروفون...",
                    permissionRequestInProgress: "جارٍ طلب الإذن...",
                    languageChange: "سيتم تطبيق اللغة فورًا."
                },
                initialization: {
                    inProgress: "جارٍ التهيئة...",
                    loadingComponents: "جارٍ تحميل المكونات",
                    initializingAudio: "جارٍ تهيئة الصوت...",
                    initializingMicrophone: "جارٍ تهيئة الميكروفون...",
                    initializingUI: "جارٍ إعداد الواجهة...",
                    initializingExercises: "جارٍ تهيئة التمارين...",
                    audioInitialized: "تم تهيئة الصوت",
                    microphoneInitialized: "تم تهيئة الميكروفون",
                    uiInitialized: "الواجهة جاهزة",
                    exercisesInitialized: "تم تهيئة التمارين",
                    finalizingInitialization: "جارٍ إنهاء التهيئة...",
                    hidingSplashScreen: "جارٍ إخفاء شاشة البداية",
                    splashScreenHidden: "تم إخفاء شاشة البداية",
                    applicationReady: "التطبيق جاهز للاستخدام"
                },
                diapason: {
                    title: "ضبط النغمة",
                    waitingForMicrophone: "في انتظار الميكروفون...",
                    signalTooWeak: "الإشارة ضعيفة جدًا",
                    microphoneNotActive: "الميكروفون غير نشط",
                    monitoringActive: "المراقبة نشطة",
                    speakInMicrophone: "تحدث في الميكروفون",
                    migrationInProgress: "جارٍ الترحيل...",
                    contentWillBeIntegrated: "سيتم دمج محتوى ضبط النغمة هنا."
                },
                settings: {
                    title: "الإعدادات",
                    language: "اللغة",
                    audio: "الصوت",
                    instruments: "الآلات",
                    display: "العرض",
                    performance: "الأداء",
                    about: "حول",
                    modal: {
                        title: "الإعدادات",
                        close: "إغلاق",
                        loading: "جارٍ التحميل...",
                        instruments: "الآلات",
                        audio: "الصوت",
                        diapason: "ضبط النغمة"
                    },
                    instruments: {
                        title: "الآلات",
                        bass4: "باس 4 أوتار",
                        bass5: "باس 5 أوتار",
                        bass6: "باس 6 أوتار",
                        banjo: "بانجو",
                        guitar: "جيتار",
                        violin: "كمان",
                        loading: "جارٍ تحميل الآلات..."
                    },
                    handedness: {
                        title: "اليد المستخدمة",
                        left: "أعسر",
                        right: "أيمن"
                    },
                    position: {
                        title: "الموضع",
                        high: "عالي",
                        low: "منخفض"
                    },
                    audio: {
                        title: "إعدادات الصوت",
                        volumes: "مستويات الصوت",
                        bassGuitar: "باس/جيتار",
                        metronome: "مترونوم",
                        microphone: "ميكروفون",
                        accord: "كورد",
                        loading: "جارٍ تحميل إعدادات الصوت..."
                    },
                    diapason: {
                        title: "ضبط النغمة",
                        tunerAria: "ضابط النغمة",
                        microphoneVisualization: "عرض الميكروفون",
                        connectMicrophone: "توصيل الميكروفون",
                        connectedMicrophone: "الميكروفون متصل",
                        connectingMicrophone: "جارٍ الاتصال بالميكروفون...",
                        microphonePermissionError: "فشل الاتصال. تحقق من إذن الوصول إلى الميكروفون.",
                        frequency: "التردد",
                        note: "النوتة",
                        status: {
                            inactive: "الميكروفون غير نشط",
                            active: "الميكروفون نشط",
                            connecting: "جارٍ الاتصال...",
                            error: "خطأ في الميكروفون",
                            waitingForSound: "الميكروفون نشط - في انتظار الإشارة"
                        },
                        tuner: {
                            idle: "ابدأ العزف",
                            ok: "مضبوط OK",
                            low: "منخفض جدًا",
                            high: "عالي جدًا",
                            cents: "سنت"
                        },
                        playButton: "تشغيل ضبط النغمة",
                        loading: "جارٍ تحميل ضبط النغمة..."
                    }
                }
            },

            hi: {
                common: {
                    loading: "लोड हो रहा है...",
                    error: "त्रुटि",
                    success: "सफलता",
                    warning: "चेतावनी",
                    cancel: "रद्द करें",
                    confirm: "पुष्टि करें",
                    save: "सहेजें",
                    close: "बंद करें",
                    back: "वापस",
                    next: "अगला",
                    previous: "पिछला",
                    play: "चलाएँ",
                    stop: "रोकें",
                    pause: "रोकें",
                    settings: "सेटिंग्स",
                    help: "सहायता",
                    about: "के बारे में",
                    ready: "तैयार"
                },
                navigation: {
                    home: "होम",
                    exercises: "अभ्यास",
                    instruments: "वाद्य यंत्र",
                    audio: "ऑडियो",
                    diapason: "ट्यूनर",
                    settings: "सेटिंग्स"
                },
                instruments: {
                    bass4: "4-स्ट्रिंग बेस",
                    bass5: "5-स्ट्रिंग बेस",
                    bass6: "6-स्ट्रिंग बेस",
                    banjo: "बैंजो",
                    guitar: "गिटार",
                    violin: "वायलिन",
                    leftHanded: "बाएँ हाथ वाला",
                    rightHanded: "दाएँ हाथ वाला",
                    highPosition: "ऊँचा",
                    lowPosition: "नीचा"
                },
                audio: {
                    volume: "वॉल्यूम",
                    bassGuitarVolume: "बेस/गिटार वॉल्यूम",
                    metronomeVolume: "मेट्रोनोम वॉल्यूम",
                    microphoneVolume: "माइक्रोफ़ोन वॉल्यूम",
                    accordVolume: "कॉर्ड वॉल्यूम",
                    exerciseMetronomeVolume: "अभ्यास मेट्रोनोम वॉल्यूम",
                    microphoneActive: "माइक्रोफ़ोन सक्रिय",
                    microphoneInactive: "माइक्रोफ़ोन निष्क्रिय",
                    microphoneDenied: "माइक्रोफ़ोन अस्वीकृत - सेटिंग्स में अनुमति दें",
                    microphonePermissionDenied: "अनुमति अस्वीकृत - सेटिंग्स > ऐप्स > Learning Strings Bass > अनुमतियाँ > माइक्रोफ़ोन पर जाएँ",
                    microphoneStep1: "फ़ोन सेटिंग्स",
                    microphoneStep1Desc: "सेटिंग्स > ऐप्स > Learning Strings Bass पर जाएँ",
                    microphoneStep2: "अनुमतियाँ",
                    microphoneStep2Desc: "अनुमतियाँ पर टैप करें",
                    microphoneStep3: "माइक्रोफ़ोन",
                    microphoneStep3Desc: "माइक्रोफ़ोन सक्षम करें",
                    microphoneStep4: "वापस",
                    microphoneStep4Desc: "ऐप पर वापस जाएँ और पृष्ठ पुनः लोड करें",
                    webAudioNotSupported: "क्षमा करें, Web Audio API आपके ब्राउज़र में समर्थित नहीं है। कृपया नवीनतम संस्करण में अपडेट करें या Google Chrome या Mozilla Firefox डाउनलोड करें...",
                    audioCaptureError: "ऑडियो कैप्चर के दौरान त्रुटि",
                    audioContextError: "ऑडियो कॉन्टेक्स्ट बनाने में त्रुटि",
                    audioInitializationError: "ऑडियो इनिशियलाइज़ेशन के दौरान त्रुटि",
                    loadingError: "लोडिंग त्रुटि",
                    audioInitialized: "ऑडियो सफलतापूर्वक इनिशियलाइज़ हुआ",
                    settingsSaved: "सेटिंग्स सहेजी गईं",
                    audioTestSuccess: "ऑडियो परीक्षण सफल",
                    audioTestFailed: "ऑडियो परीक्षण विफल",
                    loadingAudio: "ऑडियो लोड हो रहा है...",
                    audioReady: "ऑडियो तैयार",
                    updatingSettings: "सेटिंग्स अपडेट हो रही हैं...",
                    settingsUpdated: "सेटिंग्स अपडेट हुईं",
                    loadingComponents: "घटक लोड हो रहे हैं",
                    initializingAudio: "ऑडियो इनिशियलाइज़ हो रहा है...",
                    audioInitialized: "ऑडियो इनिशियलाइज़ हुआ",
                    audioReady: "ऑडियो तैयार"
                },
                exercises: {
                    start: "शुरू करें",
                    pause: "रोकें",
                    resume: "फिर से शुरू करें",
                    stop: "रोकें",
                    restart: "पुनः प्रारंभ",
                    score: "स्कोर",
                    correctNotes: "सही नोट्स",
                    incorrectNotes: "गलत नोट्स",
                    totalNotes: "कुल नोट्स",
                    progress: "प्रगति",
                    level: "स्तर",
                    difficulty: "कठिनाई",
                    beginner: "शुरुआती",
                    intermediate: "मध्यम",
                    advanced: "उन्नत",
                    exerciseCompleted: "अभ्यास पूरा हुआ",
                    exerciseFailed: "अभ्यास विफल",
                    timeRemaining: "शेष समय",
                    notesPlayed: "बजाए गए नोट्स",
                    accuracy: "सटीकता",
                    speed: "गति",
                    rhythm: "लय",
                    tempo: "टेम्पो",
                    bpm: "BPM",
                    technique: "तकनीक",
                    harmonic: "हार्मोनिक",
                    scale: "स्केल",
                    tech: "तकनीक",
                    top: "शीर्ष"
                },
                errors: {
                    webAudioNotSupported: "क्षमा करें, Web Audio API आपके ब्राउज़र में समर्थित नहीं है। कृपया नवीनतम संस्करण में अपडेट करें या Google Chrome या Mozilla Firefox डाउनलोड करें...",
                    audioCaptureError: "ऑडियो कैप्चर में त्रुटि",
                    getUserMediaNotSupported: "getUserMedia इस ब्राउज़र में समर्थित नहीं है।",
                    fileReadError: "फ़ाइल पढ़ी नहीं जा सकी।",
                    microphoneAccessError: "माइक्रोफ़ोन एक्सेस त्रुटि। कृपया माइक्रोफ़ोन एक्सेस की अनुमति दें और पृष्ठ पुनः लोड करें।",
                    microphoneHelpTitle: "माइक्रोफ़ोन उपलब्ध नहीं",
                    microphoneHelpText: "ऐप माइक्रोफ़ोन का उपयोग नहीं कर पा रहा, इसलिए आपका नोट सुन नहीं सकता। फ़ोन की सेटिंग्स > ऐप्स > Coach Manche > अनुमतियाँ खोलें, माइक्रोफ़ोन चालू करें और अभ्यास फिर से शुरू करें। आप इसे सेटिंग्स > ऑडियो में जाँच सकते हैं।",
                    microphoneHelpOk: "समझ गया",
                    permissionDenied: "अनुमति अस्वीकृत",
                    microphoneNotFound: "कोई माइक्रोफ़ोन नहीं मिला",
                    microphoneNotSupported: "माइक्रोफ़ोन समर्थित नहीं है",
                    generalError: "एक त्रुटि हुई",
                    networkError: "नेटवर्क त्रुटि",
                    loadingError: "लोडिंग त्रुटि"
                },
                success: {
                    audioInitialized: "ऑडियो सफलतापूर्वक इनिशियलाइज़ हुआ",
                    settingsSaved: "सेटिंग्स सहेजी गईं",
                    exerciseCompleted: "अभ्यास पूरा हुआ",
                    progressSaved: "प्रगति सहेजी गई",
                    permissionGranted: "अनुमति दी गई"
                },
                info: {
                    loadingAudio: "ऑडियो लोड हो रहा है...",
                    initializingMicrophone: "माइक्रोफ़ोन इनिशियलाइज़ हो रहा है...",
                    savingProgress: "प्रगति सहेजी जा रही है...",
                    updatingSettings: "सेटिंग्स अपडेट हो रही हैं...",
                    microphoneTestInProgress: "माइक्रोफ़ोन परीक्षण जारी है...",
                    permissionRequestInProgress: "अनुमति अनुरोध जारी है...",
                    languageChange: "भाषा तुरंत लागू होगी।"
                },
                initialization: {
                    inProgress: "इनिशियलाइज़ेशन जारी है...",
                    loadingComponents: "घटक लोड हो रहे हैं",
                    initializingAudio: "ऑडियो इनिशियलाइज़ हो रहा है...",
                    initializingMicrophone: "माइक्रोफ़ोन इनिशियलाइज़ हो रहा है...",
                    initializingUI: "इंटरफ़ेस सेट हो रहा है...",
                    initializingExercises: "अभ्यास इनिशियलाइज़ हो रहे हैं...",
                    audioInitialized: "ऑडियो इनिशियलाइज़ हुआ",
                    microphoneInitialized: "माइक्रोफ़ोन इनिशियलाइज़ हुआ",
                    uiInitialized: "इंटरफ़ेस तैयार",
                    exercisesInitialized: "अभ्यास इनिशियलाइज़ हुए",
                    finalizingInitialization: "इनिशियलाइज़ेशन अंतिम रूप ले रहा है...",
                    hidingSplashScreen: "स्प्लैश स्क्रीन छिपाई जा रही है",
                    splashScreenHidden: "स्प्लैश स्क्रीन छिपाई गई",
                    applicationReady: "ऐप उपयोग के लिए तैयार"
                },
                diapason: {
                    title: "ट्यूनर",
                    waitingForMicrophone: "माइक्रोफ़ोन की प्रतीक्षा...",
                    signalTooWeak: "सिग्नल बहुत कमज़ोर",
                    microphoneNotActive: "माइक्रोफ़ोन सक्रिय नहीं",
                    monitoringActive: "मॉनिटरिंग सक्रिय",
                    speakInMicrophone: "माइक्रोफ़ोन में बोलें",
                    migrationInProgress: "माइग्रेशन जारी है...",
                    contentWillBeIntegrated: "ट्यूनर सामग्री यहाँ एकीकृत की जाएगी।"
                },
                settings: {
                    title: "सेटिंग्स",
                    language: "भाषा",
                    audio: "ऑडियो",
                    instruments: "वाद्य यंत्र",
                    display: "डिस्प्ले",
                    performance: "प्रदर्शन",
                    about: "के बारे में",
                    modal: {
                        title: "सेटिंग्स",
                        close: "बंद करें",
                        loading: "लोड हो रहा है...",
                        instruments: "वाद्य यंत्र",
                        audio: "ऑडियो",
                        diapason: "ट्यूनर"
                    },
                    instruments: {
                        title: "वाद्य यंत्र",
                        bass4: "4-स्ट्रिंग बेस",
                        bass5: "5-स्ट्रिंग बेस",
                        bass6: "6-स्ट्रिंग बेस",
                        banjo: "बैंजो",
                        guitar: "गिटार",
                        violin: "वायलिन",
                        loading: "वाद्य यंत्र लोड हो रहे हैं..."
                    },
                    handedness: {
                        title: "हाथ",
                        left: "बाएँ हाथ",
                        right: "दाएँ हाथ"
                    },
                    position: {
                        title: "स्थिति",
                        high: "ऊँची",
                        low: "नीची"
                    },
                    audio: {
                        title: "ऑडियो सेटिंग्स",
                        volumes: "वॉल्यूम",
                        bassGuitar: "बेस/गिटार",
                        metronome: "मेट्रोनोम",
                        microphone: "माइक्रोफ़ोन",
                        accord: "कॉर्ड",
                        loading: "ऑडियो सेटिंग्स लोड हो रही हैं..."
                    },
                    diapason: {
                        title: "ट्यूनर",
                        tunerAria: "ट्यूनर",
                        microphoneVisualization: "माइक्रोफ़ोन विज़ुअलाइज़ेशन",
                        connectMicrophone: "माइक्रोफ़ोन कनेक्ट करें",
                        connectedMicrophone: "माइक्रोफ़ोन कनेक्टेड",
                        connectingMicrophone: "माइक्रोफ़ोन से कनेक्ट हो रहा है...",
                        microphonePermissionError: "कनेक्शन विफल। माइक्रोफ़ोन एक्सेस अनुमति जाँचें।",
                        frequency: "आवृत्ति",
                        note: "नोट",
                        status: {
                            inactive: "माइक्रोफ़ोन निष्क्रिय",
                            active: "माइक्रोफ़ोन सक्रिय",
                            connecting: "कनेक्ट हो रहा है...",
                            error: "माइक्रोफ़ोन त्रुटि",
                            waitingForSound: "माइक्रोफ़ोन सक्रिय - सिग्नल की प्रतीक्षा"
                        },
                        tuner: {
                            idle: "बजाना शुरू करें",
                            ok: "ट्यून OK",
                            low: "बहुत नीचा",
                            high: "बहुत ऊँचा",
                            cents: "सेंट"
                        },
                        playButton: "ट्यूनर चलाएँ",
                        loading: "ट्यूनर लोड हो रहा है..."
                    }
                }
            },

            it: {
                common: {
                    loading: "Caricamento...",
                    error: "Errore",
                    success: "Successo",
                    warning: "Attenzione",
                    cancel: "Annulla",
                    confirm: "Conferma",
                    save: "Salva",
                    close: "Chiudi",
                    back: "Indietro",
                    next: "Avanti",
                    previous: "Precedente",
                    play: "Riproduci",
                    stop: "Ferma",
                    pause: "Pausa",
                    settings: "Impostazioni",
                    help: "Aiuto",
                    about: "Informazioni",
                    ready: "Pronto"
                },
                navigation: {
                    home: "Home",
                    exercises: "Esercizi",
                    instruments: "Strumenti",
                    audio: "Audio",
                    diapason: "Accordatore",
                    settings: "Impostazioni"
                },
                instruments: {
                    bass4: "Basso 4 Corde",
                    bass5: "Basso 5 Corde",
                    bass6: "Basso 6 Corde",
                    banjo: "Banjo",
                    guitar: "Chitarra",
                    violin: "Violino",
                    leftHanded: "Mancino",
                    rightHanded: "Destrorso",
                    highPosition: "Alto",
                    lowPosition: "Basso"
                },
                audio: {
                    volume: "Volume",
                    bassGuitarVolume: "Volume Basso/Chitarra",
                    metronomeVolume: "Volume Metronomo",
                    microphoneVolume: "Volume Microfono",
                    accordVolume: "Volume Accordo",
                    exerciseMetronomeVolume: "Volume Metronomo Esercizio",
                    microphoneActive: "Microfono attivo",
                    microphoneInactive: "Microfono inattivo",
                    microphoneDenied: "Microfono negato - Consenti nelle impostazioni",
                    microphonePermissionDenied: "Permesso negato - Vai a Impostazioni > App > Learning Strings Bass > Autorizzazioni > Microfono",
                    microphoneStep1: "Impostazioni del telefono",
                    microphoneStep1Desc: "Vai a Impostazioni > App > Learning Strings Bass",
                    microphoneStep2: "Autorizzazioni",
                    microphoneStep2Desc: "Tocca Autorizzazioni",
                    microphoneStep3: "Microfono",
                    microphoneStep3Desc: "Attiva il Microfono",
                    microphoneStep4: "Indietro",
                    microphoneStep4Desc: "Torna all'app e ricarica la pagina",
                    webAudioNotSupported: "Spiacenti, l'API Web Audio non è supportata dal tuo browser. Considera l'aggiornamento all'ultima versione o scarica Google Chrome o Mozilla Firefox...",
                    audioCaptureError: "Errore durante la cattura audio",
                    audioContextError: "Errore nella creazione del contesto audio",
                    audioInitializationError: "Errore durante l'inizializzazione audio",
                    loadingError: "Errore di caricamento",
                    audioInitialized: "Audio inizializzato con successo",
                    settingsSaved: "Impostazioni salvate",
                    audioTestSuccess: "Test audio riuscito",
                    audioTestFailed: "Test audio fallito",
                    loadingAudio: "Caricamento audio...",
                    audioReady: "Audio pronto",
                    updatingSettings: "Aggiornamento impostazioni...",
                    settingsUpdated: "Impostazioni aggiornate",
                    loadingComponents: "Caricamento componenti",
                    initializingAudio: "Inizializzazione audio...",
                    audioInitialized: "audio inizializzato",
                    audioReady: "audio pronto"
                },
                exercises: {
                    start: "Inizia",
                    pause: "Pausa",
                    resume: "Riprendi",
                    stop: "Ferma",
                    restart: "Ricomincia",
                    score: "Punteggio",
                    correctNotes: "Note corrette",
                    incorrectNotes: "Note errate",
                    totalNotes: "Note totali",
                    progress: "Progresso",
                    level: "Livello",
                    difficulty: "Difficoltà",
                    beginner: "Principiante",
                    intermediate: "Intermedio",
                    advanced: "Avanzato",
                    exerciseCompleted: "Esercizio completato",
                    exerciseFailed: "Esercizio fallito",
                    timeRemaining: "Tempo rimanente",
                    notesPlayed: "Note suonate",
                    accuracy: "Precisione",
                    speed: "Velocità",
                    rhythm: "Ritmo",
                    tempo: "Tempo",
                    bpm: "BPM",
                    technique: "Tecnica",
                    harmonic: "Armonico",
                    scale: "Scala",
                    tech: "Tecnica",
                    top: "Top"
                },
                errors: {
                    webAudioNotSupported: "Spiacenti, l'API Web Audio non è supportata dal tuo browser. Considera l'aggiornamento all'ultima versione o scarica Google Chrome o Mozilla Firefox...",
                    audioCaptureError: "Errore nella cattura audio",
                    getUserMediaNotSupported: "getUserMedia non supportato in questo browser.",
                    fileReadError: "Impossibile leggere il file.",
                    microphoneAccessError: "Errore di accesso al microfono. Consenti l'accesso al microfono e ricarica la pagina.",
                    microphoneHelpTitle: "Microfono non disponibile",
                    microphoneHelpText: "L'app non riesce a usare il microfono, quindi non sente la tua nota. Apri le impostazioni del telefono > App > Coach Manche > Autorizzazioni, attiva il microfono e riavvia l'esercizio. Puoi provarlo in Impostazioni > Audio.",
                    microphoneHelpOk: "Ho capito",
                    permissionDenied: "Permesso negato",
                    microphoneNotFound: "Nessun microfono rilevato",
                    microphoneNotSupported: "Microfono non supportato",
                    generalError: "Si è verificato un errore",
                    networkError: "Errore di rete",
                    loadingError: "Errore di caricamento"
                },
                success: {
                    audioInitialized: "Audio inizializzato con successo",
                    settingsSaved: "Impostazioni salvate",
                    exerciseCompleted: "Esercizio completato",
                    progressSaved: "Progresso salvato",
                    permissionGranted: "Permesso concesso"
                },
                info: {
                    loadingAudio: "Caricamento audio...",
                    initializingMicrophone: "Inizializzazione microfono...",
                    savingProgress: "Salvataggio progresso...",
                    updatingSettings: "Aggiornamento impostazioni...",
                    microphoneTestInProgress: "Test microfono in corso...",
                    permissionRequestInProgress: "Richiesta di permesso in corso...",
                    languageChange: "La lingua sarà applicata immediatamente."
                },
                initialization: {
                    inProgress: "Inizializzazione in corso...",
                    loadingComponents: "Caricamento componenti",
                    initializingAudio: "Inizializzazione audio...",
                    initializingMicrophone: "Inizializzazione microfono...",
                    initializingUI: "Preparazione interfaccia...",
                    initializingExercises: "Inizializzazione esercizi...",
                    audioInitialized: "audio inizializzato",
                    microphoneInitialized: "microfono inizializzato",
                    uiInitialized: "interfaccia pronta",
                    exercisesInitialized: "esercizi inizializzati",
                    finalizingInitialization: "Finalizzazione inizializzazione...",
                    hidingSplashScreen: "Nascondendo la schermata iniziale",
                    splashScreenHidden: "Schermata iniziale nascosta",
                    applicationReady: "Applicazione pronta all'uso"
                },
                diapason: {
                    title: "Accordatore",
                    waitingForMicrophone: "In attesa del microfono...",
                    signalTooWeak: "Segnale troppo debole",
                    microphoneNotActive: "Microfono non attivo",
                    monitoringActive: "Monitoraggio attivo",
                    speakInMicrophone: "Parla nel microfono",
                    migrationInProgress: "Migrazione in corso...",
                    contentWillBeIntegrated: "Il contenuto dell'accordatore sarà integrato qui."
                },
                settings: {
                    title: "Impostazioni",
                    language: "Lingua",
                    audio: "Audio",
                    instruments: "Strumenti",
                    display: "Display",
                    performance: "Prestazioni",
                    about: "Informazioni",
                    modal: {
                        title: "Impostazioni",
                        close: "Chiudi",
                        loading: "Caricamento...",
                        instruments: "Strumenti",
                        audio: "Audio",
                        diapason: "Accordatore"
                    },
                    instruments: {
                        title: "Strumenti",
                        bass4: "Basso 4 Corde",
                        bass5: "Basso 5 Corde",
                        bass6: "Basso 6 Corde",
                        banjo: "Banjo",
                        guitar: "Chitarra",
                        violin: "Violino",
                        loading: "Caricamento strumenti..."
                    },
                    handedness: {
                        title: "Mano",
                        left: "Mancino",
                        right: "Destrorso"
                    },
                    position: {
                        title: "Posizione",
                        high: "Alto",
                        low: "Basso"
                    },
                    audio: {
                        title: "Impostazioni Audio",
                        volumes: "Volumi",
                        bassGuitar: "Basso/Chitarra",
                        metronome: "Metronomo",
                        microphone: "Microfono",
                        accord: "Accordo",
                        loading: "Caricamento impostazioni audio..."
                    },
                    diapason: {
                        title: "Accordatore",
                        tunerAria: "Accordatore",
                        microphoneVisualization: "Visualizzazione Microfono",
                        connectMicrophone: "Connetti microfono",
                        connectedMicrophone: "Microfono connesso",
                        connectingMicrophone: "Connessione al microfono...",
                        microphonePermissionError: "Connessione fallita. Controlla il permesso di accesso al microfono.",
                        frequency: "Frequenza",
                        note: "Nota",
                        status: {
                            inactive: "Microfono inattivo",
                            active: "Microfono attivo",
                            connecting: "Connessione...",
                            error: "Errore microfono",
                            waitingForSound: "Microfono attivo - in attesa di segnale"
                        },
                        tuner: {
                            idle: "Inizia a suonare",
                            ok: "Accordato OK",
                            low: "Troppo basso",
                            high: "Troppo alto",
                            cents: "cent"
                        },
                        playButton: "Riproduci Accordatore",
                        loading: "Caricamento accordatore..."
                    }
                }
            },

            ja: {
                common: {
                    loading: "読み込み中...",
                    error: "エラー",
                    success: "成功",
                    warning: "警告",
                    cancel: "キャンセル",
                    confirm: "確認",
                    save: "保存",
                    close: "閉じる",
                    back: "戻る",
                    next: "次へ",
                    previous: "前へ",
                    play: "再生",
                    stop: "停止",
                    pause: "一時停止",
                    settings: "設定",
                    help: "ヘルプ",
                    about: "概要",
                    ready: "準備完了"
                },
                navigation: {
                    home: "ホーム",
                    exercises: "練習",
                    instruments: "楽器",
                    audio: "オーディオ",
                    diapason: "チューナー",
                    settings: "設定"
                },
                instruments: {
                    bass4: "4弦ベース",
                    bass5: "5弦ベース",
                    bass6: "6弦ベース",
                    banjo: "バンジョー",
                    guitar: "ギター",
                    violin: "バイオリン",
                    leftHanded: "左利き",
                    rightHanded: "右利き",
                    highPosition: "高い",
                    lowPosition: "低い"
                },
                audio: {
                    volume: "音量",
                    bassGuitarVolume: "ベース/ギター音量",
                    metronomeVolume: "メトロノーム音量",
                    microphoneVolume: "マイク音量",
                    accordVolume: "コード音量",
                    exerciseMetronomeVolume: "練習メトロノーム音量",
                    microphoneActive: "マイク有効",
                    microphoneInactive: "マイク無効",
                    microphoneDenied: "マイクが拒否されました - 設定で許可してください",
                    microphonePermissionDenied: "権限が拒否されました - 設定 > アプリ > Learning Strings Bass > 権限 > マイク へ進んでください",
                    microphoneStep1: "スマートフォンの設定",
                    microphoneStep1Desc: "設定 > アプリ > Learning Strings Bass へ進む",
                    microphoneStep2: "権限",
                    microphoneStep2Desc: "権限をタップ",
                    microphoneStep3: "マイク",
                    microphoneStep3Desc: "マイクを有効にする",
                    microphoneStep4: "戻る",
                    microphoneStep4Desc: "アプリに戻り、ページを再読み込みしてください",
                    webAudioNotSupported: "申し訳ありませんが、お使いのブラウザは Web Audio API に対応していません。最新バージョンに更新するか、Google Chrome または Mozilla Firefox をダウンロードしてください...",
                    audioCaptureError: "オーディオキャプチャ中のエラー",
                    audioContextError: "オーディオコンテキストの作成エラー",
                    audioInitializationError: "オーディオ初期化中のエラー",
                    loadingError: "読み込みエラー",
                    audioInitialized: "オーディオの初期化に成功しました",
                    settingsSaved: "設定を保存しました",
                    audioTestSuccess: "オーディオテスト成功",
                    audioTestFailed: "オーディオテスト失敗",
                    loadingAudio: "オーディオを読み込み中...",
                    audioReady: "オーディオ準備完了",
                    updatingSettings: "設定を更新中...",
                    settingsUpdated: "設定を更新しました",
                    loadingComponents: "コンポーネントを読み込み中",
                    initializingAudio: "オーディオを初期化中...",
                    audioInitialized: "オーディオ初期化済み",
                    audioReady: "オーディオ準備完了"
                },
                exercises: {
                    start: "開始",
                    pause: "一時停止",
                    resume: "再開",
                    stop: "停止",
                    restart: "やり直す",
                    score: "スコア",
                    correctNotes: "正しい音",
                    incorrectNotes: "間違った音",
                    totalNotes: "合計の音数",
                    progress: "進捗",
                    level: "レベル",
                    difficulty: "難易度",
                    beginner: "初級",
                    intermediate: "中級",
                    advanced: "上級",
                    exerciseCompleted: "練習完了",
                    exerciseFailed: "練習失敗",
                    timeRemaining: "残り時間",
                    notesPlayed: "演奏した音",
                    accuracy: "正確さ",
                    speed: "速さ",
                    rhythm: "リズム",
                    tempo: "テンポ",
                    bpm: "BPM",
                    technique: "テクニック",
                    harmonic: "ハーモニック",
                    scale: "スケール",
                    tech: "テクニック",
                    top: "トップ"
                },
                errors: {
                    webAudioNotSupported: "申し訳ありませんが、お使いのブラウザは Web Audio API に対応していません。最新バージョンに更新するか、Google Chrome または Mozilla Firefox をダウンロードしてください...",
                    audioCaptureError: "オーディオキャプチャのエラー",
                    getUserMediaNotSupported: "このブラウザでは getUserMedia はサポートされていません。",
                    fileReadError: "ファイルを読み込めません。",
                    microphoneAccessError: "マイクへのアクセスエラー。マイクへのアクセスを許可してページを再読み込みしてください。",
                    microphoneHelpTitle: "マイクが使えません",
                    microphoneHelpText: "アプリがマイクを使えないため、あなたの音を聞き取れません。スマホの設定 > アプリ > Coach Manche > 権限 でマイクをオンにしてから、練習をやり直してください。設定 > オーディオ でテストできます。",
                    microphoneHelpOk: "わかりました",
                    permissionDenied: "権限が拒否されました",
                    microphoneNotFound: "マイクが検出されません",
                    microphoneNotSupported: "マイクはサポートされていません",
                    generalError: "エラーが発生しました",
                    networkError: "ネットワークエラー",
                    loadingError: "読み込みエラー"
                },
                success: {
                    audioInitialized: "オーディオの初期化に成功しました",
                    settingsSaved: "設定を保存しました",
                    exerciseCompleted: "練習完了",
                    progressSaved: "進捗を保存しました",
                    permissionGranted: "権限が許可されました"
                },
                info: {
                    loadingAudio: "オーディオを読み込み中...",
                    initializingMicrophone: "マイクを初期化中...",
                    savingProgress: "進捗を保存中...",
                    updatingSettings: "設定を更新中...",
                    microphoneTestInProgress: "マイクテスト実行中...",
                    permissionRequestInProgress: "権限をリクエスト中...",
                    languageChange: "言語はすぐに適用されます。"
                },
                initialization: {
                    inProgress: "初期化中...",
                    loadingComponents: "コンポーネントを読み込み中",
                    initializingAudio: "オーディオを初期化中...",
                    initializingMicrophone: "マイクを初期化中...",
                    initializingUI: "インターフェースを準備中...",
                    initializingExercises: "練習を初期化中...",
                    audioInitialized: "オーディオ初期化済み",
                    microphoneInitialized: "マイク初期化済み",
                    uiInitialized: "インターフェース準備完了",
                    exercisesInitialized: "練習初期化済み",
                    finalizingInitialization: "初期化を完了中...",
                    hidingSplashScreen: "スプラッシュスクリーンを非表示中",
                    splashScreenHidden: "スプラッシュスクリーン非表示完了",
                    applicationReady: "アプリケーションの準備ができました"
                },
                diapason: {
                    title: "チューナー",
                    waitingForMicrophone: "マイクを待機中...",
                    signalTooWeak: "信号が弱すぎます",
                    microphoneNotActive: "マイクが有効ではありません",
                    monitoringActive: "モニタリング中",
                    speakInMicrophone: "マイクに向かって話してください",
                    migrationInProgress: "移行中...",
                    contentWillBeIntegrated: "チューナーのコンテンツはここに統合されます。"
                },
                settings: {
                    title: "設定",
                    language: "言語",
                    audio: "オーディオ",
                    instruments: "楽器",
                    display: "表示",
                    performance: "パフォーマンス",
                    about: "概要",
                    modal: {
                        title: "設定",
                        close: "閉じる",
                        loading: "読み込み中...",
                        instruments: "楽器",
                        audio: "オーディオ",
                        diapason: "チューナー"
                    },
                    instruments: {
                        title: "楽器",
                        bass4: "4弦ベース",
                        bass5: "5弦ベース",
                        bass6: "6弦ベース",
                        banjo: "バンジョー",
                        guitar: "ギター",
                        violin: "バイオリン",
                        loading: "楽器を読み込み中..."
                    },
                    handedness: {
                        title: "利き手",
                        left: "左利き",
                        right: "右利き"
                    },
                    position: {
                        title: "ポジション",
                        high: "高い",
                        low: "低い"
                    },
                    audio: {
                        title: "オーディオ設定",
                        volumes: "音量",
                        bassGuitar: "ベース/ギター",
                        metronome: "メトロノーム",
                        microphone: "マイク",
                        accord: "コード",
                        loading: "オーディオ設定を読み込み中..."
                    },
                    diapason: {
                        title: "チューナー",
                        tunerAria: "チューナー",
                        microphoneVisualization: "マイクビジュアライゼーション",
                        connectMicrophone: "マイクを接続",
                        connectedMicrophone: "マイク接続済み",
                        connectingMicrophone: "マイクに接続中...",
                        microphonePermissionError: "接続に失敗しました。マイクへのアクセス権限を確認してください。",
                        frequency: "周波数",
                        note: "音名",
                        status: {
                            inactive: "マイク無効",
                            active: "マイク有効",
                            connecting: "接続中...",
                            error: "マイクエラー",
                            waitingForSound: "マイク有効 - 信号を待機中"
                        },
                        tuner: {
                            idle: "演奏を開始",
                            ok: "チューニングOK",
                            low: "低すぎます",
                            high: "高すぎます",
                            cents: "セント"
                        },
                        playButton: "チューナーを再生",
                        loading: "チューナーを読み込み中..."
                    }
                }
            },

            ru: {
                common: {
                    loading: "Загрузка...",
                    error: "Ошибка",
                    success: "Успех",
                    warning: "Внимание",
                    cancel: "Отмена",
                    confirm: "Подтвердить",
                    save: "Сохранить",
                    close: "Закрыть",
                    back: "Назад",
                    next: "Далее",
                    previous: "Предыдущий",
                    play: "Играть",
                    stop: "Остановить",
                    pause: "Пауза",
                    settings: "Настройки",
                    help: "Помощь",
                    about: "О программе",
                    ready: "Готово"
                },
                navigation: {
                    home: "Главная",
                    exercises: "Упражнения",
                    instruments: "Инструменты",
                    audio: "Аудио",
                    diapason: "Тюнер",
                    settings: "Настройки"
                },
                instruments: {
                    bass4: "4-струнная бас-гитара",
                    bass5: "5-струнная бас-гитара",
                    bass6: "6-струнная бас-гитара",
                    banjo: "Банджо",
                    guitar: "Гитара",
                    violin: "Скрипка",
                    leftHanded: "Левша",
                    rightHanded: "Правша",
                    highPosition: "Высокая",
                    lowPosition: "Низкая"
                },
                audio: {
                    volume: "Громкость",
                    bassGuitarVolume: "Громкость баса/гитары",
                    metronomeVolume: "Громкость метронома",
                    microphoneVolume: "Громкость микрофона",
                    accordVolume: "Громкость аккорда",
                    exerciseMetronomeVolume: "Громкость метронома упражнения",
                    microphoneActive: "Микрофон активен",
                    microphoneInactive: "Микрофон неактивен",
                    microphoneDenied: "Микрофон отклонён - разрешите в настройках",
                    microphonePermissionDenied: "Разрешение отклонено - перейдите в Настройки > Приложения > Learning Strings Bass > Разрешения > Микрофон",
                    microphoneStep1: "Настройки телефона",
                    microphoneStep1Desc: "Перейдите в Настройки > Приложения > Learning Strings Bass",
                    microphoneStep2: "Разрешения",
                    microphoneStep2Desc: "Нажмите Разрешения",
                    microphoneStep3: "Микрофон",
                    microphoneStep3Desc: "Включите Микрофон",
                    microphoneStep4: "Назад",
                    microphoneStep4Desc: "Вернитесь в приложение и перезагрузите страницу",
                    webAudioNotSupported: "Извините, но Web Audio API не поддерживается вашим браузером. Пожалуйста, обновите его до последней версии или скачайте Google Chrome или Mozilla Firefox...",
                    audioCaptureError: "Ошибка при захвате аудио",
                    audioContextError: "Ошибка при создании аудиоконтекста",
                    audioInitializationError: "Ошибка при инициализации аудио",
                    loadingError: "Ошибка загрузки",
                    audioInitialized: "Аудио успешно инициализировано",
                    settingsSaved: "Настройки сохранены",
                    audioTestSuccess: "Тест аудио успешен",
                    audioTestFailed: "Тест аудио не пройден",
                    loadingAudio: "Загрузка аудио...",
                    audioReady: "Аудио готово",
                    updatingSettings: "Обновление настроек...",
                    settingsUpdated: "Настройки обновлены",
                    loadingComponents: "Загрузка компонентов",
                    initializingAudio: "Инициализация аудио...",
                    audioInitialized: "аудио инициализировано",
                    audioReady: "аудио готово"
                },
                exercises: {
                    start: "Начать",
                    pause: "Пауза",
                    resume: "Продолжить",
                    stop: "Остановить",
                    restart: "Перезапустить",
                    score: "Счёт",
                    correctNotes: "Правильные ноты",
                    incorrectNotes: "Неправильные ноты",
                    totalNotes: "Всего нот",
                    progress: "Прогресс",
                    level: "Уровень",
                    difficulty: "Сложность",
                    beginner: "Начальный",
                    intermediate: "Средний",
                    advanced: "Продвинутый",
                    exerciseCompleted: "Упражнение завершено",
                    exerciseFailed: "Упражнение не выполнено",
                    timeRemaining: "Оставшееся время",
                    notesPlayed: "Сыграно нот",
                    accuracy: "Точность",
                    speed: "Скорость",
                    rhythm: "Ритм",
                    tempo: "Темп",
                    bpm: "BPM",
                    technique: "Техника",
                    harmonic: "Флажолет",
                    scale: "Гамма",
                    tech: "Техника",
                    top: "Топ"
                },
                errors: {
                    webAudioNotSupported: "Извините, но Web Audio API не поддерживается вашим браузером. Пожалуйста, обновите его до последней версии или скачайте Google Chrome или Mozilla Firefox...",
                    audioCaptureError: "Ошибка захвата аудио",
                    getUserMediaNotSupported: "getUserMedia не поддерживается в этом браузере.",
                    fileReadError: "Не удалось прочитать файл.",
                    microphoneAccessError: "Ошибка доступа к микрофону. Разрешите доступ к микрофону и перезагрузите страницу.",
                    microphoneHelpTitle: "Микрофон недоступен",
                    microphoneHelpText: "Приложение не может использовать микрофон и поэтому не слышит твою ноту. Открой настройки телефона > Приложения > Coach Manche > Разрешения, включи микрофон и запусти упражнение заново. Проверить его можно в Настройки > Аудио.",
                    microphoneHelpOk: "Понятно",
                    permissionDenied: "Разрешение отклонено",
                    microphoneNotFound: "Микрофон не обнаружен",
                    microphoneNotSupported: "Микрофон не поддерживается",
                    generalError: "Произошла ошибка",
                    networkError: "Ошибка сети",
                    loadingError: "Ошибка загрузки"
                },
                success: {
                    audioInitialized: "Аудио успешно инициализировано",
                    settingsSaved: "Настройки сохранены",
                    exerciseCompleted: "Упражнение завершено",
                    progressSaved: "Прогресс сохранён",
                    permissionGranted: "Разрешение предоставлено"
                },
                info: {
                    loadingAudio: "Загрузка аудио...",
                    initializingMicrophone: "Инициализация микрофона...",
                    savingProgress: "Сохранение прогресса...",
                    updatingSettings: "Обновление настроек...",
                    microphoneTestInProgress: "Тестирование микрофона...",
                    permissionRequestInProgress: "Запрос разрешения...",
                    languageChange: "Язык будет применён немедленно."
                },
                initialization: {
                    inProgress: "Инициализация...",
                    loadingComponents: "Загрузка компонентов",
                    initializingAudio: "Инициализация аудио...",
                    initializingMicrophone: "Инициализация микрофона...",
                    initializingUI: "Подготовка интерфейса...",
                    initializingExercises: "Инициализация упражнений...",
                    audioInitialized: "аудио инициализировано",
                    microphoneInitialized: "микрофон инициализирован",
                    uiInitialized: "интерфейс готов",
                    exercisesInitialized: "упражнения инициализированы",
                    finalizingInitialization: "Завершение инициализации...",
                    hidingSplashScreen: "Скрытие заставки",
                    splashScreenHidden: "Заставка скрыта",
                    applicationReady: "Приложение готово к использованию"
                },
                diapason: {
                    title: "Тюнер",
                    waitingForMicrophone: "Ожидание микрофона...",
                    signalTooWeak: "Сигнал слишком слабый",
                    microphoneNotActive: "Микрофон неактивен",
                    monitoringActive: "Мониторинг активен",
                    speakInMicrophone: "Говорите в микрофон",
                    migrationInProgress: "Миграция...",
                    contentWillBeIntegrated: "Содержимое тюнера будет интегрировано здесь."
                },
                settings: {
                    title: "Настройки",
                    language: "Язык",
                    audio: "Аудио",
                    instruments: "Инструменты",
                    display: "Отображение",
                    performance: "Производительность",
                    about: "О программе",
                    modal: {
                        title: "Настройки",
                        close: "Закрыть",
                        loading: "Загрузка...",
                        instruments: "Инструменты",
                        audio: "Аудио",
                        diapason: "Тюнер"
                    },
                    instruments: {
                        title: "Инструменты",
                        bass4: "4-струнная бас-гитара",
                        bass5: "5-струнная бас-гитара",
                        bass6: "6-струнная бас-гитара",
                        banjo: "Банджо",
                        guitar: "Гитара",
                        violin: "Скрипка",
                        loading: "Загрузка инструментов..."
                    },
                    handedness: {
                        title: "Рука",
                        left: "Левша",
                        right: "Правша"
                    },
                    position: {
                        title: "Позиция",
                        high: "Высокая",
                        low: "Низкая"
                    },
                    audio: {
                        title: "Настройки аудио",
                        volumes: "Громкость",
                        bassGuitar: "Бас/Гитара",
                        metronome: "Метроном",
                        microphone: "Микрофон",
                        accord: "Аккорд",
                        loading: "Загрузка настроек аудио..."
                    },
                    diapason: {
                        title: "Тюнер",
                        tunerAria: "Тюнер",
                        microphoneVisualization: "Визуализация микрофона",
                        connectMicrophone: "Подключить микрофон",
                        connectedMicrophone: "Микрофон подключён",
                        connectingMicrophone: "Подключение к микрофону...",
                        microphonePermissionError: "Не удалось подключиться. Проверьте разрешение на доступ к микрофону.",
                        frequency: "Частота",
                        note: "Нота",
                        status: {
                            inactive: "Микрофон неактивен",
                            active: "Микрофон активен",
                            connecting: "Подключение...",
                            error: "Ошибка микрофона",
                            waitingForSound: "Микрофон активен - ожидание сигнала"
                        },
                        tuner: {
                            idle: "Начните играть",
                            ok: "Настроено OK",
                            low: "Слишком низко",
                            high: "Слишком высоко",
                            cents: "центы"
                        },
                        playButton: "Играть тюнер",
                        loading: "Загрузка тюнера..."
                    }
                }
            }
        };

        // Compléments : clés manquantes (es/de) et nouvelles clés de l'interface
        this.mergeTexts(this.complementTexts());

        this.test = "test";
    }

    /**
     * Fusionne des textes complémentaires sans écraser les traductions existantes
     * (une valeur texte est remplacée seulement si le complément attend un objet).
     */
    mergeTexts(source) {
        const merge = (target, src) => {
            Object.keys(src).forEach(key => {
                const value = src[key];
                if (value && typeof value === 'object') {
                    if (!target[key] || typeof target[key] !== 'object') target[key] = {};
                    merge(target[key], value);
                } else if (target[key] === undefined || target[key] === null || target[key] === '') {
                    target[key] = value;
                }
            });
        };
        Object.keys(source).forEach(lang => {
            if (!this.texts[lang]) this.texts[lang] = {};
            merge(this.texts[lang], source[lang]);
        });
    }

    /**
     * Textes complémentaires (fr, en, es, de, it)
     */
    complementTexts() {
        return {
            "fr": {
                "splash": {
                    "listening": "j'écoute…",
                    "analysing": "analyse…",
                    "correct": "Juste !",
                    "wrong": "Raté, réessaie"
                },
                "navigation": {
                    "step": "Étape",
                    "practice": "Pratique",
                    "practiceStep": "Étape pratique",
                    "practiceChordsAria": "Accords à jouer en mode pratique",
                    "splashProgress": "Progression du chargement",
                    "fingerNotIndicated": "Doigté non indiqué"
                },
                "practice": {
                    "intro": {
                        "practiceVolume": "Réglez ici le volume des accords (piano) : ils sont joués pendant l'étape pratique. Fermez ensuite les paramètres pour continuer."
                    },
                    "chordAria": "Accord {n} sur {total} : {name}"
                },
                "diapason": {
                    "tuner": {
                        "idle": "Commencer à jouer",
                        "ok": "Accordé OK",
                        "low": "Trop bas",
                        "high": "Trop haut",
                        "cents": "cents"
                    },
                    "waitingForSignal": "En attente de signal",
                    "frequencyDetected": "Fréquence détectée",
                    "microphoneEnabled": "Microphone activé",
                    "autoActivation": "Activation automatique...",
                    "permissionRequired": "Autorisation requise",
                    "simulated": "(simulé)"
                },
                "audio": {
                    "microphoneDisconnected": "Microphone déconnecté"
                },
                "errors": {
                    "microphoneAccess": "Erreur d'accès au microphone",
                    "allowMicrophone": "Veuillez autoriser l'accès au microphone dans les paramètres de votre appareil.",
                    "noMicrophoneDetected": "Aucun microphone détecté. Vérifiez qu'un microphone est connecté.",
                    "microphoneInUse": "Le microphone est utilisé par une autre application. Fermez les autres applications qui l'utilisent."
                },
                "exercises": {
                    "phase": {
                        "listen": "Écoute et regarde",
                        "yourTurn": "À toi de jouer"
                    },
                    "names": {
                        "A mineure naturelle": "A mineure naturelle",
                        "G pentatonique majeure": "G pentatonique majeure",
                        "E pentatonique mineure": "E pentatonique mineure",
                        "E blues": "E blues",
                        "Chromatique 1-2-3-4": "Chromatique 1-2-3-4",
                        "Alternance des doigts": "Alternance des doigts",
                        "Sauts de cordes": "Sauts de cordes",
                        "Déplacement en position": "Déplacement en position"
                    },
                    "namesShort": {
                        "A mineure naturelle": "min.",
                        "G pentatonique majeure": "Penta majeure",
                        "E pentatonique mineure": "Penta mineure"
                    }
                },
                "app": {
                    "brandTitle": "Coach Basse : Gammes & Accords"
                }
            },
            "en": {
                "splash": {
                    "listening": "Listening…",
                    "analysing": "Analysing…",
                    "correct": "Correct!",
                    "wrong": "Missed, try again"
                },
                "navigation": {
                    "step": "Step",
                    "practice": "Practice",
                    "practiceStep": "Practice step",
                    "practiceChordsAria": "Chords to play in practice mode",
                    "splashProgress": "Loading progress",
                    "fingerNotIndicated": "Fingering not indicated"
                },
                "practice": {
                    "intro": {
                        "practiceVolume": "Set the chord (piano) volume here: chords are played during the practice step. Then close the settings to continue."
                    },
                    "chordAria": "Chord {n} of {total}: {name}"
                },
                "diapason": {
                    "tuner": {
                        "idle": "Start playing",
                        "ok": "In tune OK",
                        "low": "Too low",
                        "high": "Too high",
                        "cents": "cents"
                    },
                    "waitingForSignal": "Waiting for signal",
                    "frequencyDetected": "Frequency detected",
                    "microphoneEnabled": "Microphone enabled",
                    "autoActivation": "Activating automatically...",
                    "permissionRequired": "Permission required",
                    "simulated": "(simulated)"
                },
                "audio": {
                    "microphoneDisconnected": "Microphone disconnected"
                },
                "errors": {
                    "microphoneAccess": "Microphone access error",
                    "allowMicrophone": "Please allow microphone access in your device settings.",
                    "noMicrophoneDetected": "No microphone detected. Check that a microphone is connected.",
                    "microphoneInUse": "The microphone is being used by another app. Close the other apps using it."
                },
                "exercises": {
                    "phase": {
                        "listen": "Listen and watch",
                        "yourTurn": "Your turn"
                    },
                    "names": {
                        "A mineure naturelle": "A natural minor",
                        "G pentatonique majeure": "G major pentatonic",
                        "E pentatonique mineure": "E minor pentatonic",
                        "E blues": "E blues",
                        "Chromatique 1-2-3-4": "Chromatic 1-2-3-4",
                        "Alternance des doigts": "Finger alternation",
                        "Sauts de cordes": "String skipping",
                        "Déplacement en position": "Position shifting"
                    },
                    "namesShort": {
                        "A mineure naturelle": "min.",
                        "G pentatonique majeure": "Major penta",
                        "E pentatonique mineure": "Minor penta"
                    }
                },
                "app": {
                    "brandTitle": "Bass Coach: Scales & Chords"
                }
            },
            "es": {
                "splash": {
                    "listening": "Escuchando…",
                    "analysing": "Analizando…",
                    "correct": "¡Correcto!",
                    "wrong": "Fallo, otra vez"
                },
                "navigation": {
                    "step": "Etapa",
                    "practice": "Práctica",
                    "practiceStep": "Etapa de práctica",
                    "practiceChordsAria": "Acordes para tocar en modo práctica",
                    "splashProgress": "Progreso de carga",
                    "fingerNotIndicated": "Digitación no indicada"
                },
                "practice": {
                    "intro": {
                        "practiceVolume": "Ajusta aquí el volumen de los acordes (piano): suenan durante la etapa de práctica. Luego cierra los ajustes para continuar."
                    },
                    "chordAria": "Acorde {n} de {total}: {name}"
                },
                "diapason": {
                    "tuner": {
                        "idle": "Empieza a tocar",
                        "ok": "Afinado OK",
                        "low": "Muy bajo",
                        "high": "Muy alto",
                        "cents": "cents"
                    },
                    "waitingForSignal": "Esperando señal",
                    "frequencyDetected": "Frecuencia detectada",
                    "microphoneEnabled": "Micrófono activado",
                    "autoActivation": "Activación automática...",
                    "permissionRequired": "Permiso necesario",
                    "simulated": "(simulado)"
                },
                "audio": {
                    "microphoneDisconnected": "Micrófono desconectado",
                    "webAudioNotSupported": "Lo sentimos, tu navegador no admite la API Web Audio. Actualízalo a la última versión o descarga Google Chrome o Mozilla Firefox...",
                    "audioCaptureError": "Error durante la captura de audio",
                    "audioContextError": "Error al crear el contexto de audio",
                    "audioInitializationError": "Error al inicializar el audio",
                    "loadingError": "Error de carga",
                    "audioInitialized": "audio inicializado",
                    "settingsSaved": "Ajustes guardados",
                    "audioTestSuccess": "Prueba de audio correcta",
                    "audioTestFailed": "Prueba de audio fallida",
                    "loadingAudio": "Cargando el audio...",
                    "audioReady": "audio listo",
                    "updatingSettings": "Actualizando los ajustes...",
                    "settingsUpdated": "Ajustes actualizados",
                    "loadingComponents": "Cargando los componentes",
                    "initializingAudio": "Inicializando el audio..."
                },
                "errors": {
                    "microphoneAccess": "Error de acceso al micrófono",
                    "allowMicrophone": "Permite el acceso al micrófono en los ajustes de tu dispositivo.",
                    "noMicrophoneDetected": "No se detectó ningún micrófono. Comprueba que hay un micrófono conectado.",
                    "microphoneInUse": "Otra aplicación está usando el micrófono. Cierra las demás aplicaciones que lo usan."
                },
                "exercises": {
                    "phase": {
                        "listen": "Escucha y mira",
                        "yourTurn": "Te toca"
                    },
                    "names": {
                        "A mineure naturelle": "A menor natural",
                        "G pentatonique majeure": "G pentatónica mayor",
                        "E pentatonique mineure": "E pentatónica menor",
                        "E blues": "E blues",
                        "Chromatique 1-2-3-4": "Cromática 1-2-3-4",
                        "Alternance des doigts": "Alternancia de dedos",
                        "Sauts de cordes": "Saltos de cuerda",
                        "Déplacement en position": "Cambio de posición"
                    },
                    "namesShort": {
                        "A mineure naturelle": "menor",
                        "G pentatonique majeure": "Penta mayor",
                        "E pentatonique mineure": "Penta menor"
                    },
                    "beginner": "Principiante",
                    "intermediate": "Intermedio",
                    "advanced": "Avanzado",
                    "exerciseCompleted": "Ejercicio terminado",
                    "exerciseFailed": "Ejercicio fallido",
                    "timeRemaining": "Tiempo restante",
                    "notesPlayed": "Notas tocadas",
                    "accuracy": "Precisión",
                    "rhythm": "Ritmo",
                    "technique": "Técnica",
                    "harmonic": "Armónico",
                    "scale": "Escala",
                    "tech": "Téc.",
                    "top": "Top"
                },
                "app": {
                    "brandTitle": "Coach de Bajo: Escalas y Acordes"
                },
                "common": {
                    "ready": "Listo"
                },
                "info": {
                    "languageChange": "El idioma se aplicará inmediatamente."
                },
                "initialization": {
                    "inProgress": "Inicialización en curso...",
                    "loadingComponents": "Cargando los componentes",
                    "initializingAudio": "Inicializando el audio...",
                    "initializingMicrophone": "Inicializando el micrófono...",
                    "initializingUI": "Preparando la interfaz...",
                    "initializingExercises": "Inicializando los ejercicios...",
                    "audioInitialized": "audio inicializado",
                    "microphoneInitialized": "micrófono inicializado",
                    "uiInitialized": "interfaz lista",
                    "exercisesInitialized": "ejercicios inicializados",
                    "finalizingInitialization": "Finalizando la inicialización...",
                    "hidingSplashScreen": "Ocultando la pantalla de inicio",
                    "splashScreenHidden": "Pantalla de inicio oculta",
                    "applicationReady": "Aplicación lista para usar"
                },
                "settings": {
                    "audio": {
                        "title": "Ajustes de audio",
                        "volumes": "Volúmenes",
                        "bassGuitar": "Bajo/Guitarra",
                        "metronome": "Metrónomo",
                        "microphone": "Micrófono",
                        "accord": "Acorde",
                        "loading": "Cargando los ajustes de audio..."
                    },
                    "instruments": {
                        "title": "Instrumentos",
                        "bass4": "Bajo de 4 cuerdas",
                        "bass5": "Bajo de 5 cuerdas",
                        "bass6": "Bajo de 6 cuerdas",
                        "banjo": "Banjo",
                        "guitar": "Guitarra",
                        "violin": "Violín",
                        "loading": "Cargando los instrumentos..."
                    },
                    "modal": {
                        "title": "Ajustes",
                        "close": "Cerrar",
                        "loading": "Cargando...",
                        "instruments": "Instrumentos",
                        "audio": "Audio",
                        "diapason": "Diapasón"
                    },
                    "handedness": {
                        "title": "Lateralidad",
                        "left": "Zurdo",
                        "right": "Diestro"
                    },
                    "position": {
                        "title": "Posición",
                        "high": "Arriba",
                        "low": "Abajo"
                    },
                    "diapason": {
                        "title": "Diapasón",
                        "microphoneVisualization": "Visualización del micrófono",
                        "frequency": "Frecuencia",
                        "note": "Nota",
                        "playButton": "Tocar el diapasón",
                        "loading": "Cargando el diapasón..."
                    }
                }
            },
            "de": {
                "splash": {
                    "listening": "Ich höre zu…",
                    "analysing": "Analyse…",
                    "correct": "Richtig!",
                    "wrong": "Daneben, nochmal"
                },
                "navigation": {
                    "step": "Schritt",
                    "practice": "Übung",
                    "practiceStep": "Übungsschritt",
                    "practiceChordsAria": "Akkorde für den Übungsmodus",
                    "splashProgress": "Ladefortschritt",
                    "fingerNotIndicated": "Fingersatz nicht angegeben"
                },
                "practice": {
                    "intro": {
                        "practiceVolume": "Stelle hier die Lautstärke der Akkorde (Klavier) ein: Sie werden in der Übungsstufe gespielt. Schließe danach die Einstellungen, um fortzufahren."
                    },
                    "chordAria": "Akkord {n} von {total}: {name}"
                },
                "diapason": {
                    "tuner": {
                        "idle": "Spiele los",
                        "ok": "Gestimmt OK",
                        "low": "Zu tief",
                        "high": "Zu hoch",
                        "cents": "Cent"
                    },
                    "waitingForSignal": "Warte auf Signal",
                    "frequencyDetected": "Frequenz erkannt",
                    "microphoneEnabled": "Mikrofon aktiviert",
                    "autoActivation": "Automatische Aktivierung...",
                    "permissionRequired": "Berechtigung erforderlich",
                    "simulated": "(simuliert)"
                },
                "audio": {
                    "microphoneDisconnected": "Mikrofon getrennt",
                    "webAudioNotSupported": "Leider unterstützt dein Browser die Web-Audio-API nicht. Bitte aktualisiere ihn auf die neueste Version oder lade Google Chrome oder Mozilla Firefox herunter...",
                    "audioCaptureError": "Fehler bei der Audioaufnahme",
                    "audioContextError": "Fehler beim Erstellen des Audiokontexts",
                    "audioInitializationError": "Fehler bei der Audio-Initialisierung",
                    "loadingError": "Ladefehler",
                    "audioInitialized": "Audio initialisiert",
                    "settingsSaved": "Einstellungen gespeichert",
                    "audioTestSuccess": "Audiotest erfolgreich",
                    "audioTestFailed": "Audiotest fehlgeschlagen",
                    "loadingAudio": "Audio wird geladen...",
                    "audioReady": "Audio bereit",
                    "updatingSettings": "Einstellungen werden aktualisiert...",
                    "settingsUpdated": "Einstellungen aktualisiert",
                    "loadingComponents": "Komponenten werden geladen",
                    "initializingAudio": "Audio wird initialisiert..."
                },
                "errors": {
                    "microphoneAccess": "Fehler beim Mikrofonzugriff",
                    "allowMicrophone": "Bitte erlaube den Mikrofonzugriff in den Einstellungen deines Geräts.",
                    "noMicrophoneDetected": "Kein Mikrofon erkannt. Prüfe, ob ein Mikrofon angeschlossen ist.",
                    "microphoneInUse": "Das Mikrofon wird von einer anderen App verwendet. Schließe die anderen Apps, die es nutzen."
                },
                "exercises": {
                    "phase": {
                        "listen": "Hör zu und schau hin",
                        "yourTurn": "Du bist dran"
                    },
                    "names": {
                        "A mineure naturelle": "A natürliches Moll",
                        "G pentatonique majeure": "G Dur-Pentatonik",
                        "E pentatonique mineure": "E Moll-Pentatonik",
                        "E blues": "E Blues",
                        "Chromatique 1-2-3-4": "Chromatisch 1-2-3-4",
                        "Alternance des doigts": "Fingerwechsel",
                        "Sauts de cordes": "Saitensprünge",
                        "Déplacement en position": "Lagenwechsel"
                    },
                    "namesShort": {
                        "A mineure naturelle": "Moll",
                        "G pentatonique majeure": "Dur-Penta",
                        "E pentatonique mineure": "Moll-Penta"
                    },
                    "beginner": "Anfänger",
                    "intermediate": "Fortgeschritten",
                    "advanced": "Experte",
                    "exerciseCompleted": "Übung beendet",
                    "exerciseFailed": "Übung nicht bestanden",
                    "timeRemaining": "Verbleibende Zeit",
                    "notesPlayed": "Gespielte Noten",
                    "accuracy": "Genauigkeit",
                    "rhythm": "Rhythmus",
                    "technique": "Technik",
                    "harmonic": "Harmonik",
                    "scale": "Tonleiter",
                    "tech": "Tech",
                    "top": "Top"
                },
                "app": {
                    "brandTitle": "Bass-Coach: Tonleitern & Akkorde"
                },
                "common": {
                    "ready": "Bereit"
                },
                "info": {
                    "languageChange": "Die Sprache wird sofort übernommen."
                },
                "initialization": {
                    "inProgress": "Initialisierung läuft...",
                    "loadingComponents": "Komponenten werden geladen",
                    "initializingAudio": "Audio wird initialisiert...",
                    "initializingMicrophone": "Mikrofon wird initialisiert...",
                    "initializingUI": "Oberfläche wird vorbereitet...",
                    "initializingExercises": "Übungen werden initialisiert...",
                    "audioInitialized": "Audio initialisiert",
                    "microphoneInitialized": "Mikrofon initialisiert",
                    "uiInitialized": "Oberfläche bereit",
                    "exercisesInitialized": "Übungen initialisiert",
                    "finalizingInitialization": "Initialisierung wird abgeschlossen...",
                    "hidingSplashScreen": "Startbildschirm wird ausgeblendet",
                    "splashScreenHidden": "Startbildschirm ausgeblendet",
                    "applicationReady": "Anwendung einsatzbereit"
                },
                "settings": {
                    "audio": {
                        "title": "Audio-Einstellungen",
                        "volumes": "Lautstärke",
                        "bassGuitar": "Bass/Gitarre",
                        "metronome": "Metronom",
                        "microphone": "Mikrofon",
                        "accord": "Akkord",
                        "loading": "Audio-Einstellungen werden geladen..."
                    },
                    "instruments": {
                        "title": "Instrumente",
                        "bass4": "4-saitiger Bass",
                        "bass5": "5-saitiger Bass",
                        "bass6": "6-saitiger Bass",
                        "banjo": "Banjo",
                        "guitar": "Gitarre",
                        "violin": "Geige",
                        "loading": "Instrumente werden geladen..."
                    },
                    "modal": {
                        "title": "Einstellungen",
                        "close": "Schließen",
                        "loading": "Wird geladen...",
                        "instruments": "Instrumente",
                        "audio": "Audio",
                        "diapason": "Stimmgabel"
                    },
                    "handedness": {
                        "title": "Händigkeit",
                        "left": "Linkshänder",
                        "right": "Rechtshänder"
                    },
                    "position": {
                        "title": "Position",
                        "high": "Oben",
                        "low": "Unten"
                    },
                    "diapason": {
                        "title": "Stimmgabel",
                        "microphoneVisualization": "Mikrofon-Anzeige",
                        "frequency": "Frequenz",
                        "note": "Note",
                        "playButton": "Stimmgabel abspielen",
                        "loading": "Stimmgabel wird geladen..."
                    }
                }
            },
            "it": {
                "splash": {
                    "listening": "In ascolto…",
                    "analysing": "Analisi…",
                    "correct": "Giusto!",
                    "wrong": "Sbagliato, riprova"
                },
                "navigation": {
                    "step": "Fase",
                    "practice": "Pratica",
                    "practiceStep": "Fase pratica",
                    "practiceChordsAria": "Accordi da suonare in modalità pratica",
                    "splashProgress": "Avanzamento del caricamento",
                    "fingerNotIndicated": "Diteggiatura non indicata"
                },
                "practice": {
                    "intro": {
                        "practiceVolume": "Regola qui il volume degli accordi (piano): vengono suonati durante la fase pratica. Poi chiudi le impostazioni per continuare."
                    },
                    "chordAria": "Accordo {n} di {total}: {name}"
                },
                "diapason": {
                    "tuner": {
                        "idle": "Inizia a suonare",
                        "ok": "Accordato OK",
                        "low": "Troppo basso",
                        "high": "Troppo alto",
                        "cents": "cents"
                    },
                    "waitingForSignal": "In attesa di segnale",
                    "frequencyDetected": "Frequenza rilevata",
                    "microphoneEnabled": "Microfono attivato",
                    "autoActivation": "Attivazione automatica...",
                    "permissionRequired": "Autorizzazione richiesta",
                    "simulated": "(simulato)"
                },
                "audio": {
                    "microphoneDisconnected": "Microfono scollegato"
                },
                "errors": {
                    "microphoneAccess": "Errore di accesso al microfono",
                    "allowMicrophone": "Consenti l'accesso al microfono nelle impostazioni del dispositivo.",
                    "noMicrophoneDetected": "Nessun microfono rilevato. Verifica che un microfono sia collegato.",
                    "microphoneInUse": "Il microfono è usato da un'altra app. Chiudi le altre app che lo utilizzano."
                },
                "exercises": {
                    "phase": {
                        "listen": "Ascolta e guarda",
                        "yourTurn": "Tocca a te"
                    },
                    "names": {
                        "A mineure naturelle": "A minore naturale",
                        "G pentatonique majeure": "G pentatonica maggiore",
                        "E pentatonique mineure": "E pentatonica minore",
                        "E blues": "E blues",
                        "Chromatique 1-2-3-4": "Cromatica 1-2-3-4",
                        "Alternance des doigts": "Alternanza delle dita",
                        "Sauts de cordes": "Salti di corda",
                        "Déplacement en position": "Cambio di posizione"
                    },
                    "namesShort": {
                        "A mineure naturelle": "min.",
                        "G pentatonique majeure": "Penta magg.",
                        "E pentatonique mineure": "Penta min."
                    }
                },
                "app": {
                    "brandTitle": "Coach Basso: Scale e Accordi"
                }
            }
        };
    }

    /**
     * Obtenir un texte traduit
     */
    get(key, category = 'common', params = {}) {
        try {
            // Construire le chemin complet vers le texte
            let fullKey = key;
            if (category && category !== 'common') {
                fullKey = `${category}.${key}`;
            }

            const path = fullKey.split('.');
            let text = this.texts[this.currentLanguage];

            // Naviguer dans l'objet de textes
            for (let i = 0; i < path.length; i++) {
                if (text && text[path[i]]) {
                    text = text[path[i]];
                } else {
                    // Fallback vers la langue de secours
                    text = this.texts[this.fallbackLanguage];
                    let foundFallback = true;
                    for (let j = 0; j < path.length; j++) {
                        if (text && text[path[j]]) {
                            text = text[path[j]];
                        } else {
                            console.warn(`⚠️ Texte manquant: ${fullKey} (${this.currentLanguage})`);
                            return null; // Permet aux appelants d'utiliser un fallback (évite d'afficher la clé brute)
                        }
                    }
                    break;
                }
            }

            // Remplacer les paramètres si fournis
            if (typeof text === 'string' && Object.keys(params).length > 0) {
                for (let param in params) {
                    text = text.replace(new RegExp(`\\{${param}\\}`, 'g'), params[param]);
                }
            }

            return text;

        } catch (error) {
            console.error(`❌ Erreur lors de la récupération du texte: ${key}`, error);
            return key;
        }
    }

    /**
     * Changer la langue
     */
    setLanguage(language) {
        if (this.supportedLanguages.includes(language)) {
            this.currentLanguage = language;
            localStorage.setItem('app_language', language);
            this.applyLanguage();
            console.log(`🌍 Langue changée vers: ${language}`);

            // Émettre un événement pour notifier le changement
            window.dispatchEvent(new CustomEvent('languageChanged', {
                detail: { language: language }
            }));
        } else {
            console.warn(`⚠️ Langue non supportée: ${language}`);
        }
    }

    /**
     * Appliquer la langue à l'interface
     */
    applyLanguage() {
        // Vérifier le code !!!
        document.documentElement.dir = this.currentLanguage === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = this.currentLanguage;

        // Mettre à jour les éléments avec l'attribut data-i18n
        const elements = document.querySelectorAll('[data-i18n]');
        elements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            const text = this.get(key);
            if (text && text !== key) {
                element.textContent = text;
            }
        });

        // Mettre à jour les éléments avec l'attribut data-i18n-placeholder
        const placeholderElements = document.querySelectorAll('[data-i18n-placeholder]');
        placeholderElements.forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            const text = this.get(key);
            if (text && text !== key) {
                element.placeholder = text;
            }
        });

        // Mettre à jour les éléments avec l'attribut data-i18n-title
        const titleElements = document.querySelectorAll('[data-i18n-title]');
        titleElements.forEach(element => {
            const key = element.getAttribute('data-i18n-title');
            const text = this.get(key);
            if (text && text !== key) {
                element.title = text;
            }
        });

        // Mettre à jour les éléments avec l'attribut data-i18n-alt
        const altElements = document.querySelectorAll('[data-i18n-alt]');
        altElements.forEach(element => {
            const key = element.getAttribute('data-i18n-alt');
            const text = this.get(key);
            if (text && text !== key) {
                element.alt = text;
            }
        });
    }

    /**
     * Obtenir la langue actuelle
     */
    getCurrentLanguage() {
        return this.currentLanguage;
    }

    /**
     * Obtenir les langues supportées
     */
    getSupportedLanguages() {
        return this.supportedLanguages;
    }

    /**
     * Obtenir le nom de la langue
     */
    getLanguageName(languageCode) {
        const languageNames = {
            fr: "Français",
            en: "English",
            es: "Español",
            de: "Deutsch",
            ar: "العربية",
            hi: "हिन्दी",
            it: "Italiano",
            ja: "日本語",
            ru: "Русский"
        };
        return languageNames[languageCode] || languageCode;
    }

    /**
     * Remplacer les alertes par des messages traduits
     */
    replaceAlerts() {
        // Sauvegarder les fonctions originales
        const originalAlert = window.alert;
        const originalConfirm = window.confirm;
        const originalPrompt = window.prompt;

        // Remplacer alert
        window.alert = (message) => {
            // Essayer de traduire le message
            const translatedMessage = this.translateAlertMessage(message);
            return originalAlert(translatedMessage);
        };

        // Remplacer confirm
        window.confirm = (message) => {
            const translatedMessage = this.translateAlertMessage(message);
            return originalConfirm(translatedMessage);
        };

        // Remplacer prompt
        window.prompt = (message, defaultValue) => {
            const translatedMessage = this.translateAlertMessage(message);
            return originalPrompt(translatedMessage, defaultValue);
        };

        console.log('✅ Alertes remplacées par des messages traduits');
    }

    /**
     * Traduire les messages d'alerte courants
     */
    translateAlertMessage(message) {
        const alertTranslations = {
            // Messages d'erreur audio
            "Sorry, but the Web Audio API is not supported by your browser.": this.get('errors.webAudioNotSupported'),
            "Error capturing audio.": this.get('errors.audioCaptureError'),
            "getUserMedia not supported in this browser.": this.get('errors.getUserMediaNotSupported'),
            "Impossible de lire le fichier.": this.get('errors.fileReadError'),
            "Erreur d'accès au microphone. Veuillez autoriser l'accès au microphone et recharger la page.": this.get('errors.microphoneAccessError'),

            // Messages de confirmation
            "Êtes-vous sûr ?": this.get('common.confirm'),
            "Are you sure?": this.get('common.confirm'),
            "¿Estás seguro?": this.get('common.confirm'),
            "Sind Sie sicher?": this.get('common.confirm')
        };

        return alertTranslations[message] || message;
    }
}

// Créer l'instance globale
window.LanguageManager = new LanguageManager();

// Fonction de raccourci pour obtenir un texte
window.t = function (key, category = 'common', params = {}) {
    const value = window.LanguageManager.get(key, category, params);
    return (value === null || value === undefined) ? key : value;
};

// Fonction pour changer la langue
window.setLanguage = function (language) {
    window.LanguageManager.setLanguage(language);
};

// Fonction pour obtenir la langue actuelle
window.getCurrentLanguage = function () {
    return window.LanguageManager.getCurrentLanguage();
};

// Remplacer les alertes au chargement
window.addEventListener('load', () => {
    setTimeout(() => {
        window.LanguageManager.replaceAlerts();
    }, 1000);
});

console.log('🌍 Système multilingue chargé - Utilisez t("key") pour obtenir un texte traduit'); 