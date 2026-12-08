import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinkClass = (path) => {
    const isActive = location.pathname === path;
    return `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-zinc-950 text-white'
        : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100'
    }`;
  };

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-zinc-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link
            to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'}
            className="flex items-center gap-2 text-zinc-950 font-semibold tracking-tight"
          >
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-600" />
            <span>SwiftParcel</span>
            <span className="hidden sm:inline-block font-mono text-[11px] uppercase tracking-wider text-zinc-400 border border-zinc-200 rounded px-1.5 py-0.5">
              v1
            </span>
          </Link>

          {token && (
            <nav className="flex items-center gap-1" aria-label="Main navigation">
              {role !== 'agent' && (
                <>
                  <Link to="/book" className={navLinkClass('/book')}>
                    Book Parcel
                  </Link>
                  <Link to="/my-parcels" className={navLinkClass('/my-parcels')}>
                    My Parcels
                  </Link>
                </>
              )}
              {role === 'agent' && (
                <Link to="/agent" className={navLinkClass('/agent')}>
                  Agent Panel
                </Link>
              )}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          {token ? (
            <>
              <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-500">
                <span className="font-medium text-zinc-900">
                  {customer?.name || customer?.email || 'Account'}
                </span>
                <span className="font-mono uppercase text-[11px] px-1.5 py-0.5 rounded border border-zinc-200 bg-zinc-50 text-zinc-600">
                  {role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-md text-xs font-medium border border-zinc-200 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 transition-colors cursor-pointer"
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/" className={navLinkClass('/')}>
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
