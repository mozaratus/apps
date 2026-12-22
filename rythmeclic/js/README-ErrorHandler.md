# ErrorHandler - Module de Gestion d'Erreurs

## 📋 Description

Le module `ErrorHandler` est un gestionnaire d'erreurs réutilisable qui capture et affiche les erreurs serveur (MySQL, PHP, HTTP) dans la console JavaScript avec un formatage professionnel et des suggestions de résolution.

## 🚀 Installation

### 1. Inclure le script
```html
<script src="js/error-handler.js"></script>
```

### 2. Initialiser l'ErrorHandler
```javascript
const errorHandler = new ErrorHandler({
    debugMode: true,
    logToConsole: true,
    showUserNotifications: true,
    maxErrors: 20
});
```

## ⚙️ Configuration

### Options disponibles :
- `debugMode` (boolean) : Active le mode debug (défaut: false)
- `logToConsole` (boolean) : Affiche les erreurs dans la console (défaut: true)
- `showUserNotifications` (boolean) : Affiche des notifications utilisateur (défaut: true)
- `maxErrors` (number) : Limite le nombre d'erreurs affichées (défaut: 10)

## 📚 API

### Méthodes principales

#### `captureHttpError(error, context)`
Capture une erreur HTTP/API
```javascript
const error = new Error('HTTP error! status: 404');
errorHandler.captureHttpError(error, {
    url: 'http://localhost/api/scores',
    method: 'POST',
    data: { user_id: 1 },
    userId: 1
});
```

#### `captureMySQLError(sqlError, context)`
Capture une erreur MySQL spécifique
```javascript
const sqlError = "SQLSTATE[23000]: Integrity constraint violation: 1062 Duplicate entry";
errorHandler.captureMySQLError(sqlError, {
    url: 'http://localhost/api/scores',
    method: 'POST',
    data: { user_id: 1 },
    userId: 1
});
```

#### `captureApiResponseError(response, context)`
Capture une erreur de réponse API
```javascript
const response = {
    error: 'Validation failed',
    status: 'VALIDATION_ERROR',
    data: { missing_fields: ['user_id'] }
};
errorHandler.captureApiResponseError(response, {
    url: 'http://localhost/api/scores',
    method: 'POST',
    data: { nom_rythme: 'test' }
});
```

#### `capturePHPError(phpError, context)`
Capture une erreur PHP
```javascript
const phpError = "Fatal error: Uncaught PDOException";
errorHandler.capturePHPError(phpError, {
    url: 'http://localhost/api/scores',
    method: 'POST'
});
```

#### `showUserNotification(message, type)`
Affiche une notification utilisateur
```javascript
errorHandler.showUserNotification('Erreur de sauvegarde', 'error');
errorHandler.showUserNotification('Attention: Connexion lente', 'warning');
errorHandler.showUserNotification('Score sauvegardé !', 'success');
```

#### `log(message, type)`
Log simple avec style
```javascript
errorHandler.log('Message d\'information', 'info');
errorHandler.log('Message d\'avertissement', 'warning');
errorHandler.log('Message de succès', 'success');
errorHandler.log('Message d\'erreur', 'error');
```

### Méthodes utilitaires

#### `resetErrorCount()`
Réinitialise le compteur d'erreurs
```javascript
errorHandler.resetErrorCount();
```

#### `setDebugMode(enabled)`
Active/désactive le mode debug
```javascript
errorHandler.setDebugMode(true);
```

## 🎨 Formatage des Erreurs

### Types d'erreurs supportés :
- **HTTP_ERROR** : Erreurs de requête HTTP (404, 400, 500, etc.)
- **MYSQL_ERROR** : Erreurs de base de données MySQL
- **API_RESPONSE_ERROR** : Erreurs de réponse d'API
- **PHP_ERROR** : Erreurs PHP

### Styles de console :
- 🔴 **Erreurs** : Rouge (#ff4444)
- 🟠 **Avertissements** : Orange (#ff8800)
- 🔵 **Informations** : Bleu (#0088ff)
- 🟢 **Succès** : Vert (#00aa00)
- 🟤 **MySQL** : Orange avec fond (#ff6600)
- 🟣 **PHP** : Violet avec fond (#8892bf)

## 🔍 Analyse Automatique

Le module analyse automatiquement les erreurs et propose des solutions :

### Erreurs MySQL courantes :
- **1062** : Contrainte unique violée
- **1064** : Erreur de syntaxe SQL
- **1044** : Accès refusé à la base
- **1146** : Table inexistante
- **1054** : Colonne inexistante

### Erreurs HTTP courantes :
- **404** : Endpoint introuvable
- **400** : Requête malformée
- **500** : Erreur serveur interne
- **403** : Accès interdit

## 🧪 Tests

Utilisez la page de test pour vérifier le fonctionnement :
```
http://localhost:8888/2025/RythmeClicApp/www/test-error-handler.html
```

## 🔧 Intégration avec ServerScoreManager

Le module est déjà intégré dans `ServerScoreManager` :

```javascript
class ServerScoreManager {
    constructor() {
        // ...
        this.errorHandler = new ErrorHandler({
            debugMode: true,
            logToConsole: true,
            showUserNotifications: true,
            maxErrors: 20
        });
    }
    
    async saveScoreToServer(scoreData) {
        try {
            // ... logique de sauvegarde
        } catch (error) {
            // Capture automatique des erreurs
            this.errorHandler.captureHttpError(error, {
                url: this.apiUrl,
                method: 'POST',
                data: requestData,
                userId: this.currentUser?.id
            });
        }
    }
}
```

## 📊 Exemple de Sortie Console

```
🚨 HTTP_ERROR - 2025-07-27T18:32:22.123Z
HTTP error! status: 400
📍 URL: http://localhost/api/scores
🔧 Méthode: POST
📤 Données envoyées: {user_id: 1, nom_rythme: "Test"}
👤 Utilisateur ID: 1
💡 Suggestion: Requête malformée. Vérifiez les données envoyées au serveur.
```

## 🚀 Réutilisabilité

Ce module peut être facilement réutilisé dans d'autres projets :

1. **Copier** `error-handler.js` dans votre projet
2. **Adapter** les configurations selon vos besoins
3. **Intégrer** dans vos gestionnaires d'API existants
4. **Personnaliser** les styles et messages selon votre charte graphique

## 📝 Notes de Développement

- Le module utilise des `console.group()` pour organiser les erreurs
- Les notifications utilisateur sont auto-supprimées après 5 secondes
- Le compteur d'erreurs limite le spam en console
- Les styles CSS sont injectés automatiquement
- Compatible avec les modules ES6 et les scripts classiques 