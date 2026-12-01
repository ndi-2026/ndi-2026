// Message à l'utilisateur. type : "info" (défaut), "succes", "erreur".
// Les erreurs sont annoncées tout de suite par les lecteurs d'écran.
// <Alert type="erreur">Impossible de charger les scores.</Alert>
export default function Alert({ type = 'info', children }) {
  if (!children) return null;
  return (
    <div className={`alert alert-${type}`} role={type === 'erreur' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
