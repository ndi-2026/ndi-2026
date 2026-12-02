// Page de démo du design system : chaque composant en vrai, avec son code à copier.
// Les exemples sont dans src/demos/ : le code affiché est exactement celui qui tourne.
// Ajouter un exemple : créer src/demos/XxxDemo.jsx puis une ligne dans DEMOS ci-dessous.
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import CodeBlock from '@/components/CodeBlock.jsx';

const composants = import.meta.glob('../demos/*.jsx', { eager: true, import: 'default' });
const sources = import.meta.glob('../demos/*.jsx', { eager: true, query: '?raw', import: 'default' });

const DEMOS = [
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
  { fichier: 'ToastDemo', titre: 'Toast (sonner)', description: 'Notifications temporaires, avec action possible.' },
  { fichier: 'AlertDemo', titre: 'Alert', description: 'Messages qui restent dans la page.' },
  { fichier: 'CardDemo', titre: 'Card', description: 'En-tête, action, contenu, pied.' },
  { fichier: 'TableDemo', titre: 'Table', description: 'Tableau de données.' },
  { fichier: 'AvatarDemo', titre: 'Avatar et Separator', description: 'Image de profil avec initiales en secours.' },
  { fichier: 'EtatsDemo', titre: 'Chargement et vide', description: 'Loading, Skeleton, EmptyState.' },
  { fichier: 'ImageUploadDemo', titre: 'ImageUpload', description: 'Envoi d’image avec aperçu (connecté).' },
  { fichier: 'TailwindDemo', titre: 'Tailwind', description: 'Classes utilitaires et couleurs du thème.' },
];

export default function Composants() {
  return (
    <section className="grid gap-6">
      <div>
        <h1 className="mb-2">Composants</h1>
        <p className="text-muted-foreground">
          Notre design system : <a href="https://ui.shadcn.com/docs/components">shadcn/ui</a> + Tailwind. Chaque bloc
          montre le composant en vrai ; « Voir le code » donne l'exemple complet à copier. Ajouter un composant shadcn :{' '}
          <code>cd client</code> puis <code>npx shadcn@latest add nom</code>.
        </p>
        <nav aria-label="Sommaire" className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-sm">
          {DEMOS.map((d) => (
            <a key={d.fichier} href={`#${d.fichier}`}>
              {d.titre}
            </a>
          ))}
        </nav>
      </div>

      {DEMOS.map(({ fichier, titre, description }) => {
        const Demo = composants[`../demos/${fichier}.jsx`];
        return (
          <Card key={fichier} id={fichier} className="scroll-mt-4">
            <CardHeader>
              <CardTitle>
                <h2 className="m-0 text-base">{titre}</h2>
              </CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="rounded-lg border border-dashed p-4">
                <Demo />
              </div>
              <CodeBlock code={sources[`../demos/${fichier}.jsx`]} />
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
