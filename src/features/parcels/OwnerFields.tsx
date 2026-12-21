import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { Field } from '../../components/ui/Field';
import { OWNER_TYPE_LABELS, TITLE_LABELS } from '../../lib/format';
import type { OwnerValues, OwnershipValues } from './schemas';

interface Values {
  owner: OwnerValues;
  ownership: OwnershipValues;
}

/** Owner and title fields shared by the registration and transfer forms. */
export function OwnerFields<T extends Values>({
  register,
  errors,
}: {
  register: UseFormRegister<T>;
  errors: FieldErrors<Values>;
}) {
  const reg = register as unknown as UseFormRegister<Values>;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Owner’s full name" error={errors.owner?.fullName?.message} className="sm:col-span-2">
        <input className="input" autoComplete="off" {...reg('owner.fullName')} />
      </Field>
      <Field label="Owner type" error={errors.owner?.ownerType?.message}>
        <select className="input" {...reg('owner.ownerType')}>
          {Object.entries(OWNER_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </Field>
      <Field label="Phone" optional error={errors.owner?.phone?.message}>
        <input className="input" type="tel" autoComplete="off" placeholder="+234…" {...reg('owner.phone')} />
      </Field>
      <Field label="Email" optional error={errors.owner?.email?.message} className="sm:col-span-2">
        <input className="input" type="email" autoComplete="off" {...reg('owner.email')} />
      </Field>
      <Field label="Title document" error={errors.ownership?.titleType?.message}>
        <select className="input" {...reg('ownership.titleType')}>
          {Object.entries(TITLE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </Field>
      <Field label="Title number" optional error={errors.ownership?.titleNumber?.message}>
        <input className="input font-mono" autoComplete="off" {...reg('ownership.titleNumber')} />
      </Field>
      <Field label="Date acquired" optional error={errors.ownership?.acquiredOn?.message}>
        <input className="input" type="date" {...reg('ownership.acquiredOn')} />
      </Field>
    </div>
  );
}
