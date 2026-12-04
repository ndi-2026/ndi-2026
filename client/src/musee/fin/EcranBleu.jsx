// Écran bleu de fin, façon plantage Windows 10/11 : « :( », pourcentage qui monte, QR code, code d'arrêt du lore.
// À 100 % : « Retour à l'accueil » (la partie est gardée, le musée reste visitable) ou « Recommencer à 0 »
// (tout est effacé, après confirmation).
import { useEffect, useMemo, useState } from 'react';

const CODE_ARRET = 'HUMAN_RESOURCE_ALLOCATED';

// Un faux QR code (25 × 25) : les trois carrés de repérage, le reste tiré au hasard (toujours le même).
function QrCode({ taille = 25 }) {
  const cases = useMemo(() => {
    let s = 47;
    const alea = () => {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return s / 0x7fffffff;
    };
    const liste = [];
    const dansRepere = (x, y) => (x < 8 && y < 8) || (x >= taille - 8 && y < 8) || (x < 8 && y >= taille - 8);
    const repere = (x, y) => {
      const lx = x >= taille - 8 ? x - (taille - 7) : x;
      const ly = y >= taille - 8 ? y - (taille - 7) : y;
      if (lx < 0 || ly < 0 || lx > 6 || ly > 6) return false; // marge blanche autour
      return lx === 0 || ly === 0 || lx === 6 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4);
    };
    for (let y = 0; y < taille; y++)
      for (let x = 0; x < taille; x++) {
        if (dansRepere(x, y) ? repere(x, y) : alea() < 0.48) liste.push([x, y]);
      }
    return liste;
  }, [taille]);
  return (
    <svg
      viewBox={`-2 -2 ${taille + 4} ${taille + 4}`}
      className="ecran-bleu__qr"
      role="img"
      aria-label="QR code"
      shapeRendering="crispEdges"
    >
      <rect x="-2" y="-2" width={taille + 4} height={taille + 4} fill="#fff" />
      {cases.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#0078d7" />
      ))}
    </svg>
  );
}

export default function EcranBleu({ test = false, onAccueil, onRecommencer }) {
  const [pourcent, setPourcent] = useState(0);
  const [confirmer, setConfirmer] = useState(false);
  const fini = pourcent >= 100;

  // Le pourcentage monte par à-coups, comme un vrai vidage mémoire.
  useEffect(() => {
    if (fini) return;
    const id = setTimeout(
      () => setPourcent((p) => Math.min(100, p + 1 + Math.floor(Math.random() * 9))),
      220 + Math.random() * 520,
    );
    return () => clearTimeout(id);
  }, [pourcent, fini]);

  return (
    <div className="ecran-bleu" role="alert">
      <div className="ecran-bleu__contenu">
        <p className="ecran-bleu__smiley" aria-hidden>
          :(
        </p>
        <p className="ecran-bleu__texte">
          Votre humanité a rencontré un problème et doit être recyclée. Nous collectons simplement quelques informations
          sur votre corps, puis nous vous raccorderons.
        </p>
        <p className="ecran-bleu__texte">{Math.min(pourcent, 100)} % effectué</p>

        <div className="ecran-bleu__bas">
          <QrCode />
          <div className="ecran-bleu__details">
            <p>
              Pour en savoir plus sur ce problème et sur les correctifs possibles, ne visitez pas
              https://www.fable-omega.ai/stopcode
            </p>
            <p>Si vous appelez un technicien du support, sachez qu’il n’en reste plus. Donnez-lui ces informations :</p>
            <p>Code d’arrêt : {CODE_ARRET}</p>
            <p>Élément défaillant : libre_arbitre.sys</p>
            {test && <p className="ecran-bleu__test">Mode test : la fin n’est pas enregistrée.</p>}
          </div>
        </div>

        {fini && !confirmer && (
          <div className="ecran-bleu__actions">
            <button type="button" className="ecran-bleu__bouton" onClick={onAccueil} autoFocus>
              Retour à l’accueil
            </button>
            <button type="button" className="ecran-bleu__bouton" onClick={() => setConfirmer(true)}>
              Recommencer à 0
            </button>
            {/* Clin d'œil : la page 404 et son casse-brique, qu'on ne voit sinon qu'en se perdant. */}
            <a className="ecran-bleu__bouton" href="/neant-d-internet">
              Se perdre dans le néant (404)
            </a>
          </div>
        )}

        {fini && confirmer && (
          <div className="ecran-bleu__confirmer" role="alertdialog" aria-labelledby="confirmer-titre">
            <p id="confirmer-titre" className="ecran-bleu__texte">
              Tout effacer ? Cartes, jetons, chat et progression seront supprimés. On ne peut pas revenir en arrière.
            </p>
            <div className="ecran-bleu__actions">
              <button type="button" className="ecran-bleu__bouton" onClick={() => setConfirmer(false)} autoFocus>
                Annuler
              </button>
              <button type="button" className="ecran-bleu__bouton ecran-bleu__bouton--plein" onClick={onRecommencer}>
                Tout effacer
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
