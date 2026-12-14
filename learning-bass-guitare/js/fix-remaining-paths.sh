#!/bin/bash

# Script pour corriger les chemins restants dans index.html
echo "🔧 Correction des chemins restants dans index.html..."

cd ..

# Vérifier et corriger les chemins manquants
echo "📁 Correction des chemins manquants..."

# Fichiers qui n'ont pas été mis à jour
sed -i '' 's|js/LogManager.js|js/utils/LogManager.js|g' index.html
sed -i '' 's|js/diapa.js|js/utils/diapa.js|g' index.html

# Fichiers qui pourraient être dans d'autres dossiers
sed -i '' 's|js/cleanup.js|js/cleanup/cleanup.js|g' index.html
sed -i '' 's|js/cleanup-problems.js|js/cleanup/cleanup-problems.js|g' index.html
sed -i '' 's|js/block-auto-launch.js|js/navigation/block-auto-launch.js|g' index.html
sed -i '' 's|js/diagnostic-problems.js|js/diagnostics/diagnostic-problems.js|g' index.html
sed -i '' 's|js/StateManager.js|js/managers/StateManager.js|g' index.html
sed -i '' 's|js/TimerManager.js|js/managers/TimerManager.js|g' index.html
sed -i '' 's|js/DOMOptimizer.js|js/optimization/DOMOptimizer.js|g' index.html
sed -i '' 's|js/PerformanceMonitor.js|js/optimization/PerformanceMonitor.js|g' index.html
sed -i '' 's|js/diagnostic.js|js/diagnostics/diagnostic.js|g' index.html
sed -i '' 's|js/diagnostic-complet.js|js/diagnostics/diagnostic-complet.js|g' index.html
sed -i '' 's|js/test-final.js|js/tests/test-final.js|g' index.html
sed -i '' 's|js/test-corrections.js|js/tests/test-corrections.js|g' index.html
sed -i '' 's|js/test-final-complet.js|js/tests/test-final-complet.js|g' index.html
sed -i '' 's|js/test-fixes.js|js/tests/test-fixes.js|g' index.html

echo "✅ Chemins restants corrigés"
echo "🔄 Rechargez la page pour tester" 