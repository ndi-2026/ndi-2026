import { useState } from 'react';
import { fr } from 'react-day-picker/locale';
import { Calendar } from '@/components/ui/calendar';

export default function CalendarDemo() {
  const [date, setDate] = useState(new Date(2026, 11, 3));

  return (
    <div className="flex flex-wrap items-start gap-6">
      <Calendar
        mode="single"
        locale={fr}
        selected={date}
        onSelect={setDate}
        defaultMonth={new Date(2026, 11)}
        className="rounded-lg border shadow-sm"
      />
      <p className="text-sm text-muted-foreground">
        Date choisie : {date ? date.toLocaleDateString('fr-FR', { dateStyle: 'full' }) : 'aucune'}
      </p>
    </div>
  );
}
