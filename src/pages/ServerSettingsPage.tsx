import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { ServerSettings } from '../features/dashboard/ServerSettings';
import { desktopBridge } from '../lib/runtime';

/** Reachable before signing in so desktop users can point the app at their server. */
export function ServerSettingsPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <Link to="/login" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Back to sign in
      </Link>
      {desktopBridge() ? (
        <ServerSettings />
      ) : (
        <p className="text-muted">Server settings are only available in the desktop app.</p>
      )}
    </div>
  );
}
