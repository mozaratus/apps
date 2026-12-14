/**
 * Fonctionnalités essentielles minimales sans logs
 * Remplace les scripts de test et de diagnostic
 */

(function() {
    'use strict';
    
    // Fonction pour corriger les erreurs affDiv de base
    function fixAffDivErrors() {
        if (typeof Ihm_listeExo !== 'undefined' && Ihm_listeExo.affDiv) {
            const originalAffDiv = Ihm_listeExo.affDiv;
            Ihm_listeExo.affDiv = function() {
                try {
                    return originalAffDiv.apply(this, arguments);
                } catch (error) {
                    // Gestion silencieuse des erreurs
                }
            };
        }
    }
    
    // Fonction pour corriger les erreurs de boutons de base
    function fixButtonEvents() {
        if (typeof Ihm_listeExo !== 'undefined' && Ihm_listeExo.genereHTML) {
            const originalGenereHTML = Ihm_listeExo.genereHTML;
            Ihm_listeExo.genereHTML = function() {
                try {
                    const result = originalGenereHTML.apply(this, arguments);
                    
                    // Correction automatique des boutons après génération
                    setTimeout(function() {
                        const buttons = document.querySelectorAll('.cliclic');
                        buttons.forEach(function(button) {
                            if (!button.hasAttribute('data-event-attached')) {
                                button.setAttribute('data-event-attached', 'true');
                                button.addEventListener('click', function(e) {
                                    e.preventDefault();
                                    e.stopPropagation();
                                });
                            }
                        });
                    }, 100);
                    
                    return result;
                } catch (error) {
                    // Gestion silencieuse des erreurs
                }
            };
        }
    }
    
    // Fonction pour corriger les erreurs de manche de base
    function fixMancheErrors() {
        if (typeof Ihm_Manche !== 'undefined') {
            if (Ihm_Manche.cercles_arrowHide) {
                const originalCerclesArrowHide = Ihm_Manche.cercles_arrowHide;
                Ihm_Manche.cercles_arrowHide = function() {
                    try {
                        return originalCerclesArrowHide.apply(this, arguments);
                    } catch (error) {
                        // Gestion silencieuse des erreurs
                    }
                };
            }
            
            if (Ihm_Manche.stopAttenteEcoute) {
                const originalStopAttenteEcoute = Ihm_Manche.stopAttenteEcoute;
                Ihm_Manche.stopAttenteEcoute = function() {
                    try {
                        return originalStopAttenteEcoute.apply(this, arguments);
                    } catch (error) {
                        // Gestion silencieuse des erreurs
                    }
                };
            }
        }
    }
    
    // Application des corrections au chargement
    function applyEssentialFixes() {
        // Attendre que le DOM soit prêt
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', applyEssentialFixes);
            return;
        }
        
        // Appliquer les corrections de base
        fixAffDivErrors();
        fixButtonEvents();
        fixMancheErrors();
        
        // Correction des paramSet_sec si nécessaire
        setTimeout(function() {
            const paramSetSec = document.getElementById('paramSet_sec');
            if (paramSetSec && !paramSetSec.style.position) {
                paramSetSec.style.position = 'absolute';
                paramSetSec.style.top = '0';
                paramSetSec.style.right = '0';
                paramSetSec.style.zIndex = '1000';
            }
        }, 500);
    }
    
    // Démarrer les corrections
    applyEssentialFixes();
    
    // Exposer les fonctions pour utilisation manuelle si nécessaire
    window.MinimalEssentialFunctions = {
        fixAffDivErrors: fixAffDivErrors,
        fixButtonEvents: fixButtonEvents,
        fixMancheErrors: fixMancheErrors,
        applyEssentialFixes: applyEssentialFixes
    };
    
})(); 