// --- Gestionnaire d'événements tactiles et clics ---
const CLICK_DEBOUNCE_MS = 150; // Augmenté de 100ms à 150ms pour éviter les multi-clics
let zoneClicFlashTimeout = null;

export function flashZoneClic(duration = 500) {
    const zoneClic = document.getElementById('zoneClic');
    if (!zoneClic) return;

    zoneClic.classList.add('zone-clic-flash');
    if (zoneClicFlashTimeout) {
        clearTimeout(zoneClicFlashTimeout);
    }

    zoneClicFlashTimeout = setTimeout(() => {
        zoneClic.classList.remove('zone-clic-flash');
        zoneClicFlashTimeout = null;
    }, duration);
}

export function initZoneClic() {
    const zoneClic = document.getElementById('zoneClic');
    if (!zoneClic) {
        console.error('❌ zoneClic non trouvé');
        return;
    }

    console.log('🎯 Initialisation de zoneClic...');
    
    // Configuration de la zone de clic
    zoneClic.style.position = 'fixed';
    zoneClic.style.top = '0';
    zoneClic.style.left = '0';
    zoneClic.style.width = '99vw';
    zoneClic.style.height = '99vh';
    zoneClic.style.pointerEvents = 'auto';
    zoneClic.style.touchAction = 'manipulation';
    zoneClic.style.webkitTapHighlightColor = 'transparent';
    
    // Gestionnaire unique et réactif pour tous les types d'entrées (tactile et souris)
    zoneClic.addEventListener('pointerdown', function(e) {
        e.preventDefault();
        if (typeof window.checkUser === 'function') {
            window.checkUser(e.timeStamp);
        }
    });

    console.log('✅ zoneClic configuré pour les événements pointerdown');
}

export function showZoneClic() {
    const zoneClic = document.getElementById('zoneClic');
    if (!zoneClic) {
        console.error('❌ zoneClic non trouvé pour affichage');
        return;
    }

    console.log('🎯 Zone de clic affichée');
    console.log('   - Position: 0px, 0px');
    console.log('   - Taille: 99vw x 99vh');
    console.log('   - Z-index: 1000');
    console.log('   - Display: block');
    console.log('   - Pointer-events: auto');
    console.log('   - Cursor: pointer');

    zoneClic.style.display = 'block';
    zoneClic.style.visibility = 'visible';
    zoneClic.style.opacity = '1';
    zoneClic.style.zIndex = '1000';
    zoneClic.style.pointerEvents = 'auto';
    zoneClic.style.cursor = 'pointer';
    zoneClic.classList.remove('zone-clic-flash');

    // Test des événements attachés
    console.log('🔍 Test des événements attachés à zoneClic:');
    console.log('   - onclick:', zoneClic.onclick);
    console.log('   - addEventListener disponible:', typeof zoneClic.addEventListener === 'function');

    // Test de cliquabilité
    const rect = zoneClic.getBoundingClientRect();
    console.log('🔍 Test de cliquabilité de zoneClic:');
    console.log('   - getBoundingClientRect:', rect);
    console.log('   - offsetWidth x offsetHeight:', zoneClic.offsetWidth, 'x', zoneClic.offsetHeight);
    console.log('   - clientWidth x clientHeight:', zoneClic.clientWidth, 'x', zoneClic.clientHeight);
}

export function hideZoneClic() {
    const zoneClic = document.getElementById('zoneClic');
    if (zoneClic) {
        zoneClic.style.display = 'none';
        zoneClic.classList.remove('zone-clic-flash');
        console.log('🎯 Zone de clic masquée');
    }
}

export function initUI() {
    console.log('🎨 Initialisation de l\'interface utilisateur...');
    
    // Initialiser la zone de clic
    initZoneClic();

    // Rendre la fonction de flash disponible globalement
    window.flashZoneClic = flashZoneClic;
    
    // Ajouter l'event listener pour la barre d'espace
    initKeyboardEvents();
    
    // Autres initialisations UI si nécessaire
    console.log('✅ Interface utilisateur initialisée');
}

// --- Gestionnaire d'événements clavier ---
function initKeyboardEvents() {
    console.log('⌨️ Initialisation des événements clavier...');
    
    // Event listener pour la barre d'espace
    document.addEventListener('keydown', function(e) {
        // Vérifier si c'est la barre d'espace
        if (e.code === 'Space' || e.key === ' ' || e.keyCode === 32) {
            e.preventDefault(); // Empêcher le scroll de la page
            
            if (typeof window.checkUser === 'function') {
                window.checkUser(e.timeStamp);
            }
        }
    });
    
    console.log('✅ Event listener pour la barre d\'espace ajouté');
}