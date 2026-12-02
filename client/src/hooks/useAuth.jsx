// Qui est connecté, partout dans l'app.
//   const { user, login, signup, logout } = useAuth();
//   user = null (déconnecté) ou { id, username, email, role }
// <AuthProvider> est déjà posé dans App.jsx.
import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from '@/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) return;
    api
      .me()
      .then((r) => setUser(r.user))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  async function connecter(promesse) {
    const { user, token } = await promesse;
    setToken(token);
    setUser(user);
    return user;
  }

  const value = {
    user,
    loading,
    login: (identifiant, password) => connecter(api.login(identifiant, password)),
    signup: (username, email, password) => connecter(api.signup(username, email, password)),
    logout: async () => {
      await api.logout().catch(() => {});
      setToken(null);
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
