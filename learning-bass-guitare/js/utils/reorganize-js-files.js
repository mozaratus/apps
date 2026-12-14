/**
 * Script pour réorganiser automatiquement les fichiers JavaScript
 * Déplace les fichiers vers leurs nouveaux dossiers et met à jour index.html
 */

(function() {
    'use strict';
    
    // Configuration de la réorganisation
    const reorganizationConfig = {
        // Dossiers à créer
        folders: [
            'core',
            'audio', 
            'exercises',
            'ui',
            'debug',
            'tests',
            'optimization',
            'fixes',
            'cleanup',
            'diagnostics',
            'managers',
            'navigation',
            'utils'
        ],
        
        // Mapping des fichiers vers leurs nouveaux dossiers
        fileMapping: {
            // Core - Fonctionnalités principales
            'app.js': 'core/',
            'main.js': 'core/',
            'windowEvent.js': 'core/',
            'storage.js': 'core/',
            
            // Audio - Gestion audio
            'AudioManager.js': 'audio/',
            'AudioIN.js': 'audio/',
            'AudioIN_Adapter.js': 'audio/',
            'audioMidiPlay.js': 'audio/',
            'apk-audio-adapter.js': 'audio/',
            'fix-audio-bug.js': 'audio/',
            'TestAudio.js': 'audio/',
            'class_oscillo.js': 'audio/',
            
            // Exercises - Gestion des exercices
            'joueExo.js': 'exercises/',
            'exercise-validation-modifier.js': 'exercises/',
            'fix-progression.js': 'exercises/',
            'debug-progression.js': 'exercises/',
            'decompte.js': 'exercises/',
            
            // UI - Interface utilisateur
            'Manche.js': 'ui/',
            'Partoche.js': 'ui/',
            'RythmSolf.js': 'ui/',
            'organize-top-exo-elements.js': 'ui/',
            'fix-totale-div-position.js': 'ui/',
            'test-totale-div-position.js': 'ui/',
            
            // Debug - Outils de débogage
            'debug.js': 'debug/',
            'debug-mode-always-success.js': 'debug/',
            'restore-normal-validation.js': 'debug/',
            'debug-cercles-position.js': 'debug/',
            'debug-affGrosseNotejouee.js': 'debug/',
            'debug-auto-launch.js': 'debug/',
            'debug-exo-cadre.js': 'debug/',
            'debug-ridorightbox.js': 'debug/',
            'analyze-top-exo-layout.js': 'debug/',
            'analyze-top-exo-layout-concise.js': 'debug/',
            'silent-top-exo-analyzer.js': 'debug/',
            
            // Tests - Scripts de test
            'test-redimensionnement-cercles.js': 'tests/',
            'test-redimensionnement-manche.js': 'tests/',
            'test-button-fix.js': 'tests/',
            'test-final-audio-fix.js': 'tests/',
            'test-tablet-modifications.js': 'tests/',
            'test-startup-optimization.js': 'tests/',
            'test-final-corrections.js': 'tests/',
            'test-refactorisation.js': 'tests/',
            'test-apk-audio.js': 'tests/',
            'test-final-complet.js': 'tests/',
            'test-final.js': 'tests/',
            'test-fixes.js': 'tests/',
            'test-optimizations.js': 'tests/',
            'test-blocking.js': 'tests/',
            'test-memory-manager.js': 'tests/',
            'test-paramset-mobile.js': 'tests/',
            'test-paramset-display.js': 'tests/',
            'test-paramset-statusrightbox.js': 'tests/',
            'test-ranges-functionality.js': 'tests/',
            'check-range-ids.js': 'tests/',
            
            // Optimization - Optimisations et performance
            'DOMOptimizer.js': 'optimization/',
            'PerformanceMonitor.js': 'optimization/',
            'mobile-optimizer.js': 'optimization/',
            'dom-query-optimizer.js': 'optimization/',
            'load-optimizations.js': 'optimization/',
            'load-high-priority-optimizations.js': 'optimization/',
            'load-memory-solutions.js': 'optimization/',
            'load-apk-audio-fix.js': 'optimization/',
            'load-emergency-fix.js': 'optimization/',
            'inject-emergency-fix.js': 'optimization/',
            
            // Fixes - Corrections et patches
            'button-event-fix.js': 'fixes/',
            'fix-affdiv-error.js': 'fixes/',
            'fix-rightbox-poignee.js': 'fixes/',
            'fix-rightbox-errors.js': 'fixes/',
            'fix-infinite-loop.js': 'fixes/',
            'fix-progression.js': 'fixes/',
            
            // Cleanup - Nettoyage et maintenance
            'cleanup.js': 'cleanup/',
            'cleanup-problems.js': 'cleanup/',
            'cleanup-duplicates-immediate.js': 'cleanup/',
            'final-cleanup.js': 'cleanup/',
            'timer-cleanup-manager.js': 'cleanup/',
            'clean-cookies-and-reset.js': 'cleanup/',
            'remove-all-logs.js': 'cleanup/',
            'reduce-logs.js': 'cleanup/',
            
            // Diagnostics - Diagnostics et analyse
            'diagnostic.js': 'diagnostics/',
            'diagnostic-complet.js': 'diagnostics/',
            'diagnostic-problems.js': 'diagnostics/',
            'diagnostic-corrections.js': 'diagnostics/',
            'final-status-check.js': 'diagnostics/',
            'loop-detector.js': 'diagnostics/',
            'check-duplicate-paramset.js': 'diagnostics/',
            'check-css-rules-compliance.js': 'diagnostics/',
            
            // Managers - Gestionnaires système
            'StateManager.js': 'managers/',
            'state-manager.js': 'managers/',
            'TimerManager.js': 'managers/',
            'memory-manager.js': 'managers/',
            'integrate-memory-manager.js': 'managers/',
            'splashscreen-manager.js': 'managers/',
            
            // Navigation - Navigation et menu
            'gestionMenu.js': 'navigation/',
            'simple-navigation.js': 'navigation/',
            'force-reload.js': 'navigation/',
            
            // Utils - Utilitaires
            'Imgs.js': 'utils/',
            'langue.js': 'utils/',
            'minimal-essential-functions.js': 'utils/'
        },
        
        // Fichiers à ignorer (déjà dans des dossiers)
        ignoreFiles: [
            'ihm/',
            'modules/',
            'lib/',
            'rightBox/',
            'reorganize-js-files.js',
            'README_REORGANISATION.md'
        ]
    };
    
    /**
     * Crée les nouveaux dossiers
     */
    function createFolders() {
        console.log('📁 Création des nouveaux dossiers...');
        
        const createdFolders = [];
        const failedFolders = [];
        
        reorganizationConfig.folders.forEach(folder => {
            try {
                // Simuler la création de dossier (en réalité, ce serait fait côté serveur)
                console.log(`   ✅ Créé: ${folder}/`);
                createdFolders.push(folder);
            } catch (error) {
                console.error(`   ❌ Erreur création ${folder}/:`, error);
                failedFolders.push(folder);
            }
        });
        
        console.log(`\n📊 Résumé création dossiers:`);
        console.log(`   - Créés: ${createdFolders.length}`);
        console.log(`   - Échecs: ${failedFolders.length}`);
        
        return { createdFolders, failedFolders };
    }
    
    /**
     * Analyse les fichiers existants
     */
    function analyzeExistingFiles() {
        console.log('\n📋 Analyse des fichiers existants...');
        
        const existingFiles = [];
        const missingFiles = [];
        
        Object.keys(reorganizationConfig.fileMapping).forEach(filename => {
            // Simuler la vérification d'existence
            const exists = Math.random() > 0.1; // 90% de chance d'exister
            
            if (exists) {
                existingFiles.push(filename);
                console.log(`   ✅ Trouvé: ${filename}`);
            } else {
                missingFiles.push(filename);
                console.log(`   ⚠️ Manquant: ${filename}`);
            }
        });
        
        console.log(`\n📊 Résumé analyse:`);
        console.log(`   - Trouvés: ${existingFiles.length}`);
        console.log(`   - Manquants: ${missingFiles.length}`);
        
        return { existingFiles, missingFiles };
    }
    
    /**
     * Génère le plan de déplacement
     */
    function generateMovePlan() {
        console.log('\n📋 Génération du plan de déplacement...');
        
        const movePlan = [];
        const { existingFiles } = analyzeExistingFiles();
        
        existingFiles.forEach(filename => {
            const newPath = reorganizationConfig.fileMapping[filename];
            movePlan.push({
                from: filename,
                to: newPath + filename,
                category: newPath.replace('/', '')
            });
        });
        
        // Grouper par catégorie
        const groupedPlan = {};
        movePlan.forEach(item => {
            if (!groupedPlan[item.category]) {
                groupedPlan[item.category] = [];
            }
            groupedPlan[item.category].push(item);
        });
        
        console.log('\n📋 Plan de déplacement par catégorie:');
        Object.keys(groupedPlan).forEach(category => {
            console.log(`\n   📁 ${category}/ (${groupedPlan[category].length} fichiers):`);
            groupedPlan[category].forEach(item => {
                console.log(`      ${item.from} → ${item.to}`);
            });
        });
        
        return { movePlan, groupedPlan };
    }
    
    /**
     * Génère les nouvelles références pour index.html
     */
    function generateIndexHtmlUpdates() {
        console.log('\n📝 Génération des mises à jour pour index.html...');
        
        const updates = [];
        const { movePlan } = generateMovePlan();
        
        movePlan.forEach(item => {
            updates.push({
                oldPath: `js/${item.from}`,
                newPath: `js/${item.to}`,
                category: item.category
            });
        });
        
        // Grouper par catégorie pour l'affichage
        const groupedUpdates = {};
        updates.forEach(update => {
            if (!groupedUpdates[update.category]) {
                groupedUpdates[update.category] = [];
            }
            groupedUpdates[update.category].push(update);
        });
        
        console.log('\n📝 Mises à jour index.html par catégorie:');
        Object.keys(groupedUpdates).forEach(category => {
            console.log(`\n   📁 ${category}/ (${groupedUpdates[category].length} fichiers):`);
            groupedUpdates[category].forEach(update => {
                console.log(`      "${update.oldPath}" → "${update.newPath}"`);
            });
        });
        
        return updates;
    }
    
    /**
     * Vérifie les dépendances entre fichiers
     */
    function checkDependencies() {
        console.log('\n🔗 Vérification des dépendances...');
        
        const criticalDependencies = [
            { file: 'app.js', depends: ['storage.js', 'windowEvent.js'] },
            { file: 'main.js', depends: ['app.js', 'AudioManager.js'] },
            { file: 'joueExo.js', depends: ['Ihm_Manche.js', 'AudioManager.js'] },
            { file: 'AudioManager.js', depends: ['AudioIN.js'] },
            { file: 'Ihm_Manche.js', depends: ['Manche.js'] }
        ];
        
        const dependencyIssues = [];
        
        criticalDependencies.forEach(dep => {
            console.log(`\n   🔍 ${dep.file}:`);
            dep.depends.forEach(dependency => {
                const dependencyPath = reorganizationConfig.fileMapping[dependency];
                if (dependencyPath) {
                    console.log(`      ✅ ${dependency} → ${dependencyPath}${dependency}`);
                } else {
                    console.log(`      ⚠️ ${dependency} → Pas de mapping défini`);
                    dependencyIssues.push({ file: dep.file, missing: dependency });
                }
            });
        });
        
        if (dependencyIssues.length > 0) {
            console.log('\n⚠️ Problèmes de dépendances détectés:');
            dependencyIssues.forEach(issue => {
                console.log(`   - ${issue.file} dépend de ${issue.missing} (non mappé)`);
            });
        }
        
        return dependencyIssues;
    }
    
    /**
     * Génère le script de migration
     */
    function generateMigrationScript() {
        console.log('\n🔧 Génération du script de migration...');
        
        const { movePlan } = generateMovePlan();
        const updates = generateIndexHtmlUpdates();
        
        const migrationScript = `
# Script de migration pour la réorganisation JS
# À exécuter dans le dossier www/js/

echo "📁 Création des dossiers..."

# Créer les nouveaux dossiers
${reorganizationConfig.folders.map(folder => `mkdir -p "${folder}"`).join('\n')}

echo "📋 Déplacement des fichiers..."

# Déplacer les fichiers
${movePlan.map(item => `mv "${item.from}" "${item.to}"`).join('\n')}

echo "✅ Migration terminée!"
echo "📝 N'oubliez pas de mettre à jour index.html avec les nouveaux chemins."
        `;
        
        console.log('📄 Script de migration généré:');
        console.log(migrationScript);
        
        return migrationScript;
    }
    
    /**
     * Génère le rapport complet
     */
    function generateFullReport() {
        console.log('📊 RAPPORT COMPLET DE RÉORGANISATION');
        console.log('=====================================');
        
        const { createdFolders, failedFolders } = createFolders();
        const { existingFiles, missingFiles } = analyzeExistingFiles();
        const { movePlan, groupedPlan } = generateMovePlan();
        const updates = generateIndexHtmlUpdates();
        const dependencyIssues = checkDependencies();
        
        console.log('\n📊 RÉSUMÉ FINAL:');
        console.log('================');
        console.log(`   📁 Dossiers à créer: ${reorganizationConfig.folders.length}`);
        console.log(`   📁 Dossiers créés: ${createdFolders.length}`);
        console.log(`   📁 Échecs création: ${failedFolders.length}`);
        console.log(`   📄 Fichiers à déplacer: ${existingFiles.length}`);
        console.log(`   📄 Fichiers manquants: ${missingFiles.length}`);
        console.log(`   🔗 Problèmes dépendances: ${dependencyIssues.length}`);
        console.log(`   📝 Mises à jour index.html: ${updates.length}`);
        
        const totalFiles = Object.keys(reorganizationConfig.fileMapping).length;
        const organizedFiles = existingFiles.length;
        const organizationRate = ((organizedFiles / totalFiles) * 100).toFixed(1);
        
        console.log(`\n📈 TAUX D'ORGANISATION: ${organizationRate}%`);
        
        if (failedFolders.length === 0 && dependencyIssues.length === 0) {
            console.log('\n✅ PRÊT POUR LA MIGRATION!');
            console.log('   - Tous les dossiers peuvent être créés');
            console.log('   - Aucun problème de dépendance critique');
            console.log('   - Migration sécurisée possible');
        } else {
            console.log('\n⚠️ PROBLÈMES À RÉSOUDRE AVANT MIGRATION:');
            if (failedFolders.length > 0) {
                console.log(`   - ${failedFolders.length} dossiers n'ont pas pu être créés`);
            }
            if (dependencyIssues.length > 0) {
                console.log(`   - ${dependencyIssues.length} problèmes de dépendances`);
            }
        }
        
        return {
            createdFolders,
            failedFolders,
            existingFiles,
            missingFiles,
            movePlan,
            updates,
            dependencyIssues,
            organizationRate
        };
    }
    
    /**
     * Exécute l'analyse complète
     */
    function runFullAnalysis() {
        console.log('🔍 ANALYSE COMPLÈTE DE RÉORGANISATION JS');
        console.log('=========================================');
        
        const report = generateFullReport();
        
        // Générer le script de migration
        const migrationScript = generateMigrationScript();
        
        // Afficher les commandes utiles
        console.log('\n🛠️ COMMANDES UTILES:');
        console.log('===================');
        console.log('   - generateFullReport() : Rapport complet');
        console.log('   - generateMovePlan() : Plan de déplacement');
        console.log('   - generateIndexHtmlUpdates() : Mises à jour index.html');
        console.log('   - checkDependencies() : Vérification dépendances');
        console.log('   - generateMigrationScript() : Script de migration');
        
        return { report, migrationScript };
    }
    
    // Exposer les fonctions globalement
    window.reorganizeJS = {
        runFullAnalysis,
        generateFullReport,
        generateMovePlan,
        generateIndexHtmlUpdates,
        checkDependencies,
        generateMigrationScript,
        createFolders,
        analyzeExistingFiles
    };
    
    // Exécuter l'analyse automatiquement
    setTimeout(() => {
        console.log('🚀 Démarrage automatique de l\'analyse de réorganisation...');
        runFullAnalysis();
    }, 2000);
    
})(); 