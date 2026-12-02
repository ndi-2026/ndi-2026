// Feed d'images : toutes les images envoyées (GET /api/uploads), la plus récente en premier.
// Les connectés peuvent en ajouter avec <ImageUpload> ; la nouvelle image apparaît tout de suite en tête.
import { api } from '@/api.js';
import { useApi } from '@/hooks/useApi.js';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent } from '@/components/ui/card';
import EmptyState from '@/components/EmptyState.jsx';
import ImageUpload from '@/components/ImageUpload.jsx';
import Loading from '@/components/Loading.jsx';

const dateCourte = (d) =>
  new Date(d).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function Images() {
  const { data: images, setData: setImages, loading, error } = useApi(api.getImages);

  return (
    <section>
      <h1>Images</h1>

      <Card className="mb-6">
        <CardContent>
          <ImageUpload
            label="Ajouter une image (connecté)"
            onUploaded={(img) => setImages((prev) => [img, ...(prev ?? [])])}
          />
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
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
          {images.map((img) => (
            <li key={img.id}>
              <figure className="overflow-hidden rounded-lg border bg-card">
                <a href={img.url} target="_blank" rel="noreferrer" className="block">
                  <img
                    src={img.url}
                    alt={`Image envoyée par ${img.username ?? 'un compte supprimé'}`}
                    loading="lazy"
                    className="aspect-square w-full bg-muted object-contain transition-opacity hover:opacity-90"
                  />
                </a>
                <figcaption className="flex justify-between gap-2 px-3 py-2 text-sm text-muted-foreground">
                  <span className="truncate">{img.username ?? '?'}</span>
                  <time dateTime={img.created_at}>{dateCourte(img.created_at)}</time>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState titre="Aucune image pour l'instant">Connecte-toi et envoie la première.</EmptyState>
      )}
    </section>
  );
}
