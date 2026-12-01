// Vitrine des composants de components/ui : copier-coller les exemples.
import { useState } from 'react';
import { Alert, Button, Card, EmptyState, Field, Loading, Modal } from '../components/ui';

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
    </section>
  );
}
