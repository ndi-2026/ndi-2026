import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Slider } from '@/components/ui/slider';

export default function SliderProgressDemo() {
  const [volume, setVolume] = useState([60]);

  return (
    <div className="grid max-w-sm gap-6">
      <div className="grid gap-3">
        <Label id="volume">Volume : {volume[0]} %</Label>
        <Slider aria-labelledby="volume" value={volume} onValueChange={setVolume} max={100} step={5} />
      </div>
      <div className="grid gap-2">
        <Label>Progression (suit le volume)</Label>
        <Progress value={volume[0]} aria-label="Progression" />
      </div>
    </div>
  );
}
