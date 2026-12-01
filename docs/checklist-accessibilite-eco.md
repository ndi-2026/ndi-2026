# Check-list accessibilité et éco-conception

À passer sur chaque page avant la livraison de 5h30, puis sur le parcours principal avant 7h.
Elle est aussi utile pour les défis qui jugent l'accessibilité ou la sobriété.

## Accessibilité (RGAA / WCAG, l'essentiel)

**Clavier**
- [ ] Tout se fait au clavier : `Tab` pour avancer, `Entrée`/`Espace` pour activer, `Échap` ferme les modales.
- [ ] Le focus est **toujours visible** (contour bleu) et suit un ordre logique.
- [ ] Pas de `<div onClick>` : utiliser `<button>` ou `<a href>`.

**Contenu**
- [ ] Un seul `<h1>` par page, puis `h2`, `h3` dans l'ordre.
- [ ] `<html lang="fr">` (déjà fait) ; `lang="en"` sur un passage en anglais.
- [ ] Chaque image a un `alt` : ce qu'elle apporte, ou `alt=""` si décorative.
- [ ] Les liens disent où ils vont (pas de « cliquez ici »).

**Formulaires**
- [ ] Chaque champ a un **label** visible (le composant `Field` le fait).
- [ ] Les erreurs sont écrites en texte, pas seulement en rouge (`Field error="..."`, `Alert type="erreur"`).

**Couleurs et affichage**
- [ ] Contraste du texte ≥ 4,5:1 (vérifier avec l'outil de Chrome : DevTools > Inspecter > couleur).
- [ ] L'information ne passe jamais **que** par la couleur.
- [ ] Zoom 200 % : rien ne se chevauche, pas de défilement horizontal.
- [ ] Ça marche sur mobile (DevTools > icône téléphone).
- [ ] Les animations respectent `prefers-reduced-motion`.

**Outils (2 min chacun)**
- [ ] Lighthouse (DevTools > Lighthouse > Accessibilité) : viser 95+.
- [ ] Extension [WAVE](https://wave.webaim.org/extension/) : 0 erreur.
- [ ] Bonus : naviguer avec le lecteur d'écran (NVDA sur Windows, VoiceOver sur Mac : `Cmd+F5`).

## Éco-conception (RGESN, l'essentiel)

- [ ] Images compressées (WebP/AVIF), à la bonne taille, `loading="lazy"` sous la ligne de flottaison.
- [ ] Pas de vidéo en lecture automatique. Pas de carrousel automatique.
- [ ] Pas de nouvelle bibliothèque lourde pour une seule fonction (demander avant d'ajouter une dépendance).
- [ ] Polices système (déjà le cas) ou une seule police web, en WOFF2.
- [ ] Pas d'appel API en boucle ou à chaque frappe : charger une fois, rafraîchir à la demande.
- [ ] Listes longues : pagination plutôt que tout charger.
- [ ] Poids de la page d'accueil < 500 Ko (DevTools > Network > total en bas).
- [ ] Mode sombre respecté (déjà géré par `prefers-color-scheme`).
- [ ] Mesure : [EcoIndex](https://www.ecoindex.fr) sur l'URL de prod, viser A ou B.

## Pour la démo

Noter les scores (Lighthouse, EcoIndex, WAVE) avec une capture : ça se montre au jury.
