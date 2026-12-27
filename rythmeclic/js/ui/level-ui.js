import { levelProgression, DIFFICULTY_PRESETS } from '../core/level-progression.js?v=20261221c';
import { applyThemeClasses, TEMPO_TIER_CLASSES } from './theme-utils.js?v=20261214r';

// Textes traduits (voir js/resources/textes.json, groupe "ui")
const tr = (key, params) => (typeof window.tr === 'function' ? window.tr(key, params) : '');

const LANGUAGE_OPTIONS = [
    {
        code: 'fr',
        label: 'Français',
        svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="10" height="20" fill="#0055A4"/><rect x="10" width="10" height="20" fill="#FFFFFF"/><rect x="20" width="10" height="20" fill="#EF4135"/></svg>'
    },
    {
        code: 'en',
        label: 'English',
        svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#012169"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#FFFFFF" stroke-width="4"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#C8102E" stroke-width="2"/><path d="M15,0 V20 M0,10 H30" stroke="#FFFFFF" stroke-width="6"/><path d="M15,0 V20 M0,10 H30" stroke="#C8102E" stroke-width="3.5"/></svg>'
    },
    {
        code: 'es',
        label: 'Español',
        svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/></svg>'
    },
    {
        code: 'de',
        label: 'Deutsch',
        svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="6.67" fill="#000000"/><rect y="6.67" width="30" height="6.67" fill="#DD0000"/><rect y="13.33" width="30" height="6.67" fill="#FFCE00"/></svg>'
    },
    {
        code: 'it',
        label: 'Italiano',
        svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#FFFFFF"/><rect x="20" width="10" height="20" fill="#CE2B37"/></svg>'
    },
    {
        code: 'ar',
        label: 'العربية',
        svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#006C35"/><rect x="6" y="7" width="18" height="2.2" rx="1" fill="#FFFFFF"/><rect x="8" y="11.5" width="14" height="1.5" rx="0.7" fill="#FFFFFF"/></svg>'
    },
    {
        code: 'hi',
        label: 'हिन्दी',
        svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="6.67" fill="#FF9933"/><rect y="6.67" width="30" height="6.67" fill="#FFFFFF"/><rect y="13.33" width="30" height="6.67" fill="#138808"/><circle cx="15" cy="10" r="2.4" fill="none" stroke="#000080" stroke-width="1"/></svg>'
    },
    {
        code: 'ja',
        label: '日本語',
        svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#FFFFFF"/><circle cx="15" cy="10" r="5.5" fill="#BC002D"/></svg>'
    },
    {
        code: 'ru',
        label: 'Русский',
        svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="6.67" fill="#FFFFFF"/><rect y="6.67" width="30" height="6.67" fill="#0039A6"/><rect y="13.33" width="30" height="6.67" fill="#D52B1E"/></svg>'
    }
];
const presetLabel = preset => tr(`ui.difficulty.${preset.id}.label`) || preset.label;

// Tire un message dans une liste de textes, jamais deux fois de suite le même
const derniersMessages = {};
const messageAuHasard = (cle, ms) => {
    const liste = tr(cle);
    if (!Array.isArray(liste) || !liste.length) return '';
    let i = Math.floor(Math.random() * liste.length);
    if (i === derniersMessages[cle]) i = (i + 1) % liste.length;
    derniersMessages[cle] = i;
    return liste[i].split('{ms}').join(ms);
};

/**
 * Retours à la ligne propres : jamais un mot seul sur la dernière ligne.
 * Les deux derniers mots, la ponctuation et les unités restent collés ; text-wrap: balance (CSS) équilibre
 * ensuite les lignes. Vieux téléphones sans cette fonction : on resserre le texte tant qu'il ne prend pas plus de lignes.
 */
const TEXTES_EQUILIBRES = '.level-bravo, .level-astuce-phrase, .level-intro, .level-window .hint, .ex-mode-hint, .voix-choix-texte';
const BALANCE_CSS = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('text-wrap', 'balance');

const equilibreTextes = (conteneur) => {
    conteneur?.querySelectorAll(TEXTES_EQUILIBRES).forEach(el => {
        if (el.children.length) return;
        el.textContent = el.textContent.trim()
            .replace(/ ([!?:;»])/g, '\u00a0$1')
            .replace(/(\d) (?=\S)/g, '$1\u00a0')
            .replace(/ (\S+)$/, (tout, mot, debut, texte) => {
                // Deux mots très longs : collés, ils déborderaient d'un petit écran
                const avant = texte.slice(0, debut).split(/\s/).pop();
                return (avant.length + mot.length > 18 ? ' ' : '\u00a0') + mot;
            });
        if (BALANCE_CSS) return;
        // performance-optimizer.js anime tous les changements de style : mesurer sans transition
        el.style.setProperty('transition', 'none', 'important');
        el.style.maxWidth = '';
        const hauteur = el.offsetHeight;
        if (hauteur < parseFloat(getComputedStyle(el).lineHeight) * 1.5) return; // tient déjà sur une ligne
        let min = Math.floor(el.offsetWidth / 2);
        let max = el.offsetWidth;
        if (!max) return;
        while (max - min > 4) {
            const essai = Math.floor((min + max) / 2);
            el.style.maxWidth = `${essai}px`;
            if (el.offsetHeight > hauteur || el.scrollWidth > el.clientWidth) min = essai;
            else max = essai;
        }
        el.style.maxWidth = `${max}px`;
    });
};

const ICONE_ASTUCE = '<svg class="level-astuce-icone" viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffb300" d="M12 2a7 7 0 0 0-4.2 12.6c.8.6 1.2 1.4 1.2 2.2V17h6v-.2c0-.8.4-1.6 1.2-2.2A7 7 0 0 0 12 2z"/><path fill="#8a6100" d="M9 18.5h6V20H9zM10 21h4a2 2 0 0 1-4 0z"/></svg>';

// Erreurs permises : « Aucune erreur permise », « 1 erreur max », « 2 erreurs max »
// (clés errorsMax0 / errorsMax1 si la langue les a, sinon errorsMax)
const errorsMaxText = max => {
    const cle = max === 0 ? 'ui.level.errorsMax0' : max === 1 ? 'ui.level.errorsMax1' : '';
    const texte = cle ? tr(cle, { max }) : '';
    return (texte && texte !== cle ? texte : tr('ui.level.errorsMax', { max })).replace(/^[\s•]+/, '');
};
const badgeText = (preset, ms) => tr('ui.level.badge', { label: presetLabel(preset), ms, errors: preset.maxErrorsAllowed, errorsText: errorsMaxText(preset.maxErrorsAllowed) });

