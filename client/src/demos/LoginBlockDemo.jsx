import { MoonStarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

// Block « connexion » en deux colonnes (comme les blocks login de shadcn).
// La vraie page de connexion du site : pages/Login.jsx.
export default function LoginBlockDemo() {
  return (
    <Card className="overflow-hidden p-0">
      <CardContent className="grid p-0 md:grid-cols-2">
        <form className="grid gap-5 p-6 md:p-8" onSubmit={(e) => e.preventDefault()}>
          <div className="grid gap-1 text-center">
            <h3 className="m-0 text-2xl font-bold">Bon retour</h3>
            <p className="text-sm text-muted-foreground">Connecte-toi à ton compte</p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="block-email">Email</Label>
            <Input id="block-email" type="email" placeholder="toi@exemple.fr" />
          </div>
          <div className="grid gap-2">
            <div className="flex items-center">
              <Label htmlFor="block-mdp">Mot de passe</Label>
              <a href="#" className="ml-auto text-sm">
                Oublié ?
              </a>
            </div>
            <Input id="block-mdp" type="password" />
          </div>
          <Button type="submit" className="w-full">
            Se connecter
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Pas de compte ? <a href="#">Inscription</a>
          </p>
        </form>
        <div className="relative hidden flex-col items-center justify-center gap-4 bg-primary p-8 text-center text-primary-foreground md:flex">
          <MoonStarIcon className="size-12" />
          <p className="text-xl font-semibold">Une nuit, une équipe, un projet.</p>
        </div>
      </CardContent>
    </Card>
  );
}
