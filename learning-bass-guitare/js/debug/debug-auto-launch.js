/**
 * Script de débogage pour tracer les lancements automatiques d'exercices
 * Identifie tous les endroits qui pourraient lancer automatiquement l'exercice 1
 */

(function() {
    'use strict';
    
    console.log('🔍 Script de débogage des lancements automatiques chargé');
    
    // Variables de traçage
    let launchAttempts = [];
    let isTracking = true;
    
    // Fonction pour tracer les tentatives de lancement
    function trackLaunchAttempt(source, details = '') {
        if (!isTracking) return;
        
        // Ignorer les lancements depuis des clics manuels sur des boutons activés
        if (source === 'Ihm_listeExo.prepareExo' && details.includes('numExo: 1')) {
            // Vérifier si c'est un clic manuel sur un bouton activé
            const isManualClick = document.activeElement && 
                document.activeElement.classList && 
                document.activeElement.classList.contains('cliclic') &&
                document.activeElement.classList.contains('actifBtn');
            
            if (isManualClick) {
                console.log('✅ Clic manuel détecté sur bouton activé - ignoré');
                return;
            }
        }
        
        const attempt = {
            timestamp: new Date().toISOString(),
            source: source,
            details: details,
            stack: new Error().stack,
            url: window.location.href,
            pageCourante: window.Menu ? window.Menu.pageCourante : 'N/A',
            numExo: window.JoueExo ? window.JoueExo.numExo : 'N/A',
            numDiff: window.JoueExo ? window.JoueExo.numDiff : 'N/A'
        };
        
        launchAttempts.push(attempt);
        console.warn(`🚨 TENTATIVE DE LANCEMENT DÉTECTÉE depuis ${source}:`, attempt);
        
        // Si c'est un lancement de l'exercice 1,0, c'est suspect
        if (details.includes('1,0') || details.includes('1, 0') || details.includes('numExo: 1')) {
            console.error(`🚨🚨🚨 LANCEMENT AUTOMATIQUE DE L'EXERCICE 1 DÉTECTÉ depuis ${source} !`);
            console.error('Stack trace:', attempt.stack);
        }
    }
    
    // Fonction pour afficher le rapport
    function showLaunchReport() {
        console.log('\n📊 === RAPPORT DES TENTATIVES DE LANCEMENT ===');
        console.log(`📅 Date: ${new Date().toLocaleString()}`);
        console.log(`🔢 Nombre total de tentatives: ${launchAttempts.length}`);
        
        if (launchAttempts.length === 0) {
            console.log('✅ Aucune tentative de lancement détectée');
            return;
        }
        
        // Grouper par source
        const bySource = {};
        launchAttempts.forEach(attempt => {
            if (!bySource[attempt.source]) {
                bySource[attempt.source] = [];
            }
            bySource[attempt.source].push(attempt);
        });
        
        console.log('\n📋 Tentatives par source:');
        Object.entries(bySource).forEach(([source, attempts]) => {
            console.log(`\n🔸 ${source}: ${attempts.length} tentative(s)`);
            attempts.forEach((attempt, index) => {
                console.log(`   ${index + 1}. ${attempt.timestamp} - ${attempt.details}`);
            });
        });
        
        // Identifier les lancements suspects
        const suspicious = launchAttempts.filter(attempt => 
            attempt.details.includes('1,0') || 
            attempt.details.includes('1, 0') || 
            attempt.details.includes('numExo: 1')
        );
        
        if (suspicious.length > 0) {
            console.log('\n🚨 LANCEMENTS AUTOMATIQUES SUSPECTS:');
            suspicious.forEach(attempt => {
                console.log(`\n❌ Source: ${attempt.source}`);
                console.log(`   Détails: ${attempt.details}`);
                console.log(`   Timestamp: ${attempt.timestamp}`);
                console.log(`   Stack: ${attempt.stack.split('\n').slice(1, 4).join('\n')}`);
            });
        }
    }
    
    // Intercepter les fonctions critiques
    function interceptCriticalFunctions() {
        // 1. Intercepter Ihm_listeExo.prepareExo
        if (window.Ihm_listeExo && window.Ihm_listeExo.prepareExo) {
            const originalPrepareExo = window.Ihm_listeExo.prepareExo;
            window.Ihm_listeExo.prepareExo = function(numExo, diff) {
                // Vérifier si c'est un clic manuel
                const isManualClick = window.Ihm_listeExo && window.Ihm_listeExo.isManualClick;
                
                if (isManualClick) {
                    console.log('✅ Clic manuel détecté - lancement autorisé');
                } else {
                    trackLaunchAttempt('Ihm_listeExo.prepareExo', `numExo: ${numExo}, diff: ${diff}`);
                }
                
                return originalPrepareExo.call(this, numExo, diff);
            };
            console.log('✅ Ihm_listeExo.prepareExo intercepté');
        }
        
        // 2. Intercepter Ihm_glob.playClick
        if (window.Ihm_glob && window.Ihm_glob.playClick) {
            const originalPlayClick = window.Ihm_glob.playClick;
            window.Ihm_glob.playClick = function() {
                trackLaunchAttempt('Ihm_glob.playClick', 'Lancement d\'exercice via playClick');
                return originalPlayClick.call(this);
            };
            console.log('✅ Ihm_glob.playClick intercepté');
        }
        
        // 3. Intercepter Ihm_exo.joueExoClick
        if (window.Ihm_exo && window.Ihm_exo.joueExoClick) {
            const originalJoueExoClick = window.Ihm_exo.joueExoClick;
            window.Ihm_exo.joueExoClick = function() {
                trackLaunchAttempt('Ihm_exo.joueExoClick', 'Lancement d\'exercice via joueExoClick');
                return originalJoueExoClick.call(this);
            };
            console.log('✅ Ihm_exo.joueExoClick intercepté');
        }
        
        // 4. Intercepter les clics sur les boutons d'exercice
        document.addEventListener('click', function(event) {
            const target = event.target;
            if (target.classList && target.classList.contains('numExDiff_1_0')) {
                trackLaunchAttempt('Clic sur numExDiff_1_0', 'Clic direct sur le bouton exercice 1,0');
            }
        });
        
        // 5. Intercepter les clics sur les boutons play
        document.addEventListener('click', function(event) {
            const target = event.target;
            if (target.closest && target.closest('.btnJoueExo')) {
                trackLaunchAttempt('Clic sur btnJoueExo', 'Clic sur un bouton play');
            }
        });
    }
    
    // Surveiller les changements d'état
    function monitorStateChanges() {
        // Surveiller les changements de JoueExo.numExo
        if (window.JoueExo) {
            let lastNumExo = window.JoueExo.numExo;
            let lastNumDiff = window.JoueExo.numDiff;
            
            setInterval(() => {
                if (window.JoueExo.numExo !== lastNumExo || window.JoueExo.numDiff !== lastNumDiff) {
                    trackLaunchAttempt('Changement JoueExo', 
                        `numExo: ${lastNumExo} → ${window.JoueExo.numExo}, numDiff: ${lastNumDiff} → ${window.JoueExo.numDiff}`);
                    lastNumExo = window.JoueExo.numExo;
                    lastNumDiff = window.JoueExo.numDiff;
                }
            }, 100);
        }
        
        // Surveiller les changements de Menu.pageCourante
        if (window.Menu) {
            let lastPage = window.Menu.pageCourante;
            
            setInterval(() => {
                if (window.Menu.pageCourante !== lastPage) {
                    trackLaunchAttempt('Changement Menu.pageCourante', 
                        `${lastPage} → ${window.Menu.pageCourante}`);
                    lastPage = window.Menu.pageCourante;
                }
            }, 100);
        }
    }
    
    // Surveiller les appels à setTimeout/setInterval
    function monitorTimers() {
        const originalSetTimeout = window.setTimeout;
        const originalSetInterval = window.setInterval;
        
        window.setTimeout = function(callback, delay, ...args) {
            if (typeof callback === 'string' && (callback.includes('prepareExo') || callback.includes('playClick'))) {
                trackLaunchAttempt('setTimeout', `Callback: ${callback}, delay: ${delay}`);
            }
            return originalSetTimeout.call(this, callback, delay, ...args);
        };
        
        window.setInterval = function(callback, delay, ...args) {
            if (typeof callback === 'string' && (callback.includes('prepareExo') || callback.includes('playClick'))) {
                trackLaunchAttempt('setInterval', `Callback: ${callback}, delay: ${delay}`);
            }
            return originalSetInterval.call(this, callback, delay, ...args);
        };
        
        console.log('✅ Timers interceptés');
    }
    
    // Fonction d'initialisation
    function init() {
        console.log('🔍 Initialisation du débogage des lancements automatiques...');
        
        // Attendre que les modules soient chargés
        const checkModules = setInterval(() => {
            if (window.Ihm_listeExo && window.Ihm_glob && window.Ihm_exo) {
                clearInterval(checkModules);
                
                interceptCriticalFunctions();
                monitorStateChanges();
                monitorTimers();
                
                console.log('✅ Débogage des lancements automatiques activé');
                
                // Afficher le rapport après 10 secondes
                setTimeout(showLaunchReport, 10000);
            }
        }, 100);
    }
    
    // Exposer les fonctions globalement
    window.debugAutoLaunch = {
        showReport: showLaunchReport,
        clearAttempts: () => {
            launchAttempts = [];
            console.log('🗑️ Tentatives de lancement effacées');
        },
        stopTracking: () => {
            isTracking = false;
            console.log('⏹️ Traçage arrêté');
        },
        startTracking: () => {
            isTracking = true;
            console.log('▶️ Traçage redémarré');
        },
        getAttempts: () => launchAttempts
    };
    
    // Démarrer l'initialisation
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
    console.log('💡 Utilisez debugAutoLaunch.showReport() pour voir le rapport');
    
})(); 