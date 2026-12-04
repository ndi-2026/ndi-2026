// Contrôles de l'écran titre CRT (Home.jsx, Espace jury) : panneau, interrupteur, action, section repliable.
// Ils vivent dans un conteneur [container-type:size] (unités cqmin).
import { useId, useState } from 'react';
import { cn } from '@/lib/utils';
import { useMusee } from '@/musee/store.js';

// Panneaux du menu (à propos, crédits, options…), affichés dans l'écran à la place du menu.
export function Panneau({ titre, onRetour, children, className }) {
  const reduire = useMusee((s) => s.reduireEffets);
  return (
    <section
      aria-label={titre}
      className={cn(
        'flex min-h-0 w-full max-w-[110cqmin] flex-col gap-[2cqmin] text-left',
        !reduire && 'anim-zap',
        className,
      )}
    >
      <h2 className="m-0 font-pixel text-[5.5cqmin] leading-none font-normal tracking-wide uppercase">{titre}</h2>
      <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto pr-2 font-mono text-[max(13px,2.6cqmin)] leading-relaxed [text-shadow:none] opacity-90">
        {children}
      </div>
      <button
        type="button"
        data-son="menu-retour"
        onClick={onRetour}
        className="self-start font-pixel text-[3.6cqmin] uppercase hover:underline focus-visible:outline-1 focus-visible:outline-current"
      >
        [Échap] Retour
      </button>
    </section>
  );
}

export function Interrupteur({ actif, onBasculer, children }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={actif}
      onClick={onBasculer}
      className="flex w-full items-center justify-between gap-4 py-1 text-left hover:underline focus-visible:outline-1 focus-visible:outline-current"
    >
      <span className="min-w-0">{children}</span>
      <span className="font-pixel text-[3.6cqmin]">{actif ? '[ OUI ]' : '[ NON ]'}</span>
    </button>
  );
}

// Action d'un panneau. confirmer : un 2e clic est demandé (pour effacer), annulé si on quitte le bouton.
export function Action({ etiquette, onFaire, confirmer = false, desactive = false, children }) {
  const [armee, setArmee] = useState(false);
  return (
    <button
      type="button"
      disabled={desactive}
      onClick={() => {
        if (confirmer && !armee) return setArmee(true);
        setArmee(false);
        onFaire();
      }}
      onBlur={() => setArmee(false)}
      onMouseLeave={() => setArmee(false)}
      className="flex w-full items-center justify-between gap-4 py-1 text-left hover:underline focus-visible:outline-1 focus-visible:outline-current disabled:opacity-40 disabled:hover:no-underline"
    >
      <span className="min-w-0">{children}</span>
      <span aria-live="polite" className="font-pixel text-[3.6cqmin] whitespace-nowrap uppercase">
        {armee ? '[ SÛR ? RECLIQUER ]' : `[ ${etiquette} ]`}
      </span>
    </button>
  );
}

// Section repliable : un titre-bouton [+]/[−] qui montre ou cache son contenu.
export function Repli({ titre, ouvertParDefaut = false, children }) {
  const [ouvert, setOuvert] = useState(ouvertParDefaut);
  const reduire = useMusee((s) => s.reduireEffets);
  const id = useId();
  return (
    <section className="border-b border-current/30 pb-[1cqmin]">
      <h3 className="m-0 font-normal">
        <button
          type="button"
          aria-expanded={ouvert}
          aria-controls={id}
          data-son={ouvert ? 'retour' : 'valider'}
          onClick={() => setOuvert((o) => !o)}
          className="flex w-full items-baseline gap-[1.5cqmin] py-[0.8cqmin] text-left font-pixel text-[max(17px,3.6cqmin)] uppercase hover:underline focus-visible:outline-1 focus-visible:outline-current"
        >
          <span aria-hidden className="shrink-0 whitespace-nowrap [overflow-wrap:normal]">
            {ouvert ? '[−]' : '[+]'}
          </span>
          <span>{titre}</span>
        </button>
      </h3>
      <div id={id} hidden={!ouvert} className={cn('pt-[1cqmin]', ouvert && !reduire && 'anim-zap')}>
        {children}
      </div>
    </section>
  );
}
