// Inscription / connexion. Fonctionne dès que Supabase est configuré.
import { useEffect, useState } from 'react';
import { api, getToken, setToken } from '../api.js';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (getToken()) api.me().then((r) => setUser(r.user)).catch(() => setToken(null));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    try {
      const res = mode === 'login' ? await api.login(email, password) : await api.signup(email, password);
      if (res.session) {
        setToken(res.session.access_token);
        setUser(res.user);
      } else {
        setMessage('Compte créé : vérifie tes mails pour le confirmer, puis connecte-toi.');
      }
    } catch (e) {
      setMessage(e.message);
    }
  }

  if (user) {
    return (
      <section>
        <h1>Connecté</h1>
        <p>Bonjour {user.email}</p>
        <button onClick={() => { setToken(null); setUser(null); }}>Se déconnecter</button>
      </section>
    );
  }

  return (
    <section>
      <h1>{mode === 'login' ? 'Connexion' : 'Inscription'}</h1>
      <form onSubmit={handleSubmit} className="stack">
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </label>
        <label>
          Mot de passe
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
        </label>
        <button type="submit">{mode === 'login' ? 'Se connecter' : "S'inscrire"}</button>
      </form>
      {message && <p className="error" role="alert">{message}</p>}
      <button className="link" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
        {mode === 'login' ? 'Pas de compte ? Inscription' : 'Déjà un compte ? Connexion'}
      </button>
    </section>
  );
}
