/**
 * Script de debug pour identifier les déclencheurs de la fenêtre modal
 * Trace tous les appels qui peuvent afficher la fenêtre modalCadre3Btn_div
 */

console.log('🔍 Initialisation du debug des déclencheurs modal...');

const ModalDebugger = {
    
    // Tracer les appels à checkResult
    traceCheckResult: function() {
        if (window.Ihm_listeExo && window.Ihm_listeExo.checkResult) {
            const originalCheckResult = window.Ihm_listeExo.checkResult;
            window.Ihm_listeExo.checkResult = function() {
                console.log('🔍 checkResult() appelé depuis:', new Error().stack);
                return originalCheckResult.call(this);
            };
        }
    },
    
    // Tracer les appels à modal3Btn_Show
    traceModal3BtnShow: function() {
        if (window.Ihm_glob && window.Ihm_glob.modal3Btn_Show) {
            const originalModal3BtnShow = window.Ihm_glob.modal3Btn_Show;
            window.Ihm_glob.modal3Btn_Show = function() {
                console.log('🔍 modal3Btn_Show() appelé depuis:', new Error().stack);
                return originalModal3BtnShow.call(this);
            };
        }
    },
    
    // Tracer les appels à result_Show
    traceResultShow: function() {
        if (window.Ihm_glob && window.Ihm_glob.result_Show) {
            const originalResultShow = window.Ihm_glob.result_Show;
            window.Ihm_glob.result_Show = function() {
                console.log('🔍 result_Show() appelé depuis:', new Error().stack);
                return originalResultShow.call(this);
            };
        }
    },
    
    // Surveiller les changements de style de la modal
    watchModalStyle: function() {
        const modal = document.querySelector('.modalCadre3Btn_div');
        if (modal) {
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                        const display = modal.style.display;
                        if (display === 'block') {
                            console.log('🔍 Modal affichée (display: block) depuis:', new Error().stack);
                        }
                    }
                });
            });
            
            observer.observe(modal, {
                attributes: true,
                attributeFilter: ['style']
            });
            
            console.log('✅ Surveillance des changements de style de la modal activée');
        }
    },
    
    // Initialiser le debug
    init: function() {
        console.log('🚀 Initialisation du debug des déclencheurs modal...');
        
        // Attendre que les objets soient disponibles
        const checkAndInit = () => {
            if (window.Ihm_glob && window.Ihm_listeExo) {
                this.traceCheckResult();
                this.traceModal3BtnShow();
                this.traceResultShow();
                this.watchModalStyle();
                console.log('✅ Debug des déclencheurs modal activé');
            } else {
                setTimeout(checkAndInit, 100);
            }
        };
        
        checkAndInit();
    }
};

// Initialiser le debug
ModalDebugger.init();

// Exposer pour debug
window.ModalDebugger = ModalDebugger; 