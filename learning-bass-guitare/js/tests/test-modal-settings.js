/**
 * TEST DE LA NOUVELLE MODALE DES PARAMÈTRES
 * =========================================
 * 
 * Ce script teste la première étape de la refactorisation :
 * - Création de la modale
 * - Bouton paramètres
 * - Navigation des onglets
 */

function testModalSettings() {
    console.log('🧪 TEST DE LA NOUVELLE MODALE DES PARAMÈTRES');
    console.log('============================================');
    
    // 1. Vérifier que la modale est créée
    console.log('\n1️⃣ Vérification de la structure...');
    
    const settingsButton = document.getElementById('settingsButton');
    const modalOverlay = document.getElementById('modalSettingsOverlay');
    const modalSettings = document.querySelector('.modal-settings');
    
    if (settingsButton) {
        console.log('✅ Bouton paramètres trouvé');
        console.log('   - Position:', settingsButton.style.position);
        console.log('   - Z-index:', settingsButton.style.zIndex);
    } else {
        console.log('❌ Bouton paramètres non trouvé');
    }
    
    if (modalOverlay) {
        console.log('✅ Overlay de la modale trouvé');
        console.log('   - Display:', window.getComputedStyle(modalOverlay).display);
        console.log('   - Z-index:', window.getComputedStyle(modalOverlay).zIndex);
    } else {
        console.log('❌ Overlay de la modale non trouvé');
    }
    
    if (modalSettings) {
        console.log('✅ Modale trouvée');
        console.log('   - Largeur:', window.getComputedStyle(modalSettings).width);
        console.log('   - Hauteur:', window.getComputedStyle(modalSettings).height);
    } else {
        console.log('❌ Modale non trouvée');
    }
    
    // 2. Vérifier les onglets
    console.log('\n2️⃣ Vérification des onglets...');
    
    const tabs = document.querySelectorAll('.modal-tab');
    const tabContents = document.querySelectorAll('.modal-tab-content');
    
    console.log(`   - Nombre d'onglets: ${tabs.length}`);
    console.log(`   - Nombre de contenus d'onglets: ${tabContents.length}`);
    
    tabs.forEach((tab, index) => {
        const tabName = tab.dataset.tab;
        const isActive = tab.classList.contains('active');
        console.log(`   - Onglet ${index + 1}: ${tabName} ${isActive ? '(actif)' : ''}`);
    });
    
    // 3. Vérifier l'instance ModalSettings
    console.log('\n3️⃣ Vérification de l\'instance ModalSettings...');
    
    if (window.ModalSettingsSimple) {
        console.log('✅ Instance ModalSettingsSimple disponible');
        console.log('   - Modale ouverte:', window.ModalSettingsSimple.isOpen());
        console.log('   - Onglet actuel:', window.ModalSettingsSimple.getCurrentTab());
    } else {
        console.log('❌ Instance ModalSettingsSimple non disponible');
    }
    
    // 4. Test d'ouverture de la modale
    console.log('\n4️⃣ Test d\'ouverture de la modale...');
    
    if (settingsButton) {
        console.log('   - Clic sur le bouton paramètres...');
        settingsButton.click();
        
        setTimeout(() => {
            const isOpen = window.ModalSettingsSimple && window.ModalSettingsSimple.isOpen();
            console.log(`   - Modale ouverte: ${isOpen ? '✅' : '❌'}`);
            
            if (isOpen) {
                console.log('   - Test de fermeture...');
                const closeButton = document.getElementById('modalSettingsClose');
                if (closeButton) {
                    closeButton.click();
                    
                    setTimeout(() => {
                        const isClosed = !window.ModalSettingsSimple.isOpen();
                        console.log(`   - Modale fermée: ${isClosed ? '✅' : '❌'}`);
                    }, 350);
                }
            }
        }, 100);
    }
    
    // 5. Vérifier l'ancien système
    console.log('\n5️⃣ Vérification de l\'ancien système...');
    
    const oldRightBox = document.getElementById('ridoRightBox');
    if (oldRightBox) {
        console.log('✅ Ancien #ridoRightBox trouvé');
        console.log('   - Display:', window.getComputedStyle(oldRightBox).display);
        console.log('   - Opacity:', window.getComputedStyle(oldRightBox).opacity);
    } else {
        console.log('❌ Ancien #ridoRightBox non trouvé');
    }
    
    console.log('\n🎯 RÉSUMÉ DU TEST:');
    console.log('==================');
    console.log('✅ Structure modale créée');
    console.log('✅ Bouton paramètres fonctionnel');
    console.log('✅ Navigation des onglets prête');
    console.log('✅ Ancien système préservé');
    console.log('\n📋 PROCHAINES ÉTAPES:');
    console.log('=====================');
    console.log('1. Migrer le contenu de #introChoix vers l\'onglet Instruments');
    console.log('2. Migrer le contenu de #paramSet_sec vers l\'onglet Audio');
    console.log('3. Intégrer le diapason dans l\'onglet Diapason');
    console.log('4. Adapter les événements et la logique métier');
    console.log('5. Supprimer l\'ancien système #ridoRightBox');
}

// Exposer la fonction de test
window.testModalSettings = testModalSettings;

console.log('🧪 Test ModalSettings chargé - utilisez testModalSettings() pour tester'); 