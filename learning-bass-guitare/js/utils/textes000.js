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
        this.supportedLanguages = ['fr', 'en', 'es', 'de'];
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
            }
        };

        this.test = "test";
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
                    for (let j = 0; j < path.length; j++) {
                        if (text && text[path[j]]) {
                            text = text[path[j]];
                        } else {
                            console.warn(`⚠️ Texte manquant: ${fullKey} (${this.currentLanguage})`);
                            return key; // Retourner la clé si le texte n'existe pas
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
            de: "Deutsch"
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
window.t = function(key, category = 'common', params = {}) {
    return window.LanguageManager.get(key, category, params);
};

// Fonction pour changer la langue
window.setLanguage = function(language) {
    window.LanguageManager.setLanguage(language);
};

// Fonction pour obtenir la langue actuelle
window.getCurrentLanguage = function() {
    return window.LanguageManager.getCurrentLanguage();
};

// Remplacer les alertes au chargement
window.addEventListener('load', () => {
    setTimeout(() => {
        window.LanguageManager.replaceAlerts();
    }, 1000);
});

console.log('🌍 Système multilingue chargé - Utilisez t("key") pour obtenir un texte traduit'); 