// Nom affiché d'un rythme (groupe "ui.exercises.rhythms" du dictionnaire)
// Symboles d'écart (fenêtre de résultat) : étoile sous 5 ms, pouce vert jusqu'à 20 ms, sans texte
const SEUIL_PARFAIT_MS = 5;
const SEUIL_BIEN_MS = 20;
const symboleEcart = (type) => {
    const label = escapeHtml(tr(type === 'parfait' ? 'ui.level.symbolPerfect' : 'ui.level.symbolGood'));
    const dessin = type === 'parfait'
        ? '<circle cx="12" cy="12" r="11" fill="#c77800"/><path fill="#ffffff" d="M12 4.6l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z"/>'
        : '<circle cx="12" cy="12" r="11" fill="#2e7d32"/><path fill="#ffffff" d="M10.6 5.2c.9-.3 1.7.4 1.6 1.3l-.3 2.6h3.9c1.1 0 1.9 1 1.6 2.1l-1.2 5c-.2.8-.9 1.4-1.8 1.4H9.6V10.3zM6 10.3h2.4v7.3H6z"/>';
    return `<span class="ecart-symbole ecart-symbole--${type}" role="img" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true">${dessin}</svg></span>`;
};
// « 2 voix » : jamais coupé en fin de ligne
const libelleVoix = mode => tr(mode === 'duo' ? 'ui.exercises.modeDuo' : 'ui.exercises.modeSimple').replace(/(\d) /g, '$1\u00a0');

const rhythmLabel = id => tr(`ui.exercises.rhythms.${id}`) || id;
// Batterie du rythme en cours : élément du grand cercle (a) et du petit cercle (b), voir rythmes-manager.js
const batterieActuelle = () => (window.RythmesManager && window.RythmesManager.getBatterie ? window.RythmesManager.getBatterie() : { a: 'cross', b: 'kick' });
const nomElement = element => tr(`ui.drums.${element}`) || element;
// Pastille de couleur + nom de l'élément, pour les légendes (annonce, résultat)
const voixLegendeHtml = (duo, classe = '') => {
    const batterie = batterieActuelle();
    const icone = (element, voix) => (window.IconesBatterie ? window.IconesBatterie.html(element, voix) : '<span class="voix-point" aria-hidden="true"></span>');
    const item = (voix, element, cercle) => `<span class="voix-legende-item voix-${voix}">${icone(element, voix)}${escapeHtml(nomElement(element))}${cercle ? `<small class="voix-cercle">${escapeHtml(cercle)}</small>` : ''}</span>`;
    return `<div class="voix-legende ${classe}">${item('a', batterie.a, duo ? tr('ui.drums.bigCircle') : '')}${duo ? item('b', batterie.b, tr('ui.drums.smallCircle')) : ''}</div>`;
};
const escapeHtml = str => String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Couleur (teinte HSL) et icône de chaque style de rythme pour la grille « Tous les exercices »
const RHYTHM_STYLES = {
    'rock':        { hue: 275, icon: '🎸' },
    'bossa-nova':  { hue: 150, icon: '🌴' },
    'rumba':       { hue: 352, icon: '💃' },
    'samba':       { hue: 48,  icon: '🎊' },
    'valse':       { hue: 330, icon: '👑' },
    'shuffle':     { hue: 215, icon: '🎷' },
    'tresillo':    { hue: 18,  icon: '🌶️' },
    'charleston':  { hue: 38,  icon: '🎩' },
    'tango':       { hue: 0,   icon: '🌹' },
    'cha-cha':     { hue: 85,  icon: '🍹' },
    'clave-son':   { hue: 28,  icon: '🎺' },
    'clave-rumba': { hue: 190, icon: '🥁' },
    'funk':        { hue: 300, icon: '🕺' },
    'afro-68':     { hue: 120, icon: '🌍' },
    'cinq-temps':  { hue: 175, icon: '🖐️' },
    'balkan':      { hue: 250, icon: '🎻' }
};

/**
 * Camaïeu d'une teinte : clair à 60 BPM, foncé au BPM le plus rapide.
 * Le texte (blanc ou presque noir) est choisi pour garder le meilleur contraste.
 */
