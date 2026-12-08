import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (token) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      setError('Full name is required to register.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await api.post('/auth/register', {
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
        });
      }

      const res = await api.post('/auth/login', {
        email: email.trim(),
        password,
      });

      const { token: jwtToken, role: userRole, customer } = res.data;
      login({
        customer,
        token: jwtToken,
        role: userRole || customer?.role,
      });
      navigate((userRole || customer?.role) === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Authentication failed. Please check your credentials and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-md mx-auto mt-8 sm:mt-14">
      <div className="bg-white border border-zinc-200 rounded-lg p-6 sm:p-8">
        <div className="mb-6">
          <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            Courier Portal
          </p>
          <h1 className="mt-1 text-xl font-semibold text-zinc-950 tracking-tight">
            {mode === 'login' ? 'Sign in to SwiftParcel' : 'Create customer account'}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            {mode === 'login'
              ? 'Access parcel booking and live shipment tracking.'
              : 'Register to book shipments and track deliveries.'}
          </p>
        </div>

        <div
          className="grid grid-cols-2 p-1 bg-zinc-100 rounded-md mb-6 border border-zinc-200"
          role="tablist"
          aria-label="Authentication mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-white text-zinc-950 border border-zinc-200'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-white text-zinc-950 border border-zinc-200'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 px-3 py-2 rounded-md border border-red-200 bg-red-50 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-zinc-700 mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-phone"
                  className="block text-xs font-medium text-zinc-700 mb-1.5"
                >
                  Phone Number
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950"
                />
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-md bg-zinc-950 hover:bg-zinc-800 disabled:opacity-50 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            {submitting
              ? mode === 'login'
                ? 'Signing in…'
                : 'Creating account…'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>
      </div>
    </section>
  );
}
