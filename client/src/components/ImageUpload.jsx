// Choix d'une image + aperçu + envoi au serveur (POST /api/uploads, il faut être connecté).
// <ImageUpload onUploaded={(url) => setImageUrl(url)} />
// L'URL reçue se met dans un <img src={url}> ou s'enregistre en base avec le reste.
import { useEffect, useId, useState } from 'react';
import { api } from '@/api.js';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const FORMATS = 'image/jpeg,image/png,image/webp,image/gif';
const MAX = 5 * 1024 * 1024;

export default function ImageUpload({ label = 'Image', onUploaded }) {
  const id = useId();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const [url, setUrl] = useState('');

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  function choisir(e) {
    const f = e.target.files?.[0] ?? null;
    setErreur('');
    setUrl('');
    if (f && f.size > MAX) {
      setErreur('Image trop lourde (5 Mo max).');
      e.target.value = '';
      return;
    }
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  async function envoyer() {
    setEnvoi(true);
    setErreur('');
    try {
      const { url } = await api.uploadImage(file);
      setUrl(url);
      onUploaded?.(url);
    } catch (err) {
      setErreur(err.message);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="file" accept={FORMATS} onChange={choisir} />
      {preview && <img src={preview} alt="Aperçu de l'image choisie" className="max-h-48 w-fit rounded-md border" />}
      {file && !url && (
        <Button className="w-fit" onClick={envoyer} disabled={envoi}>
          {envoi ? 'Envoi…' : "Envoyer l'image"}
        </Button>
      )}
      {erreur && (
        <Alert variant="destructive">
          <AlertDescription>{erreur}</AlertDescription>
        </Alert>
      )}
      {url && (
        <Alert variant="success" role="status">
          <AlertDescription>
            <span>
              Image envoyée : <a href={url}>{url}</a>
            </span>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
