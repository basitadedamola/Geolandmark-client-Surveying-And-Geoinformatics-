import { zodResolver } from '@hookform/resolvers/zod';
import { clsx } from 'clsx';
import { AlertTriangle, ArrowLeft, Eraser, MousePointerClick, TextCursorInput, Undo2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm, type Path } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router';
import { z } from 'zod';
import { ApiError } from '../../api/client';
import { useCreateParcel, useParcel, useParcels, useUpdateParcel } from '../../api/queries';
import type { ParcelDetail, Position } from '../../api/types';
import { BaseMap } from '../../components/map/BaseMap';
import { BoundaryEditor } from '../../components/map/BoundaryEditor';
import { Alert, PageLoader } from '../../components/ui/Feedback';
import { Field } from '../../components/ui/Field';
import { useAuth } from '../../features/auth/authContext';
import { OwnerFields } from '../../features/parcels/OwnerFields';
import { clean, ownerSchema, ownershipSchema, parcelDetailsSchema } from '../../features/parcels/schemas';
import { PageHeader } from '../../layouts/DashboardLayout';
import { formatArea, LAND_USE_LABELS } from '../../lib/format';
import {
  formatCoordinates,
  openRing,
  parseCoordinates,
  polygonLatLngs,
  ringArea,
  selfIntersects,
  toLatLngs,
  toPolygon,
  type CoordinateSystem,
} from '../../lib/geo';

const createSchema = parcelDetailsSchema.extend({ owner: ownerSchema, ownership: ownershipSchema });
type FormValues = z.infer<typeof createSchema>;

export function ParcelEditorPage() {
  const { id } = useParams();
  const existing = useParcel(id);
  if (id && existing.isPending) return <PageLoader label="Loading parcel…" />;
  if (id && existing.isError) return <Alert tone="error">{existing.error.message}</Alert>;
  return <ParcelEditor key={id ?? 'new'} parcel={existing.data} />;
}

