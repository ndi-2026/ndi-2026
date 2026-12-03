// Les pages de l'application. Nouvelle page : créer pages/Xxx.jsx,
// puis ajouter une <Route> ici et un lien dans Header.jsx (ou Footer.jsx).
import { lazy, Suspense } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import { Toaster } from './components/ui/sonner.jsx';
import { TooltipProvider } from './components/ui/tooltip.jsx';
import { AuthProvider } from './hooks/useAuth.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Loading from './components/Loading.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Compte from './pages/Compte.jsx';
import Equipe from './pages/Equipe.jsx';
import Images from './pages/Images.jsx';
import Chat from './pages/Chat.jsx';
import Exemple from './pages/Exemple.jsx';
import NotFound from './pages/NotFound.jsx';
import APropos from './pages/APropos.jsx';

// Page lourde (toute la démo du design system) : chargée seulement quand on l'ouvre.
const Composants = lazy(() => import('./pages/Composants.jsx'));
// Le jeu, en plein écran (sans header ni footer).
const Musee = lazy(() => import('./pages/Musee.jsx'));

// Pages « site » : header + footer autour.
function Site() {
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
              <Suspense fallback={chargement}>
                <Musee />
              </Suspense>
            }
          />
          <Route element={<Site />}>
            <Route path="/" element={<Home />} />
            <Route path="/a-propos" element={<APropos />} />
            <Route path="/connexion" element={<Login />} />
            <Route path="/inscription" element={<Register />} />
            <Route path="/compte" element={<Compte />} />
            <Route path="/equipe" element={<Equipe />} />
            <Route path="/images" element={<Images />} />
            <Route path="/exemple" element={<Exemple />} />
            <Route path="/chat" element={<Chat />} />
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
      </TooltipProvider>
    </AuthProvider>
  );
}
