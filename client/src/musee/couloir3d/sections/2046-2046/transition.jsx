// 2046 : transition d'entrée « le projecteur s'allume » (~2,9 s).
// Les deux battants de l'Œil se referment derrière le visiteur, leur jointure rouge s'éteint.
// Une seconde de noir complet. Puis le projecteur s'allume d'un coup (« clac », avec un raté),
// et la salle apparaît d'abord dans le seul faisceau, avant que le noir ne se retire tout à fait.
// Aucun texte. Contrat du moteur : changerSection() quand l'écran est couvert, puis terminer().
// Avec « réduire les animations » (prefers-reduced-motion) : simple fondu depuis le noir.
import { useEffect, useRef, useState } from 'react';
import './transition.css';

// Durées (ms), enchaînées.
const FERME = 450;    // les battants se referment → changerSection()
const JOINT = 300;    // la jointure rouge s'éteint
const NOIR = 1000;    // le silence
const RATE = 140;     // le projecteur claque, s'éteint une fraction de seconde, puis tient
const REVELE = 1000;  // le noir se retire autour du faisceau
const T_NOIR = FERME + JOINT;
const T_CLAC = T_NOIR + NOIR;
const T_REVELE = T_CLAC + RATE;
const T_FIN = T_REVELE + REVELE;
// Version sobre : fondu au noir, attente, fondu vers la salle.
const SOBRE = { couvre: 300, noir: 600, revele: 700 };

const borne = (k) => Math.max(0, Math.min(1, k));
const doux = (k) => 1 - (1 - k) ** 3;

export function Transition({ changerSection, terminer }) {
  const [t, setT] = useState(0);
  const sobre = useRef(matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const couvre = sobre.current ? SOBRE.couvre : FERME;
    const fin = sobre.current ? SOBRE.couvre + SOBRE.noir + SOBRE.revele : T_FIN;
    let raf;
    let couvert = false;
    const t0 = performance.now();
    const pas = (maintenant) => {
      const e = maintenant - t0;
      if (!couvert && e >= couvre) { couvert = true; changerSection(); }
      setT(e);
      if (e < fin) raf = requestAnimationFrame(pas);
      else terminer();
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [changerSection, terminer]);

  if (sobre.current) {
    const { couvre, noir, revele } = SOBRE;
    const opacite = t < couvre ? t / couvre : 1 - borne((t - couvre - noir) / revele);
    return <div className="prj-noir" style={{ opacity: opacite }} />;
  }

  // Battants : ils glissent depuis les bords jusqu'à se toucher au centre.
  const kFerme = doux(borne(t / FERME));
  const joint = t < FERME ? kFerme : 1 - borne((t - FERME) / JOINT);
  // Le projecteur : allumé au clac, éteint pendant le raté, puis allumé pour de bon.
  const dansRate = t >= T_CLAC + 50 && t < T_CLAC + 110;
  const allume = t >= T_CLAC && !dansRate;
  const kRevele = doux(borne((t - T_REVELE) / REVELE));

  return (
    <div className="prj" aria-hidden>
      {t < T_NOIR && (
        <>
          <div className="prj-battant prj-gauche" style={{ transform: `translateX(${(kFerme - 1) * 100}%)` }} />
          <div className="prj-battant prj-droite" style={{ transform: `translateX(${(1 - kFerme) * 100}%)` }} />
          <div className="prj-joint" style={{ opacity: kFerme >= 1 ? joint : 0 }} />
        </>
      )}
      {/* Le noir : plein jusqu'au clac, puis percé par le faisceau, puis il se retire. */}
      {t >= T_NOIR && (
        <div className={'prj-noir' + (allume ? ' prj-faisceau' : '')} style={{ opacity: 1 - kRevele }} />
      )}
    </div>
  );
}