function ParcelEditor({ parcel }: { parcel?: ParcelDetail }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const editing = Boolean(parcel);
  const create = useCreateParcel();
  const update = useUpdateParcel(parcel?.id ?? '');
  const mutation = editing ? update : create;
  const neighbours = useParcels();

  const [points, setPoints] = useState<Position[]>(() => (parcel ? openRing(parcel.boundary.coordinates[0]!) : []));
  const [mode, setMode] = useState<'draw' | 'type'>('draw');
  const [system, setSystem] = useState<CoordinateSystem>('latlng');
  const [text, setText] = useState('');
  const [parseErrors, setParseErrors] = useState<string[]>([]);
  const [boundaryError, setBoundaryError] = useState('');
  const [formError, setFormError] = useState('');

  const form = useForm<FormValues>({
    resolver: zodResolver(editing ? (parcelDetailsSchema as unknown as typeof createSchema) : createSchema),
    defaultValues: {
      planNumber: parcel?.planNumber ?? '',
      title: parcel?.title ?? '',
      landUse: parcel?.landUse ?? 'residential',
      zoning: parcel?.zoning ?? '',
      address: parcel?.address ?? '',
      legalDescription: parcel?.legalDescription ?? '',
      surveyDate: parcel?.surveyDate ?? '',
      owner: { fullName: '', ownerType: 'individual', phone: '', email: '' },
      ownership: { titleType: 'certificate_of_occupancy', titleNumber: '', acquiredOn: '' },
    },
  });
  const { errors } = form.formState;

  const area = useMemo(() => ringArea(points), [points]);
  const crossing = useMemo(() => selfIntersects(points), [points]);
  const others = useMemo(
    () => (neighbours.data?.features ?? []).filter((feature) => feature.id !== parcel?.id),
    [neighbours.data, parcel?.id],
  );
  const [initialBounds] = useState(() => (parcel ? polygonLatLngs(parcel.boundary) : null));

  if (user?.status !== 'active') {
    return (
      <Alert tone="warning" title="Your account is waiting for approval">
        You can register parcels once an administrator approves your account.
      </Alert>
    );
  }

  function changePoints(next: Position[]) {
    setPoints(next);
    setBoundaryError('');
  }

  function applyText() {
    const result = parseCoordinates(text, system);
    setParseErrors(result.errors);
    if (!result.errors.length) {
      if (result.points.length < 3) {
        setParseErrors(['Enter at least three corner points']);
        return;
      }
      changePoints(result.points);
    }
  }

  function updateCoordinateText(value: string) {
    setText(value);
    setParseErrors([]);

    // Survey-plan eastings/northings are far outside latitude/longitude ranges.
    // Detect that common case so the sample UTM values work without a hidden
    // coordinate-system mismatch.
    const looksLikeUtm = value.split(/\r?\n/).some((line) => {
      const pair = line.trim().split(/[\s,;]+/).filter(Boolean).map(Number);
      return pair.length === 2 && pair.every(Number.isFinite) && (Math.abs(pair[0]!) > 180 || Math.abs(pair[1]!) > 90);
    });
    const nextSystem = system === 'latlng' && looksLikeUtm ? 'utm31' : system;
    if (nextSystem !== system) setSystem(nextSystem);

    const result = parseCoordinates(value, nextSystem);
    if (result.errors.length) {
      setParseErrors(result.errors);
      return;
    }
    if (result.points.length >= 3) changePoints(result.points);
  }

  const submit = form.handleSubmit(async (values) => {
    setFormError('');
    if (points.length < 3) {
      setBoundaryError('Add at least three corner points to define the boundary.');
      return;
    }
    if (crossing) {
      setBoundaryError('The boundary lines cross each other. Reorder or move the corners.');
      return;
    }
    const details = clean({
      planNumber: values.planNumber,
      title: values.title,
      landUse: values.landUse,
      zoning: values.zoning,
      address: values.address,
      legalDescription: values.legalDescription,
      surveyDate: values.surveyDate,
    });
    const boundary = toPolygon(points);
    try {
      const saved = editing
        ? await update.mutateAsync({ ...details, boundary })
        : await create.mutateAsync({
            ...details,
            boundary,
            owner: clean(values.owner),
            ownership: clean(values.ownership),
          });
      if (saved) navigate(`/parcels/${saved.id}`);
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.fields)) {
          if (field === 'boundary' || field.startsWith('boundary.')) setBoundaryError(message);
          else form.setError(field as Path<FormValues>, { message });
        }
      }
      setFormError((error as Error).message);
    }
  });

  return (
    <>
      <Link
        to={parcel ? `/parcels/${parcel.id}` : '/dashboard/parcels'}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" /> {parcel ? 'Back to parcel' : 'Parcels'}
      </Link>
      <PageHeader
        eyebrow={editing ? parcel!.planNumber : 'New record'}
        title={editing ? 'Edit parcel' : 'Register a parcel'}
        description="Use the corner coordinates and details from a verified survey plan."
      />

      {editing && parcel!.status === 'verified' && (
        <div className="mb-6">
          <Alert tone="warning">Saving changes sends this verified parcel back to the review queue.</Alert>
        </div>
      )}

      <form onSubmit={submit} noValidate className="space-y-6">
        <section className="card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold">1. Boundary</h2>
              <p className="text-sm text-muted">Neighbouring parcels are shown dashed. Boundaries cannot overlap them.</p>
            </div>
            <div className="inline-flex rounded-lg bg-canvas p-1" role="group" aria-label="Boundary input">
              <button type="button" onClick={() => setMode('draw')} aria-pressed={mode === 'draw'} className={clsx('inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium', mode === 'draw' ? 'bg-white shadow-sm' : 'text-muted')}>
                <MousePointerClick className="size-4" /> Draw
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('type');
                  if (points.length) setText(formatCoordinates(points, system));
                }}
                aria-pressed={mode === 'type'}
                className={clsx('inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium', mode === 'type' ? 'bg-white shadow-sm' : 'text-muted')}
              >
                <TextCursorInput className="size-4" /> Coordinates
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-[1fr_320px]">
            <div className="relative h-[460px]">
              <BaseMap bounds={initialBounds ?? (points.length >= 3 ? toLatLngs(points) : null)} zoom={16}>
                <BoundaryEditor points={points} onChange={changePoints} neighbours={others} invalid={crossing} />
              </BaseMap>
              {mode === 'draw' && points.length === 0 && (
                <div className="pointer-events-none absolute top-4 left-1/2 z-[500] -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-xs font-medium text-white shadow-lg">
                  Click the map to place the first corner
                </div>
              )}
            </div>

            <div className="flex flex-col border-t border-line p-5 lg:border-t-0 lg:border-l">
              {mode === 'type' ? (
                <div className="space-y-3">
                  <Field label="Coordinate system">
                    <select
                      className="input"
                      value={system}
                      onChange={(event) => {
                        const next = event.target.value as CoordinateSystem;
                        setSystem(next);
                        if (points.length) setText(formatCoordinates(points, next));
                      }}
                    >
                      <option value="latlng">Latitude, longitude (WGS 84)</option>
                      <option value="utm31">Easting, northing (Minna / UTM 31N)</option>
                    </select>
                  </Field>
                  <Field label="Corners, one per line" hint={system === 'latlng' ? 'Enter at least 3 latitude, longitude pairs, one per line (e.g. 7.48651, 4.55852).' : 'Enter at least 3 easting, northing pairs, one per line (e.g. 671234.50, 827845.20).'}>
                    <textarea className="input font-mono text-xs" rows={7} value={text} onChange={(event) => updateCoordinateText(event.target.value)} spellCheck={false} />
                  </Field>
                  {parseErrors.length > 0 && (
                    <ul className="space-y-1 text-xs font-medium text-disputed">
                      {parseErrors.map((error) => <li key={error}>{error}</li>)}
                    </ul>
                  )}
                  <button type="button" className="btn-dark w-full" onClick={applyText}>Apply to map</button>
                </div>
              ) : (
                <p className="text-sm text-muted">
                  Click to add corners in order around the parcel. Drag a corner to move it. The first corner is teal.
                </p>
              )}

              <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-5 text-sm">
                <div>
                  <dt className="text-xs text-muted">Corners</dt>
                  <dd className="text-lg font-bold">{points.length}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Approx. area</dt>
                  <dd className="text-lg font-bold">{points.length >= 3 ? formatArea(area) : '—'}</dd>
                </div>
              </dl>

              {(crossing || boundaryError) && (
                <p className="mt-4 flex gap-2 rounded-lg bg-red-50 p-3 text-xs font-medium text-red-800" role="alert">
                  <AlertTriangle className="size-4 shrink-0" />
                  {boundaryError || 'The boundary lines cross each other.'}
                </p>
              )}

              <div className="mt-auto flex gap-2 pt-5">
                <button type="button" className="btn-outline flex-1" disabled={!points.length} onClick={() => changePoints(points.slice(0, -1))}>
                  <Undo2 className="size-4" /> Undo
                </button>
                <button type="button" className="btn-outline flex-1" disabled={!points.length} onClick={() => { changePoints([]); setText(''); }}>
                  <Eraser className="size-4" /> Clear
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="mb-5 font-semibold">2. Parcel details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Survey plan number" error={errors.planNumber?.message}>
              <input className="input font-mono uppercase" placeholder="OS/IFC/2023/014" {...form.register('planNumber')} />
            </Field>
            <Field label="Title" error={errors.title?.message}>
              <input className="input" placeholder="Residential plot, Lagere" {...form.register('title')} />
            </Field>
            <Field label="Land use" error={errors.landUse?.message}>
              <select className="input" {...form.register('landUse')}>
                {Object.entries(LAND_USE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </Field>
            <Field label="Zoning" optional error={errors.zoning?.message}>
              <input className="input" placeholder="Low density residential" {...form.register('zoning')} />
            </Field>
            <Field label="Address or location" error={errors.address?.message} className="sm:col-span-2">
              <input className="input" placeholder="Lagere Road, Ile-Ife" {...form.register('address')} />
            </Field>
            <Field label="Survey date" optional error={errors.surveyDate?.message}>
              <input className="input" type="date" {...form.register('surveyDate')} />
            </Field>
            <Field label="Legal description" optional error={errors.legalDescription?.message} className="sm:col-span-2">
              <textarea className="input" rows={3} placeholder="As described on the survey plan" {...form.register('legalDescription')} />
            </Field>
          </div>
        </section>

        {!editing && (
          <section className="card p-5">
            <h2 className="font-semibold">3. Owner and title</h2>
            <p className="mb-5 text-sm text-muted">Later changes of ownership are recorded from the parcel page.</p>
            <OwnerFields register={form.register} errors={errors} />
          </section>
        )}

        {formError && <Alert tone="error" title="The parcel was not saved">{formError}</Alert>}

        <div className="flex justify-end gap-2">
          <Link to={parcel ? `/parcels/${parcel.id}` : '/dashboard/parcels'} className="btn-outline">Cancel</Link>
          <button type="submit" className="btn-primary" disabled={mutation.isPending}>
            {mutation.isPending ? 'Saving…' : editing ? 'Save changes' : 'Register parcel'}
          </button>
        </div>
      </form>
    </>
  );
}
