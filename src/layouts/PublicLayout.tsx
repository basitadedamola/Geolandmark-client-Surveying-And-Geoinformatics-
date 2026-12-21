import { clsx } from 'clsx';
import { LayoutDashboard, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { Logo } from '../components/ui/Logo';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { useAuth } from '../features/auth/authContext';

const links = [
  { to: '/map', label: 'Explore map' },
  { to: '/verify', label: 'Verify a plan' },
  { to: '/about', label: 'About the research' },
];

export function SiteHeader() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-[1000] border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link to="/" aria-label="GeoLandmark home" onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                clsx(
                  'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-muted hover:text-ink',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {user ? (
            <Link to="/dashboard" className="btn-dark">
              <LayoutDashboard className="size-4" /> Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">
                Sign in
              </Link>
              <Link to="/map" className="btn-primary">
                Public registry
              </Link>
            </>
          )}
        </div>
        <div className="flex items-center md:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="btn-ghost -mr-2 p-2"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label="Toggle menu"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="space-y-1 border-t border-line px-4 py-3 md:hidden" aria-label="Mobile">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-canvas">
              {link.label}
            </NavLink>
          ))}
          <Link to={user ? '/dashboard' : '/login'} onClick={() => setOpen(false)} className="btn-primary mt-2 w-full">
            {user ? 'Dashboard' : 'Sign in'}
          </Link>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Logo />
          <p className="max-w-md text-sm text-muted">
            A Web GIS for land and building management in Ife Central LGA, Osun State. Undergraduate research
            project, 2023.
          </p>
        </div>
        <p className="max-w-sm text-xs leading-relaxed text-muted">
          Research prototype. Always confirm land status with the Osun State Surveyor General’s office before
          paying for land.
        </p>
      </div>
    </footer>
  );
}

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}

/** Full-height layout without a footer, used by the map explorer. */
export function FullscreenLayout() {
  return (
    <div className="flex h-screen flex-col">
      <SiteHeader />
      <main className="min-h-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
}
