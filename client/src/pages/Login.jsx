// Connexion par nom d'utilisateur OU email. Comptes de test (local et site de dev) : admin / admin, user / user.
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth.jsx';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import AuthLayout from '@/components/AuthLayout.jsx';
import Field from '@/components/Field.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifiant: '', password: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to="/compte" replace />;
  const champ = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const u = await login(form.identifiant, form.password);
      toast.success(`Bonjour ${u.username} !`);
      navigate('/compte');
    } catch (e) {
      setError(e.message);
      setSending(false);
    }
  }

  return (
    <AuthLayout
      titre="Connexion"
      description="Content de te revoir."
      pied={
        <>
          Pas encore de compte ? <Link to="/inscription">Inscription</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="grid gap-4">
        <Field label="Nom d'utilisateur ou email" autoComplete="username" required {...champ('identifiant')} />
        <Field label="Mot de passe" type="password" autoComplete="current-password" required {...champ('password')} />
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <Button type="submit" className="w-full" disabled={sending}>
          {sending ? 'Connexion…' : 'Se connecter'}
        </Button>
      </form>
    </AuthLayout>
  );
}
