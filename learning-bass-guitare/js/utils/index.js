/*
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

// Wait for the deviceready event before using any of Cordova's device APIs.
// See https://cordova.apache.org/docs/en/latest/cordova/events/events.html#deviceready
document.addEventListener('deviceready', onDeviceReady, false);

function onDeviceReady() {
    // Cordova is now initialized. Have fun!

    console.log('Running cordova-' + cordova.platformId + '@' + cordova.version);
    document.getElementById('deviceready').classList.add('ready');
    
    // Configuration de la barre de statut pour éviter le chevauchement
    if (typeof StatusBar !== 'undefined') {
        StatusBar.overlaysWebView(false);
        StatusBar.backgroundColorByHexString('#1e3c72');
        StatusBar.styleLightContent();
        
        // Obtenir la hauteur de la barre de statut
        const statusBarHeight = StatusBar.isVisible ? StatusBar.height : 0;
        console.log('📏 Hauteur barre de statut:', statusBarHeight + 'px');
        
        // Appliquer la hauteur via CSS
        if (statusBarHeight > 0) {
            document.documentElement.style.setProperty('--status-bar-height', statusBarHeight + 'px');
            document.documentElement.style.setProperty('--safe-area-top', statusBarHeight + 'px');
            console.log('✅ Variables CSS mises à jour avec hauteur:', statusBarHeight + 'px');
        }
        
        console.log('✅ Barre de statut configurée');
    } else {
        console.log('⚠️ Plugin StatusBar non disponible');
        // Fallback : utiliser une valeur par défaut
        const defaultHeight = 24; // Hauteur typique sur Android
        document.documentElement.style.setProperty('--status-bar-height', defaultHeight + 'px');
        document.documentElement.style.setProperty('--safe-area-top', defaultHeight + 'px');
        console.log('🔄 Utilisation de la hauteur par défaut:', defaultHeight + 'px');
    }
}
