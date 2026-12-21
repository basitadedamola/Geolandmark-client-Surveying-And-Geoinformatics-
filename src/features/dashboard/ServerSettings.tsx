import { CheckCircle2, Server } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Alert } from '../../components/ui/Feedback';
import { Field } from '../../components/ui/Field';
import { desktopBridge, getApiBase, setApiBase } from '../../lib/runtime';

/** Desktop only: choose which GeoLandmark API server the app talks to. */
export function ServerSettings() {
  const bridge = desktopBridge();
  const client = useQueryClient();
  const [url, setUrl] = useState(getApiBase());
  const [version, setVersion] = useState('');
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    bridge?.AppVersion().then(setVersion).catch(() => undefined);
  }, [bridge]);

  if (!bridge) return null;

  async function test() {
    setBusy(true);
    setMessage(null);
    try {
      const status = await bridge!.CheckServer(url.trim());
      setMessage({ tone: 'success', text: status });
    } catch (error) {
      setMessage({ tone: 'error', text: String(error) });
    } finally {
      setBusy(false);
    }
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const saved = await bridge!.SaveSettings({ apiUrl: url.trim() });
      setApiBase(saved.apiUrl);
      setUrl(saved.apiUrl);
      await client.resetQueries();
      setMessage({ tone: 'success', text: 'Saved. The app now uses this server.' });
    } catch (error) {
      setMessage({ tone: 'error', text: String(error) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card p-6">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Server className="size-5" />
        </span>
        <div>
          <h2 className="font-semibold">Server connection</h2>
          <p className="text-sm text-muted">The GeoLandmark API this desktop app uses{version && ` · app ${version}`}.</p>
        </div>
      </div>
      <form onSubmit={save} className="mt-5 space-y-4">
        <Field label="API address" hint="For a local Docker setup use http://localhost:7001/api">
          <input className="input font-mono" value={url} onChange={(event) => setUrl(event.target.value)} spellCheck={false} />
        </Field>
        {message && (
          <Alert tone={message.tone}>
            {message.tone === 'success' && <CheckCircle2 className="mr-1 inline size-4" />}
            {message.text}
          </Alert>
        )}
        <div className="flex gap-2">
          <button type="button" className="btn-outline" onClick={test} disabled={busy || !url.trim()}>Test connection</button>
          <button type="submit" className="btn-primary" disabled={busy || !url.trim()}>Save</button>
        </div>
      </form>
    </section>
  );
}
