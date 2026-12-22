/**
 * Son de mise en place de l'aiguille : un bruit mécanique continu, fabriqué par calcul (aucun fichier).
 * Il part quand l'anneau quitte le centre et se verrouille (« clac ») quand le dernier anneau est en place.
 * Sa durée suit donc le tempo : deux temps du décompte.
 */
window.SonAiguille = (function () {
    const TAU = Math.PI * 2;

    // Hasard répétable : le même son à chaque partie
    function hasard(graine) {
        let s = graine;
        return () => {
            s = (s * 1664525 + 1013904223) >>> 0;
            return s / 2147483648 - 1;
        };
    }

    /** Vitesse de l'anneau (0 à 1) à l'instant u (0 à 1). 2 voix : deux trajets, un léger ralenti au milieu */
    function vitesse(u, duo) {
        const x = duo ? (u * 2) % 1 : u;
        return Math.sin(Math.PI * Math.pow(x, 0.85));
    }

    /** Filtre passe-bande simple ; la fréquence peut changer à chaque échantillon */
    function passeBande(taux) {
        let bas = 0, bande = 0;
        return (entree, freq, amorti) => {
            const f = 2 * Math.sin(Math.PI * Math.min(freq, taux / 7) / taux);
            bas += f * bande;
            bande += f * (entree - bas - amorti * bande);
            return bande;
        };
    }

    /** Ajoute un choc métallique : quelques résonances courtes et un grain de bruit */
    function choc(sortie, taux, instant, force, resonances, bruit) {
        const debut = Math.max(0, Math.round(instant * taux));
        const fin = Math.min(sortie.length, debut + Math.round(0.12 * taux));
        for (let i = debut; i < fin; i++) {
            const t = (i - debut) / taux;
            let v = bruit() * 0.5 * Math.exp(-t / 0.004);
            for (const [freq, duree, niveau] of resonances) v += Math.sin(TAU * freq * t) * Math.exp(-t / duree) * niveau;
            sortie[i] += v * force;
        }
    }

    const CLAC = [[620, 0.022, 0.5], [1450, 0.016, 0.6], [2700, 0.010, 0.45], [4100, 0.006, 0.3]];
    const CRAN = [[2100, 0.005, 0.5], [3400, 0.004, 0.45], [5200, 0.003, 0.25]];

    // Ouverture douce, puis arrêt net juste avant le verrouillage
    const enveloppe = (t, arret) => Math.min(1, t / 0.03) * Math.max(0, Math.min(1, (arret - t) / 0.03));

    const VARIANTES = {
        /** Petit moteur : engrenages qui montent puis redescendent avec la vitesse de l'anneau */
        moteur(sortie, taux, duree, duo, bruit) {
            const arret = duree - 0.05;
            const filtre = passeBande(taux);
            let engrenage = 0, axe = 0;
            for (let i = 0; i < arret * taux; i++) {
                const t = i / taux;
                const v = vitesse(t / duree, duo);
                const freq = 330 + 520 * v;
                engrenage += freq / taux;
                axe += freq / 14 / taux;
                const dents = Math.sin(TAU * engrenage) * 0.5 + Math.sin(TAU * 2 * engrenage + 0.6) * 0.35
                    + Math.sin(TAU * 3 * engrenage + 1.1) * 0.22 + Math.sin(TAU * 5 * engrenage) * 0.1;
                const tour = 0.72 + 0.28 * Math.sin(TAU * axe);
                const frottement = filtre(bruit(), 1900 + 1300 * v, 0.7) * 0.35;
                sortie[i] += (dents * tour * 0.42 + frottement) * (0.5 + 0.5 * v) * enveloppe(t, arret);
            }
            choc(sortie, taux, 0, 0.25, CRAN, bruit);
            choc(sortie, taux, arret, 0.75, CLAC, bruit);
        },

        /** Cliquet : une clé à crans qui tourne, crans serrés quand l'anneau va vite */
        cliquet(sortie, taux, duree, duo, bruit) {
            const arret = duree - 0.05;
            const filtre = passeBande(taux);
            const parSeconde = 34;
            let parcours = 0, prochain = 0;
            for (let i = 0; i < arret * taux; i++) {
                const t = i / taux;
                const v = vitesse(t / duree, duo);
                sortie[i] += filtre(bruit(), 1500 + 900 * v, 0.6) * 0.14 * (0.4 + 0.6 * v) * enveloppe(t, arret);
                parcours += parSeconde * (0.4 + 0.6 * v) / taux;
                if (parcours >= prochain && t < arret - 0.02) {
                    choc(sortie, taux, t, 0.42 + 0.06 * (prochain % 2), CRAN, bruit);
                    prochain++;
                }
            }
            choc(sortie, taux, arret, 0.8, CLAC, bruit);
        },

        /** Glissière : une pièce métallique coulisse, puis se verrouille en deux temps (« tch-clac ») */
        glissiere(sortie, taux, duree, duo, bruit) {
            const arret = duree - 0.05;
            const large = passeBande(taux);
            const metal = passeBande(taux);
            for (let i = 0; i < arret * taux; i++) {
                const t = i / taux;
                const v = vitesse(t / duree, duo);
                const b = bruit();
                sortie[i] += (large(b, 700 + 1700 * v, 0.55) * 0.5 + metal(b, 2300 + 500 * v, 0.06) * 0.12)
                    * (0.35 + 0.65 * v) * enveloppe(t, arret);
            }
            choc(sortie, taux, 0, 0.2, CRAN, bruit);
            choc(sortie, taux, Math.max(0, arret - 0.07), 0.4, CRAN, bruit);
            choc(sortie, taux, arret, 0.85, CLAC, bruit);
        }
    };

    /** Échantillons du son : duree en secondes ; crête ramenée à 0,8 */
    function calcule(taux, duree, duo, variante) {
        const sortie = new Float32Array(Math.ceil((duree + 0.08) * taux));
        VARIANTES[variante](sortie, taux, duree, duo, hasard(20261221));
        let crete = 0;
        for (let i = 0; i < sortie.length; i++) crete = Math.max(crete, Math.abs(sortie[i]));
        const fondu = Math.round(0.02 * taux);
        for (let i = 0; i < sortie.length; i++) sortie[i] *= 0.8 / crete * Math.min(1, (sortie.length - i) / fondu);
        return sortie;
    }

    // Volume de chaque son, réglé pour rester au niveau du décompte
    const VOLUMES = { moteur: 0.38, cliquet: 0.55, glissiere: 0.3 };
    const VARIANTE = 'glissiere'; // choisi par Denis le 21/12/2026

    return { calcule, VARIANTE, VOLUMES };
})();
