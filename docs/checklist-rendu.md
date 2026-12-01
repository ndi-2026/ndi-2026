# Check-list de rendu

Responsable : le chef d'équipe (Elliott), aidé d'un L1. À commencer à **5h30**, au plus tard.
Vérifier les règles exactes de chaque défi sur https://www.nuitdelinfo.com dès 18h et les recopier ici.

## Vers 18h (au choix des défis)

- [ ] `PROJET.md` remplacé par la spec (sujet, défis, qui fait quoi).
- [ ] `CONTEXTE.md` complété (sujet, défis, URL).
- [ ] Pour chaque défi : ce qu'il faut rendre, où, et avant quelle heure.

| Défi | Livrable demandé | Où le déposer | Heure limite | Fait |
|---|---|---|---|---|
| Sujet national | Site en ligne | Plateforme NDI | 8h01 | [ ] |
| | | | | [ ] |

## 5h30 : gel des fonctionnalités

- [ ] Plus de nouvelle fonctionnalité : correctifs, textes, accessibilité seulement.
- [ ] Livraison 6 faite, site de prod vérifié.
- [ ] [Check-list accessibilité et éco-conception](checklist-accessibilite-eco.md) passée.

## 6h30 : le site

- [ ] Le site de prod s'ouvre **depuis un téléphone en 4G** (pas seulement le wifi de la salle).
- [ ] Parcours principal testé de bout en bout par quelqu'un qui ne l'a pas codé.
- [ ] Pas de page blanche, pas d'erreur dans la console du navigateur.
- [ ] Données de démo présentes et propres (pas de « test test asdf »).
- [ ] Pas de lien vers `localhost`, pas de texte « Lorem ipsum ».
- [ ] Mentions : licence, équipe, crédits des images et ressources libres.

## 6h30 : le code

- [ ] Dépôt rendu **public** si le jury doit voir le code (Settings > General > Danger Zone > Change visibility).
  Avant : vérifier qu'aucun secret n'est dans l'historique (`git log -p | grep -i "service_role\|password\|secret"`).
- [ ] `LICENSE` (MIT) présent, ressources sous licence libre.
- [ ] `README.md` : à quoi sert l'appli, URL en ligne, comment la lancer, l'équipe.

## 7h00 : dernière livraison

- [ ] Livraison 7 (dev → main) faite et vérifiée.
- [ ] Captures d'écran et/ou courte vidéo de démo (au cas où le site tombe).
- [ ] Liens déposés sur la plateforme NDI pour **chaque** défi, avant l'heure.

## Après 7h

- [ ] Personne ne fusionne plus rien sur `main` sauf correctif bloquant, validé par Elliott.
- [ ] Capture de la page de dépôt de chaque défi (preuve du rendu).
