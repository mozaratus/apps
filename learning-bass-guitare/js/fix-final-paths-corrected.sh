#!/bin/bash

# Script pour corriger les derniers chemins incorrects
echo "🔧 Correction des derniers chemins incorrects..."

cd ..

# Corriger les chemins qui pointent vers de mauvais dossiers
echo "📁 Correction des chemins incorrects..."

# Fichiers qui ont été mal classés
sed -i '' 's|js/fixes/load-apk-audio-fix.js|js/optimization/load-apk-audio-fix.js|g' index.html
sed -i '' 's|js/utils/check-css-rules-compliance.js|js/diagnostics/check-css-rules-compliance.js|g' index.html
sed -i '' 's|js/utils/check-duplicate-paramset.js|js/diagnostics/check-duplicate-paramset.js|g' index.html
sed -i '' 's|js/utils/check-range-ids.js|js/tests/check-range-ids.js|g' index.html
sed -i '' 's|js/utils/exercise-validation-modifier.js|js/exercises/exercise-validation-modifier.js|g' index.html
sed -i '' 's|js/utils/final-status-check.js|js/diagnostics/final-status-check.js|g' index.html
sed -i '' 's|js/utils/loop-detector.js|js/diagnostics/loop-detector.js|g' index.html
sed -i '' 's|js/utils/optimize-startup.js|js/optimization/optimize-startup.js|g' index.html
sed -i '' 's|js/utils/remove-all-logs.js|js/cleanup/remove-all-logs.js|g' index.html
sed -i '' 's|js/utils/silent-top-exo-analyzer.js|js/debug/silent-top-exo-analyzer.js|g' index.html
sed -i '' 's|js/utils/simple-navigation.js|js/navigation/simple-navigation.js|g' index.html

echo "✅ Derniers chemins corrigés"
echo "🔄 Rechargez la page pour tester" 