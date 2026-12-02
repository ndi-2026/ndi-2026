// Inscription : nom d'utilisateur ET email (on se connecte ensuite avec l'un ou l'autre).
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth.jsx';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import AuthLayout from '@/components/AuthLayout.jsx';
import Field from '@/components/Field.jsx';

export default function Register() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to="/compte" replace />;
  const champ = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const u = await signup(form.username, form.email, form.password);
      toast.success(`Bienvenue ${u.username} !`);
      navigate('/compte');
    } catch (e) {
      setError(e.message);
      setSending(false);
    }
  }

  return (
    <AuthLayout
      titre="Créer un compte"
      description="Quelques secondes et c'est parti."
      pied={
        <>
          Déjà un compte ? <Link to="/connexion">Connexion</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="grid gap-4">
        <Field
          label="Nom d'utilisateur"
          hint="3 à 30 caractères : lettres, chiffres, . _ -"
          autoComplete="username"
          required
          {...champ('username')}
        />
        <Field label="Email" type="email" autoComplete="email" required {...champ('email')} />
        <Field
          label="Mot de passe"
          type="password"
          hint="4 caractères minimum"
          minLength={4}
          autoComplete="new-password"
          required
          {...champ('password')}
        />
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <Button type="submit" className="w-full" disabled={sending}>
          {sending ? 'Création…' : 'Créer mon compte'}
        </Button>
      </form>
    </AuthLayout>
  );
}
