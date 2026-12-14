/**
 * EXEMPLES D'UTILISATION D'IMAGEMANAGER
 * ====================================
 * 
 * Ce fichier montre comment utiliser ImageManager dans différentes parties de l'application
 */

// Exemple 1: Utilisation simple
function exempleUtilisationSimple() {
    console.log('🎯 Exemple 1: Utilisation simple');
    
    // Obtenir le chemin d'une image
    const cheminBasse4 = ImageManager.getImagePath('instruments', 'bass4');
    console.log('Chemin basse 4:', cheminBasse4);
    
    // Obtenir toutes les informations d'une image
    const infoGuitar = ImageManager.getImage('icons', 'guitar');
    console.log('Info guitare:', infoGuitar);
    
    // Vérifier si une image existe
    const existe = ImageManager.hasImage('instruments', 'bass4');
    console.log('Basse 4 existe:', existe);
}

// Exemple 2: Créer des éléments HTML
function exempleCreationHTML() {
    console.log('🎯 Exemple 2: Création d\'éléments HTML');
    
    // Créer le HTML d'une image
    const htmlBasse5 = ImageManager.createImageHTML('instruments', 'bass5', {
        width: 80,
        height: 80,
        className: 'instrument-img'
    });
    console.log('HTML basse 5:', htmlBasse5);
    
    // Créer un élément DOM
    const imgElement = ImageManager.createImageElement('icons', 'play', {
        width: 25,
        height: 25,
        className: 'play-button'
    });
    console.log('Élément DOM créé:', imgElement);
}

// Exemple 3: Utilisation dans une interface
function exempleInterface() {
    console.log('🎯 Exemple 3: Utilisation dans une interface');
    
    // Créer une liste d'instruments
    const instruments = ['bass4', 'bass5', 'bass6'];
    const container = document.createElement('div');
    container.className = 'instruments-list';
    
    instruments.forEach(instrument => {
        const div = document.createElement('div');
        div.className = 'instrument-item';
        
        // Utiliser ImageManager pour créer l'image
        const img = ImageManager.createImageElement('instruments', instrument, {
            width: 60,
            height: 60
        });
        
        div.appendChild(img);
        container.appendChild(div);
    });
    
    console.log('Interface créée:', container);
    return container;
}

// Exemple 4: Gestion des erreurs
function exempleGestionErreurs() {
    console.log('🎯 Exemple 4: Gestion des erreurs');
    
    // Essayer d'accéder à une image qui n'existe pas
    const imageInexistante = ImageManager.getImage('instruments', 'piano');
    console.log('Image inexistante (fallback):', imageInexistante);
    
    // Vérifier l'existence avant utilisation
    if (ImageManager.hasImage('instruments', 'bass4')) {
        console.log('Basse 4 disponible');
    } else {
        console.log('Basse 4 non disponible');
    }
}

// Exemple 5: Ajout d'images dynamiques
function exempleAjoutDynamique() {
    console.log('🎯 Exemple 5: Ajout d\'images dynamiques');
    
    // Ajouter une nouvelle image
    ImageManager.addImage('instruments', 'ukulele', {
        path: 'img/accueil/ukulele.png',
        alt: 'Ukulélé',
        title: 'Ukulélé'
    });
    
    // Vérifier qu'elle a été ajoutée
    const ukulele = ImageManager.getImage('instruments', 'ukulele');
    console.log('Ukulélé ajouté:', ukulele);
    
    // Supprimer l'image
    ImageManager.removeImage('instruments', 'ukulele');
    console.log('Ukulélé supprimé');
}

// Exemple 6: Préchargement d'images
async function exemplePrechargement() {
    console.log('🎯 Exemple 6: Préchargement d\'images');
    
    try {
        // Précharger toutes les images d'instruments
        const resultats = await ImageManager.preloadCategory('instruments');
        console.log('Résultats préchargement instruments:', resultats);
        
        // Précharger toutes les images
        const tousResultats = await ImageManager.preloadAllImages();
        console.log('Résultats préchargement total:', tousResultats);
        
    } catch (error) {
        console.error('Erreur préchargement:', error);
    }
}

// Exemple 7: Utilisation dans une fonction de rendu
function exempleRenduDynamique() {
    console.log('🎯 Exemple 7: Rendu dynamique');
    
    // Fonction qui rend une interface d'instruments
    function renderInstrumentsInterface() {
        const instruments = ImageManager.getCategoryImages('instruments');
        let html = '<div class="instruments-grid">';
        
        Object.entries(instruments).forEach(([name, info]) => {
            html += `
                <div class="instrument-card" data-instrument="${name}">
                    ${ImageManager.createImageHTML('instruments', name, {
                        width: 80,
                        height: 80,
                        className: 'instrument-img'
                    })}
                    <span>${info.title}</span>
                </div>
            `;
        });
        
        html += '</div>';
        return html;
    }
    
    const interfaceHTML = renderInstrumentsInterface();
    console.log('Interface HTML générée:', interfaceHTML);
    return interfaceHTML;
}

// Exemple 8: Migration depuis l'ancien système
function exempleMigration() {
    console.log('🎯 Exemple 8: Migration depuis l\'ancien système');
    
    // Ancien code
    const ancienCode = `
        <img src="img/accueil/Basse4Cordes.png" alt="Basse 4 Cordes" />
        <img src="img/icone/guitar.svg" alt="Guitare" />
        <img src="img/icone/backArrow.svg" alt="Retour" />
    `;
    
    // Nouveau code avec ImageManager
    const nouveauCode = `
        ${ImageManager.createImageHTML('instruments', 'bass4')}
        ${ImageManager.createImageHTML('icons', 'guitar')}
        ${ImageManager.createImageHTML('icons', 'backArrow')}
    `;
    
    console.log('Ancien code:', ancienCode);
    console.log('Nouveau code:', nouveauCode);
}

// Fonction pour exécuter tous les exemples
function executerTousLesExemples() {
    console.log('🚀 Démarrage des exemples ImageManager');
    
    exempleUtilisationSimple();
    exempleCreationHTML();
    exempleInterface();
    exempleGestionErreurs();
    exempleAjoutDynamique();
    exemplePrechargement();
    exempleRenduDynamique();
    exempleMigration();
    
    console.log('✅ Tous les exemples terminés');
}

// Exporter les fonctions pour utilisation
window.ImageManagerExamples = {
    executerTousLesExemples,
    exempleUtilisationSimple,
    exempleCreationHTML,
    exempleInterface,
    exempleGestionErreurs,
    exempleAjoutDynamique,
    exemplePrechargement,
    exempleRenduDynamique,
    exempleMigration
};

console.log('📚 Exemples ImageManager chargés'); 