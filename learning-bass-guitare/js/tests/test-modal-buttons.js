/**
 * TEST DES BOUTONS DE LA MODAL
 * ============================
 * 
 * Script pour diagnostiquer les problèmes avec les boutons de la modal de fin d'exercice
 */

class ModalButtonsTest {
    constructor() {
        this.results = {
            modalFound: false,
            buttonsFound: [],
            backToAccueilAvailable: false,
            eventsAttached: false,
            errors: []
        };
    }

    /**
     * Tester l'état des boutons de la modal
     */
    testModalButtons() {
        console.log('🔍 === TEST DES BOUTONS DE LA MODAL ===');
        
        // Test 1: Vérifier que la modal existe
        this.testModalExists();
        
        // Test 2: Vérifier que les boutons existent
        this.testButtonsExist();
        
        // Test 3: Vérifier que backToAccueil est disponible
        this.testBackToAccueil();
        
        // Test 4: Vérifier que les événements sont attachés
        this.testEventsAttached();
        
        // Test 5: Simuler un clic sur le bouton retour
        this.testButtonClick();
        
        // Afficher les résultats
        this.printResults();
        
        return this.results;
    }

    /**
     * Tester l'existence de la modal
     */
    testModalExists() {
        console.log('\n📋 Test 1: Existence de la modal');
        
        const modal = document.querySelector('.modalCadre3Btn_div');
        if (modal) {
            console.log('✅ Modal trouvée');
            console.log('   - Display:', modal.style.display);
            console.log('   - Classes:', modal.className);
            this.results.modalFound = true;
        } else {
            console.log('❌ Modal non trouvée');
            this.results.errors.push('Modal non trouvée');
        }
    }

    /**
     * Tester l'existence des boutons
     */
    testButtonsExist() {
        console.log('\n📋 Test 2: Existence des boutons');
        
        const buttons = [
            { id: 'btn_fermeSeq0', name: 'Retour' },
            { selector: '.modalCadre3Btn_div .btnJoueExo.modal', name: 'Play' },
            { selector: '.modalCadre3Btn_div .btnJoueExo.modal1', name: 'Stop' }
        ];

        buttons.forEach(button => {
            const element = button.id ? 
                document.getElementById(button.id) : 
                document.querySelector(button.selector);
            
            if (element) {
                console.log(`✅ Bouton ${button.name} trouvé`);
                console.log(`   - Classes: ${element.className}`);
                console.log(`   - Style pointer-events: ${element.style.pointerEvents}`);
                console.log(`   - Style cursor: ${element.style.cursor}`);
                this.results.buttonsFound.push(button.name);
            } else {
                console.log(`❌ Bouton ${button.name} non trouvé`);
                this.results.errors.push(`Bouton ${button.name} non trouvé`);
            }
        });
    }

    /**
     * Tester la disponibilité de backToAccueil
     */
    testBackToAccueil() {
        console.log('\n📋 Test 3: Fonction backToAccueil');
        
        if (typeof window.backToAccueil === 'function') {
            console.log('✅ backToAccueil disponible');
            this.results.backToAccueilAvailable = true;
        } else {
            console.log('❌ backToAccueil non disponible');
            console.log('   - typeof window.backToAccueil:', typeof window.backToAccueil);
            this.results.errors.push('backToAccueil non disponible');
        }
    }

    /**
     * Tester que les événements sont attachés
     */
    testEventsAttached() {
        console.log('\n📋 Test 4: Événements attachés');
        
        const btnRetour = document.getElementById('btn_fermeSeq0');
        if (btnRetour) {
            // Vérifier si des événements sont attachés
            const events = btnRetour.onclick;
            if (events) {
                console.log('✅ Événement onclick attaché');
                this.results.eventsAttached = true;
            } else {
                console.log('❌ Aucun événement onclick attaché');
                this.results.errors.push('Événements non attachés');
            }
        } else {
            console.log('❌ Bouton retour non trouvé pour test des événements');
        }
    }

