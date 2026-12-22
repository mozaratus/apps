/**
 * Symboles des éléments de batterie (dessins repris des réglages de batterie d'Impro Jam,
 * plus la cloche et les claves). IconesBatterie.html(element, voix) donne un rond blanc
 * cerclé de la couleur de la voix ('a' grand cercle, 'b' petit cercle), avec le dessin dedans.
 */
window.IconesBatterie = (function () {
    const SVG = {
        kick: '<svg viewBox="0 0 72 56"><circle cx="36" cy="27" r="22" fill="#2d6cdf" stroke="#999" stroke-width="3"/><circle cx="36" cy="27" r="15" fill="#f4f1e8"/><circle cx="36" cy="27" r="4" fill="#c33"/><path d="M18 46 L12 54 M54 46 L60 54" stroke="#888" stroke-width="3"/></svg>',
        snare: '<svg viewBox="0 0 72 56"><ellipse cx="36" cy="18" rx="26" ry="7" fill="#f4f1e8" stroke="#999" stroke-width="2"/><path d="M10 18 V36 A26 7 0 0 0 62 36 V18" fill="#b0b8c4" stroke="#999" stroke-width="2"/><path d="M17 22 V40 M29 24 V43 M43 24 V43 M55 22 V40" stroke="#666" stroke-width="2"/><path d="M14 48 L8 55 M58 48 L64 55" stroke="#888" stroke-width="2"/></svg>',
        cross: '<svg viewBox="0 0 72 56"><ellipse cx="36" cy="24" rx="26" ry="7" fill="#f4f1e8" stroke="#999" stroke-width="2"/><path d="M10 24 V40 A26 7 0 0 0 62 40 V24" fill="#b0b8c4" stroke="#999" stroke-width="2"/><path d="M14 30 L64 6" stroke="#b07a45" stroke-width="5" stroke-linecap="round"/></svg>',
        ride: '<svg viewBox="0 0 72 56"><ellipse cx="36" cy="16" rx="33" ry="9" fill="#c8941f" stroke="#a87a12" stroke-width="1.5"/><ellipse cx="36" cy="14" rx="7" ry="3" fill="#e6c25a"/><path d="M36 22 V54 M26 54 H46" stroke="#888" stroke-width="3"/></svg>',
        cowbell: '<svg viewBox="0 0 72 56"><path d="M22 10 H50 L60 50 H12 Z" fill="#9aa3ad" stroke="#666" stroke-width="2.5" stroke-linejoin="round"/><path d="M30 10 V3 H42 V10" fill="none" stroke="#666" stroke-width="3"/><path d="M27 18 L23 42" stroke="#d7dde3" stroke-width="3" stroke-linecap="round"/></svg>',
        claves: '<svg viewBox="0 0 72 56"><path d="M10 44 L58 14" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"/><path d="M14 14 L62 44" stroke="#b07a45" stroke-width="9" stroke-linecap="round"/></svg>'
    };
    const html = (element, voix, nom = '') => {
        const etiquette = nom ? ` role="img" aria-label="${nom}" title="${nom}"` : ' aria-hidden="true"';
        return `<span class="voix-icone voix-${voix}"${etiquette}>${SVG[element] || SVG.kick}</span>`;
    };
    return { html, SVG };
})();
