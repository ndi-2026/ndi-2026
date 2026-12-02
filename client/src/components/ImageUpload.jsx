// Choix d'une image + aperçu + envoi au serveur (POST /api/uploads, il faut être connecté).
// <ImageUpload onUploaded={(image) => ...} />   image = { id, url, username, created_at }
// L'URL se met dans un <img src={image.url}>. Toutes les images envoyées : page /images (feed).
import { useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/api.js';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const FORMATS = 'image/jpeg,image/png,image/webp,image/gif';
const MAX = 5 * 1024 * 1024;

export default function ImageUpload({ label = 'Image', onUploaded }) {
  const id = useId();
  const input = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  function choisir(f) {
    setErreur('');
    if (f && f.size > MAX) {
      setErreur('Image trop lourde (5 Mo max).');
      f = null;
    }
    if (!f && input.current) input.current.value = '';
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  async function envoyer() {
    setEnvoi(true);
    setErreur('');
    try {
      const image = await api.uploadImage(file);
      toast.success('Image envoyée');
      choisir(null);
      onUploaded?.(image);
    } catch (err) {
      setErreur(err.message);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="grid justify-items-start gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input ref={input} id={id} type="file" accept={FORMATS} onChange={(e) => choisir(e.target.files?.[0] ?? null)} />
      {preview && (
        <img
          src={preview}
          alt="Aperçu de l'image choisie"
          className="h-auto max-h-60 w-auto max-w-full rounded-md border object-contain"
        />
      )}
      {file && (
        <div className="flex gap-2">
          <Button onClick={envoyer} disabled={envoi}>
            {envoi ? 'Envoi…' : "Envoyer l'image"}
          </Button>
          <Button variant="ghost" onClick={() => choisir(null)} disabled={envoi}>
            Annuler
          </Button>
        </div>
      )}
      {erreur && (
        <Alert variant="destructive">
          <AlertDescription>{erreur}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
