# Optimiser le couloir 3D du musée : instructions pour un agent Claude

Tu reprends l'optimisation des performances du couloir 3D du site de la Nuit de l'Info 2026. Elle a été remise à plus tard faute de temps.
Dépôt : `ndi-2026/ndi-2026`, branche de base `dev`. Code, commentaires et messages en français.
Titre de PR au format `perf(front): …`. Envoie des captures. Demande à Elliott avant de fusionner.

## 1. État actuel

### Où est le code

- `client/src/musee/composants/Couloir3D.jsx` : le `<Canvas>` R3F. Il contient :
  - `RenduCompile` : rendu piloté à la priorité 1. À l'arrivée dans une salle, il appelle `gl.compileAsync` (avec les objets cachés rendus visibles le temps de la collecte, mais pas les lumières), puis `gl.initTexture` sur toutes les textures, et ne dessine qu'ensuite. Il prévient aussi le site (`onPret`) après 3 images. Il y a un filet de secours de 4 s.
  - `gl.transmissionResolutionScale = 0.5` pour le verre dépoli de la salle V.
  - `PerformanceMonitor`, qui fait descendre la qualité jusqu'à 65 % de la résolution.
  - `Resolution` (dans `moteur/Camera.jsx`) : DPR plafonné à 1,5 × `style.resolution` de la salle.
  - `frameloop="demand"` 1,2 s après l'ouverture d'un cartel.
  - Antialias coupé si `devicePixelRatio ≥ 1.5`.
- `client/src/musee/couloir3d/moteur/` : le moteur. Il est adapté au site : le store s'appelle `useScene` et non `useMusee`. Les fichiers sont `Couloir.jsx`, `Camera.jsx`, `outils.js` (`textureCanvas`, `useJetable`, `useTextureOeuvre`, `appliquerPS1`), `defauts.jsx`, `placement.js` et `sections.js` (`import.meta.glob` **eager** de toutes les salles).
- `client/src/musee/couloir3d/sections/AAAA-AAAA/` : les 8 salles, copiées du dépôt de l'équipe `ndi-2026/design-couloirs`.
  - **Règle importante :** l'équipe resynchronise en recopiant ce dossier tel quel. Toute retouche faite dans une salle sera écrasée à la prochaine copie. Privilégie donc les optimisations dans le **moteur** et dans `Couloir3D.jsx`. Si une salle doit vraiment changer, liste précisément la retouche dans la PR, pour que l'équipe la reporte dans design-couloirs. La seule retouche actuelle est `useMusee` → `useScene` (dans `2021-2025/generation.jsx` et `2026-2030/decor.jsx`).
- La salle IX (`composants/SalleFinale.jsx`) et la cinématique de fin (`musee/fin/`, vidéos `client/public/musee/fin/*.mp4`, test : `/musee?fin=1`) sont **hors périmètre : n'y touche pas**.

### Ce qui n'existe pas

Il n'y a **aucun modèle 3D (glTF) ni aucune image de texture** dans les salles. Tout est procédural : géométries three.js et textures dessinées dans des `<canvas>`. KTX2, Draco et meshopt ne s'appliquent donc pas aujourd'hui. Les seules images sont celles des œuvres (`useTextureOeuvre`, chargées depuis musee.json). Pour elles, on peut envisager des miniatures WebP plus légères.

### Mesures (Chromium headless SwiftShader, 1440×900, jury)

SwiftShader rend sur le CPU : les FPS absolus ne veulent rien dire, mais les comparaisons entre salles restent valables.

| Salle | Draw calls | Triangles | Lumières | Textures | Remarque |
|---|---|---|---|---|---|
| I 2006-2010 | 23 | 0,9 k | 5 | 10 | |
| II 2011-2015 | 112 | 8 k | 9 | 24 | filtre CSS sur le canvas (PostEffets) |
| III 2016-2020 | 73 | 12 k | 12 | 25 | |
| IV 2021-2025 | 85 | 0,6 k | 8 | 30 | |
| V 2026-2030 | **352** | **95 k** | 6 | 38 | `transmission: 1` (vitres) → passe de transmission ; feuilles de bonsaï instanciées (~35 k tris) ; 2 textures 2048×1024 (ville) identiques |
| VI 2031-2035 | 161 | 1,4 k | 11 | 32 | |
| VII 2036-2040 | 257 | 8 k | **19** | 55 | le plus de lumières |
| VIII 2041-2046 | 231 | 11 k | 12 | 64 | |

