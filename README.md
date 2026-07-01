# 🎸 Chord Coach

Accordeur de précision **et** coach d'accords pour guitare, dans une PWA installable.
Branche l'oreille (micro), joue, l'ampli répond.

**En ligne :** https://chord-coach-app.web.app
(Firebase Hosting, projet distinct `chord-coach-app`.)

![Accordeur](docs/tuner-locked.png)
![Coach d'accords](docs/chords-view.png)

## Deux outils

### Accordeur (TUNE)
- Détection de hauteur par **autocorrélation** (précise sur note seule), affinée par interpolation parabolique.
- **Bande stroboscopique** : défile à gauche = trop bas, à droite = trop haut, *fige* = juste — vitesse proportionnelle à l'écart en cents (à la Peterson StroboPlus).
- Grande note + octave, lecture **cents / Hz** en Space Mono ; flèches directionnelles MONTE / DESCENDS.
- **Verrouillage** quand l'écart reste ≤ 4 ¢ pendant 300 ms : la plaque « chauffe » en teal, la corde s'allume, vibration sur mobile.
- Presets d'accordage : **Standard · Drop D · DADGAD** (rail de cordes tactile).

### Coach d'accords (CHORDS)
- Écoute (chromagramme FFT + templates `maj/min/7/maj7/m7`) **ou** choix manuel.
- Propose les accords suivants probables selon le **style** (Pop, Folk, Blues, Jazz, Rock, Ballade).
- Doigtés sur touche en palissandre (accords ouverts + barrés générés, formes E/A), voicings en tablature.

## Design — « Brownface »

Identité dérivée d'un panneau de contrôle d'ampli Fender vintage, reconstruit en fidélité 2026
(direction issue d'une recherche multi-agents sur les références audio premium et les techniques
anti « AI slop »). La couleur est une **taxonomie fonctionnelle**, pas une décoration :

| Rôle | Couleur |
|------|---------|
| Chassis / fond | Tolex Brown `#191009` |
| Surfaces | Walnut `#2C1D12` |
| Sérigraphie / hairlines | Brushed Gold `#C9A24B` |
| Texte lisible | Aged Cream `#E8D9B5` |
| Actif / écoute / erreur | Oxblood `#9E2B25` |
| **Accordé (réservé)** | Tube-Glow Teal `#5AC8B0` |
| En approche / flèches | Amp-Lamp Amber `#F2A93B` |

Typo : **Familjen Grotesk** (chrome + noms d'accords), **Inter** (corps), **Space Mono** (toutes les données : cents, Hz, voicings).
Signature : la plaque d'ampli fraisée (vis d'angle, grain SVG, liseré or) et son **bloom « lampe qui chauffe »** au verrouillage.

## Interface

- **One-page sans scroll** à *toute* résolution : layout en colonne flex `100dvh` (`overflow:hidden`), tailles en `clamp(min, vh, max)` et paliers `@media (max-height:…)`. Vérifié de `280×653` à `768×1024`, y compris en paysage court `740×360`, sur les deux vues.
- **Animations « ease »** sur l'accordeur pour bien *voir* le juste : le point de désaccord glisse (transition 0.24 s), le stroboscope décélère en fondu vers l'arrêt, une zone cible centrale s'allume en teal une fois accordé.
- **Bilingue (FR / EN)** : l'interface suit la langue du navigateur — **français** si la langue est le français, **anglais** partout ailleurs. Détection à la volée (aucune dépendance), dictionnaire unique dans `app.js`, chaînes statiques via `data-i18n` et dynamiques via `t()`. Override manuel possible avec `?lang=fr` ou `?lang=en`. Les noms de styles restent universels (seul « Ballade » → « Ballad »).

## Installer sur l'écran d'accueil

Le site est une **PWA** (manifest `standalone`, service worker, icônes maskable, hors-ligne).
L'installation est **suggérée, jamais imposée** : un bandeau discret, écarté une fois (croix ou guide consulté), ne réapparaît plus (mémorisé en `localStorage`).
- **iPhone (Safari)** : Partager → « Sur l'écran d'accueil ».
- **Android (Chrome)** : menu → « Installer l'application » (une invite apparaît aussi en bas).
- **Desktop (Chrome/Edge)** : icône d'installation dans la barre d'adresse.

Le micro fonctionne car le site est servi en **HTTPS**.

## Dev

```bash
cd public
python3 -m http.server 8732   # http://localhost:8732 (micro OK sur localhost)
```

Aucune dépendance, aucun build : `public/` contient tout (`index.html`, `styles.css`,
`engine.js` = théorie+audio sans UI, `app.js` = UI, `sw.js`, `manifest.webmanifest`, `icons/`).

## Déployer

```bash
firebase deploy --only hosting --project chord-coach-app
```

## Limites / pistes

- La détection d'**accords** par chromagramme reste sensible au bruit (relatifs majeur/mineur, renversements) ; le mode MANUEL sert de filet. Pistes : CQT ou petit modèle.
- L'accordeur est mono-note (comme tout accordeur) : il faut jouer les cordes une à une.
- Quelques voicings jazz (`iiø`/m7♭5) sont approximés par un barré m7.
