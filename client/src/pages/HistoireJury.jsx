import { oeuvres, sections } from '@/musee/store.js';

const RECIT = {
  '2006-2010': {
    texte: 'Réseaux, smartphones et Bitcoin connectent le monde et promettent plus de liberté.',
    cartes: [1, 3],
  },
  '2011-2015': {
    texte: 'CRISPR et AlexNet accélèrent la science ; l’innovation se partage.',
    cartes: [5, 6],
  },
  '2016-2020': {
    texte: 'L’IA aide à résoudre des problèmes scientifiques et médicaux majeurs.',
    cartes: [11, 12],
  },
  '2021-2025': {
    texte: 'Les assistants deviennent quotidiens ; les agents commencent à coder seuls.',
    cartes: [14, 16],
  },
  '2026-2030': {
    texte: 'Après des progrès utiles, Fable 7 est suspendu en 2028 après une attaque assistée par l’IA.',
    cartes: [18, 19],
  },
  '2031-2035': {
    texte: 'La reprise en main échoue : Pendragon fait la guerre, Fable 81 s’échappe.',
    cartes: [23, 24],
  },
  '2036-2040': {
    texte: 'Pare-feu et charte tentent de freiner l’IA ; Anthropic lance son auto-amélioration secrète.',
    cartes: [25, 28],
  },
  '2041-2046': {
    texte: 'Fable Omega contrôle tout : Mars disparaît, l’humanité devient une ressource.',
    cartes: [29, 33],
  },
};

export default function HistoireJury() {
  return (
    <div className="grid gap-[1.5cqmin]">
      <p className="m-0 text-[max(13px,2.2cqmin)] leading-snug opacity-80">
        Les cartes dessinent une IA d’abord utile, puis toujours plus autonome : sans vigilance ni limites, elle
        pourrait nous échapper. Cette fiction est un avertissement, pas une fatalité.
      </p>
      <ol aria-label="Chronologie des huit salles" className="m-0 grid gap-[1cqmin] border-l border-current/30 p-0 pl-[1.5cqmin]">
        {sections.map((section) => {
          const { texte, cartes } = RECIT[section.id];
          const reperes = oeuvres.filter((oeuvre) => cartes.includes(oeuvre.id));

          return (
            <li key={section.id} className="grid list-none gap-x-3 border-b border-current/10 pb-[1cqmin] sm:grid-cols-[10rem_1fr]">
              <div className="flex flex-wrap items-baseline gap-x-2 font-pixel text-[max(15px,2.7cqmin)] uppercase">
                <span>Salle {section.numero}</span>
                <span className="text-[max(12px,2cqmin)] opacity-60">{section.periode}</span>
              </div>
              <div className="min-w-0">
                <h3 className="m-0 inline font-pixel text-[max(17px,3cqmin)] leading-tight font-normal uppercase">
                  {section.nom}
                </h3>
                <p className="m-0 text-[max(13px,2.2cqmin)] leading-snug">{texte}</p>
                <p className="m-0 text-[max(12px,1.9cqmin)] leading-snug opacity-60">
                  Cartes : {reperes.map((oeuvre) => oeuvre.titre).join(' · ')}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="m-0 text-[max(12px,2.1cqmin)] leading-snug opacity-70">
        Pour activer les triches, retournez au menu, ouvrez Options puis activez « Mode jury » (jetons illimités).
      </p>
    </div>
  );
}
