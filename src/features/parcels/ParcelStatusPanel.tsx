import { useState } from 'react';
import { useSetParcelStatus } from '../../api/queries';
import type { ParcelStatus } from '../../api/types';
import { Alert } from '../../components/ui/Feedback';

/** Admin controls to verify or dispute a parcel record. */
export function ParcelStatusPanel({ parcelId, status }: { parcelId: string; status: ParcelStatus }) {
  const [note, setNote] = useState('');
  const mutation = useSetParcelStatus();

  const set = (next: ParcelStatus) =>
    mutation.mutate({ id: parcelId, status: next, note: note.trim() || undefined }, { onSuccess: () => setNote('') });

  return (
    <div className="space-y-3">
      <textarea
        value={note}
        onChange={(event) => setNote(event.target.value)}
        rows={2}
        maxLength={500}
        placeholder="Note for the record (required context for disputes)"
        className="input"
        aria-label="Status note"
      />
      {mutation.isError && <Alert tone="error">{mutation.error.message}</Alert>}
      <div className="flex flex-wrap gap-2">
        {status !== 'verified' && (
          <button type="button" className="btn bg-verified text-white hover:bg-green-700" disabled={mutation.isPending} onClick={() => set('verified')}>
            Mark verified
          </button>
        )}
        {status !== 'disputed' && (
          <button type="button" className="btn-danger" disabled={mutation.isPending || !note.trim()} onClick={() => set('disputed')} title={note.trim() ? undefined : 'Add a note explaining the dispute'}>
            Flag dispute
          </button>
        )}
        {status !== 'pending' && (
          <button type="button" className="btn-outline" disabled={mutation.isPending} onClick={() => set('pending')}>
            Return to pending
          </button>
        )}
      </div>
    </div>
  );
}