    /**
     * Tester le clic sur le bouton
     */
    testButtonClick() {
        console.log('\n📋 Test 5: Test de clic');
        
        const btnRetour = document.getElementById('btn_fermeSeq0');
        if (btnRetour) {
            console.log('🎯 Simulation d\'un clic sur le bouton retour...');
            
            // Créer un événement de clic
            const clickEvent = new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
                view: window
            });
            
            // Déclencher l'événement
            btnRetour.dispatchEvent(clickEvent);
            
            console.log('✅ Événement de clic déclenché');
        } else {
            console.log('❌ Impossible de tester le clic - bouton non trouvé');
        }
    }

    /**
     * Afficher les résultats
     */
    printResults() {
        console.log('\n📊 === RÉSULTATS DU TEST ===');
        console.log(`✅ Modal trouvée: ${this.results.modalFound ? 'OUI' : 'NON'}`);
        console.log(`✅ Boutons trouvés: ${this.results.buttonsFound.length}/3`);
        console.log(`✅ backToAccueil disponible: ${this.results.backToAccueilAvailable ? 'OUI' : 'NON'}`);
        console.log(`✅ Événements attachés: ${this.results.eventsAttached ? 'OUI' : 'NON'}`);
        console.log(`❌ Erreurs: ${this.results.errors.length}`);

        if (this.results.buttonsFound.length > 0) {
            console.log('\n✅ Boutons trouvés:');
            this.results.buttonsFound.forEach(button => {
                console.log(`   - ${button}`);
            });
        }

        if (this.results.errors.length > 0) {
            console.log('\n❌ Erreurs:');
            this.results.errors.forEach(error => {
                console.log(`   - ${error}`);
            });
        }

        // Recommandations
        console.log('\n💡 Recommandations:');
        if (!this.results.modalFound) {
            console.log('   - Vérifier que la modal est bien dans le HTML');
        }
        if (this.results.buttonsFound.length < 3) {
            console.log('   - Vérifier les sélecteurs CSS des boutons');
        }
        if (!this.results.backToAccueilAvailable) {
            console.log('   - Vérifier que backToAccueil est définie');
        }
        if (!this.results.eventsAttached) {
            console.log('   - Vérifier que attachModal3BtnEvents() est appelée');
        }
    }

    /**
     * Forcer l'attachement des événements
     */
    forceAttachEvents() {
        console.log('\n🔄 Force attachement des événements...');
        
        if (typeof Ihm_glob !== 'undefined' && typeof Ihm_glob.attachModal3BtnEvents === 'function') {
            Ihm_glob.attachModal3BtnEvents();
            console.log('✅ Événements forcés');
        } else {
            console.log('❌ Impossible de forcer les événements');
        }
    }

    /**
     * Afficher la modal pour test
     */
    showModal() {
        console.log('\n🔄 Affichage de la modal pour test...');
        
        const modal = document.querySelector('.modalCadre3Btn_div');
        if (modal) {
            modal.style.display = 'block';
            console.log('✅ Modal affichée');
        } else {
            console.log('❌ Modal non trouvée');
        }
    }

    /**
     * Masquer la modal
     */
    hideModal() {
        console.log('\n🔄 Masquage de la modal...');
        
        const modal = document.querySelector('.modalCadre3Btn_div');
        if (modal) {
            modal.style.display = 'none';
            console.log('✅ Modal masquée');
        } else {
            console.log('❌ Modal non trouvée');
        }
    }
}

// Instance globale
const modalButtonsTest = new ModalButtonsTest();

// Fonctions globales
window.modalButtonsTest = modalButtonsTest;

/**
 * Lancer le test des boutons de la modal
 */
function testModalButtons() {
    return modalButtonsTest.testModalButtons();
}

/**
 * Forcer l'attachement des événements
 */
function forceModalEvents() {
    modalButtonsTest.forceAttachEvents();
}

/**
 * Afficher la modal pour test
 */
function showModalForTest() {
    modalButtonsTest.showModal();
}

/**
 * Masquer la modal
 */
function hideModalForTest() {
    modalButtonsTest.hideModal();
}

console.log('🔍 ModalButtonsTest chargé - Utilisez testModalButtons() pour diagnostiquer');

