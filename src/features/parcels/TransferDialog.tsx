import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTransferOwnership } from '../../api/queries';
import { Dialog } from '../../components/ui/Dialog';
import { Alert } from '../../components/ui/Feedback';
import { OwnerFields } from './OwnerFields';
import { clean, transferSchema, type TransferValues } from './schemas';

export function TransferDialog({ parcelId, open, onClose }: { parcelId: string; open: boolean; onClose: () => void }) {
  const mutation = useTransferOwnership(parcelId);
  const form = useForm<TransferValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      owner: { fullName: '', ownerType: 'individual', phone: '', email: '' },
      ownership: { titleType: 'deed_of_assignment', titleNumber: '', acquiredOn: '' },
    },
  });

  const submit = form.handleSubmit((values) =>
    mutation.mutate(
      { owner: clean(values.owner), ownership: clean(values.ownership) },
      {
        onSuccess: () => {
          form.reset();
          onClose();
        },
      },
    ),
  );

  return (
    <Dialog open={open} onClose={onClose} title="Record a change of ownership" description="The current owner is kept in the parcel’s history.">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <OwnerFields register={form.register} errors={form.formState.errors} />
        {mutation.isError && <Alert tone="error">{mutation.error.message}</Alert>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={mutation.isPending}>
            {mutation.isPending ? 'Saving…' : 'Record transfer'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
