# Organisation des Styles CSS - #topExo

## Problème identifié

L'élément `<nav id="topExo" class="top-exo-nav">` avait des styles en conflit car :
- `#topExo` définissait la structure ET l'apparence
- `.top-exo-nav` définissait aussi la structure ET l'apparence

## Solution appliquée

### Séparation des responsabilités

#### `#topExo` (dans `top-exo-nav.css`)
**Responsabilité : STRUCTURE ET POSITIONNEMENT**
- `display: flex`
- `flex-direction`, `align-items`, `justify-content`
- `padding`, `margin`, `width`, `height`
- `position`, `z-index`
- `gap`, `flex-shrink`

#### `.top-exo-nav` (dans `css.css`)
**Responsabilité : APPARENCE ET EFFETS VISUELS**
- `background`, `background-color`
- `border`, `border-radius`
- `box-shadow`
- `backdrop-filter`
- `color`, `font-size`

## Avantages

1. **Pas de conflits** : Chaque sélecteur a une responsabilité claire
2. **Maintenance facile** : Modifier l'apparence sans toucher à la structure
3. **Lisibilité** : Code plus clair et organisé
4. **Réutilisabilité** : La classe peut être réutilisée sur d'autres éléments

## Exemple d'utilisation

```html
<!-- Structure + Apparence -->
<nav id="topExo" class="top-exo-nav">
    <!-- Contenu -->
</nav>

<!-- Apparence seulement (pour d'autres éléments) -->
<div class="top-exo-nav">
    <!-- Contenu -->
</div>
```

## Règles à suivre

1. **`#topExo`** : Toujours pour la structure et le positionnement
2. **`.top-exo-nav`** : Toujours pour l'apparence et les effets visuels
3. **Ne jamais** : Mettre de l'apparence dans `#topExo` ou de la structure dans `.top-exo-nav`
4. **Commentaires** : Toujours documenter la responsabilité de chaque règle

## Fichiers concernés

- `www/css/top-exo-nav.css` : Structure (`#topExo`)
- `www/css/css.css` : Apparence (`.top-exo-nav`)

