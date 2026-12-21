import { clsx } from 'clsx';
import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react';

interface FieldProps {
  label: string;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  className?: string;
  children: ReactElement<Record<string, unknown>>;
}

/** Wraps an input with a label, hint and error message, wiring up the ARIA attributes. */
export function Field({ label, error, hint, optional, className, children }: FieldProps) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy,
      })
    : children;

  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
        {optional && <span className="ml-1 font-normal text-muted">(optional)</span>}
      </label>
      {control}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-disputed">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={clsx('mt-1.5 text-xs text-muted')}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
