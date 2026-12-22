/**
 * Moteur de rythme : les sons sont programmés à l'avance sur l'horloge audio,
 * l'affichage suit le moment où le son est réellement entendu.
 * Un téléphone lent peut sauter une image, mais le rythme reste juste.
 */
window.MoteurRythme = (function () {
    const AVANCE = 1;      // secondes de sons programmées à l'avance
    const NB_MESURES = 25; // lissage du décalage entre horloge audio et horloge du téléphone

    let ctx = null;
    const tampons = {};    // { fort, faible } : AudioBuffer
    let sources = [];
    let partie = null;
    let decalages = [];
    let veille = null;
    let chargement = null; // promesse : sons décodés
    let bilan = null;      // durée de chaque étape du dernier départ (ms)
    let sortie = null;     // volume général : la batterie joue plusieurs sons à la fois, sans saturer

    // Sons de batterie (audio/batterie/, Virtuosity Drums, CC0) : .ogg, ou .wav si le téléphone ne lit pas l'ogg
    const DOSSIER_BATTERIE = 'audio/batterie/';
    const SONS_BATTERIE = ['kick_fort', 'snare_fort', 'crossstick', 'cowbell', 'claves', 'ride',
        'hh_ferme_doux', 'hh_ferme_fort', 'crash'];

    const elementSon = (type) => document.getElementById(type === 'fort' ? 'pocTop' : 'ch');

    function charger() {
        const Contexte = window.AudioContext || window.webkitAudioContext;
        if (!Contexte || ctx) return;
        try {
            ctx = new Contexte({ latencyHint: 'interactive' });
        } catch (e) {
            ctx = null;
            return;
        }
        sortie = ctx.createGain();
        sortie.gain.value = 0.8;
        sortie.connect(ctx.destination);
        const decode = (url) => fetch(url)
            .then((r) => { if (!r.ok && r.status !== 0) throw new Error(r.status); return r.arrayBuffer(); })
            .then((donnees) => new Promise((ok, ko) => ctx.decodeAudioData(donnees, ok, ko)));
        const classiques = ['fort', 'faible'].map((type) => {
            const url = elementSon(type)?.querySelector('source')?.getAttribute('src');
            if (!url) return null;
            return decode(url)
                .then((tampon) => { tampons[type] = tampon; })
                .catch((e) => console.warn('Son non préchargé, lecture classique :', type, e));
        });
        const batterie = SONS_BATTERIE.map((id) => decode(`${DOSSIER_BATTERIE}${id}.ogg`)
            .catch(() => decode(`${DOSSIER_BATTERIE}${id}.wav`))
            .then((tampon) => { tampons[id] = tampon; })
            .catch((e) => console.warn('Son de batterie indisponible :', id, e)));
        chargement = Promise.all([...classiques, ...batterie]);
        endormir(5000);
    }

    function endormir(delai) {
        clearTimeout(veille);
        veille = setTimeout(() => { if (!partie && ctx && ctx.state === 'running') ctx.suspend(); }, delai);
    }

    const audioPret = () => !!(ctx && ctx.state === 'running' && tampons.fort && tampons.faible);

    // Écart (ms) entre l'horloge du téléphone et l'horloge audio, retard de sortie compris
    function mesureDecalage() {
        let d;
        const sortie = ctx.getOutputTimestamp ? ctx.getOutputTimestamp() : null;
        if (sortie && sortie.contextTime > 0 && sortie.performanceTime > 0) {
            d = sortie.performanceTime - sortie.contextTime * 1000;
        } else {
            d = performance.now() - ctx.currentTime * 1000 + (ctx.outputLatency || ctx.baseLatency || 0) * 1000;
        }
        decalages.push(d);
        if (decalages.length > NB_MESURES) decalages.shift();
        const tri = decalages.slice().sort((a, b) => a - b);
        return tri[tri.length >> 1];
    }

    /** Ajoute un son calculé par l'appli : calcul(taux) renvoie ses échantillons. Fait une seule fois par identifiant. */
    function ajouteSon(id, calcul) {
        if (!ctx || tampons[id]) return;
        const echantillons = calcul(ctx.sampleRate);
        const tampon = ctx.createBuffer(1, echantillons.length, ctx.sampleRate);
        tampon.getChannelData(0).set(echantillons);
        tampons[id] = tampon;
    }

    function joueClassique(type) {
        if (!type) return; // temps sans son de secours
        const audio = elementSon(type);
        if (!audio) return;
        try {
            audio.currentTime = 0;
            audio.play()?.catch(() => {});
        } catch (e) { /* son indisponible */ }
    }

    /**
     * Un temps peut être un son simple ('fort' / 'faible') ou un coup de batterie :
     * { coups: [[son, volume], …], repli: 'fort' | 'faible' } (repli : si un son de batterie manque).
     */
    function programme(type, quand) {
        if (type && typeof type === 'object') {
            const coups = (type.coups || []).filter(([id]) => tampons[id]);
            if (!coups.length || coups.length < (type.coups || []).length) {
                if (type.repli && tampons[type.repli]) programme(type.repli, quand);
                return;
            }
            coups.forEach(([id, volume]) => programmeSon(id, quand, volume));
            return;
        }
        programmeSon(type, quand, 1);
    }

    function programmeSon(type, quand, volume) {
        const source = ctx.createBufferSource();
        source.buffer = tampons[type];
        if (volume !== 1) {
            const gain = ctx.createGain();
            gain.gain.value = volume;
            source.connect(gain);
            gain.connect(sortie || ctx.destination);
        } else {
            source.connect(sortie || ctx.destination);
        }
        // En retard, un coup part tout de suite ; un son qui dure part déjà avancé d'autant, pour finir à l'heure
        const depart = Math.max(ctx.currentTime, quand);
        source.continu = type.startsWith('aiguille');
        if (source.continu) source.start(depart, depart - quand);
        else source.start(depart);
        source.quand = depart;
        source.onended = () => { sources = sources.filter((s) => s !== source); };
        sources.push(source);
    }

    function boucle() {
        const p = partie;
        if (!p) return;

        if (p.audio) {
            p.decalage = mesureDecalage();
            while (!p.fini && p.debut + p.prochainSon * p.pas < ctx.currentTime + AVANCE) {
                const type = p.son(p.prochainSon);
                if (!type) { p.fini = true; break; }
                programme(type, p.debut + p.prochainSon * p.pas);
                p.prochainSon++;
            }
        }

        // Temps à afficher : à une demi-image près
        while (partie === p) {
            const heure = (p.debut + p.prochainTemps * p.pas) * 1000 + p.decalage;
            const maintenant = performance.now();
            if (maintenant < heure - 8) break;
            const n = p.prochainTemps++;
            if (!p.audio) {
                const type = p.son(n);
                if (!type) break;
                joueClassique(typeof type === 'object' ? type.repli : type);
            }
            p.surTemps(n, Date.now() + (heure - maintenant));
        }
        if (partie === p) p.image = requestAnimationFrame(boucle);
    }

    // --- Départ échelonné : une étape ne commence que lorsque la précédente est vraiment finie ---

    const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const image = () => new Promise((ok) => requestAnimationFrame(ok));
    const auPlus = (promesse, ms) => Promise.race([Promise.resolve(promesse).catch(() => {}), attendre(ms)]);

    /** Réveille l'audio et décode les sons. Appelé dès l'ouverture de la fenêtre de l'exercice. */
    function preparer() {
        charger();
        if (!ctx) return Promise.resolve();
        if (!partie) endormir(60000);
        return Promise.all([auPlus(chargement, 3000), ctx.state === 'running' ? null : auPlus(ctx.resume(), 1500)]);
    }

    // Joue les deux sons à volume nul et attend que l'horloge audio avance réellement
    async function chaufferAudio(continuer) {
        if (!audioPret()) return;
        const muet = ctx.createGain();
        muet.gain.value = 0;
        muet.connect(ctx.destination);
        Object.values(tampons).forEach((tampon) => {
            const source = ctx.createBufferSource();
            source.buffer = tampon;
            source.connect(muet);
            source.start();
        });
        const depart = ctx.currentTime;
        const limite = performance.now() + 1500;
        while (continuer() && ctx.currentTime < depart + 0.2 && performance.now() < limite) await image();
        muet.disconnect();
    }

    /**
     * Attend que l'affichage soit fluide : plusieurs images de suite sans à-coup.
     * Un téléphone rapide y passe environ 150 ms, un téléphone lent le temps qu'il lui faut (3 s au plus).
     */
    async function attendreFluidite(continuer) {
        const limite = performance.now() + 3000;
        let avant = await image();
        let calmes = 0;
        while (continuer() && calmes < 10 && performance.now() < limite) {
            const maintenant = await image();
            calmes = maintenant - avant < 42 ? calmes + 1 : 0;
            avant = maintenant;
            // Les deux horloges sont comparées avant le départ : le premier temps est déjà calé
            if (audioPret()) mesureDecalage();
        }
    }

    /**
     * @param {number} intervalle - durée d'un temps en ms
     * @param {Array<()=>void>} [etapes] - préparation de l'affichage, une étape par image
     * @param {(n:number)=>('fort'|'faible'|null)} son - son du temps n (appelé une fois par temps, dans l'ordre ; null = fin)
     * @param {(n:number, heure:number)=>void} surTemps - appelé quand le temps n est entendu (heure comme Date.now())
     */
    async function demarrer({ intervalle, etapes = [], son, surTemps }) {
        arreter();
        clearTimeout(veille);
        const p = partie = { pas: intervalle / 1000, son, surTemps, prochainSon: 0, prochainTemps: 0, fini: false };
        const continuer = () => partie === p;
        const debut = performance.now();
        const duree = {};
        const note = (nom) => { duree[nom] = Math.round(performance.now() - debut); };
        decalages = [];

        await preparer();
        note('audio');
        for (const etape of etapes) {
            if (!continuer()) return;
            try { etape(); } catch (e) { console.warn('Étape de préparation ignorée :', e); }
            await image();
        }
        note('affichage');
        await chaufferAudio(continuer);
        note('chauffe');
        await attendreFluidite(continuer);
        note('fluide');
        if (!continuer()) return;
        bilan = duree;

        p.audio = audioPret();
        p.debut = (p.audio ? ctx.currentTime : performance.now() / 1000) + 0.3;
        p.decalage = 0;
        p.image = requestAnimationFrame(boucle);
    }

    function arreter() {
        if (partie) cancelAnimationFrame(partie.image);
        partie = null;
        if (!ctx) return;
        // Les sons à venir, et ceux qui durent (mise en place de l'aiguille) ; un coup déjà parti finit de résonner
        sources.forEach((s) => { if (s.quand > ctx.currentTime || s.continu) { try { s.stop(); } catch (e) { /* déjà arrêté */ } } });
        endormir(2000);
    }

    // Appli mise en arrière-plan : l'horloge audio s'arrête, la partie reprend au même endroit
    document.addEventListener('visibilitychange', () => {
        if (!partie || !partie.audio) return;
        if (document.hidden) {
            ctx.suspend();
        } else {
            ctx.resume().then(() => { decalages = []; });
        }
    });

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', charger);
    else charger();

    return { preparer, demarrer, arreter, ajouteSon, get bilan() { return bilan; }, get actif() { return !!partie; }, get calageAudio() { return !!partie?.audio; } };
})();
