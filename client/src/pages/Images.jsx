// Feed d'images : toutes les images envoyées (GET /api/uploads), la plus récente en premier.
// Les connectés peuvent en ajouter avec <ImageUpload> ; la nouvelle image apparaît tout de suite en tête.
import { api } from '@/api.js';
import { useApi } from '@/hooks/useApi.js';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth.jsx';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import PageHeader from '@/components/PageHeader.jsx';
import EmptyState from '@/components/EmptyState.jsx';
import ImageUpload from '@/components/ImageUpload.jsx';
import Loading from '@/components/Loading.jsx';

const dateCourte = (d) =>
  new Date(d).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function Images() {
  const { data: images, setData: setImages, loading, error } = useApi(api.getImages);
  const { user } = useAuth();

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <PageHeader titre="Images" description="Toutes les images envoyées, la plus récente en premier." />

      <Card className="mb-8">
        <CardContent>
          {user ? (
            <ImageUpload label="Ajouter une image" onUploaded={(img) => setImages((prev) => [img, ...(prev ?? [])])} />
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-muted-foreground">Connecte-toi pour ajouter tes images.</p>
              <Button asChild>
                <Link to="/connexion">Connexion</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {loading ? (
        <Loading />
      ) : images?.length ? (
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((img) => (
            <li key={img.id}>
              <Card className="gap-0 overflow-hidden py-0">
                <a href={img.url} target="_blank" rel="noreferrer" className="block">
                  <img
                    src={img.url}
                    alt={`Image envoyée par ${img.username ?? 'un compte supprimé'}`}
                    loading="lazy"
                    className="aspect-square w-full bg-muted object-contain transition-opacity hover:opacity-90"
                  />
                </a>
                <CardFooter className="justify-between gap-2 px-3 py-2 text-sm text-muted-foreground">
                  <span className="truncate">{img.username ?? '?'}</span>
                  <time dateTime={img.created_at}>{dateCourte(img.created_at)}</time>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState titre="Aucune image pour l'instant">Envoie la première !</EmptyState>
      )}
    </section>
  );
}
