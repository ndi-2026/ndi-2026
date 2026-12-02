import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const scores = [
  { pseudo: 'lea', points: 420, niveau: 'difficile' },
  { pseudo: 'sam', points: 310, niveau: 'moyen' },
  { pseudo: 'theo', points: 150, niveau: 'facile' },
];

export default function TableDemo() {
  return (
    <Table>
      <TableCaption>Meilleurs scores</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>#</TableHead>
          <TableHead>Pseudo</TableHead>
          <TableHead>Niveau</TableHead>
          <TableHead className="text-right">Points</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {scores.map((s, i) => (
          <TableRow key={s.pseudo}>
            <TableCell>{i + 1}</TableCell>
            <TableCell className="font-medium">{s.pseudo}</TableCell>
            <TableCell>
              <Badge variant="secondary">{s.niveau}</Badge>
            </TableCell>
            <TableCell className="text-right">{s.points}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
