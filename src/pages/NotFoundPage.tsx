import { Link } from 'react-router';
import { LogoMark } from '../components/ui/Logo';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <LogoMark className="h-14 w-auto opacity-80" />
      <p className="eyebrow mt-6">404</p>
      <h1 className="mt-2 text-2xl font-bold">This page is off the map</h1>
      <p className="mt-2 text-muted">The page you are looking for does not exist.</p>
      <Link to="/" className="btn-primary mt-6">Go home</Link>
    </div>
  );
}
