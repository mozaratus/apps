#!/bin/bash

# Script de vérification finale de la réorganisation
echo "🔍 VÉRIFICATION FINALE DE LA RÉORGANISATION"
echo "============================================"

cd ..

# Vérifier qu'il n'y a plus de fichiers JS à la racine
echo "📁 Vérification des fichiers à la racine..."
if ls js/*.js 1> /dev/null 2>&1; then
    echo "❌ Fichiers JS restants à la racine:"
    ls js/*.js
else
    echo "✅ Aucun fichier JS à la racine"
fi

# Vérifier les chemins dans index.html
echo ""
echo "📝 Vérification des chemins dans index.html..."
incorrect_paths=$(grep -o 'js/[^/]*\.js' index.html | sort | uniq)

if [ -n "$incorrect_paths" ]; then
    echo "❌ Chemins incorrects détectés:"
    echo "$incorrect_paths"
else
    echo "✅ Tous les chemins sont corrects"
fi

# Compter les fichiers par dossier
echo ""
echo "📊 Statistiques par dossier:"
echo "============================"

folders=("audio" "cleanup" "core" "debug" "diagnostics" "exercises" "fixes" "ihm" "lib" "managers" "modules" "navigation" "optimization" "rightBox" "tests" "ui" "utils")

total_files=0
for folder in "${folders[@]}"; do
    if [ -d "js/$folder" ]; then
        count=$(find "js/$folder" -name "*.js" | wc -l)
        echo "  $folder/: $count fichiers"
        total_files=$((total_files + count))
    fi
done

echo ""
echo "📈 TOTAL: $total_files fichiers JavaScript organisés"

# Vérifier que tous les fichiers référencés dans index.html existent
echo ""
echo "🔍 Vérification de l'existence des fichiers..."
missing_files=0

# Extraire tous les chemins JS de index.html
js_paths=$(grep -o 'js/[^"]*\.js' index.html | sort | uniq)

for path in $js_paths; do
    if [ ! -f "$path" ]; then
        echo "❌ Fichier manquant: $path"
        missing_files=$((missing_files + 1))
    fi
done

if [ $missing_files -eq 0 ]; then
    echo "✅ Tous les fichiers référencés existent"
else
    echo "❌ $missing_files fichiers manquants"
fi

echo ""
echo "🎉 VÉRIFICATION TERMINÉE"
echo "========================"

if [ $missing_files -eq 0 ] && [ -z "$incorrect_paths" ]; then
    echo "✅ RÉORGANISATION RÉUSSIE !"
    echo "   - Tous les fichiers sont organisés"
    echo "   - Tous les chemins sont corrects"
    echo "   - Tous les fichiers référencés existent"
    echo ""
    echo "🚀 L'application devrait maintenant fonctionner correctement"
else
    echo "⚠️ PROBLÈMES DÉTECTÉS"
    echo "   - Vérifiez les erreurs ci-dessus"
    echo "   - Corrigez les chemins manquants"
    echo "   - Relancez la vérification"
fi 