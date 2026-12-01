// Bouton. variant : "primary" (défaut), "secondary", "danger", "link".
// <Button onClick={...}>Valider</Button>
// <Button variant="secondary" loading={envoi}>Envoyer</Button>
export default function Button({ variant = 'primary', loading = false, disabled, children, type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`btn btn-${variant}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? 'Patiente…' : children}
    </button>
  );
}
