// Vitrine des composants de components/ui : copier-coller les exemples.
import { useState } from 'react';
import { Alert, Button, Card, EmptyState, Field, ImageUpload, Loading, Modal } from '../components/ui';

export default function Composants() {
  const [ouvert, setOuvert] = useState(false);
  const [pseudo, setPseudo] = useState('');

  return (
    <section>
      <h1>Composants</h1>
      <p className="muted">Tous dans <code>client/src/components/ui</code>. Import : <code>{"import { Button } from '../components/ui';"}</code></p>

      <Card title="Button">
        <div className="row">
          <Button>Principal</Button>
          <Button variant="secondary">Secondaire</Button>
          <Button variant="danger">Supprimer</Button>
          <Button loading>Envoyer</Button>
          <Button variant="link">Lien</Button>
        </div>
      </Card>

      <Card title="Field">
        <div className="stack">
          <Field label="Pseudo" hint="3 caractères minimum" value={pseudo} onChange={(e) => setPseudo(e.target.value)} required />
          <Field label="Email" type="email" error="Adresse invalide" defaultValue="pas-un-email" />
          <Field label="Message" as="textarea" rows={3} />
        </div>
      </Card>

      <Card title="Alert">
        <Alert>Information neutre.</Alert>
        <Alert type="succes">Enregistré !</Alert>
        <Alert type="erreur">Quelque chose a raté.</Alert>
      </Card>

      <Card title="Loading et EmptyState">
        <Loading />
        <EmptyState titre="Aucun score" action={<Button>Lancer une partie</Button>}>
          Les scores apparaîtront ici.
        </EmptyState>
      </Card>

      <Card title="Modal">
        <Button onClick={() => setOuvert(true)}>Ouvrir la modale</Button>
        <Modal titre="Exemple" ouvert={ouvert} onClose={() => setOuvert(false)}>
          <p>Échap ou « Fermer » pour sortir.</p>
        </Modal>
      </Card>

      <Card title="ImageUpload">
        <p className="muted">Il faut être connecté (page Connexion). jpg, png, webp ou gif, 5 Mo max.</p>
        <ImageUpload onUploaded={(url) => console.log('Image en ligne :', url)} />
      </Card>

      <Card title="Tailwind CSS">
        <p className="muted">Classes utilitaires directement dans className. Les couleurs du thème existent aussi : bg-accent, text-muted, border-border...</p>
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-bg p-4">
          <span className="rounded-full bg-accent px-3 py-1 text-sm font-semibold text-on-accent">Badge</span>
          <span className="text-ok font-semibold">Réussi</span>
          <span className="text-ko font-semibold">Raté</span>
          <code className="text-muted">{'<div className="flex gap-3 p-4 rounded-lg">'}</code>
        </div>
      </Card>
    </section>
  );
}
