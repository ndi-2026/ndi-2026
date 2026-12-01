# ♿🌱 Check-list accessibilité et éco-conception

**Clavier**
- [ ] Tout marche avec `Tab`, `Entrée`, `Échap`
- [ ] Le focus est toujours visible
- [ ] Pas de `<div onClick>` → `<button>` ou `<a>`

**Contenu**
- [ ] Un seul `<h1>` par page, puis `h2`, `h3` dans l'ordre
- [ ] Chaque image a un `alt` (`alt=""` si décorative)
- [ ] Chaque champ a un label (le composant `Field` le fait)
- [ ] Les erreurs sont écrites, pas juste en rouge

**Affichage**
- [ ] Contraste du texte suffisant (DevTools)
- [ ] Zoom 200 % sans casse, ça marche sur mobile

**Éco-conception**
- [ ] Images compressées (WebP), à la bonne taille, `loading="lazy"`
- [ ] Pas de vidéo ni carrousel automatique
- [ ] Pas de nouvelle grosse bibliothèque pour une seule fonction
- [ ] Page d'accueil < 500 Ko (DevTools → Network)

**Mesurer (et faire une capture pour le jury)**
- Lighthouse (DevTools) : viser 95+ en accessibilité
- WAVE : https://wave.webaim.org/extension/
- EcoIndex : https://www.ecoindex.fr
