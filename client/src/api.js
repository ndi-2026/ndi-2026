// Tous les appels au back passent par ici. Le front ne parle qu'à /api.
const TOKEN_KEY = 'ndi-token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

async function request(path, { method = 'GET', body } = {}) {
  const headers = {};
  const isForm = body instanceof FormData; // envoi de fichier : le navigateur met lui-même le Content-Type
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || `Erreur ${res.status}`);
  return data;
}

export const api = {
  health: () => request('/health'),

  // Ressource exemple
  getItems: () => request('/items'),
  addItem: (title) => request('/items', { method: 'POST', body: { title } }),

  // Comptes (connexion par nom d'utilisateur OU email)
  signup: (username, email, password) =>
    request('/auth/signup', { method: 'POST', body: { username, email, password } }),
  login: (identifiant, password) => request('/auth/login', { method: 'POST', body: { identifiant, password } }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  getUsers: () => request('/auth/users'), // admins seulement

  // Images (connecté) : renvoie { url } à mettre dans un <img src> ou à enregistrer en base
  uploadImage: (file) => {
    const form = new FormData();
    form.append('image', file);
    return request('/uploads', { method: 'POST', body: form });
  },
};
