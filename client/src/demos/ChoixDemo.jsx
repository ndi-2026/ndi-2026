import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';

export default function ChoixDemo() {
  const [cgu, setCgu] = useState(false);
  const [sombre, setSombre] = useState(true);
  const [niveau, setNiveau] = useState('moyen');

  return (
    <div className="grid gap-6 sm:grid-cols-3">
      <div className="flex items-center gap-2">
        <Checkbox id="cgu" checked={cgu} onCheckedChange={setCgu} />
        <Label htmlFor="cgu">J'accepte les règles</Label>
      </div>

      <div className="flex items-center gap-2">
        <Switch id="sombre" checked={sombre} onCheckedChange={setSombre} />
        <Label htmlFor="sombre">Notifications {sombre ? 'activées' : 'coupées'}</Label>
      </div>

      <RadioGroup value={niveau} onValueChange={setNiveau} aria-label="Niveau">
        {['facile', 'moyen', 'difficile'].map((n) => (
          <div key={n} className="flex items-center gap-2">
            <RadioGroupItem value={n} id={`niveau-${n}`} />
            <Label htmlFor={`niveau-${n}`} className="capitalize">
              {n}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
}
