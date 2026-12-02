import { useState } from 'react';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function SelectDemo() {
  const [defi, setDefi] = useState('');

  return (
    <div className="grid max-w-xs gap-2">
      <Label htmlFor="defi">Défi</Label>
      <Select value={defi} onValueChange={setDefi}>
        <SelectTrigger id="defi" className="w-full">
          <SelectValue placeholder="Choisir un défi" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Défis de la nuit</SelectLabel>
            <SelectItem value="accessibilite">Accessibilité</SelectItem>
            <SelectItem value="eco">Éco-conception</SelectItem>
            <SelectItem value="jeu">Mini-jeu caché</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <p className="text-sm text-muted-foreground">Choisi : {defi || 'aucun'}</p>
    </div>
  );
}
