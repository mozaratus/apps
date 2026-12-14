/**
 * Script pour corriger la mise en page des exercices
 * Usage: Ajouter ?debug=layout à l'URL pour activer
 */

class FixExerciseLayout {
    constructor() {
        this.isActive = false;
    }

    start() {
        if (this.isActive) return;
        
        this.isActive = true;
        console.log('🎨 FixExerciseLayout activé');
        
        // Attendre que le DOM soit prêt
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                setTimeout(() => this.fixLayout(), 1000);
            });
        } else {
            setTimeout(() => this.fixLayout(), 1000);
        }
    }

    stop() {
        this.isActive = false;
        console.log('🎨 FixExerciseLayout désactivé');
    }

    fixLayout() {
        console.log('🎨 Correction de la mise en page des exercices...');
        
        // 1. Vérifier si l'élément existe
        const exoCadre = document.querySelector('.exo_cadre');
        if (!exoCadre) {
            console.error('❌ .exo_cadre non trouvé');
            return;
        }
        
        console.log('✅ .exo_cadre trouvé');
        
        // 2. Analyser la structure actuelle
        const bossMiniCadres = exoCadre.querySelectorAll('.bossMiniCadre');
        console.log(`📊 Nombre de bossMiniCadre trouvés: ${bossMiniCadres.length}`);
        
        // 3. Corriger le CSS du conteneur principal
        this.fixContainerCSS();
        
        // 4. Corriger le CSS des exercices individuels
        this.fixExerciseCSS();
        
        // 5. Vérifier le résultat
        this.verifyLayout();
    }

    fixContainerCSS() {
        console.log('🎨 Correction du CSS du conteneur...');
        
        // Corriger le CSS de .exo_cadre
        const exoCadre = document.querySelector('.exo_cadre');
        if (exoCadre) {
            // Remplacer les styles problématiques
            exoCadre.style.width = 'auto';
            exoCadre.style.maxWidth = '100%';
            exoCadre.style.height = 'auto';
            exoCadre.style.overflow = 'visible';
            exoCadre.style.display = 'flex';
            exoCadre.style.flexDirection = 'column';
            exoCadre.style.gap = '20px';
            exoCadre.style.alignItems = 'center';
            
            console.log('✅ CSS du conteneur .exo_cadre corrigé');
        }
        
        // Corriger le CSS de #listeExos_div
        const listeExosDiv = document.getElementById('listeExos_div');
        if (listeExosDiv) {
            listeExosDiv.style.display = 'flex';
            listeExosDiv.style.flexDirection = 'column';
            listeExosDiv.style.alignItems = 'center';
            listeExosDiv.style.justifyContent = 'flex-start';
            listeExosDiv.style.overflowY = 'auto';
            listeExosDiv.style.overflowX = 'hidden';
            
            console.log('✅ CSS de #listeExos_div corrigé');
        }
    }

    fixExerciseCSS() {
        console.log('🎨 Correction du CSS des exercices...');
        
        const bossMiniCadres = document.querySelectorAll('.bossMiniCadre');
        bossMiniCadres.forEach((cadre, index) => {
            // Corriger la largeur et la disposition
            cadre.style.width = '100%';
            cadre.style.maxWidth = '800px';
            cadre.style.minWidth = '600px';
            cadre.style.margin = '10px 0';
            cadre.style.flexShrink = '0';
            
            // S'assurer que le contenu horizontal fonctionne
            const sscadreExo = cadre.querySelector('.SScadreExo');
            if (sscadreExo) {
                sscadreExo.style.display = 'flex';
                sscadreExo.style.flexDirection = 'row';
                sscadreExo.style.gap = '10px';
                sscadreExo.style.alignItems = 'center';
                sscadreExo.style.justifyContent = 'flex-start';
                sscadreExo.style.overflowX = 'auto';
                sscadreExo.style.overflowY = 'hidden';
            }
            
            console.log(`✅ CSS de bossMiniCadre ${index + 1} corrigé`);
        });
    }

    verifyLayout() {
        console.log('🔍 Vérification de la mise en page...');
        
        const exoCadre = document.querySelector('.exo_cadre');
        const bossMiniCadres = document.querySelectorAll('.bossMiniCadre');
        
        if (exoCadre) {
            const computedStyle = window.getComputedStyle(exoCadre);
            console.log('📊 État final de .exo_cadre:');
            console.log('   - width:', computedStyle.width);
            console.log('   - height:', computedStyle.height);
            console.log('   - display:', computedStyle.display);
            console.log('   - flex-direction:', computedStyle.flexDirection);
        }
        
        console.log(`📊 Nombre d'exercices visibles: ${bossMiniCadres.length}`);
        
        bossMiniCadres.forEach((cadre, index) => {
            const computedStyle = window.getComputedStyle(cadre);
            const isVisible = computedStyle.display !== 'none' && 
                             computedStyle.visibility !== 'hidden' && 
                             computedStyle.opacity !== '0';
            
            console.log(`   - Exercice ${index + 1}: ${isVisible ? '✅ Visible' : '❌ Invisible'}`);
        });
        
        console.log('✅ Vérification terminée');
    }

    // Méthode pour diagnostiquer l'état actuel
    diagnose() {
        console.log('🔍 Diagnostic de la mise en page...');
        
        const elements = {
            'listeExos_div': document.getElementById('listeExos_div'),
            'exo_cadre': document.querySelector('.exo_cadre'),
            'bossMiniCadre': document.querySelectorAll('.bossMiniCadre')
        };
        
        Object.entries(elements).forEach(([name, element]) => {
            if (element) {
                if (element.length !== undefined) {
                    console.log(`📊 ${name}: ${element.length} éléments trouvés`);
                } else {
                    const style = window.getComputedStyle(element);
                    console.log(`📊 ${name}:`);
                    console.log(`   - display: ${style.display}`);
                    console.log(`   - width: ${style.width}`);
                    console.log(`   - height: ${style.height}`);
                    console.log(`   - overflow: ${style.overflow}`);
                }
            } else {
                console.log(`❌ ${name}: Élément non trouvé`);
            }
        });
    }
}

// Créer l'instance globale
window.fixExerciseLayout = new FixExerciseLayout();

// Activer automatiquement si le paramètre debug=layout est présent
if (window.location.search.includes('debug=layout')) {
    window.fixExerciseLayout.start();
}

// Exposer les fonctions globalement
window.startFixExerciseLayout = () => window.fixExerciseLayout.start();
window.stopFixExerciseLayout = () => window.fixExerciseLayout.stop();
window.diagnoseExerciseLayout = () => window.fixExerciseLayout.diagnose();

console.log('🎨 FixExerciseLayout chargé - Utilisez ?debug=layout pour activer');
