const RHYTHM_THEME_MAP = {
    'default': 'theme-default',
    'rock': 'theme-rock',
    'bossa-nova': 'theme-bossa',
    'rumba': 'theme-rumba',
    'samba': 'theme-samba',
    // Nouveaux rythmes : réutilisent les 4 ambiances existantes
    'valse': 'theme-bossa',
    'shuffle': 'theme-rock',
    'tresillo': 'theme-rumba',
    'charleston': 'theme-samba',
    'tango': 'theme-rumba',
    'cha-cha': 'theme-samba',
    'clave-son': 'theme-rumba',
    'clave-rumba': 'theme-bossa',
    'funk': 'theme-rock',
    'afro-68': 'theme-samba',
    'cinq-temps': 'theme-bossa',
    'balkan': 'theme-rock'
};

const TEMPO_TIERS = [
    { max: 90, className: 'tempo-tier-slow', badgeClass: 'bpm-badge--slow' },
    { max: 130, className: 'tempo-tier-medium', badgeClass: 'bpm-badge--medium' },
    { max: 170, className: 'tempo-tier-fast', badgeClass: 'bpm-badge--fast' },
    { max: Infinity, className: 'tempo-tier-extreme', badgeClass: 'bpm-badge--extreme' }
];

export const RHYTHM_THEME_CLASSES = Array.from(new Set(Object.values(RHYTHM_THEME_MAP)));
export const TEMPO_TIER_CLASSES = TEMPO_TIERS.map(tier => tier.className);
export const BPM_BADGE_CLASSES = TEMPO_TIERS.map(tier => tier.badgeClass);
export const ALL_THEME_CLASSES = [...RHYTHM_THEME_CLASSES, ...TEMPO_TIER_CLASSES];

export function getThemeClasses(rhythmKey, bpm) {
    const rhythmClass = RHYTHM_THEME_MAP[rhythmKey] || RHYTHM_THEME_MAP.default;
    const tempoTier = TEMPO_TIERS.find(tier => bpm <= tier.max) || TEMPO_TIERS[TEMPO_TIERS.length - 1];

    return {
        rhythmClass,
        tempoClass: tempoTier?.className || TEMPO_TIERS[0].className,
        badgeClass: tempoTier?.badgeClass || BPM_BADGE_CLASSES[0]
    };
}

export function applyThemeClasses(element, theme, extraClasses = []) {
    if (!element) return;

    const classesToRemove = [...ALL_THEME_CLASSES, ...extraClasses];
    classesToRemove.forEach(cls => {
        if (cls) {
            element.classList.remove(cls);
        }
    });

    if (theme?.rhythmClass) {
        element.classList.add(theme.rhythmClass);
    }
    if (theme?.tempoClass) {
        element.classList.add(theme.tempoClass);
    }
}
