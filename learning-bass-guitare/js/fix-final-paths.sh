#!/bin/bash

# Script de correction finale pour tous les chemins restants
echo "🔧 Correction finale des chemins dans index.html..."

cd ..

# Fichiers qui sont encore à la racine et doivent être déplacés
echo "📁 Correction des fichiers restants..."

# Fichiers qui sont encore à la racine
sed -i '' 's|js/minimal-essential-functions.js|js/utils/minimal-essential-functions.js|g' index.html
sed -i '' 's|js/clean-cookies-and-reset.js|js/cleanup/clean-cookies-and-reset.js|g' index.html

# Vérifier s'il y a d'autres fichiers à corriger
echo "🔍 Vérification des chemins restants..."

# Chercher les fichiers qui pointent encore vers js/ (sans sous-dossier)
remaining_paths=$(grep -o 'js/[^/]*\.js' index.html | sort | uniq)

if [ -n "$remaining_paths" ]; then
    echo "⚠️ Chemins restants détectés:"
    echo "$remaining_paths"
    
    # Corriger les chemins restants
    for path in $remaining_paths; do
        filename=$(basename "$path")
        echo "🔧 Correction de $filename..."
        
        # Déterminer le bon dossier selon le nom du fichier
        if [[ $filename == *"test"* ]]; then
            new_path="js/tests/$filename"
        elif [[ $filename == *"debug"* ]]; then
            new_path="js/debug/$filename"
        elif [[ $filename == *"fix"* ]]; then
            new_path="js/fixes/$filename"
        elif [[ $filename == *"clean"* ]]; then
            new_path="js/cleanup/$filename"
        elif [[ $filename == *"diagnostic"* ]]; then
            new_path="js/diagnostics/$filename"
        elif [[ $filename == *"Manager"* ]]; then
            new_path="js/managers/$filename"
        elif [[ $filename == *"Audio"* ]]; then
            new_path="js/audio/$filename"
        elif [[ $filename == *"Exo"* ]] || [[ $filename == *"joue"* ]]; then
            new_path="js/exercises/$filename"
        elif [[ $filename == *"Manche"* ]] || [[ $filename == *"Partoche"* ]] || [[ $filename == *"Rythm"* ]]; then
            new_path="js/ui/$filename"
        elif [[ $filename == *"app"* ]] || [[ $filename == *"main"* ]] || [[ $filename == *"window"* ]] || [[ $filename == *"storage"* ]]; then
            new_path="js/core/$filename"
        else
            new_path="js/utils/$filename"
        fi
        
        # Appliquer la correction
        sed -i '' "s|$path|$new_path|g" index.html
        echo "  ✅ $path → $new_path"
    done
else
    echo "✅ Aucun chemin restant détecté"
fi

echo "✅ Correction finale terminée"
echo "🔄 Rechargez la page pour tester" 