// Bloc de code dépliable, avec un bouton « Copier ». Utilisé par la page /composants.
// <CodeBlock code={source} />
import { useState } from 'react';
import { CheckIcon, ChevronDownIcon, CopyIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

export default function CodeBlock({ code }) {
  const [ouvert, setOuvert] = useState(false);
  const [copie, setCopie] = useState(false);

  async function copier() {
    try {
      await navigator.clipboard.writeText(code);
      setCopie(true);
      setTimeout(() => setCopie(false), 1500);
    } catch {
      toast.error('Copie impossible : sélectionne le code à la main.');
    }
  }

  return (
    <Collapsible open={ouvert} onOpenChange={setOuvert}>
      <div className="flex items-center gap-2">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm">
            <ChevronDownIcon className={cn('transition-transform', ouvert && 'rotate-180')} />
            {ouvert ? 'Masquer le code' : 'Voir le code'}
          </Button>
        </CollapsibleTrigger>
        <Button variant="ghost" size="sm" onClick={copier}>
          {copie ? <CheckIcon /> : <CopyIcon />}
          {copie ? 'Copié' : 'Copier'}
        </Button>
      </div>
      <CollapsibleContent>
        <pre className="mt-2 max-h-96 overflow-auto rounded-lg border bg-muted p-4 text-xs leading-relaxed">
          <code className="bg-transparent p-0">{code}</code>
        </pre>
      </CollapsibleContent>
    </Collapsible>
  );
}
