// Espace jury (/jury), dans l'écran titre CRT : tout ce qui sert au jury derrière une seule entrée du menu.
// Triches (mêmes réglages que dans Options), raccourcis de test, lore, chronologie et clavier. Tout est déplié au départ ; chaque section se replie.
import { Action, Interrupteur, Repli } from '@/components/ControlesCrt.jsx';
import { actions, nbCartes, oeuvres, sections, toutDebloque, useMusee } from '@/musee/store.js';
import HistoireJury from './HistoireJury.jsx';

const CLAVIER = [
  ['M', 'Couper ou remettre le son (partout)'],
  ['T', 'Ouvrir la tablette (dans le couloir)'],
  ['↑ ↓', 'Salle suivante ou précédente ; choisir dans le menu'],
  ['Entrée', 'Valider'],
  ['Échap', 'Retour'],
];

const lien = 'text-current underline hover:no-underline focus-visible:outline-1 focus-visible:outline-current';

export default function EspaceJury() {
  const { cartes, jury } = useMusee();

  return (
    <div className="grid min-w-0 gap-[1cqmin] [overflow-wrap:anywhere]">
      <Repli titre={`Triches · ${nbCartes(cartes)}/${oeuvres.length} cartes`} ouvertParDefaut>
        <div className="grid gap-1">
          <Interrupteur actif={jury} onBasculer={actions.basculerJury}>
            Mode jury : jetons illimités
          </Interrupteur>
          <Action etiquette="Débloquer" onFaire={actions.debloquerCartes} desactive={toutDebloque(cartes)}>
            Débloquer toutes les cartes
          </Action>
          <Action etiquette="Effacer" onFaire={actions.effacerCartes} confirmer desactive={!cartes.length}>
            Effacer toutes les cartes (jetons et visite gardés)
          </Action>
        </div>
      </Repli>

      <Repli titre="Raccourcis de test" ouvertParDefaut>
        {/* Lien complet (rechargement) : ?fin=1 est lu au chargement du jeu. */}
        <a href="/musee?fin=1" data-son="valider" className={lien}>
          Tester la cinématique de fin
        </a>
      </Repli>

      <Repli titre="Lore" ouvertParDefaut>
        <p className="m-0 mb-[1.5cqmin] text-[max(13px,2.2cqmin)] leading-snug">
          Les cartes dessinent une IA d’abord utile, puis toujours plus autonome : sans vigilance ni limites, elle
          pourrait nous échapper. Cette fiction est un avertissement, pas une fatalité.
        </p>
        <ol aria-label="Les huit salles du musée" className="m-0 grid gap-[1cqmin] p-0">
          {sections.map((section) => (
            <li key={section.id} className="grid min-w-0 list-none gap-x-3 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)]">
              <div className="flex flex-wrap items-baseline gap-x-2 font-pixel text-[max(15px,2.7cqmin)] uppercase">
                <span>Salle {section.numero}</span>
                <span className="text-[max(12px,2cqmin)] opacity-75">{section.periode}</span>
              </div>
              <div className="min-w-0">
                <h4 className="m-0 font-pixel text-[max(17px,3cqmin)] leading-tight font-normal uppercase">
                  {section.nom}
                </h4>
                <p className="m-0 text-[max(13px,2.2cqmin)] leading-snug">{section.texte}</p>
              </div>
            </li>
          ))}
        </ol>
      </Repli>

      <Repli titre="Chronologie" ouvertParDefaut>
        <HistoireJury />
      </Repli>

      <Repli titre="Raccourcis clavier" ouvertParDefaut>
        <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
          {CLAVIER.map(([touche, effet]) => (
            <div key={touche} className="contents">
              <dt className="font-pixel text-[max(15px,2.7cqmin)] uppercase">{touche}</dt>
              <dd className="m-0">{effet}</dd>
            </div>
          ))}
        </dl>
      </Repli>
    </div>
  );
}
