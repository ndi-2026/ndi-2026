// Les pages de l'application. Nouvelle page : créer pages/Xxx.jsx
// puis ajouter une <Route> et un lien dans <Header>.
import { Routes, Route } from 'react-router-dom';
import { Toaster } from './components/ui/sonner.jsx';
import Header from './components/Header.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Equipe from './pages/Equipe.jsx';
import Composants from './pages/Composants.jsx';
import Images from './pages/Images.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/connexion" element={<Login />} />
          <Route path="/equipe" element={<Equipe />} />
          <Route path="/images" element={<Images />} />
          <Route path="/composants" element={<Composants />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Toaster />
    </>
  );
}
