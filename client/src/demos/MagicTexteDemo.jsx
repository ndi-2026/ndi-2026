import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text';
import { AnimatedShinyText } from '@/components/magicui/animated-shiny-text';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { TextAnimate } from '@/components/magicui/text-animate';
import { WordRotate } from '@/components/magicui/word-rotate';

// Textes animés Magic UI (components/magicui).
export default function MagicTexteDemo() {
  return (
    <div className="grid gap-6">
      <div className="inline-flex w-fit rounded-full border bg-card px-4 py-1.5 text-sm">
        <AnimatedShinyText>✨ AnimatedShinyText : un reflet qui passe</AnimatedShinyText>
      </div>
      <p className="m-0 text-3xl font-bold">
        <AnimatedGradientText colorFrom="var(--chart-1)" colorTo="var(--chart-5)">
          AnimatedGradientText
        </AnimatedGradientText>
      </p>
      <div className="flex items-baseline gap-2 text-3xl font-bold">
        On code pour
        <WordRotate words={['le jury', 'le fun', 'la gloire', 'le café']} className="text-primary" />
      </div>
      <TextAnimate animation="blurInUp" by="word" className="text-xl" once>
        TextAnimate fait apparaître le texte mot par mot.
      </TextAnimate>
      <p className="m-0 text-4xl font-bold tabular-nums">
        <NumberTicker value={2026} /> <span className="text-base font-normal text-muted-foreground">NumberTicker</span>
      </p>
    </div>
  );
}
