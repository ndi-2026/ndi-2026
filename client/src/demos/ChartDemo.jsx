import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';

// Les couleurs viennent du thème (--chart-1 à --chart-5 dans index.css).
const commits = [
  { heure: '18h', front: 4, back: 2 },
  { heure: '20h', front: 12, back: 7 },
  { heure: '22h', front: 18, back: 11 },
  { heure: '0h', front: 15, back: 14 },
  { heure: '2h', front: 22, back: 9 },
  { heure: '4h', front: 17, back: 12 },
  { heure: '6h', front: 26, back: 16 },
];

const config = {
  front: { label: 'Front', color: 'var(--chart-1)' },
  back: { label: 'Back', color: 'var(--chart-2)' },
};

export default function ChartDemo() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Commits pendant la nuit</CardTitle>
          <CardDescription>AreaChart</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={config} className="aspect-auto h-52 w-full">
            <AreaChart data={commits} margin={{ left: 8, right: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="heure" tickLine={false} axisLine={false} tickMargin={8} />
              <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
              <Area
                dataKey="back"
                type="natural"
                stackId="a"
                fill="var(--color-back)"
                fillOpacity={0.3}
                stroke="var(--color-back)"
              />
              <Area
                dataKey="front"
                type="natural"
                stackId="a"
                fill="var(--color-front)"
                fillOpacity={0.3}
                stroke="var(--color-front)"
              />
              <ChartLegend content={<ChartLegendContent />} />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Par tranche horaire</CardTitle>
          <CardDescription>BarChart</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={config} className="aspect-auto h-52 w-full">
            <BarChart data={commits}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="heure" tickLine={false} axisLine={false} tickMargin={8} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="front" fill="var(--color-front)" radius={4} />
              <Bar dataKey="back" fill="var(--color-back)" radius={4} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
