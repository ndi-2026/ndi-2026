// Champ de formulaire accessible : le label, l'aide et l'erreur sont reliés au champ.
// <Field label="Pseudo" value={pseudo} onChange={(e) => setPseudo(e.target.value)} required />
// <Field label="Message" as="textarea" error="Trop court" />
import { useId } from 'react';

export default function Field({ label, hint, error, as: Tag = 'input', id, ...props }) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const hintId = hint ? `${fieldId}-aide` : undefined;
  const errorId = error ? `${fieldId}-erreur` : undefined;

  return (
    <div className="field">
      <label htmlFor={fieldId}>
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </label>
      {hint && <small id={hintId} className="muted">{hint}</small>}
      <Tag
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
        {...props}
      />
      {error && <small id={errorId} className="error">{error}</small>}
    </div>
  );
}
