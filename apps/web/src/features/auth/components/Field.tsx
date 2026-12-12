import type { InputHTMLAttributes } from 'react';

type FieldProps = {
  id: string;
  name: string;
  label: string;
  errors?: string[] | undefined;
} & Pick<InputHTMLAttributes<HTMLInputElement>, 'type' | 'autoComplete' | 'defaultValue'>;

/** A labelled input with its error messages, announced to screen readers. */
export function Field({ id, name, label, errors, ...input }: FieldProps) {
  const errorId = `${id}-error`;
  const invalid = Boolean(errors?.length);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={invalid}
        aria-describedby={invalid ? errorId : undefined}
        className="h-12 rounded-control border border-line bg-surface px-4 text-base text-ink outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 aria-[invalid=true]:border-danger"
        {...input}
      />
      {invalid && (
        <p id={errorId} className="text-sm text-danger">
          {errors?.join(' ')}
        </p>
      )}
    </div>
  );
}
