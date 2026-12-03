// Landing du musée (sujet NDI 2026 : « votre musée des réussites de l'Humanité », 2006 → 2046).
// Direction artistique : institution sobre (papier, encre, serif) ; le rouge n'apparaît qu'avec la machine.
import { Link } from 'react-router-dom';
import Carte from '@/musee/composants/Carte.jsx';
import Roue from '@/musee/composants/Roue.jsx';
import Robot from '@/musee/mascotte/Robot.jsx';
import { RARETES } from '@/musee/regles.js';
import { mascotte, oeuvres, reglesRoue, sections } from '@/musee/store.js';

const ETAPES = [
  [
    '01',
    'Regarder',
    'Huit salles, de 2006 à 2046. Cliquez sur un tableau pour le voir de près, sur la porte du fond pour avancer.',
  ],
  ['02', 'Jouer', 'La tablette contient une roue. Un jeton, une carte. Les doublons se revendent contre des jetons.'],
  [
    '03',
    'Lire',
    'Chaque carte déverrouille la description d’une œuvre. Mises bout à bout, elles racontent autre chose.',
  ],
];

// Un exemplaire de carte par rareté, pour la vitrine.
const SPECIMENS = RARETES.map((r) => oeuvres.find((o) => o.rarete === r)).filter(Boolean);

function Regle() {
  // Frise 2006 → 2046 : un trait par an, l'encre vire au rouge à la fin.
  const annees = Array.from({ length: 41 }, (_, i) => 2006 + i);
  return (
    <figure className="m-0" aria-label="Frise de 2006 à 2046">
      <div className="flex h-14 items-end justify-between" aria-hidden>
        {annees.map((a) => {
          const t = (a - 2006) / 40;
          const fort = (a - 2006) % 5 === 0 || a === 2046;
          return (
            <span
              key={a}
              className="w-px"
              style={{
                height: fort ? '100%' : '40%',
                background: t > 0.75 ? 'var(--signal)' : 'var(--foreground)',
                opacity: t > 0.75 ? 0.5 + t / 2 : 1,
              }}
            />
          );
        })}
      </div>
      <div className="mt-2 flex justify-between font-mono text-[11px] tracking-wider text-muted-foreground" aria-hidden>
        {[2006, 2011, 2016, 2021, 2026, 2031, 2036, 2041, 2046].map((a) => (
          <span key={a} className={a >= 2041 ? 'text-[var(--signal)]' : undefined}>
            {a}
          </span>
        ))}
      </div>
    </figure>
  );
}

