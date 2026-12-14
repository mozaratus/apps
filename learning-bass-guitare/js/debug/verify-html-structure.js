/**
 * Script pour vérifier la structure HTML des exercices
 * Usage: Ajouter ?debug=verify à l'URL pour activer
 */

class VerifyHTMLStructure {
    constructor() {
        this.isActive = false;
    }

    start() {
        if (this.isActive) return;
        
        this.isActive = true;
        console.log('🔍 VerifyHTMLStructure activé');
        
        // Attendre que le DOM soit prêt
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                setTimeout(() => this.verifyStructure(), 1000);
            });
        } else {
            setTimeout(() => this.verifyStructure(), 1000);
        }
    }

    stop() {
        this.isActive = false;
        console.log('🔍 VerifyHTMLStructure désactivé');
    }

    verifyStructure() {
        console.log('🔍 Vérification de la structure HTML...');
        
        // 1. Vérifier le conteneur principal
        const listeExosDiv = document.getElementById('listeExos_div');
        if (!listeExosDiv) {
            console.error('❌ #listeExos_div non trouvé');
            return;
        }
        
        console.log('✅ #listeExos_div trouvé');
        
        // 2. Vérifier le conteneur exo_cadre
        const exoCadre = listeExosDiv.querySelector('.exo_cadre');
        if (!exoCadre) {
            console.error('❌ .exo_cadre non trouvé');
            return;
        }
        
        console.log('✅ .exo_cadre trouvé');
        
        // 3. Vérifier les bossMiniCadre
        const bossMiniCadres = exoCadre.querySelectorAll('.bossMiniCadre');
        console.log(`📊 Nombre de bossMiniCadre dans .exo_cadre: ${bossMiniCadres.length}`);
        
        if (bossMiniCadres.length === 0) {
            console.error('❌ Aucun bossMiniCadre trouvé dans .exo_cadre');
            return;
        }
        
        // 4. Vérifier les bossMiniCadre en dehors de .exo_cadre
        const bossMiniCadresOutside = document.querySelectorAll('.bossMiniCadre');
        const bossMiniCadresOutsideExoCadre = Array.from(bossMiniCadresOutside).filter(el => !exoCadre.contains(el));
        
        console.log(`📊 Nombre de bossMiniCadre en dehors de .exo_cadre: ${bossMiniCadresOutsideExoCadre.length}`);
        
        if (bossMiniCadresOutsideExoCadre.length > 0) {
            console.error('❌ PROBLÈME: Des bossMiniCadre sont en dehors de .exo_cadre');
            bossMiniCadresOutsideExoCadre.forEach((el, index) => {
                console.error(`   - bossMiniCadre ${index + 1} en dehors:`, el);
            });
        } else {
            console.log('✅ Tous les bossMiniCadre sont dans .exo_cadre');
        }
        
        // 5. Vérifier la structure de chaque exercice
        bossMiniCadres.forEach((cadre, index) => {
            console.log(`📊 Exercice ${index + 1}:`);
            
            // Vérifier les éléments enfants
            const exoHeader = cadre.querySelector('.exo-header');
            const sscadreExo = cadre.querySelector('.SScadreExo');
            const exoTodos = cadre.querySelectorAll('.exo_todo');
            
            console.log(`   - exo-header: ${exoHeader ? '✅' : '❌'}`);
            console.log(`   - SScadreExo: ${sscadreExo ? '✅' : '❌'}`);
            console.log(`   - exo_todo: ${exoTodos.length} boutons`);
            
            // Vérifier les attributs data
            exoTodos.forEach((todo, todoIndex) => {
                const numExo = todo.getAttribute('data-numExo');
                const numDiff = todo.getAttribute('data-numDiff');
                console.log(`     - Bouton ${todoIndex + 1}: numExo=${numExo}, numDiff=${numDiff}`);
            });
        });
        
        // 6. Vérifier les titres (h3)
        const titles = exoCadre.querySelectorAll('h3');
        console.log(`📊 Nombre de titres (h3): ${titles.length}`);
        titles.forEach((title, index) => {
            console.log(`   - Titre ${index + 1}: ${title.textContent.trim()}`);
        });
        
        // 7. Résumé final
        const totalExercises = bossMiniCadres.length;
        const totalButtons = document.querySelectorAll('.exo_todo').length;
        
        console.log('📋 Résumé de la structure:');
        console.log(`   - Exercices: ${totalExercises}`);
        console.log(`   - Boutons: ${totalButtons}`);
        console.log(`   - Titres: ${titles.length}`);
        console.log(`   - Structure correcte: ${bossMiniCadresOutsideExoCadre.length === 0 ? '✅' : '❌'}`);
        
        if (bossMiniCadresOutsideExoCadre.length === 0) {
            console.log('🎉 Structure HTML correcte !');
        } else {
            console.error('❌ Structure HTML incorrecte - des exercices sont en dehors du conteneur');
        }
    }

    // Méthode pour afficher la structure HTML
    showHTMLStructure() {
        console.log('📄 Structure HTML complète:');
        
        const listeExosDiv = document.getElementById('listeExos_div');
        if (listeExosDiv) {
            console.log(listeExosDiv.innerHTML);
        }
    }
}

// Créer l'instance globale
window.verifyHTMLStructure = new VerifyHTMLStructure();

// Activer automatiquement si le paramètre debug=verify est présent
if (window.location.search.includes('debug=verify')) {
    window.verifyHTMLStructure.start();
}

// Exposer les fonctions globalement
window.startVerifyHTMLStructure = () => window.verifyHTMLStructure.start();
window.stopVerifyHTMLStructure = () => window.verifyHTMLStructure.stop();
window.showHTMLStructure = () => window.verifyHTMLStructure.showHTMLStructure();

console.log('🔍 VerifyHTMLStructure chargé - Utilisez ?debug=verify pour activer');
