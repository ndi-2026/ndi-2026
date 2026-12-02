import { ActivityIcon, HomeIcon, ImageIcon, SettingsIcon, UsersIcon } from 'lucide-react';
import { Bar, BarChart, XAxis } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

// Block « tableau de bord » : barre latérale, cartes de chiffres, graphique, tableau.
const MENU = [
  { icone: HomeIcon, label: 'Vue d’ensemble', actif: true },
  { icone: UsersIcon, label: 'Équipe' },
  { icone: ImageIcon, label: 'Images' },
  { icone: SettingsIcon, label: 'Réglages' },
];
const STATS = [
  { label: 'Comptes', valeur: '128', evolution: '+12 %' },
  { label: 'Images', valeur: '342', evolution: '+28 %' },
  { label: 'Défis', valeur: '3 / 4', evolution: '75 %' },
];
const visites = [
  { jour: 'Lun', v: 40 },
  { jour: 'Mar', v: 62 },
  { jour: 'Mer', v: 48 },
  { jour: 'Jeu', v: 91 },
  { jour: 'Ven', v: 74 },
];
const taches = [
  { nom: 'Page d’accueil', qui: 'Sam', etat: 'Fini' },
  { nom: 'API scores', qui: 'Lohan', etat: 'En cours' },
  { nom: 'Défi accessibilité', qui: 'Léo', etat: 'À faire' },
];

export default function DashboardBlockDemo() {
  return (
    <div className="grid overflow-hidden rounded-xl border bg-background md:grid-cols-[200px_1fr]">
      <aside className="hidden border-r bg-card p-3 md:block">
        <p className="mb-3 flex items-center gap-2 px-2 text-sm font-semibold">
          <ActivityIcon className="size-4 text-primary" /> Admin
        </p>
        <nav className="grid gap-1">
          {MENU.map((m) => (
            <Button key={m.label} variant={m.actif ? 'secondary' : 'ghost'} className="justify-start" size="sm">
              <m.icone /> {m.label}
            </Button>
          ))}
        </nav>
      </aside>

      <div className="grid gap-4 p-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {STATS.map((s) => (
            <Card key={s.label} className="gap-2 py-4">
              <CardHeader className="px-4">
                <CardDescription>{s.label}</CardDescription>
                <CardTitle className="text-2xl">{s.valeur}</CardTitle>
              </CardHeader>
              <CardContent className="px-4">
                <Badge variant="secondary">{s.evolution}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="gap-2 py-4">
            <CardHeader className="px-4">
              <CardTitle className="text-base">Visites</CardTitle>
            </CardHeader>
            <CardContent className="px-4">
              <ChartContainer
                config={{ v: { label: 'Visites', color: 'var(--chart-1)' } }}
                className="aspect-auto h-36 w-full"
              >
                <BarChart data={visites}>
                  <XAxis dataKey="jour" tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="v" fill="var(--color-v)" radius={4} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="gap-2 py-4">
            <CardHeader className="px-4">
              <CardTitle className="text-base">Tâches</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 px-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tâche</TableHead>
                    <TableHead>Qui</TableHead>
                    <TableHead className="text-right">État</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {taches.map((t) => (
                    <TableRow key={t.nom}>
                      <TableCell className="font-medium">{t.nom}</TableCell>
                      <TableCell>{t.qui}</TableCell>
                      <TableCell className="text-right">
                        <Badge
                          variant={t.etat === 'Fini' ? 'default' : 'outline'}
                          className={cn(t.etat === 'À faire' && 'text-muted-foreground')}
                        >
                          {t.etat}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Progress value={33} aria-label="Avancement" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