export default function Home() {
  return (
    <>
      {/* --- Ouverture --- */}
      <section className="mx-auto w-full max-w-6xl px-4 pt-16 pb-14 sm:px-6 sm:pt-24">
        <p className="etiquette m-0 text-muted-foreground">Exposition permanente · Salles I à VIII</p>
        <h1 className="titre-serif m-0 mt-6 max-w-5xl text-[clamp(3rem,8.5vw,7.25rem)] leading-[0.92]">
          Le musée des réussites de l'Humanité
        </h1>
        <div className="mt-10 grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
          <p className="m-0 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Quarante ans d'inventions dans un seul couloir. Au début, on y parle de vélos partagés et de climat. Au
            fond, presque seulement de machines. Votre guide connaît très bien la fin : il vient de 2046.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              to="/musee"
              className="bg-foreground px-6 py-4 font-mono text-xs tracking-[0.18em] text-background uppercase no-underline hover:bg-foreground/85 hover:no-underline"
            >
              Commencer la visite →
            </Link>
            <a href="#jeu" className="font-mono text-xs tracking-[0.14em] uppercase">
              Comment ça marche
            </a>
          </div>
        </div>
        <div className="mt-16">
          <Regle />
        </div>
        <p className="mt-6 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
          Entrée libre · Environ 15 minutes · Ordinateur, souris ou clavier
        </p>
      </section>

      {/* --- Avertissement du conservateur --- */}
      <section className="theme-nuit">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:grid-cols-[auto_1fr] sm:items-center sm:px-6">
          <Robot className="w-20 text-[#ebe7de]" />
          <blockquote className="m-0 grid gap-3 border-l-2 border-[var(--signal)] pl-6">
            <p className="titre-serif m-0 text-2xl leading-snug text-balance sm:text-3xl">
              « Ce musée a été conçu pour vous. Je l'ai rempli de ce que l'Humanité a fait de mieux. Restez aussi
              longtemps que vous voulez. »
            </p>
            <footer className="etiquette opacity-60">{mascotte.nom}, conservateur, venu de 2046</footer>
          </blockquote>
        </div>
      </section>

      {/* --- Le parcours --- */}
      <section id="parcours" className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6">
        <div className="mb-12 grid gap-4 md:grid-cols-[1fr_1fr] md:items-end">
          <h2 className="titre-serif m-0 text-5xl leading-none">Le parcours</h2>
          <p className="m-0 max-w-md text-muted-foreground md:justify-self-end">
            Une salle tous les cinq ans. Plus on avance, plus l'image est nette, et moins on parle de la planète.
          </p>
        </div>
        <ol className="m-0 border-t border-foreground p-0">
          {sections.map((s) => {
            const n = oeuvres.filter((o) => o.sectionId === s.id).length;
            return (
              <li
                key={s.id}
                className="grid list-none grid-cols-[3.5rem_1fr] gap-x-6 gap-y-1 border-b border-border py-6 md:grid-cols-[4.5rem_9rem_14rem_1fr_6rem] md:items-baseline"
              >
                <span className="titre-serif row-span-2 text-4xl leading-none md:row-span-1">{s.numero}</span>
                <span className="font-mono text-sm">{s.periode}</span>
                <span className="font-serif text-xl md:text-2xl">{s.nom}</span>
                <span className="col-start-2 text-sm text-muted-foreground md:col-start-auto">{s.texte}</span>
                <span
                  className="col-start-2 flex items-center gap-1.5 md:col-start-auto md:justify-self-end"
                  aria-hidden
                >
                  {s.style.palette.map((c) => (
                    <span key={c} className="size-3" style={{ background: c }} />
                  ))}
                </span>
                <span className="sr-only">{n} œuvres</span>
              </li>
            );
          })}
        </ol>
      </section>

      {/* --- Le jeu --- */}
      <section id="jeu" className="scroll-mt-20 overflow-x-clip border-t border-foreground">
        <div className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6">
          <h2 className="titre-serif m-0 text-5xl leading-none">La visite</h2>
          <ol className="m-0 mt-12 grid gap-10 p-0 md:grid-cols-3">
            {ETAPES.map(([n, titre, texte]) => (
              <li key={n} className="filet grid list-none gap-3 pt-4">
                <span className="font-mono text-xs text-muted-foreground">{n}</span>
                <h3 className="titre-serif m-0 text-3xl">{titre}</h3>
                <p className="m-0 text-muted-foreground">{texte}</p>
              </li>
            ))}
          </ol>

          {/* Vitrine des cartes */}
          <div className="mt-20 grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
            <div className="grid gap-4">
              <p className="etiquette m-0 text-muted-foreground">Vitrine · quatre raretés</p>
              <h3 className="titre-serif m-0 text-4xl leading-tight">Les cartes</h3>
              <p className="m-0 max-w-md text-muted-foreground">
                Commune, rare, épique, légendaire. Les communes racontent l'époque ; les légendaires racontent ce que le
                musée préfère ne pas afficher au mur.
              </p>
            </div>
            <div className="flex min-w-0 justify-center pt-6 pb-10" aria-label="Exemples de cartes">
              {SPECIMENS.map((o, i) => (
                <div
                  key={o.id}
                  className="-mx-4 first:ml-0 last:mr-0 sm:-mx-5"
                  style={{ transform: `rotate(${(i - 1.5) * 5}deg) translateY(${Math.abs(i - 1.5) * 10}px)` }}
                >
                  <Carte oeuvre={o} className="w-[7.5rem] sm:w-44" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --- La roue --- */}
      <section id="roue" className="theme-nuit scroll-mt-16">
        <div className="mx-auto grid max-w-6xl items-center gap-16 px-4 py-24 sm:px-6 lg:grid-cols-[1fr_24rem]">
          <div className="grid max-w-lg gap-5">
            <p className="etiquette m-0 text-[var(--signal)]">La machine</p>
            <h2 className="titre-serif m-0 text-5xl leading-none">Une roue au milieu du musée</h2>
            <p className="m-0 opacity-75">
              {reglesRoue.jetonsDepart} jetons à l'entrée, un de plus chaque minute. Des doublons qu'on revend pour
              rejouer. Des cartes rares juste assez rares.
            </p>
            <p className="m-0 opacity-75">
              Oui, c'est une machine à sous. C'est voulu : ce sont les mêmes ressorts que ceux qui retiennent notre
              attention en ligne. Essayez-la ici, et comptez combien de fois vous cliquez.
            </p>
          </div>
          <Roue />
        </div>
      </section>

      {/* --- Entrée --- */}
      <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-24 sm:px-6 md:grid-cols-[1fr_auto] md:items-end">
        <h2 className="titre-serif m-0 text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.95]">
          Le couloir est ouvert.
          <br />
          <span className="text-muted-foreground">Il l'est toujours.</span>
        </h2>
        <Link
          to="/musee"
          className="bg-foreground px-6 py-4 font-mono text-xs tracking-[0.18em] text-background uppercase no-underline hover:bg-foreground/85 hover:no-underline"
        >
          Commencer la visite →
        </Link>
      </section>
    </>
  );
}
