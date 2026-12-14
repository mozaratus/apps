#!/bin/bash

# Script pour mettre à jour les chemins dans index.html après réorganisation
echo "🔧 Mise à jour des chemins dans index.html..."

cd ..

# Core
echo "📁 Mise à jour Core..."
sed -i '' 's|js/app.js|js/core/app.js|g' index.html
sed -i '' 's|js/main.js|js/core/main.js|g' index.html
sed -i '' 's|js/windowEvent.js|js/core/windowEvent.js|g' index.html
sed -i '' 's|js/storage.js|js/core/storage.js|g' index.html

# Audio
echo "📁 Mise à jour Audio..."
sed -i '' 's|js/AudioManager.js|js/audio/AudioManager.js|g' index.html
sed -i '' 's|js/AudioIN.js|js/audio/AudioIN.js|g' index.html
sed -i '' 's|js/AudioIN_Adapter.js|js/audio/AudioIN_Adapter.js|g' index.html
sed -i '' 's|js/audioMidiPlay.js|js/audio/audioMidiPlay.js|g' index.html
sed -i '' 's|js/TestAudio.js|js/audio/TestAudio.js|g' index.html
sed -i '' 's|js/class_oscillo.js|js/audio/class_oscillo.js|g' index.html

# Exercises
echo "📁 Mise à jour Exercises..."
sed -i '' 's|js/joueExo.js|js/exercises/joueExo.js|g' index.html
sed -i '' 's|js/decompte.js|js/exercises/decompte.js|g' index.html

# UI
echo "📁 Mise à jour UI..."
sed -i '' 's|js/Manche.js|js/ui/Manche.js|g' index.html
sed -i '' 's|js/Partoche.js|js/ui/Partoche.js|g' index.html
sed -i '' 's|js/RythmSolf.js|js/ui/RythmSolf.js|g' index.html

# Debug
echo "📁 Mise à jour Debug..."
sed -i '' 's|js/debug-mode-always-success.js|js/debug/debug-mode-always-success.js|g' index.html
sed -i '' 's|js/restore-normal-validation.js|js/debug/restore-normal-validation.js|g' index.html
sed -i '' 's|js/debug-cercles-position.js|js/debug/debug-cercles-position.js|g' index.html
sed -i '' 's|js/debug-affGrosseNotejouee.js|js/debug/debug-affGrosseNotejouee.js|g' index.html
sed -i '' 's|js/test-redimensionnement-cercles.js|js/tests/test-redimensionnement-cercles.js|g' index.html
sed -i '' 's|js/test-redimensionnement-manche.js|js/tests/test-redimensionnement-manche.js|g' index.html
sed -i '' 's|js/fix-totale-div-position.js|js/ui/fix-totale-div-position.js|g' index.html
sed -i '' 's|js/test-totale-div-position.js|js/ui/test-totale-div-position.js|g' index.html

# Fixes
echo "📁 Mise à jour Fixes..."
sed -i '' 's|js/button-event-fix.js|js/fixes/button-event-fix.js|g' index.html
sed -i '' 's|js/fix-affdiv-error.js|js/fixes/fix-affdiv-error.js|g' index.html
sed -i '' 's|js/fix-progression.js|js/exercises/fix-progression.js|g' index.html
sed -i '' 's|js/debug-progression.js|js/exercises/debug-progression.js|g' index.html

# Navigation
echo "📁 Mise à jour Navigation..."
sed -i '' 's|js/force-reload.js|js/navigation/force-reload.js|g' index.html
sed -i '' 's|js/gestionMenu.js|js/navigation/gestionMenu.js|g' index.html

# Managers
echo "📁 Mise à jour Managers..."
sed -i '' 's|js/splashscreen-manager.js|js/managers/splashscreen-manager.js|g' index.html

# Utils
echo "📁 Mise à jour Utils..."
sed -i '' 's|js/Imgs.js|js/utils/Imgs.js|g' index.html
sed -i '' 's|js/langue.js|js/utils/langue.js|g' index.html

# UI Elements
echo "📁 Mise à jour UI Elements..."
sed -i '' 's|js/organize-top-exo-elements.js|js/ui/organize-top-exo-elements.js|g' index.html

echo "✅ Index.html mis à jour avec les nouveaux chemins"
echo "🔄 Rechargez la page pour tester" 