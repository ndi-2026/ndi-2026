import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import Field from '@/components/Field.jsx';

// Field = Label + Input (ou Textarea) + aide + erreur, déjà reliés pour l'accessibilité.
export default function FormDemo() {
  const [pseudo, setPseudo] = useState('');
  const erreur = pseudo && pseudo.length < 3 ? '3 caractères minimum' : '';

  function envoyer(e) {
    e.preventDefault();
    toast.success(`Bienvenue ${pseudo} !`);
  }

  return (
    <form onSubmit={envoyer} className="grid max-w-sm gap-4">
      <Field
        label="Pseudo"
        hint="Visible par les autres joueurs"
        value={pseudo}
        onChange={(e) => setPseudo(e.target.value)}
        error={erreur}
        required
      />
      <Field label="Email" type="email" placeholder="toi@exemple.fr" />
      <Field label="Message" textarea rows={3} placeholder="Ton message…" />
      <Button type="submit" disabled={!pseudo || !!erreur}>
        Envoyer
      </Button>
    </form>
  );
}
