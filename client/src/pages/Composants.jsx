// Vitrine des composants : copier-coller les exemples.
// - components/ui/ : composants shadcn/ui (en ajouter : voir README, « Composants shadcn/ui »)
// - components/    : nos composants maison (Field, Loading, EmptyState, ImageUpload)
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import EmptyState from '@/components/EmptyState.jsx';
import Field from '@/components/Field.jsx';
import ImageUpload from '@/components/ImageUpload.jsx';
import Loading from '@/components/Loading.jsx';

function Bloc({ titre, fichier, children }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{titre}</CardTitle>
        <CardDescription>
          <code>{fichier}</code>
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">{children}</CardContent>
    </Card>
  );
}

export default function Composants() {
  const [pseudo, setPseudo] = useState('');

  return (
    <section className="grid gap-4">
      <div>
        <h1 className="mb-2">Composants</h1>
        <p className="text-muted-foreground">
          Design system : <a href="https://ui.shadcn.com/docs/components">shadcn/ui</a> + Tailwind. Import :{' '}
          <code>{"import { Button } from '@/components/ui/button';"}</code>
        </p>
      </div>

      <Bloc titre="Button" fichier="@/components/ui/button">
        <div className="flex flex-wrap gap-2">
          <Button>Principal</Button>
          <Button variant="secondary">Secondaire</Button>
          <Button variant="outline">Contour</Button>
          <Button variant="ghost">Discret</Button>
          <Button variant="destructive">Supprimer</Button>
          <Button variant="link">Lien</Button>
          <Button disabled>Désactivé</Button>
          <Button size="sm">Petit</Button>
        </div>
      </Bloc>

      <Bloc titre="Field (Input, Textarea, Label)" fichier="@/components/Field.jsx">
        <div className="grid max-w-sm gap-4">
          <Field
            label="Pseudo"
            hint="3 caractères minimum"
            value={pseudo}
            onChange={(e) => setPseudo(e.target.value)}
            required
          />
          <Field label="Email" type="email" error="Adresse invalide" defaultValue="pas-un-email" />
          <Field label="Message" textarea rows={3} />
        </div>
      </Bloc>

      <Bloc titre="Toast (sonner)" fichier="import { toast } from 'sonner'">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => toast.success('Enregistré !')}>
            Succès
          </Button>
          <Button variant="outline" onClick={() => toast.error('Quelque chose a raté.')}>
            Erreur
          </Button>
          <Button variant="outline" onClick={() => toast('Information', { description: 'Avec une description.' })}>
            Info
          </Button>
        </div>
      </Bloc>

      <Bloc titre="Dialog" fichier="@/components/ui/dialog">
        <Dialog>
          <DialogTrigger asChild>
            <Button className="w-fit">Ouvrir la fenêtre</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Supprimer l'item ?</DialogTitle>
              <DialogDescription>Échap, la croix ou « Annuler » pour sortir.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Annuler</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button variant="destructive" onClick={() => toast.success('Supprimé')}>
                  Supprimer
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Bloc>

      <Bloc titre="Alert et Badge" fichier="@/components/ui/alert, badge">
        <Alert>
          <AlertTitle>Information</AlertTitle>
          <AlertDescription>Un message qui reste affiché.</AlertDescription>
        </Alert>
        <Alert variant="success" role="status">
          <AlertDescription>Enregistré !</AlertDescription>
        </Alert>
        <Alert variant="destructive">
          <AlertDescription>Quelque chose a raté.</AlertDescription>
        </Alert>
        <div className="flex flex-wrap gap-2">
          <Badge>Nouveau</Badge>
          <Badge variant="secondary">Brouillon</Badge>
          <Badge variant="outline">Admin</Badge>
          <Badge variant="destructive">Erreur</Badge>
        </div>
      </Bloc>

      <Bloc titre="Card" fichier="@/components/ui/card">
        <Card className="max-w-sm">
          <CardHeader>
            <CardTitle>Score</CardTitle>
            <CardDescription>Partie du 3 décembre</CardDescription>
          </CardHeader>
          <CardContent className="text-3xl font-bold">42 points</CardContent>
          <CardFooter>
            <Button size="sm">Rejouer</Button>
          </CardFooter>
        </Card>
      </Bloc>

      <Bloc titre="Chargement et liste vide" fichier="Loading, EmptyState, ui/skeleton">
        <Loading />
        <div className="grid gap-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <EmptyState titre="Aucun score" action={<Button>Lancer une partie</Button>}>
          Les scores apparaîtront ici.
        </EmptyState>
      </Bloc>

      <Bloc titre="ImageUpload" fichier="@/components/ImageUpload.jsx">
        <p className="text-sm text-muted-foreground">
          Il faut être connecté (page Connexion). jpg, png, webp ou gif, 5 Mo max. Les images envoyées apparaissent sur
          la page <Link to="/images">Images</Link>.
        </p>
        <ImageUpload onUploaded={(image) => console.log('Image en ligne :', image.url)} />
      </Bloc>

      <Bloc titre="Tailwind CSS" fichier={'className="..."'}>
        <p className="text-sm text-muted-foreground">
          Classes utilitaires directement dans className. Couleurs du thème : bg-primary, text-primary-foreground,
          text-muted-foreground, bg-card, border-border, text-success, text-destructive...
        </p>
        <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-background p-4">
          <span className="rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground">Badge</span>
          <span className="font-semibold text-success">Réussi</span>
          <span className="font-semibold text-destructive">Raté</span>
          <code>{'<div className="flex gap-3 p-4 rounded-lg">'}</code>
        </div>
      </Bloc>
    </section>
  );
}
