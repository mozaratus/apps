/**
 * Script de débogage pour tracer les affichages répétés de exo_cadre
 * Identifie pourquoi l'application relance l'affichage plusieurs fois au démarrage
 */

(function() {
    'use strict';
    
    console.log('🔍 Script de débogage des affichages exo_cadre chargé');
    
    // Variables de traçage
    let displayAttempts = [];
    let isTracking = true;
    let lastDisplayTime = 0;
    
    // Fonction pour tracer les tentatives d'affichage
    function trackDisplayAttempt(source, details = '') {
        if (!isTracking) return;
        
        const now = Date.now();
        const timeSinceLastDisplay = now - lastDisplayTime;
        lastDisplayTime = now;
        
        const attempt = {
            timestamp: new Date().toISOString(),
            source: source,
            details: details,
            stack: new Error().stack,
            timeSinceLastDisplay: timeSinceLastDisplay,
            pageCourante: window.Menu ? window.Menu.pageCourante : 'N/A',
            url: window.location.href
        };
        
        displayAttempts.push(attempt);
        
        // Afficher un avertissement si c'est trop fréquent
        if (timeSinceLastDisplay < 1000) {
            console.warn(`🚨 AFFICHAGE RÉPÉTÉ DÉTECTÉ depuis ${source} (${timeSinceLastDisplay}ms après le précédent):`, attempt);
        } else {
            console.log(`📺 Affichage depuis ${source}:`, attempt);
        }
    }
    
    // Fonction pour afficher le rapport
    function showDisplayReport() {
        console.log('\n📊 === RAPPORT DES AFFICHAGES EXO_CADRE ===');
        console.log(`📅 Date: ${new Date().toLocaleString()}`);
        console.log(`🔢 Nombre total d'affichages: ${displayAttempts.length}`);
        
        if (displayAttempts.length === 0) {
            console.log('✅ Aucun affichage détecté');
            return;
        }
        
        // Grouper par source
        const bySource = {};
        displayAttempts.forEach(attempt => {
            if (!bySource[attempt.source]) {
                bySource[attempt.source] = [];
            }
            bySource[attempt.source].push(attempt);
        });
        
        console.log('\n📋 Affichages par source:');
        Object.entries(bySource).forEach(([source, attempts]) => {
            console.log(`\n🔸 ${source}: ${attempts.length} affichage(s)`);
            attempts.forEach((attempt, index) => {
                console.log(`   ${index + 1}. ${attempt.timestamp} - ${attempt.details} (${attempt.timeSinceLastDisplay}ms)`);
            });
        });
        
        // Identifier les affichages répétés
        const repeated = displayAttempts.filter(attempt => attempt.timeSinceLastDisplay < 1000);
        
        if (repeated.length > 0) {
            console.log('\n🚨 AFFICHAGES RÉPÉTÉS (moins de 1 seconde d\'intervalle):');
            repeated.forEach(attempt => {
                console.log(`\n❌ Source: ${attempt.source}`);
                console.log(`   Détails: ${attempt.details}`);
                console.log(`   Intervalle: ${attempt.timeSinceLastDisplay}ms`);
                console.log(`   Stack: ${attempt.stack.split('\n').slice(1, 4).join('\n')}`);
            });
        }
        
        // Analyser les patterns
        console.log('\n📈 Analyse des patterns:');
        const intervals = displayAttempts.map(attempt => attempt.timeSinceLastDisplay).slice(1);
        if (intervals.length > 0) {
            const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
            const minInterval = Math.min(...intervals);
            const maxInterval = Math.max(...intervals);
            
            console.log(`   Intervalle moyen: ${avgInterval.toFixed(0)}ms`);
            console.log(`   Intervalle min: ${minInterval}ms`);
            console.log(`   Intervalle max: ${maxInterval}ms`);
        }
    }
    
    // Intercepter les fonctions critiques d'affichage
    function interceptDisplayFunctions() {
        // 1. Intercepter Ihm_listeExo.affDiv
        if (window.Ihm_listeExo && window.Ihm_listeExo.affDiv) {
            const originalAffDiv = window.Ihm_listeExo.affDiv;
            window.Ihm_listeExo.affDiv = function() {
                trackDisplayAttempt('Ihm_listeExo.affDiv', 'Affichage de la liste des exercices');
                return originalAffDiv.call(this);
            };
            console.log('✅ Ihm_listeExo.affDiv intercepté');
        }
        
        // 2. Intercepter Ihm_listeExo.prepareExo
        if (window.Ihm_listeExo && window.Ihm_listeExo.prepareExo) {
            const originalPrepareExo = window.Ihm_listeExo.prepareExo;
            window.Ihm_listeExo.prepareExo = function(numExo, diff) {
                trackDisplayAttempt('Ihm_listeExo.prepareExo', `Préparation exercice ${numExo},${diff}`);
                return originalPrepareExo.call(this, numExo, diff);
            };
            console.log('✅ Ihm_listeExo.prepareExo intercepté');
        }
        
        // 3. Intercepter Menu.cacheSequenceur et Menu.cacheExoArpege
        if (window.Menu) {
            if (window.Menu.cacheSequenceur) {
                const originalCacheSequenceur = window.Menu.cacheSequenceur;
                window.Menu.cacheSequenceur = function() {
                    trackDisplayAttempt('Menu.cacheSequenceur', 'Cache du séquenceur');
                    return originalCacheSequenceur.call(this);
                };
                console.log('✅ Menu.cacheSequenceur intercepté');
            }
            
            if (window.Menu.cacheExoArpege) {
                const originalCacheExoArpege = window.Menu.cacheExoArpege;
                window.Menu.cacheExoArpege = function() {
                    trackDisplayAttempt('Menu.cacheExoArpege', 'Cache de l\'exercice arpège');
                    return originalCacheExoArpege.call(this);
                };
                console.log('✅ Menu.cacheExoArpege intercepté');
            }
        }
        
        // 4. Intercepter les changements de page
        if (window.Menu && window.Menu.pageCourante) {
            let lastPage = window.Menu.pageCourante;
            
            setInterval(() => {
                if (window.Menu.pageCourante !== lastPage) {
                    trackDisplayAttempt('Changement Menu.pageCourante', 
                        `${lastPage} → ${window.Menu.pageCourante}`);
                    lastPage = window.Menu.pageCourante;
                }
            }, 100);
        }
        
        // 5. Intercepter les clics sur les boutons de navigation
        document.addEventListener('click', function(event) {
            const target = event.target;
            
            // Boutons de navigation
            if (target.closest && target.closest('[data-qui]')) {
                const dataQui = target.closest('[data-qui]').getAttribute('data-qui');
                trackDisplayAttempt('Clic navigation', `Navigation vers ${dataQui}`);
            }
            
            // Boutons d'exercice
            if (target.classList && target.classList.contains('numExDiff')) {
                trackDisplayAttempt('Clic exercice', `Clic sur ${target.className}`);
            }
            
            // Boutons de fermeture
            if (target.closest && target.closest('.btn_fermeSeq')) {
                trackDisplayAttempt('Clic fermeture', 'Clic sur bouton fermeture');
            }
        });
    }
    
    // Surveiller les changements de visibilité des sections
    function monitorSectionVisibility() {
        const sections = ['exoArpege_sec', 'seq_sec', 'listeExos_div'];
        
        sections.forEach(sectionId => {
            const section = document.getElementById(sectionId);
            if (section) {
                let lastDisplay = section.style.display;
                
                setInterval(() => {
                    const currentDisplay = section.style.display;
                    if (currentDisplay !== lastDisplay) {
                        trackDisplayAttempt(`Changement visibilité ${sectionId}`, 
                            `${lastDisplay} → ${currentDisplay}`);
                        lastDisplay = currentDisplay;
                    }
                }, 100);
            }
        });
    }
    
    // Surveiller les appels à setTimeout/setInterval pour les affichages
    function monitorDisplayTimers() {
        const originalSetTimeout = window.setTimeout;
        const originalSetInterval = window.setInterval;
        
        window.setTimeout = function(callback, delay, ...args) {
            if (typeof callback === 'string' && (
                callback.includes('affDiv') || 
                callback.includes('prepareExo') || 
                callback.includes('cacheSequenceur') ||
                callback.includes('cacheExoArpege')
            )) {
                trackDisplayAttempt('setTimeout', `Callback: ${callback}, delay: ${delay}`);
            }
            return originalSetTimeout.call(this, callback, delay, ...args);
        };
        
        window.setInterval = function(callback, delay, ...args) {
            if (typeof callback === 'string' && (
                callback.includes('affDiv') || 
                callback.includes('prepareExo') || 
                callback.includes('cacheSequenceur') ||
                callback.includes('cacheExoArpege')
            )) {
                trackDisplayAttempt('setInterval', `Callback: ${callback}, delay: ${delay}`);
            }
            return originalSetInterval.call(this, callback, delay, ...args);
        };
        
        console.log('✅ Timers d\'affichage interceptés');
    }
    
    // Fonction d'initialisation
    function init() {
        console.log('🔍 Initialisation du débogage des affichages exo_cadre...');
        
        // Attendre que les modules soient chargés
        const checkModules = setInterval(() => {
            if (window.Ihm_listeExo && window.Menu) {
                clearInterval(checkModules);
                
                interceptDisplayFunctions();
                monitorSectionVisibility();
                monitorDisplayTimers();
                
                console.log('✅ Débogage des affichages exo_cadre activé');
                
                // Afficher le rapport après 15 secondes
                setTimeout(showDisplayReport, 15000);
            }
        }, 100);
    }
    
    // Exposer les fonctions globalement
    window.debugExoCadre = {
        showReport: showDisplayReport,
        clearAttempts: () => {
            displayAttempts = [];
            console.log('🗑️ Tentatives d\'affichage effacées');
        },
        stopTracking: () => {
            isTracking = false;
            console.log('⏹️ Traçage arrêté');
        },
        startTracking: () => {
            isTracking = true;
            console.log('▶️ Traçage redémarré');
        },
        getAttempts: () => displayAttempts
    };
    
    // Démarrer l'initialisation
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
    console.log('💡 Utilisez debugExoCadre.showReport() pour voir le rapport');
    
})(); 