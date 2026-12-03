// Page de démo du design system (lien dans le pied de page) : chaque composant en vrai, avec son code à copier.
// Les exemples sont dans src/demos/ : le code affiché est exactement celui qui tourne.
// Ajouter un exemple : créer src/demos/XxxDemo.jsx puis une ligne dans GROUPES ci-dessous.
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import CodeBlock from '@/components/CodeBlock.jsx';
import PageHeader from '@/components/PageHeader.jsx';

const composants = import.meta.glob('../demos/*.jsx', { eager: true, import: 'default' });
const sources = import.meta.glob('../demos/*.jsx', { eager: true, query: '?raw', import: 'default' });

const GROUPES = [
  {
    id: 'vitrine',
    titre: 'Vitrine : blocks, graphiques, Magic UI',
    demos: [
      {
        fichier: 'DashboardBlockDemo',
        titre: 'Block : tableau de bord',
        description: 'Barre latérale, chiffres, graphique, tableau.',
      },
      { fichier: 'LoginBlockDemo', titre: 'Block : connexion', description: 'Formulaire en deux colonnes.' },
      {
        fichier: 'TempsReelDemo',
        titre: 'Temps réel (websocket)',
        description:
          'Chat en direct avec Socket.IO : ouvre la page dans deux onglets. Serveur : server/realtime.js, hook : useSocket.',
      },
      {
        fichier: 'ChartDemo',
        titre: 'Graphiques (Chart)',
        description: 'Recharts aux couleurs du thème, infobulles et légende.',
      },
      { fichier: 'CalendarDemo', titre: 'Calendar', description: 'Calendrier en français.' },
      {
        fichier: 'MagicTexteDemo',
        titre: 'Magic UI : textes animés',
        description: 'Reflet, dégradé, mots qui tournent, apparition, compteur.',
      },
      {
        fichier: 'MagicEffetsDemo',
        titre: 'Magic UI : boutons et cartes',
        description: 'ShimmerButton, BorderBeam, MagicCard.',
      },
      {
        fichier: 'MagicFondsDemo',
        titre: 'Magic UI : fonds et mouvements',
        description: 'DotPattern, GridPattern, Marquee, BlurFade.',
      },
    ],
  },
  {
    id: 'base',
    titre: 'Composants de base (shadcn/ui)',
    demos: [
      { fichier: 'ButtonDemo', titre: 'Button', description: 'Variantes, tailles, icône (lucide-react), désactivé.' },
      { fichier: 'BadgeDemo', titre: 'Badge', description: 'Étiquettes de statut.' },
      {
        fichier: 'FormDemo',
        titre: 'Formulaire (Field, Input, Textarea)',
        description: 'Label, aide et erreur reliés, validation simple.',
      },
      { fichier: 'SelectDemo', titre: 'Select', description: 'Liste déroulante accessible au clavier.' },
      {
        fichier: 'ChoixDemo',
        titre: 'Checkbox, Switch, RadioGroup',
        description: 'Cases à cocher, interrupteur, choix unique.',
      },
      { fichier: 'SliderProgressDemo', titre: 'Slider et Progress', description: 'Curseur et barre de progression.' },
      { fichier: 'TabsDemo', titre: 'Tabs', description: 'Onglets.' },
      { fichier: 'AccordionDemo', titre: 'Accordion', description: 'Questions / réponses dépliables.' },
      {
        fichier: 'DialogDemo',
        titre: 'Dialog',
        description: 'Fenêtre de confirmation (Échap pour fermer, focus gardé dedans).',
      },
      {
        fichier: 'MenusDemo',
        titre: 'DropdownMenu, Popover, Tooltip',
        description: 'Menu, panneau flottant, bulle d’aide.',
      },
      {
        fichier: 'ToastDemo',
        titre: 'Toast (sonner)',
        description: 'Notifications temporaires, avec action possible.',
      },
      { fichier: 'AlertDemo', titre: 'Alert', description: 'Messages qui restent dans la page.' },
      { fichier: 'CardDemo', titre: 'Card', description: 'En-tête, action, contenu, pied.' },
      { fichier: 'TableDemo', titre: 'Table', description: 'Tableau de données.' },
      {
        fichier: 'AvatarDemo',
        titre: 'Avatar et Separator',
        description: 'Image de profil avec initiales en secours.',
      },
      { fichier: 'EtatsDemo', titre: 'Chargement et vide', description: 'Loading, Skeleton, EmptyState.' },
      { fichier: 'ImageUploadDemo', titre: 'ImageUpload', description: 'Envoi d’image avec aperçu (connecté).' },
      { fichier: 'TailwindDemo', titre: 'Tailwind', description: 'Classes utilitaires et couleurs du thème.' },
    ],
  },
];

function Demo({ fichier, titre, description }) {
  const Composant = composants[`../demos/${fichier}.jsx`];
  return (
    <Card id={fichier} className="scroll-mt-20">
      <CardHeader>
        <CardTitle>
          <h3 className="m-0 text-base">{titre}</h3>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="rounded-lg border border-dashed p-4">
          <Composant />
        </div>
        <CodeBlock code={sources[`../demos/${fichier}.jsx`]} />
      </CardContent>
    </Card>
  );
}

export default function Composants() {
  return (
    <section className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-12 sm:px-6">
      <div>
        <PageHeader
          titre="Design system"
          description="shadcn/ui + Magic UI + Tailwind. Chaque bloc montre le composant en vrai ; « Voir le code » donne l'exemple complet à copier."
        />
        <p className="text-sm text-muted-foreground">
          Ajouter un composant : <code>cd client</code> puis <code>npx shadcn@latest add select</code> (shadcn) ou{' '}
          <code>npx shadcn@latest add @magicui/marquee</code> (Magic UI). Docs :{' '}
          <a href="https://ui.shadcn.com/docs/components">shadcn/ui</a>,{' '}
          <a href="https://magicui.design/docs/components">Magic UI</a>.
        </p>
        <nav aria-label="Sommaire" className="mt-6 grid gap-3 rounded-xl border bg-card p-4 text-sm">
          {GROUPES.map((g) => (
            <div key={g.id} className="flex flex-wrap gap-x-3 gap-y-1">
              <a href={`#${g.id}`} className="font-semibold">
                {g.titre}
              </a>
              {g.demos.map((d) => (
                <a key={d.fichier} href={`#${d.fichier}`} className="text-muted-foreground">
                  {d.titre}
                </a>
              ))}
            </div>
          ))}
        </nav>
      </div>

      {GROUPES.map((g) => (
        <div key={g.id} id={g.id} className="grid scroll-mt-20 gap-6">
          <h2 className="m-0 text-2xl font-bold tracking-tight">{g.titre}</h2>
          {g.demos.map((d) => (
            <Demo key={d.fichier} {...d} />
          ))}
        </div>
      ))}
    </section>
  );
}
