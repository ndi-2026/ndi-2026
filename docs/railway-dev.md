# Mettre en place le site de dev (à faire une fois, par Elliott)

But : un deuxième site, branché sur la branche `dev` et sur une **base Supabase séparée**,
pour que les essais de la nuit ne cassent ni le site ni les données du jury.

```
branche main ──> Railway environnement "production" ──> Supabase projet prod (existant)
branche dev  ──> Railway environnement "dev"        ──> Supabase projet dev  (à créer)
```

Aucune valeur secrète ne doit être collée dans le chat ni commitée.

## 1. GitHub : `dev` en branche par défaut

La branche `dev` existe déjà. Pour que les PR visent `dev` sans y penser :

```bash
gh api -X PATCH repos/ndi-2026/ndi-2026 -f default_branch=dev
```

(ou github.com > Settings > General > Default branch > `dev`). La prod reste sur `main` côté Railway.

Vérifier aussi : Settings > Actions > General > Workflow permissions > **Read and write permissions**
(nécessaire au workflow « Livraison dev → main » qui pousse sur `main`).

## 2. Supabase : un projet pour dev

Le plan gratuit autorise 2 projets actifs par organisation : prod + dev.

```bash
npx supabase login
npx supabase orgs list                               # noter l'id de l'orga ndi2026
npx supabase projects create ndi-2026-dev --org-id <ID_ORGA> --region eu-west-3 --db-password "<MOT_DE_PASSE_FORT>"
npx supabase projects api-keys --project-ref <REF_DEV>   # récupérer la clé service_role
```

Ou depuis le tableau de bord : New project, orga ndi2026, région Paris (eu-west-3).
Garder le mot de passe de la base dans un gestionnaire de mots de passe.

Récupérer pour **chacun des deux projets** (prod et dev) :
- `SUPABASE_URL` : `https://<ref>.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY` : Project Settings > API keys > service_role (ou secret)
- `DATABASE_URL` : bouton **Connect** > **Session pooler** (remplacer `[YOUR-PASSWORD]`)

## 3. Appliquer les migrations sur les deux bases

Depuis le dossier du projet, à jour sur la branche `dev` (après fusion de la PR) :

```bash
# base de dev
DATABASE_URL="<DATABASE_URL_DEV>" npm run db:migrate
DATABASE_URL="<DATABASE_URL_DEV>" npm run db:seed

# base de prod (la table items existe peut-être déjà : la migration 0001 ne fera rien de plus)
DATABASE_URL="<DATABASE_URL_PROD>" npm run db:migrate
DATABASE_URL="<DATABASE_URL_PROD>" npm run db:status
```

Sous PowerShell : `$env:DATABASE_URL="..."; npm run db:migrate`.
Plus simple : mettre la valeur dans `.env`, lancer, puis changer la valeur.

## 4. Railway : un environnement « dev »

Un environnement Railway duplique le service existant avec ses propres variables et sa propre URL.

**Avec le tableau de bord (le plus sûr) :**
1. Ouvrir le projet Railway > menu des environnements (en haut, « production ») > **New Environment**
   > nom `dev` > **Duplicate** `production`.
2. Dans l'environnement `dev`, ouvrir le service > **Settings** > **Source** > **Branch** : choisir `dev`.
3. **Variables** (toujours dans `dev`) : remplacer `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY`
   par les valeurs du projet Supabase **dev**.
4. **Settings** > **Networking** > **Generate Domain** : noter l'URL.
5. Cliquer **Deploy** (ou pousser un commit sur `dev`). Vérifier `https://<url-dev>/api/health` :
   `{"status":"ok","db":"supabase"}`.

**Avec la CLI (équivalent) :**
```bash
railway link                                  # choisir le projet
railway environment new dev --duplicate production
railway environment dev
railway variables --set "SUPABASE_URL=<URL_DEV>" --set "SUPABASE_SERVICE_ROLE_KEY=<CLE_DEV>"
railway domain
```
La branche suivie (`dev`) se règle dans le tableau de bord (étape 2), la CLI ne le fait pas.

Si les environnements posent problème : créer à la place un **second service** dans le même projet
(New > GitHub Repo > ndi-2026, branche `dev`), avec les mêmes réglages et les variables dev.

## 5. Finir

- Mettre l'URL du site de dev dans `README.md` (section « Les deux sites ») et dans `CONTEXTE.md`.
- Donner `DATABASE_URL` dev et prod au responsable Git (Lohan) **en privé**, pas dans le groupe.
- Test complet : petite PR vers `dev` → le site de dev change → lancer « Livraison dev → main »
  dans Actions → le site de prod change.
