// Les pages de l'application. Nouvelle page : créer pages/Xxx.jsx,
// puis ajouter une <Route> ici et un lien dans Header.jsx (ou Footer.jsx).
import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { Toaster } from './components/ui/sonner.jsx';
import { TooltipProvider } from './components/ui/tooltip.jsx';
import { AuthProvider } from './hooks/useAuth.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Loading from './components/Loading.jsx';
import EcranChargement from './musee/composants/EcranChargement.jsx';
import Son from './musee/son/Son.jsx';
import Home from './pages/Home.jsx';
import Equipe from './pages/Equipe.jsx';
import Exemple from './pages/Exemple.jsx';
import NotFound from './pages/NotFound.jsx';
import APropos from './pages/APropos.jsx';

// Titre de l'onglet des pages « site » (l'écran titre et le musée ont le leur).
const TITRES = {
  '/a-propos': 'À propos',
  '/equipe': 'L’équipe',
  '/exemple': 'Exemple API',
  '/composants': 'Composants',
};

// Page lourde (toute la démo du design system) : chargée seulement quand on l'ouvre.
const Composants = lazy(() => import('./pages/Composants.jsx'));
// Le jeu, en plein écran (sans header ni footer).
const Musee = lazy(() => import('./pages/Musee.jsx'));

// Pages « site » : header + footer autour.
function Site() {
  const { pathname, hash } = useLocation();
  // Liens vers une ancre (/#parcours) ou une autre page : on défile au bon endroit.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  useEffect(() => {
    document.title = `${TITRES[pathname] ?? 'Salle introuvable'} · Musée 2046`;
  }, [pathname]);
  return (
    <div className="flex min-h-svh flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

const chargement = (
  <div className="mx-auto w-full max-w-6xl px-4 py-12">
    <Loading />
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <TooltipProvider>
        <Routes>
          <Route
            path="/musee"
            element={
              <Suspense fallback={<EcranChargement etape={0} />}>
                <Musee />
              </Suspense>
            }
          />
          {/* L'écran titre, plein écran lui aussi */}
          <Route path="/" element={<Home key="home" />} />
          <Route path="/jury" element={<Home key="jury" initialPanel="jury" />} />
          {/* Ancienne adresse de la chronologie, gardée pour les liens déjà partagés */}
          <Route path="/histoire-jury" element={<Navigate to="/jury" replace />} />
          <Route element={<Site />}>
            <Route path="/a-propos" element={<APropos />} />
            <Route path="/equipe" element={<Equipe />} />
            <Route path="/exemple" element={<Exemple />} />
            <Route
              path="/composants"
              element={
                <Suspense fallback={chargement}>
                  <Composants />
                </Suspense>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
        <Toaster />
        <Son />
      </TooltipProvider>
    </AuthProvider>
  );
}
