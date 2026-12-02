// Champ de formulaire complet : label + champ shadcn (Input ou Textarea) + aide + erreur, reliés pour l'accessibilité.
// <Field label="Pseudo" value={pseudo} onChange={(e) => setPseudo(e.target.value)} required />
// <Field label="Message" textarea error="Trop court" />
import { useId } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

export default function Field({ label, hint, error, textarea = false, id, className, ...props }) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const hintId = hint ? `${fieldId}-aide` : undefined;
  const errorId = error ? `${fieldId}-erreur` : undefined;
  const Control = textarea ? Textarea : Input;

  return (
    <div className={cn('grid gap-2', className)}>
      <Label htmlFor={fieldId}>
        {label}
        {props.required && <span aria-hidden="true">*</span>}
      </Label>
      {hint && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      <Control
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
