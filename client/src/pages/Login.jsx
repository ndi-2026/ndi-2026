// Connexion (nom d'utilisateur OU email) et inscription (nom d'utilisateur ET email).
// Comptes de test en local et sur le site de dev : admin / admin et user / user.
import { useEffect, useState } from 'react';
import { api, getToken, setToken } from '@/api.js';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Field from '@/components/Field.jsx';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ identifiant: '', username: '', email: '', password: '' });
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (getToken())
      api
        .me()
        .then((r) => setUser(r.user))
        .catch(() => setToken(null));
  }, []);

  // Exemple de contenu réservé aux admins
  useEffect(() => {
    if (user?.role === 'admin')
      api
        .getUsers()
        .then(setUsers)
        .catch(() => setUsers(null));
  }, [user]);

  const champ = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const res =
        mode === 'login'
          ? await api.login(form.identifiant, form.password)
          : await api.signup(form.username, form.email, form.password);
      setToken(res.token);
      setUser(res.user);
    } catch (e) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  }

  async function logout() {
    await api.logout().catch(() => {});
    setToken(null);
    setUser(null);
    setUsers(null);
  }

  if (user) {
    return (
      <section>
        <h1>Connecté</h1>
        <p className="mb-4">
          Bonjour <strong>{user.username}</strong> ({user.email}) · rôle : {user.role}
        </p>
        <Button variant="outline" onClick={logout}>
          Se déconnecter
        </Button>

        {users && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Comptes (visible par les admins)</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-1">
                {users.map((u) => (
                  <li key={u.id}>
                    {u.username} · {u.email} · {u.role}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </section>
    );
  }

  return (
    <section>
      <h1>{mode === 'login' ? 'Connexion' : 'Inscription'}</h1>
      <form onSubmit={handleSubmit} className="grid max-w-sm gap-4">
        {mode === 'login' ? (
          <Field label="Nom d'utilisateur ou email" autoComplete="username" required {...champ('identifiant')} />
        ) : (
          <>
            <Field
              label="Nom d'utilisateur"
              hint="3 à 30 caractères : lettres, chiffres, . _ -"
              autoComplete="username"
              required
              {...champ('username')}
            />
            <Field label="Email" type="email" autoComplete="email" required {...champ('email')} />
          </>
        )}
        <Field
          label="Mot de passe"
          type="password"
          minLength={4}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          required
          {...champ('password')}
        />
        <Button type="submit" disabled={sending}>
          {sending ? 'Patiente…' : mode === 'login' ? 'Se connecter' : "S'inscrire"}
        </Button>
      </form>
      {error && (
        <Alert variant="destructive" className="mt-4 max-w-sm">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <Button
        variant="link"
        className="mt-2 px-0"
        onClick={() => {
          setMode(mode === 'login' ? 'signup' : 'login');
          setError('');
        }}
      >
        {mode === 'login' ? 'Pas de compte ? Inscription' : 'Déjà un compte ? Connexion'}
      </Button>
    </section>
  );
}
