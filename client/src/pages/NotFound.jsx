// Les navigations React internes affichent le même jeu que la vraie page 404 du serveur.
export default function NotFound() {
  return (
    <iframe
      title="Jeu de la page 404"
      src="/404.html"
      className="fixed inset-0 z-[100] h-svh w-screen border-0"
    />
  );
}
