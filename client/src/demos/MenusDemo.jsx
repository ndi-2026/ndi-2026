import { LogOutIcon, SettingsIcon, UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

// Le <TooltipProvider> est déjà posé dans App.jsx.
export default function MenusDemo() {
  return (
    <div className="flex flex-wrap gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">Mon compte</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuLabel>admin</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => toast('Profil')}>
            <UserIcon /> Profil
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => toast('Réglages')}>
            <SettingsIcon /> Réglages
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => toast('Déconnecté')}>
            <LogOutIcon /> Se déconnecter
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline">Infos</Button>
        </PopoverTrigger>
        <PopoverContent className="text-sm">
          Un popover : un petit panneau qui reste ouvert, avec ce qu'on veut dedans.
        </PopoverContent>
      </Popover>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline">Survole-moi</Button>
        </TooltipTrigger>
        <TooltipContent>Une bulle d'aide</TooltipContent>
      </Tooltip>
    </div>
  );
}
