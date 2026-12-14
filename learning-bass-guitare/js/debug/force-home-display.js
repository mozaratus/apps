/**
 * Script pour forcer l'affichage de la page d'accueil
 * Usage: Ajouter ?debug=home à l'URL pour activer
 */

class ForceHomeDisplay {
    constructor() {
        this.isActive = false;
        this.attempts = 0;
        this.maxAttempts = 10;
    }

    start() {
        if (this.isActive) return;
        
        this.isActive = true;
        console.log('🏠 ForceHomeDisplay activé');
        
        // Essayer immédiatement
        this.forceDisplay();
        
        // Essayer plusieurs fois avec des délais
        this.attempts = 0;
        this.retryDisplay();
    }

    stop() {
        this.isActive = false;
        console.log('🏠 ForceHomeDisplay désactivé');
    }

    forceDisplay() {
        console.log('🏠 Tentative de forçage de l\'affichage de la page d\'accueil...');
        
        // 1. Vérifier si l'élément existe
        const listeExosDiv = document.querySelector('#listeExos_div');
        if (!listeExosDiv) {
            console.error('❌ #listeExos_div non trouvé');
            return false;
        }
        
        console.log('✅ #listeExos_div trouvé');
        
        // 2. Forcer l'affichage
        listeExosDiv.style.display = 'flex';
        listeExosDiv.style.left = '0px';
        listeExosDiv.style.visibility = 'visible';
        listeExosDiv.style.opacity = '1';
        listeExosDiv.style.zIndex = '5000';
        
        console.log('✅ Styles appliqués à #listeExos_div');
        
        // 3. Appeler affDiv si disponible
        if (typeof Ihm_listeExo !== 'undefined' && typeof Ihm_listeExo.affDiv === 'function') {
            console.log('✅ Appel de Ihm_listeExo.affDiv()');
            Ihm_listeExo.affDiv();
        } else {
            console.warn('⚠️ Ihm_listeExo.affDiv non disponible');
        }
        
        // 4. Vérifier l'état final
        const computedStyle = window.getComputedStyle(listeExosDiv);
        console.log('📊 État final de #listeExos_div:');
        console.log('   - display:', computedStyle.display);
        console.log('   - left:', computedStyle.left);
        console.log('   - visibility:', computedStyle.visibility);
        console.log('   - opacity:', computedStyle.opacity);
        console.log('   - z-index:', computedStyle.zIndex);
        
        // 5. Vérifier si c'est visible
        const isVisible = computedStyle.display !== 'none' && 
                         computedStyle.visibility !== 'hidden' && 
                         computedStyle.opacity !== '0';
        
        if (isVisible) {
            console.log('✅ Page d\'accueil maintenant visible');
            return true;
        } else {
            console.error('❌ Page d\'accueil toujours invisible');
            return false;
        }
    }

    retryDisplay() {
        if (!this.isActive || this.attempts >= this.maxAttempts) {
            if (this.attempts >= this.maxAttempts) {
                console.error(`❌ Nombre maximum de tentatives atteint (${this.maxAttempts})`);
            }
            return;
        }
        
        this.attempts++;
        console.log(`🔄 Tentative ${this.attempts}/${this.maxAttempts}...`);
        
        setTimeout(() => {
            const success = this.forceDisplay();
            if (!success) {
                this.retryDisplay();
            }
        }, 500 * this.attempts); // Délai croissant
    }

    // Méthode pour diagnostiquer l'état de la page
    diagnose() {
        console.log('🔍 Diagnostic de la page d\'accueil...');
        
        // Vérifier les éléments clés
        const elements = {
            'listeExos_div': document.querySelector('#listeExos_div'),
            'listeExosMasque_div': document.querySelector('#listeExosMasque_div'),
            'splashScreen_div': document.querySelector('#splashScreen_div'),
            'main': document.querySelector('#main')
        };
        
        Object.entries(elements).forEach(([name, element]) => {
            if (element) {
                const style = window.getComputedStyle(element);
                console.log(`📊 ${name}:`);
                console.log(`   - display: ${style.display}`);
                console.log(`   - visibility: ${style.visibility}`);
                console.log(`   - opacity: ${style.opacity}`);
                console.log(`   - z-index: ${style.zIndex}`);
                console.log(`   - position: ${style.position}`);
                console.log(`   - left: ${style.left}`);
                console.log(`   - top: ${style.top}`);
            } else {
                console.log(`❌ ${name}: Élément non trouvé`);
            }
        });
        
        // Vérifier les fonctions
        const functions = {
            'Ihm_listeExo.affDiv': typeof Ihm_listeExo !== 'undefined' && typeof Ihm_listeExo.affDiv === 'function',
            'window.backToAccueil': typeof window.backToAccueil === 'function',
            'Menu.pageCourante': typeof Menu !== 'undefined' && Menu.pageCourante
        };
        
        Object.entries(functions).forEach(([name, available]) => {
            console.log(`🔧 ${name}: ${available ? '✅' : '❌'}`);
        });
    }
}

// Créer l'instance globale
window.forceHomeDisplay = new ForceHomeDisplay();

// Activer automatiquement si le paramètre debug=home est présent
if (window.location.search.includes('debug=home')) {
    // Attendre que la page soit chargée
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(() => window.forceHomeDisplay.start(), 1000);
        });
    } else {
        setTimeout(() => window.forceHomeDisplay.start(), 1000);
    }
}

// Exposer les fonctions globalement
window.startForceHomeDisplay = () => window.forceHomeDisplay.start();
window.stopForceHomeDisplay = () => window.forceHomeDisplay.stop();
window.diagnoseHomeDisplay = () => window.forceHomeDisplay.diagnose();

console.log('🏠 ForceHomeDisplay chargé - Utilisez ?debug=home pour activer');
