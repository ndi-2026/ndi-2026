# Instructions pour l'IA

À coller avec `PROJET.md` au début d'une conversation avec une IA (Claude ou autre).

- Du code qui s'insère dans cette structure, sans nouvelle dépendance sauf si je la demande.
- Interface : composants shadcn/ui (`@/components/ui/...`, en JavaScript .jsx, pas de TypeScript) et classes Tailwind CSS 4. Couleurs du thème uniquement (`bg-primary`, `text-muted-foreground`, `text-destructive`, `text-success`...), pas de couleurs en dur. Notifications : `toast` de `sonner`. Animations : Magic UI (`@/components/magicui/...`). Graphiques : `@/components/ui/chart` (recharts, couleurs `var(--chart-1)` à `var(--chart-5)`). Utilisateur connecté : `useAuth()` de `@/hooks/useAuth.jsx`. Temps réel : Socket.IO, événements dans `server/realtime.js`, côté React `useSocket()` et `useSocketEvent()` de `@/hooks/useSocket.js` (pas de nouvelle connexion `io()`). Nouvelle page : un `PageHeader` en haut, conteneur `mx-auto w-full max-w-5xl px-4 py-12`.
- Des fichiers complets ou des modifications précises (chemin du fichier + code).
- Explications courtes, en français.
