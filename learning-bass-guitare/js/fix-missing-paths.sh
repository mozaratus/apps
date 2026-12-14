#!/bin/bash

# Script pour corriger les chemins manquants dans index.html
echo "🔧 Correction des chemins manquants dans index.html..."

cd ..

# Corriger les chemins qui n'ont pas été mis à jour
echo "📁 Correction des chemins manquants..."

# Fichiers déplacés vers diagnostics
sed -i '' 's|js/diagnostic.js|js/diagnostics/diagnostic.js|g' index.html
sed -i '' 's|js/diagnostic-complet.js|js/diagnostics/diagnostic-complet.js|g' index.html
sed -i '' 's|js/diagnostic-problems.js|js/diagnostics/diagnostic-problems.js|g' index.html
sed -i '' 's|js/diagnostic-corrections.js|js/diagnostics/diagnostic-corrections.js|g' index.html
sed -i '' 's|js/check-css-rules-compliance.js|js/diagnostics/check-css-rules-compliance.js|g' index.html
sed -i '' 's|js/check-duplicate-paramset.js|js/diagnostics/check-duplicate-paramset.js|g' index.html
sed -i '' 's|js/final-status-check.js|js/diagnostics/final-status-check.js|g' index.html
sed -i '' 's|js/loop-detector.js|js/diagnostics/loop-detector.js|g' index.html

# Fichiers déplacés vers cleanup
sed -i '' 's|js/cleanup.js|js/cleanup/cleanup.js|g' index.html
sed -i '' 's|js/cleanup-problems.js|js/cleanup/cleanup-problems.js|g' index.html
sed -i '' 's|js/cleanup-duplicates-immediate.js|js/cleanup/cleanup-duplicates-immediate.js|g' index.html
sed -i '' 's|js/final-cleanup.js|js/cleanup/final-cleanup.js|g' index.html
sed -i '' 's|js/reduce-logs.js|js/cleanup/reduce-logs.js|g' index.html
sed -i '' 's|js/remove-all-logs.js|js/cleanup/remove-all-logs.js|g' index.html
sed -i '' 's|js/timer-cleanup-manager.js|js/cleanup/timer-cleanup-manager.js|g' index.html

# Fichiers déplacés vers managers
sed -i '' 's|js/StateManager.js|js/managers/StateManager.js|g' index.html
sed -i '' 's|js/TimerManager.js|js/managers/TimerManager.js|g' index.html
sed -i '' 's|js/integrate-memory-manager.js|js/managers/integrate-memory-manager.js|g' index.html
sed -i '' 's|js/memory-manager.js|js/managers/memory-manager.js|g' index.html
sed -i '' 's|js/splashscreen-manager.js|js/managers/splashscreen-manager.js|g' index.html
sed -i '' 's|js/state-manager.js|js/managers/state-manager.js|g' index.html

# Fichiers déplacés vers navigation
sed -i '' 's|js/force-reload.js|js/navigation/force-reload.js|g' index.html
sed -i '' 's|js/gestionMenu.js|js/navigation/gestionMenu.js|g' index.html
sed -i '' 's|js/block-auto-launch.js|js/navigation/block-auto-launch.js|g' index.html
sed -i '' 's|js/simple-navigation.js|js/navigation/simple-navigation.js|g' index.html

# Fichiers déplacés vers utils
sed -i '' 's|js/Imgs.js|js/utils/Imgs.js|g' index.html
sed -i '' 's|js/langue.js|js/utils/langue.js|g' index.html
sed -i '' 's|js/index.js|js/utils/index.js|g' index.html
sed -i '' 's|js/LogManager.js|js/utils/LogManager.js|g' index.html
sed -i '' 's|js/minimal-essential-functions.js|js/utils/minimal-essential-functions.js|g' index.html
sed -i '' 's|js/reorganize-js-files.js|js/utils/reorganize-js-files.js|g' index.html
sed -i '' 's|js/diapa.js|js/utils/diapa.js|g' index.html

echo "✅ Chemins manquants corrigés"
echo "🔄 Rechargez la page pour tester" 