Autres constats :
- Le JS par image (`useFrame`) reste sous 1 ms partout. Le dessin des canvas à l'entrée d'une salle prend moins de 100 ms au total. **Le coût est côté GPU** : nombre de lumières × matériaux Standard/Physical, draw calls, transmission.
- Il restait des pics de 250 à 800 ms en salles V et VII. Ils coïncident avec les changements de DPR du `PerformanceMonitor` (redimensionnement du buffer et de la cible de transmission). C'est à confirmer sur un vrai GPU.
- Les textures canvas animées (`needsUpdate`) sont déjà limitées à 8–12 i/s dans les salles VI et VII (`canvas.js`, `porte.jsx`, `decor-ia.jsx`).

## 2. Mesurer d'abord (obligatoire avant et après chaque changement)

1. En dev, `window.__r3f` donne l'état R3F (`gl.info.render.calls`, `.triangles`, `gl.info.memory`, `gl.info.programs.length`).
2. Ajoute temporairement `<Perf />` de `r3f-perf`, ou `stats-gl`, dans `Couloir3D.jsx` derrière `import.meta.env.DEV && ?perf=1`. Ne le livre pas activé.
3. Spector.js (extension) pour voir les draw calls d'une image et repérer les matériaux redondants.
4. Script Playwright : ouvrir `/musee?jury=1` avec `localStorage['musee-2046:v2'] = {"introVue":true,"jury":true,"debutVisite":<now>}`, puis `ArrowUp` toutes les ~9 s pour traverser les 8 salles. Relève les draw calls, les triangles, les lumières et les long tasks (`PerformanceObserver('longtask')`). Le chromium du conteneur se lance avec `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.
5. Pour des FPS réels, demande à Elliott de tester sur son PC (Remote Control) ou utilise Chrome DevTools > Performance sur son poste.

## 3. Plan priorisé

Dans l'ordre. Une étape = un commit, avec la mesure avant/après dans le message.

### P1. Lumières (gain GPU le plus fort, salles VII, II, III, VI, VIII)
- Chaque `pointLight`/`spotLight` s'ajoute au coût de chaque pixel de chaque matériau Standard/Physical. Vise **≤ 6 lumières dynamiques par salle**.
- Remplace les lumières décoratives (néons, halos, voyants) par des matériaux émissifs `MeshBasicMaterial` avec `toneMapped: false`, plus des sprites de halo additifs. Plusieurs salles le font déjà (« halos simulés »).
- Pas d'ombres temps réel (aucune aujourd'hui : garde-le comme ça).
- Option moteur : `style.lumieresMax` avec une valeur par défaut, et sur mobile ou en « réduire les effets », couper les lumières marquées `userData.decorative`.

### P2. Salle V (2026-2030) : transmission et triangles
- Remplace `transmission: 1` (vitres dépolies, `index.jsx` ~l.146) par un faux verre : `MeshPhysicalMaterial` sans transmission, ou `MeshStandardMaterial` transparent dont la `map` est la texture « ville » floutée à l'avance dans le canvas (`g.filter = 'blur(12px)'`). On supprime ainsi la passe de transmission, qui redessine toute la scène.
- Les deux textures 2048×1024 identiques (`decor.jsx` l.138-139) : une seule texture partagée, en 1024×512 (elle est floutée de toute façon).
- Bonsaïs : réduis le nombre de feuilles instanciées (`nombre`) ou utilise une texture alpha de feuillage sur quelques plans.
- Ce sont des retouches **dans une salle** : liste-les pour l'équipe.

### P3. Draw calls : fusion des géométries statiques
- Dans le moteur, ajoute un composant `<Statique>` qui, après le montage, fusionne par matériau les meshes statiques de ses enfants (`BufferGeometryUtils.mergeGeometries`), puis cache les originaux. Les salles l'utilisent si elles veulent ; par défaut, rien ne change.
- Repère les répétitions (panneaux, boudins, colonnes, néons, gravats) et passe-les en `InstancedMesh` ou `<Instances>` de drei.
- Partage les matériaux identiques. Beaucoup de `useJetable(() => new MeshStandardMaterial(...))` sont recréés à l'identique : un cache de matériaux dans `outils.js`, indexé par paramètres, aide.
- Cible : moins de 120 draw calls par salle.

### P4. Matériaux et shaders
- `MeshPhysicalMaterial` avec `clearcoat` coûte environ deux fois `MeshStandardMaterial` : ne le garde que pour les surfaces vues de près (cadres). Ailleurs, utilise du Standard avec une `roughness` basse.
- Surfaces lointaines (plafond, fonds) : `MeshLambertMaterial` ou `MeshBasicMaterial` avec un éclairage **cuit dans la texture canvas** (dégradés, ombres simulées). C'est le « baking » adapté au procédural.
- Moins de variantes de shaders, donc moins de compilations : mêmes `defines`, et pas de `onBeforeCompile` avec un `customProgramCacheKey` unique par instance.

### P5. Chargement
- `moteur/sections.js` charge les 8 salles d'un coup (`eager: true`). Passe-le en deux temps : métadonnées (`style`, `Transition`) en eager et composants en lazy (`import.meta.glob(..., { eager: false })`). Précharge la salle suivante pendant qu'on visite la salle courante. Attention : `SECTIONS[i].Transition` doit rester synchrone, car la transition de la salle d'arrivée se joue avant qu'elle soit montée.
- **Pré-compile la salle suivante** en arrière-plan : monte-la cachée hors champ, puis `compileAsync`. `RenduCompile` s'en charge déjà pour la salle courante.
- Cache des textures canvas entre visites : les salles sont recréées à chaque passage, donc les textures sont redessinées et renvoyées. Mets en place un cache `Map` par clé (`salle + nom + taille`) dans `textureCanvas`. C'est une option avec une clé facultative, sans clé = comportement actuel.
- Images des œuvres : miniatures WebP d'environ 512 px pour la 3D, avec l'image pleine seulement dans le cartel.

### P6. Pixel ratio et adaptatif
- Le DPR est déjà plafonné à 1,5 × la résolution de la salle. Sur mobile (`matchMedia('(pointer: coarse)')`), plafonne à 1.
- `PerformanceMonitor` : évite les allers-retours (`flipflops`, paliers fixes 1 / 0,8 / 0,65). Chaque changement redimensionne le buffer et provoque un pic. Ne descends pas pendant les 2 s qui suivent l'entrée dans une salle.
- Pas de LOD nécessaire : les salles sont des couloirs courts. Le frustum culling de three.js est actif par défaut. Vérifie juste qu'aucune salle ne met `frustumCulled={false}` sans raison.

## 4. Pièges

- **Salle IX et fin** : ne touche pas à `SalleFinale.jsx`, `musee/fin/`, aux vidéos, ni au branchement `/musee?fin=1`. La porte de la salle VIII doit rester active (`Couloir.jsx` : `const suivante = true`) et mener à la salle IX.
- **« Réduire les effets »** (Options) : `reduireEffets` coupe les transitions et force une résolution d'au moins 0,5. Tout nouvel effet doit le respecter, et chaque option du moteur doit avoir une valeur par défaut.
- **Mobile** : `PetitEcran` propose d'entrer quand même. Teste à 390×844 : la 3D doit rester utilisable (DPR 1, moins de lumières).
- **Look des salles** : chaque salle a une direction artistique voulue par l'équipe (PS1 en 2006 → rendu « beau » en 2041). Ne change pas le rendu visible sans capture avant/après. Si une optimisation se voit, demande à Elliott.
- **`RenduCompile`** rend à la priorité 1 : tout nouveau `useFrame` avec une priorité > 0 doit en tenir compte. Pas d'`EffectComposer` qui dessinerait en double.
- **Transitions** : elles sont en DOM (`fixed inset-0 z-50`) et couvrent le canvas pendant que la salle change. Ne bloque pas le thread principal pendant ce moment, sinon la transition gèle.
- **Resync de l'équipe** : retouches dans `sections/` = à reporter dans design-couloirs (voir §1).

## 5. Vérifier

1. `npm run build` et `npm test -w client` passent.
2. Script de traversée des 8 salles : aucune erreur console, tableau avant/après (draw calls, triangles, lumières, long tasks).
3. Captures bureau 1440×900 de chaque salle + mobile 390×844, comparées aux captures de référence dans `/mnt/project-files/captures/musee/salles-finales/`.
4. Ouverture d'un cartel (salles V et VIII), retour au couloir, porte VIII → salle IX, `/musee?fin=1` qui lance toujours la cinématique.
5. Test sur le PC d'Elliott (vrai GPU) avant fusion.