function shadeColors(hue, index, count) {
    const t = count > 1 ? index / (count - 1) : 0;
    const sat = 70;
    const contrastes = light => {
        const rgb = hslToRgb(hue / 360, sat / 100, light / 100);
        const lum = rgb.map(c => {
            const v = c / 255;
            return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        const L = 0.2126 * lum[0] + 0.7152 * lum[1] + 0.0722 * lum[2];
        return { blanc: 1.05 / (L + 0.05), sombre: (L + 0.05) / 0.06 }; // #1b1b1f ≈ luminance 0.01
    };
    // Contraste d'au moins 4,8:1 (minimum 4,5:1) : la teinte est éclaircie ou foncée juste ce qu'il faut
    const MIN = 4.8;
    let light = 82 - t * 54;   // 82 % → 28 %
    let c = contrastes(light);
    const texteBlanc = c.blanc >= c.sombre;
    while ((texteBlanc ? c.blanc : c.sombre) < MIN && light > 5 && light < 95) {
        light += texteBlanc ? -1 : 1;
        c = contrastes(light);
    }
    return { bg: `hsl(${hue}, ${sat}%, ${light}%)`, fg: texteBlanc ? '#ffffff' : '#1b1b1f' };
}

function hslToRgb(h, s, l) {
    if (s === 0) return [l * 255, l * 255, l * 255];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const f = t => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
    };
    return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}

// Libellé de l'onglet « Mes autres apps », fourni par le module commun (autres-apps/)
const autresAppsLabel = () => (window.AutresApps ? window.AutresApps.t('tabLabel') : '');

export const LevelUI = {
    /**
     * Initialise l'interface des niveaux
     */
    init() {
        this.ensureContainerExists();
        this.ensureCssLoaded();
        this.initSettingsButton();
        if (!this._languageListenerBound) {
            this._languageListenerBound = true;
            document.addEventListener('languageChanged', () => {
                const modal = document.getElementById('difficulty-settings-modal');
                if (modal) {
                    const activeTabEl = modal.querySelector('.settings-tab.active');
                    const activeTab = activeTabEl ? activeTabEl.getAttribute('data-tab') : 'level';
                    this.showSettingsModal(activeTab || 'level');
                }
                const ann = document.querySelector('#level-ui-container .level-announcement, #level-ui-container .level-window.announcement');
                if (ann && this._lastAnnouncementArgs) {
                    const { theme, onComplete, onOpenPicker } = this._lastAnnouncementArgs;
                    this.showLevelAnnouncement(null, theme, onComplete, onOpenPicker);
                }
                const picker = document.querySelector('#level-ui-container .exercise-picker');
                if (picker && this._lastPickerArgs) {
                    this.showExercisePicker(this._lastPickerArgs);
                }
            });
        }
    },

    initSettingsButton() {
        const btn = document.getElementById('open-settings-btn');
        if (btn && !btn.hasAttribute('data-settings-bound')) {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showSettingsModal();
            });
            btn.setAttribute('data-settings-bound', 'true');
        }
    },

    ensureSettingsContainerExists() {
        let container = document.getElementById('settings-modal-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'settings-modal-container';
            document.body.appendChild(container);
        }
        return container;
    },

    showSettingsModal(activeTab = 'level') {
        const container = this.ensureSettingsContainerExists();
        const currentLang = (window.textManager && typeof window.textManager.getLanguage === 'function')
            ? window.textManager.getLanguage()
            : 'fr';
        const supported = (window.textManager && typeof window.textManager.getSupportedLanguages === 'function')
            ? window.textManager.getSupportedLanguages()
            : LANGUAGE_OPTIONS.map(o => o.code);
        const langOptions = LANGUAGE_OPTIONS.filter(o => supported.includes(o.code));
        const currentLangObj = langOptions.find(o => o.code === currentLang) || langOptions[0];
        const flagsHtml = langOptions.map(opt => {
            const active = opt.code === currentLang;
            return `<button type="button" class="language-flag-btn${active ? ' is-active' : ''}" data-lang="${opt.code}" aria-label="${escapeHtml(opt.label)}" aria-pressed="${active ? 'true' : 'false'}" title="${escapeHtml(opt.label)}">${opt.svg}<span class="language-flag-code">${opt.code.toUpperCase()}</span></button>`;
        }).join('');

        // Les trois niveaux sont seulement expliqués ici : on les choisit avec les icônes des exercices
        const niveauxHtml = Object.values(DIFFICULTY_PRESETS).map(preset => `
                                <li class="niveau-ligne">
                                    <span class="niveau-icone" data-niveau="${preset.id}"><img src="${preset.icon.replace('.svg', '-blanc.svg')}" alt=""></span>
                                    <span class="niveau-nom">${presetLabel(preset)}</span>
                                    <span class="niveau-regle"><bdi dir="ltr">± ${preset.defaultToleranceMs} ms</bdi><small>${errorsMaxText(preset.maxErrorsAllowed)}</small></span>
                                </li>`).join('');

        container.innerHTML = `
            <div class="settings-modal-backdrop" id="difficulty-settings-modal">
                <div class="settings-modal-card" role="dialog" aria-modal="true" aria-labelledby="settings-modal-title">
                    <div class="settings-modal-header">
                        <h2 id="settings-modal-title"><img class="ui-icon" src="img/ui-icons/gear.png" alt=""> ${tr('ui.level.settingsTitle')}</h2>
                        <button type="button" class="settings-close-btn" id="close-settings-x" aria-label="${tr('ui.common.close')}"></button>
                    </div>
                    <div class="settings-tabs" role="tablist">
                        <button type="button" class="settings-tab${activeTab === 'level' ? ' active' : ''}" role="tab" aria-selected="${activeTab === 'level' ? 'true' : 'false'}" data-tab="level">${tr('ui.apps.tabLevel')}</button>
                        <button type="button" class="settings-tab${activeTab === 'apps' ? ' active' : ''}" role="tab" aria-selected="${activeTab === 'apps' ? 'true' : 'false'}" data-tab="apps">${autresAppsLabel()}</button>
                    </div>
                    <div class="settings-modal-body">
                      <div class="settings-tab-panel" data-panel="level"${activeTab !== 'level' ? ' hidden' : ''}>
                        <div class="tolerance-control">
                            <h3 class="niveaux-titre">${tr('ui.level.levelsTitle')}</h3>
                            <p class="niveaux-aide">${tr('ui.level.levelsHelp')}</p>
                            <ul class="niveaux-liste">${niveauxHtml}
                            </ul>
                            <p class="tolerance-note">${tr('ui.level.toleranceNote')}</p>
                        </div>
                        <div class="language-control">
                            <div class="language-header">
                                <span class="language-title"><img class="ui-icon ui-icon--sm" src="img/ui-icons/globe.png" alt=""> ${tr('ui.level.languageLabel')}</span>
                                <span class="language-current-name">${escapeHtml(currentLangObj ? currentLangObj.label : currentLang.toUpperCase())}</span>
                            </div>
                            <div class="language-flags" role="group" aria-label="${escapeHtml(tr('ui.level.languageLabel'))}">${flagsHtml}</div>
                        </div>
                      </div>
                      <div class="settings-tab-panel" data-panel="apps"${activeTab !== 'apps' ? ' hidden' : ''}>
                        <div id="settings-autres-apps"></div>
                      </div>
                    </div>
                </div>
            </div>
        `;

        const tabs = container.querySelectorAll('.settings-tab');
        const panels = container.querySelectorAll('.settings-tab-panel');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const target = tab.getAttribute('data-tab');
                tabs.forEach(t => {
                    const isActive = t === tab;
                    t.classList.toggle('active', isActive);
                    t.setAttribute('aria-selected', isActive ? 'true' : 'false');
                });
                panels.forEach(p => { p.hidden = p.getAttribute('data-panel') !== target; });
            });
        });

        // Onglet « Mes autres apps » : contenu commun aux 5 apps (autres-apps/autres-apps.js)
        if (window.AutresApps) window.AutresApps.render(document.getElementById('settings-autres-apps'));

        container.querySelectorAll('.language-flag-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const lang = btn.getAttribute('data-lang');
                if (lang && window.textManager && typeof window.textManager.setLanguage === 'function') {
                    window.textManager.setLanguage(lang);
                }
            });
        });

        const closeModal = () => {
            container.innerHTML = '';
        };

        document.getElementById('close-settings-x')?.addEventListener('click', closeModal);
        document.getElementById('difficulty-settings-modal')?.addEventListener('click', (e) => {
            if (e.target.id === 'difficulty-settings-modal') closeModal();
        });
    },

    /**
     * Conseil sur la tendance : moyenne SIGNÉE des écarts (négatif = en avance, positif = en retard).
     * Sous SEUIL_TENDANCE_MS, le joueur est considéré comme centré.
     */
    tendencyHtml(delays, reussi) {
        const SEUIL_TENDANCE_MS = 10;
        // Mêmes temps que les statistiques affichées au-dessus
        const nums = levelProgression.countedDelays(delays).filter(d => typeof d === 'number' && Number.isFinite(d));
        const ecart = nums.length ? nums.reduce((a, b) => a + Math.abs(b), 0) / nums.length : Infinity;

        let groupe = 'dur';
        if (ecart < 50) groupe = reussi ? (ecart < 25 ? 'top' : 'bien') : 'presque';
        else if (ecart < 100 || (reussi && nums.length)) groupe = 'moyen';
        const bravo = messageAuHasard(`ui.level.bravo.${groupe}`, Math.round(ecart));

        let conseil = '';
        let icone = ICONE_ASTUCE;
        if (nums.length >= 2) {
            const moyenne = nums.reduce((a, b) => a + b, 0) / nums.length;
            let sens = 'centered';
            if (moyenne <= -SEUIL_TENDANCE_MS) sens = 'early';
            else if (moyenne >= SEUIL_TENDANCE_MS) sens = 'late';
            if (sens === 'centered') icone = '<img class="level-astuce-icone" src="img/ui-icons/target.png" alt="">';
            conseil = messageAuHasard(`ui.level.tendency.${sens}`, Math.round(Math.abs(moyenne)));
        }
        // Une phrase par ligne dans le cadre : le constat, puis le conseil
        const phrases = conseil.split(/(?<=[.。।])\s*(?=\S)/).map(p => `<span class="level-astuce-phrase">${p}</span>`).join('');
        return `
            <p class="level-bravo">${bravo}</p>
            ${conseil ? `<div class="level-astuce">${icone}<p class="level-astuce-texte">${phrases}</p></div>` : ''}`;
    },

    /**
     * Choix 1 voix / 2 voix, proposé seulement quand l'exercice est gagné à 1 voix à ce niveau.
     * Après une première victoire à 1 voix, « 2 voix » est présélectionné : c'est la proposition.
     */
    voixChoixHtml(reussi) {
        this.voixJouee = null;
        this.voixChoisie = null;
        if (!levelProgression.canPlayDuo()) return '';
        const info = levelProgression.getLevelInfo();
        const duoGagne = levelProgression.getExerciseState(info.rhythm, info.speed, 'duo')[levelProgression.difficulty]?.passed;
        const proposition = reussi && !levelProgression.isDuo() && !duoGagne;
        // Le mode ne change qu'après l'affichage : le tableau doit rester celui de la partie jouée
        this.voixJouee = levelProgression.mode;
        this.voixChoisie = proposition ? 'duo' : levelProgression.mode;
        const bouton = (mode, icone) => `
                <button type="button" class="ex-mode ${this.voixChoisie === mode ? 'is-active' : ''}" data-mode="${mode}" aria-pressed="${this.voixChoisie === mode}">
                    <span class="ex-mode-icone" aria-hidden="true">${icone}</span>${libelleVoix(mode)}
                </button>`;
        return `
            <div class="voix-choix${proposition ? ' is-proposition' : ''}">
                <p class="voix-choix-texte">${escapeHtml(tr(proposition ? 'ui.level.duoOffer' : 'ui.level.voicesChoice'))}</p>
                <div class="ex-modes" role="group" aria-label="${escapeHtml(tr('ui.level.voicesLabel'))}">
                    ${bouton('simple', '<span class="ex-mode-rond"></span>')}${bouton('duo', '<span class="ex-mode-rond"></span><span class="ex-mode-rond ex-mode-rond--b"></span>')}
                </div>
            </div>`;
    },

    /** Libellé du bouton « Rejouer » : il annonce le changement de voix quand il y en a un */
    libelleRejouer(cleParDefaut) {
        if (this.voixJouee && this.voixChoisie && this.voixJouee !== this.voixChoisie) {
            return escapeHtml(tr('ui.level.playMode', { mode: libelleVoix(this.voixChoisie) }));
        }
        return tr(cleParDefaut);
    },

    bindVoixChoix(boutonRejouer, cleParDefaut) {
        const container = document.getElementById('level-ui-container');
        if (!container?.querySelector('.voix-choix')) {
            this.voixJouee = null;
            this.voixChoisie = null;
            return;
        }
        if (this.voixChoisie && this.voixChoisie !== levelProgression.mode) levelProgression.setMode(this.voixChoisie);
        container.querySelectorAll('.voix-choix .ex-mode').forEach(btn => {
            btn.addEventListener('click', () => {
                this.voixChoisie = btn.getAttribute('data-mode');
                levelProgression.setMode(this.voixChoisie);
                container.querySelectorAll('.voix-choix .ex-mode').forEach(b => {
                    const actif = b === btn;
                    b.classList.toggle('is-active', actif);
                    b.setAttribute('aria-pressed', String(actif));
                });
                const libelle = boutonRejouer?.querySelector('.libelle-rejouer');
                if (libelle) libelle.innerHTML = this.libelleRejouer(cleParDefaut);
            });
        });
    },

    /** Sous le titre du résultat : l'exercice qui vient d'être joué (« Rumba • 120 BPM • Pro ») */
    exerciceJoueHtml() {
        const info = levelProgression.getLevelDisplayInfo();
        const parties = [info.displayRhythm, info.displaySpeed, presetLabel(levelProgression.getDifficultyPreset())];
        if (levelProgression.isDuo()) parties.push(libelleVoix('duo'));
        return `<p class="resultat-exercice">${parties.map(p => `<span>${escapeHtml(p)}</span>`).join(' • ')}</p>`;
    },

    computeDelayStats(delays, tickIntervalMs) {
        const nbCoups = delays && delays.length ? delays.length : 0;
        const evaluated = levelProgression.countedDelays(delays);
        const numericDelays = evaluated.filter(d => typeof d === 'number' && Number.isFinite(d));
        const signedAverage = numericDelays.length ? numericDelays.reduce((sum, d) => sum + d, 0) / numericDelays.length : 0;
        const absoluteAverage = numericDelays.length ? numericDelays.reduce((sum, d) => sum + Math.abs(d), 0) / numericDelays.length : 0;
        const variance = numericDelays.length ? numericDelays.reduce((sum, d) => sum + Math.pow(d - signedAverage, 2), 0) / numericDelays.length : 0;
        const ecartType = Math.sqrt(variance);

        return {
            nbCoups,
            absoluteAverageDisplay: numericDelays.length ? absoluteAverage.toFixed(2) : '0.00',
            ecartTypeDisplay: numericDelays.length ? ecartType.toFixed(2) : '0.00',
            tickIntervalDisplay: Number.isFinite(tickIntervalMs) && tickIntervalMs > 0 ? tickIntervalMs.toFixed(2) : '—'
        };
    },

    buildDelayRows(delays, maxTolerance) {
        // Mode 2 voix : chaque ligne porte la couleur de sa voix, la deuxième voix est décalée vers la droite
        const voix = Array.isArray(this.voix) && this.voix.length === (delays || []).length ? this.voix : null;
        const duo = !!(voix && levelProgression.isDuo());
        const voixDe = index => (duo ? (voix[index] === 'b' ? 'b' : 'a') : '');
        return (delays || []).map((d, index) => this.ligneVoix(this.ligneEcart(d, index, maxTolerance), voixDe(index), index))
            .join('') || `<tr><td colspan="3">${tr('ui.level.noClick')}</td></tr>`;
    },

    ligneVoix(ligne, voix, index) {
        if (!voix) return ligne;
        const element = voix === 'b' ? batterieActuelle().b : batterieActuelle().a;
        const nom = escapeHtml(nomElement(element));
        const symbole = window.IconesBatterie ? window.IconesBatterie.html(element, voix, nom)
            : `<span class="voix-point" role="img" aria-label="${nom}" title="${nom}"></span>`;
        return ligne
            .replace(/<tr( class="([^"]*)")?>/, (tout, attr, classes) => `<tr class="${classes ? `${classes} ` : ''}voix-ligne voix-${voix}">`)
            .replace(`<td>${index + 1}</td>`, `<td>${symbole}${index + 1}</td>`);
    },

    ligneEcart(d, index, maxTolerance) {
        if (index === 0 && !levelProgression.isGoodDelay(d)) {
            const valText = d === 'OUT' ? tr('ui.level.missed') : `${Number(d).toFixed(2)} ms`;
            return `
                <tr class="row-warmup">
                    <td>${index + 1}</td>
                    <td class="offset-neutral">${valText}</td>
                    <td class="offset-direction"><span class="badge-neutral">${tr('ui.level.firstBeat')}</span> ${tr('ui.level.notCounted')}</td>
                </tr>
            `;
        }
        if (d === 'OUT') {
            // Débutant : un temps manqué n'est pas une erreur, la ligne reste neutre (pas de rouge)
            if (levelProgression.getDifficultyPreset().missedIsError === false) {
                return `
                <tr class="row-manque">
                    <td>${index + 1}</td>
                    <td class="offset-neutral">${tr('ui.level.missed')}</td>
                    <td class="offset-direction"><span class="badge-neutral">${tr('ui.level.missedNoPenalty')}</span></td>
                </tr>
            `;
            }
            return `
                <tr>
                    <td>${index + 1}</td>
                    <td class="offset-invalid">${tr('ui.level.missed')}</td>
                    <td class="offset-direction"><span class="badge-invalid">OUT</span> ${tr('ui.feedback.missedBeat')}</td>
                </tr>
            `;
        }
        const isAdvance = d < 0;
        const isRetard = d > 0;
        const isValid = Math.abs(d) <= maxTolerance && Math.abs(d) < 500;
        // Très précis : un symbole seul, le message du haut décrit déjà la partie
        if (isValid && Math.abs(d) <= SEUIL_BIEN_MS) {
            const type = Math.abs(d) < SEUIL_PARFAIT_MS ? 'parfait' : 'bien';
            return `
            <tr class="row-${type}">
                <td>${index + 1}</td>
                <td class="offset-valid">${Number(d).toFixed(2)} ms</td>
                <td class="offset-direction offset-symbole">${symboleEcart(type)}</td>
            </tr>
        `;
        }
        const directionText = isAdvance ? tr('ui.level.early') : (isRetard ? tr('ui.level.late') : tr('ui.level.onTime'));
        const arrow = isAdvance ? '<img class="ui-icon ui-icon--sm" src="img/ui-icons/arrow-left.png" alt="">' : (isRetard ? '<img class="ui-icon ui-icon--sm" src="img/ui-icons/arrow-up.png" alt="">' : '<img class="ui-icon ui-icon--sm" src="img/ui-icons/circle.png" alt="">');
        const valueClass = isValid ? 'offset-valid' : 'offset-invalid';
        const badgeClass = isValid ? 'badge-valid' : 'badge-invalid';
        const statusLabel = isValid ? tr('ui.results.valid') : (Math.abs(d) >= 500 ? tr('ui.level.wrongMissed') : tr('ui.results.invalid'));
        return `
            <tr>
                <td>${index + 1}</td>
                <td class="${valueClass}">${Number(d).toFixed(2)} ms</td>
                <td class="offset-direction"><span class="${badgeClass}">${statusLabel}</span> ${arrow} ${directionText}</td>
            </tr>
        `;
    },

    /**
     * Crée le conteneur d'interface s'il n'existe pas
     */
    ensureContainerExists() {
        if (!document.getElementById('level-ui-container')) {
            const container = document.createElement('div');
            container.id = 'level-ui-container';
            document.body.appendChild(container);
        }
    },

    /**
     * Charge le CSS des niveaux s'il n'est pas présent
     */
    ensureCssLoaded() {
        if (!document.getElementById('levels-css')) {
            const link = document.createElement('link');
            link.id = 'levels-css';
            link.rel = 'stylesheet';
            link.href = 'css/levels.css';
            document.head.appendChild(link);
        }
    },

    /**
     * Affiche la fenêtre d'annonce du niveau (Modal cliquable)
     * @param {Function} onComplete - Fonction à appeler après validation
     */
    showLevelAnnouncement(displayInfo, theme, onComplete, onOpenPicker) {
        this._lastAnnouncementArgs = { theme, onComplete, onOpenPicker };
        this.ensureContainerExists();
        const info = displayInfo || levelProgression.getLevelDisplayInfo();
        const preset = levelProgression.getDifficultyPreset();
        const maxError = levelProgression.getDynamicMaxError();

        const html = `
            <div class="level-window announcement">
                ${this.closeButtonHtml()}
                <div class="window-content">
                    <div class="window-header">
                        <h1 class="level-main-title">${info.displayLevel}</h1>
                        <div class="level-sub-info">
                            <span class="rhythm-badge">${info.displayRhythm}</span>
                            <span class="speed-badge">${info.displaySpeed}</span>
                        </div>
                        <div class="announcement-difficulty-badge" id="announcement-difficulty-badge">
                            <img class="ui-icon ui-icon--sm" src="${preset.icon}" alt=""> <span class="badge-texte">${badgeText(preset, maxError).split(' • ').map(bout => `<span>${bout}</span>`).join(' • ')}</span>
                        </div>
                    </div>
                    <div class="window-body">
                        ${voixLegendeHtml(levelProgression.isDuo(), 'annonce')}
                        <p class="level-intro">${levelProgression.isDuo() ? tr('ui.level.introDuo') : tr('ui.level.intro')}</p>
                    </div>
                    <div class="level-best-player" id="level-best-player" aria-live="polite"></div>
                    <div class="window-footer">
                        <button id="level-start-btn" class="action-btn start"><img class="ui-icon" src="img/ui-icons/play-game.png" alt=""> ${tr('ui.level.startExercise')}</button>
                    </div>
                </div>
            </div>
        `;

        this.render(html);
        this.applyTheme(theme);
        this.loadBestPlayer();

        const startBtn = document.getElementById('level-start-btn');
        if (startBtn) {
            const handleEnterKey = (event) => {
                if (event.key === 'Enter' && document.activeElement?.id !== 'level-close-x') {
                    event.preventDefault();
                    startBtn.click();
                }
            };

            document.addEventListener('keydown', handleEnterKey);
            startBtn.focus();

            startBtn.addEventListener('click', () => {
                document.removeEventListener('keydown', handleEnterKey);
                this.clearScreen();
                if (onComplete) onComplete();
            });

            // La croix ramène à la grille « Tous les exercices »
            this.bindCloseButton(onOpenPicker, () => document.removeEventListener('keydown', handleEnterKey));
        }
    },

    /**
     * Affiche la fenêtre de réussite (Modale)
     * @param {number} averageError - Erreur moyenne
     * @param {number[]} delays - Tableau des délais mesurés
     * @param {number} tickIntervalMs - Intervalle entre tics en millisecondes
     * @param {Function} onNext - Fonction pour passer au niveau suivant
     */
    showSuccessModal(averageError, delays, tickIntervalMs, theme, onNext, onClose, onReplay = null, errorStats = null) {
        this.ensureContainerExists();
        const maxError = levelProgression.getDynamicMaxError();
        const preset = levelProgression.getDifficultyPreset();
        const errorInfo = errorStats
            ? tr('ui.level.errorsCount', { total: errorStats.totalErrors, max: errorStats.maxErrorsAllowed })
            : errorsMaxText(preset.maxErrorsAllowed);

        const { nbCoups, absoluteAverageDisplay, ecartTypeDisplay, tickIntervalDisplay } = this.computeDelayStats(delays, tickIntervalMs);
        const rows = this.buildDelayRows(delays, maxError);
        const voixChoix = this.voixChoixHtml(true);

        const html = `
            <div class="level-window success">
                ${this.closeButtonHtml()}
                <div class="window-content">
                    <div class="window-header">
                        <div class="icon-large"><img class="ui-icon ui-icon--xl" src="img/ui-icons/party.png" alt=""></div>
                        <h2>${tr('ui.level.success')}</h2>
                        ${this.exerciceJoueHtml()}
                    </div>
                    <div class="window-body">
                        <p class="hint">${tr('ui.level.goal', { label: presetLabel(preset), ms: maxError.toFixed(0), errors: errorInfo }).replace(/≤ (\d+) /, '≤\u00a0$1\u00a0')}</p>
                        <div class="stat-context">
                            <span class="stat-context-label">${tr('ui.level.tickInterval')}</span>
                            <span class="stat-context-value">${tickIntervalDisplay} ms</span>
                        </div>
                        <div class="stats-row">
                            <div class="stat-item stat-absolute-average">
                                <span class="stat-label">${tr('ui.level.absAverage')}</span>
                                <span class="stat-value">${absoluteAverageDisplay} ms</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">${tr('ui.level.stdDev')}</span>
                                <span class="stat-value">${ecartTypeDisplay} ms</span>
                            </div>
                        </div>
                        ${this.tendencyHtml(delays, true)}
                        <div class="stat-table">
                            <span class="stat-label">${tr('ui.level.detail', { n: nbCoups })}</span>
                            ${levelProgression.isDuo() ? voixLegendeHtml(true, 'resultat') : ''}
                            <table class="offset-table${levelProgression.isDuo() ? ' offset-table--duo' : ''}">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>${tr('ui.level.offset')}</th>
                                        <th>${tr('ui.level.position')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${rows}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="level-best-player" id="level-best-player" aria-live="polite"></div>
                    ${voixChoix}
                    <div class="window-footer${onReplay ? ' footer-deux' : ''}">
                        ${onReplay ? `<button id="btn-replay-level" class="action-btn replay"><img class="ui-icon" src="img/ui-icons/retry.png" alt=""> <span class="libelle-rejouer">${this.libelleRejouer('ui.level.replay')}</span></button>` : ''}
                        <button id="btn-next-level" class="action-btn">${tr('ui.level.next')} <img class="ui-icon" src="img/ui-icons/arrow-next.png" alt=""></button>
                    </div>
                </div>
            </div>
        `;

        this.render(html);
        this.applyTheme(theme);
        this.loadBestPlayer();

        // Demande d'avis Google Play (module commun « Mes autres apps ») : compte une réussite
        if (window.AutresApps && typeof window.AutresApps.noteSuccess === 'function') {
            setTimeout(() => window.AutresApps.noteSuccess(), 2000);
        }

        const nextBtn = document.getElementById('btn-next-level');
        if (nextBtn) {
            const handleEnterKey = (event) => {
                if (event.key === 'Enter') {
                    event.preventDefault();
                    nextBtn.click();
                }
            };

            document.addEventListener('keydown', handleEnterKey);
            nextBtn.focus();

            nextBtn.addEventListener('click', () => {
                if (onNext) onNext();
                document.removeEventListener('keydown', handleEnterKey);
            });
            // « Rejouer » : même exercice, pour améliorer son score (ou le jouer à 2 voix)
            const replayBtn = document.getElementById('btn-replay-level');
            this.bindVoixChoix(replayBtn, 'ui.level.replay');
            if (replayBtn && onReplay) {
                replayBtn.addEventListener('click', () => {
                    document.removeEventListener('keydown', handleEnterKey);
                    onReplay();
                });
            }
            this.bindCloseButton(onClose, () => document.removeEventListener('keydown', handleEnterKey));
        }
    },

    /**
     * Affiche la fenêtre d'échec (Modale)
     * @param {number} averageError - Erreur moyenne
     * @param {number[]} delays - Tableau des délais mesurés
     * @param {number} tickIntervalMs - Intervalle entre tics en millisecondes
     * @param {Function} onRetry - Fonction pour réessayer
     */
    showFailureModal(averageError, delays, tickIntervalMs, theme, onRetry, errorStats = null, onClose = null) {
        this.ensureContainerExists();
        const maxError = levelProgression.getDynamicMaxError();
        const preset = levelProgression.getDifficultyPreset();

        const { nbCoups, absoluteAverageDisplay, ecartTypeDisplay, tickIntervalDisplay } = this.computeDelayStats(delays, tickIntervalMs);
        const rows = this.buildDelayRows(delays, maxError);
        const voixChoix = this.voixChoixHtml(false);
        const errorInfo = errorStats
            ? tr('ui.level.errorsCount', { total: errorStats.totalErrors, max: errorStats.maxErrorsAllowed })
            : ` • ${errorsMaxText(preset.maxErrorsAllowed)}`;

        const html = `
            <div class="level-window failure">
                ${this.closeButtonHtml()}
                <div class="window-content">
                    <div class="window-header">
                        <div class="icon-large"><img class="ui-icon ui-icon--xl" src="img/ui-icons/sad.png" alt=""></div>
                        <h2>${tr('ui.level.failure')}</h2>
                        ${this.exerciceJoueHtml()}
                    </div>
                    <div class="window-body">
                        <p class="hint">${tr('ui.level.goal', { label: presetLabel(preset), ms: maxError.toFixed(0), errors: errorInfo }).replace(/≤ (\d+) /, '≤\u00a0$1\u00a0')}</p>
                        <div class="stat-context">
                            <span class="stat-context-label">${tr('ui.level.tickInterval')}</span>
                            <span class="stat-context-value">${tickIntervalDisplay} ms</span>
                        </div>
                        <div class="stats-row">
                            <div class="stat-item stat-absolute-average">
                                <span class="stat-label">${tr('ui.level.absAverage')}</span>
                                <span class="stat-value">${absoluteAverageDisplay} ms</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">${tr('ui.level.stdDev')}</span>
                                <span class="stat-value">${ecartTypeDisplay} ms</span>
                            </div>
                        </div>
                        ${this.tendencyHtml(delays, false)}
                        <div class="stat-table">
                            <span class="stat-label">${tr('ui.level.detail', { n: nbCoups })}</span>
                            ${levelProgression.isDuo() ? voixLegendeHtml(true, 'resultat') : ''}
                            <table class="offset-table${levelProgression.isDuo() ? ' offset-table--duo' : ''}">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>${tr('ui.level.offset')}</th>
                                        <th>${tr('ui.level.position')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${rows}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="level-best-player" id="level-best-player" aria-live="polite"></div>
                    ${voixChoix}
                    <div class="window-footer">
                        <button id="btn-retry-level" class="action-btn retry"><img class="ui-icon" src="img/ui-icons/retry.png" alt=""> <span class="libelle-rejouer">${this.libelleRejouer('ui.level.retry')}</span></button>
                    </div>
                </div>
            </div>
        `;

        this.render(html);
        this.applyTheme(theme);
        this.loadBestPlayer();

        const retryBtn = document.getElementById('btn-retry-level');
        if (retryBtn) {
            const handleEnterKey = (event) => {
                if (event.key === 'Enter') {
                    event.preventDefault();
                    retryBtn.click();
                }
            };

            document.addEventListener('keydown', handleEnterKey);
            retryBtn.focus();
            this.bindVoixChoix(retryBtn, 'ui.level.retry');

            retryBtn.addEventListener('click', () => {
                if (onRetry) onRetry();
                document.removeEventListener('keydown', handleEnterKey);
            });
            this.bindCloseButton(onClose, () => document.removeEventListener('keydown', handleEnterKey));
        }
    },

    /**
     * Croix de fermeture des fenêtres d'exercice et de résultat
     */
    closeButtonHtml() {
        return `<button type="button" class="level-close-btn" id="level-close-x" aria-label="${tr('ui.common.close')}" title="${tr('ui.common.close')}"></button>`;
    },

    bindCloseButton(onClose, cleanup) {
        const closeBtn = document.getElementById('level-close-x');
        if (!closeBtn) return;
        const handleEscape = (event) => {
            if (!closeBtn.isConnected) {
                document.removeEventListener('keydown', handleEscape);
                return;
            }
            if (event.key === 'Escape') {
                event.preventDefault();
                closeBtn.click();
            }
        };
        document.addEventListener('keydown', handleEscape);
        closeBtn.addEventListener('click', () => {
            document.removeEventListener('keydown', handleEscape);
            if (cleanup) cleanup();
            if (onClose) onClose();
            else this.clearScreen();
        });
    },

    /**
     * Grille « Tous les exercices » : une ligne par rythme (couleur + icône),
     * une case par vitesse (camaïeu : plus foncé quand le BPM monte),
     * trois boutons de niveau par case (icône en haut, résultat dessous).
     * Débutant toujours ouvert, Pro ouvert quand Débutant est réussi, Expert quand Pro est réussi.
     */
    showExercisePicker({ onPlay, onContinue } = {}) {
        this._lastPickerArgs = { onPlay, onContinue };
        this.ensureContainerExists();
        const current = levelProgression.getLevelInfo();
        const currentLevel = levelProgression.currentLevel;
        const exercises = levelProgression.getAllExercises();
        const nbSpeeds = levelProgression.speeds.length;

        const levelButton = (ex, preset, st, name) => {
            const label = presetLabel(preset);
            let stateClass;
            let sub;
            if (!st.unlocked) {
                stateClass = 'is-locked';
                sub = '<img class="ex-lvl-lock" src="img/ui-icons/lock.png" alt="">';
            } else if (st.passed && st.best !== null) {
                stateClass = 'is-done';
                sub = `${Math.round(st.best)}<small>ms</small>`;
            } else if (st.passed) {
                stateClass = 'is-done is-legacy';
                sub = '<img class="ex-lvl-ok" src="img/ui-icons/check.png" alt="">';
            } else {
                stateClass = 'is-open';
                sub = ''; // à jouer : tout le bouton est cliquable, rien sous le symbole
            }
            let aria;
            if (!st.unlocked) aria = tr('ui.exercises.locked', { label });
            else if (st.passed && st.best !== null) aria = tr('ui.exercises.playBest', { name, label, ms: Math.round(st.best) });
            else aria = tr('ui.exercises.play', { name, label });
            return `
                <button type="button" class="ex-lvl ${stateClass}" data-level="${ex.level}" data-difficulty="${preset.id}"
                    ${st.unlocked ? '' : 'disabled'} aria-label="${escapeHtml(aria)}" title="${escapeHtml(aria)}">
                    <img class="ex-lvl-icon" src="${preset.icon}" alt="">
                    ${sub ? `<span class="ex-lvl-sub">${sub}</span>` : ''}
                </button>`;
        };

        const rows = levelProgression.rhythms.map((rhythm, rhythmIndex) => {
            const style = RHYTHM_STYLES[rhythm] || { hue: 210, icon: '🎵' };
            const rhythmName = rhythmLabel(rhythm);
            const cards = exercises.filter(ex => ex.rhythm === rhythm).map(ex => {
                const state = levelProgression.getExerciseState(ex.rhythm, ex.speed);
                const name = `${rhythmName} ${ex.speed} BPM`;
                const colors = shadeColors(style.hue, [...levelProgression.speeds].sort((a, b) => a - b).indexOf(ex.speed), nbSpeeds);
                const buttons = Object.values(DIFFICULTY_PRESETS)
                    .map(preset => levelButton(ex, preset, state[preset.id], name)).join('');
                return `
                    <li class="ex-card ${ex.level === currentLevel ? 'is-current' : ''}" style="--card-bg:${colors.bg};--card-fg:${colors.fg}">
                        <span class="ex-card-bpm">${ex.speed}<small> BPM</small></span>
                        <span class="ex-card-levels">${buttons}</span>
                    </li>`;
            }).join('');

            return `
                <section class="ex-row ${rhythm === current?.rhythm ? 'is-active' : ''}" style="--row-color:${shadeColors(style.hue, 2, nbSpeeds).bg}">
                    <h3 class="ex-row-head">
                        <span class="ex-row-icon" aria-hidden="true">${style.icon}</span>
                        <span class="ex-row-name">${escapeHtml(rhythmName)}</span>
                    </h3>
                    <ul class="ex-row-cards">${cards}</ul>
                </section>`;
        }).join('');

        const legendIcons = `<span class="ex-legend-title">${tr('ui.exercises.legendPrecision')}</span>` + Object.values(DIFFICULTY_PRESETS).map(preset =>
            `<span class="ex-legend-item"><img src="${preset.icon.replace('.svg', '-blanc.svg')}" alt=""> ${presetLabel(preset)}</span>`
        ).join('');
        // Meilleur score réalisé, toujours visible au-dessus de la liste ; un toucher mène à son exercice
        const record = levelProgression.getBestResult();
        const recordHtml = record ? `
                <button type="button" class="ex-record" id="exercise-record-btn">
                    <img class="ex-record-icon" src="img/ui-icons/trophy.png" alt="">
                    <span class="ex-record-label">${tr('ui.exercises.legendBest')}</span>
                    <span class="ex-record-name">${escapeHtml(rhythmLabel(record.rhythm))}</span>
                    <span class="ex-record-bpm">${record.speed} BPM</span>
                    <span class="ex-chip is-done">${Math.round(record.best)}<small>ms</small></span>
                </button>` : '';

        const duo = levelProgression.isDuo();
        const suffixeMode = duo ? ` · ${tr('ui.exercises.modeDuo')}` : '';
        const nextName = current ? `${rhythmLabel(current.rhythm)} ${current.speed} BPM${suffixeMode}` : '';
        const html = `
            <div class="settings-modal-card exercise-picker" role="dialog" aria-modal="true" aria-labelledby="exercise-picker-title">
                <div class="settings-modal-header">
                    <h2 id="exercise-picker-title">${tr('ui.exercises.title')}</h2>
                    <button type="button" class="ex-header-settings" id="exercise-settings-btn" aria-label="${tr('ui.common.settings')}" title="${tr('ui.common.settings')}">
                        <img src="img/ui-icons/gear.png" alt="">
                    </button>
                </div>
                ${recordHtml}
                <div class="exercise-picker-body">
                    <div class="ex-intro">
                        <div class="ex-legend">${legendIcons}</div>
                    </div>
                    <div class="ex-rows">${rows}</div>
                </div>
                <div class="exercise-picker-footer">
                    <button type="button" id="exercise-continue-btn" class="action-btn">
                        <img class="ui-icon" src="img/ui-icons/play-game.png" alt=""> <span id="exercise-continue-label">${tr('ui.exercises.continue', { name: escapeHtml(nextName) })}</span>
                    </button>
                </div>
            </div>
        `;

        this.render(html);

        const container = document.getElementById('level-ui-container');
        // « nearest » : la carte en cours devient visible sans cacher le choix 1 voix / 2 voix quand elle est en haut
        container?.querySelector('.ex-card.is-current')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });

        container?.querySelectorAll('.ex-lvl:not([disabled])').forEach(btn => {
            btn.addEventListener('click', () => {
                const level = parseInt(btn.getAttribute('data-level'), 10);
                const difficulty = btn.getAttribute('data-difficulty');
                if (onPlay) onPlay(level, difficulty);
            });
        });

        document.getElementById('exercise-settings-btn')?.addEventListener('click', () => this.showSettingsModal());

        // Sélection faite depuis le meilleur score : le bouton du bas lance cet exercice, au même niveau
        let choisi = null;
        document.getElementById('exercise-record-btn')?.addEventListener('click', () => {
            const bouton = container?.querySelector(`.ex-lvl[data-level="${record.level}"][data-difficulty="${record.difficulty}"]`);
            if (!bouton) return;
            choisi = record;
            container.querySelectorAll('.ex-card.is-current').forEach(c => c.classList.remove('is-current'));
            container.querySelectorAll('.ex-lvl.is-selected').forEach(b => b.classList.remove('is-selected'));
            const carte = bouton.closest('.ex-card');
            carte.classList.add('is-current');
            container.querySelectorAll('.ex-row.is-active').forEach(r => r.classList.remove('is-active'));
            carte.closest('.ex-row').classList.add('is-active');
            bouton.classList.add('is-selected');
            carte.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
            const libelle = document.getElementById('exercise-continue-label');
            if (libelle) libelle.textContent = tr('ui.exercises.continue', { name: `${rhythmLabel(record.rhythm)} ${record.speed} BPM${suffixeMode}` });
            equilibreTextes(container);
        });

        document.getElementById('exercise-continue-btn')?.addEventListener('click', () => {
            if (choisi && onPlay) onPlay(choisi.level, choisi.difficulty);
            else if (onContinue) onContinue();
        });
    },

    render(html) {
        const container = document.getElementById('level-ui-container');
        if (container) {
            container.innerHTML = html;
            // Force reflow pour l'animation
            container.style.display = 'none';
            container.offsetHeight; 
            container.style.display = 'flex';
            // Fenêtre de résultat : fond sans flou (le flou empêchait certains téléphones de dessiner le tableau)
            const resultat = !!container.querySelector('.level-window.success, .level-window.failure');
            container.classList.toggle('fond-resultat', resultat);
            equilibreTextes(container);
            if (resultat) this.revelerLignes(container);
            // Démarrage : le jeu reste caché jusqu'à la première fenêtre (la liste des exercices)
            document.body.classList.remove('demarrage');
        }
    },

    /**
     * Lignes du tableau d'écarts affichées une à une (environ 1 s en tout).
     * Chaque ligne ajoutée fait redessiner le tableau ; un toucher affiche tout d'un coup.
     */
    revelerLignes(container) {
        clearTimeout(this.minuteurLignes);
        const lignes = [...container.querySelectorAll('.offset-table tbody tr')];
        if (!lignes.length) return;
        const sansAnimation = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (sansAnimation) return;
        lignes.forEach(l => l.classList.add('ligne-cachee'));
        const pas = Math.max(35, Math.min(90, Math.round(1000 / lignes.length)));
        let i = 0;
        const fenetre = container.querySelector('.level-window');
        const toutAfficher = () => {
            clearTimeout(this.minuteurLignes);
            lignes.forEach(l => l.classList.remove('ligne-cachee'));
            fenetre?.removeEventListener('pointerdown', toutAfficher);
        };
        const suivante = () => {
            if (!lignes[i] || !lignes[i].isConnected) return toutAfficher();
            lignes[i].classList.remove('ligne-cachee');
            i += 1;
            if (i < lignes.length) this.minuteurLignes = setTimeout(suivante, pas);
            else fenetre?.removeEventListener('pointerdown', toutAfficher);
        };
        fenetre?.addEventListener('pointerdown', toutAfficher);
        this.minuteurLignes = setTimeout(suivante, 250);
    },

    applyTheme(theme) {
        const container = document.querySelector('#level-ui-container .level-window');
        if (!container) {
            return;
        }

        applyThemeClasses(container, theme);

        const speedBadge = container.querySelector('.speed-badge');
        if (speedBadge) {
            TEMPO_TIER_CLASSES.forEach(cls => speedBadge.classList.remove(cls));
            if (theme?.tempoClass) {
                speedBadge.classList.add(theme.tempoClass);
            }
        }
    },

    /**
     * Record personnel de l'exercice en cours, au niveau d'exigence choisi
     * (les scores restent sur l'appareil, sans comparaison avec d'autres joueurs).
     */
    loadBestPlayer() {
        const bestPlayer = document.getElementById('level-best-player');
        const level = levelProgression.getLevelInfo();
        if (!bestPlayer || !level) return;
        const state = levelProgression.getExerciseState(level.rhythm, level.speed);
        const best = state[levelProgression.difficulty || 'debutant']?.best;
        bestPlayer.innerHTML = `<img class="ui-icon ui-icon--sm" src="img/ui-icons/trophy.png" alt=""> ` +
            // Les deux derniers mots restent ensemble : jamais un mot seul en fin de texte
            (typeof best === 'number' ? tr('ui.level.myBest', { ms: Math.round(best) }) : tr('ui.level.noMyBest')).replace(/ (\S+)$/, '\u00a0$1');
    },

    clearScreen() {
        this._lastAnnouncementArgs = null;
        this._lastPickerArgs = null;
        const container = document.getElementById('level-ui-container');
        if (container) container.innerHTML = '';
    },

    /**
     * Met à jour l'affichage de la progression
     * (Vide pour l'instant car géré par les fenêtres modales)
     */
    updateProgressDisplay() {
        // Implémentation future si nécessaire d'une barre permanente
    }
};
