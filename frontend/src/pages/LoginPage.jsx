import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (token) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  const handleSubmit = (e) => {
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

    // Task 1 local session preview; Task 2 wires this to /api/v1/auth/*
    const previewCustomer = {
      id: 'preview-customer-1',
      name: mode === 'register' ? name.trim() : email.split('@')[0],
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      role: 'customer',
    };

    login({
      customer: previewCustomer,
      token: 'preview-jwt-token',
      role: 'customer',
    });
    navigate('/my-parcels');
  };

  const handlePreviewLogin = (selectedRole) => {
    login({
      customer: {
        id: selectedRole === 'agent' ? 'preview-agent-1' : 'preview-customer-1',
        name: selectedRole === 'agent' ? 'Hub Agent' : 'Aarav Mehta',
        email:
          selectedRole === 'agent'
            ? 'agent@swiftparcel.in'
            : 'aarav@swiftparcel.in',
        role: selectedRole,
      },
      token: `preview-${selectedRole}-token`,
      role: selectedRole,
    });
    navigate(selectedRole === 'agent' ? '/agent' : '/my-parcels');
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
            className="w-full py-2.5 px-4 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-zinc-200">
          <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-2.5">
            UI Preview Quick Access
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handlePreviewLogin('customer')}
              className="px-3 py-1.5 rounded-md border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-xs font-medium text-zinc-700 transition-colors cursor-pointer"
            >
              Demo Customer
            </button>
            <button
              type="button"
              onClick={() => handlePreviewLogin('agent')}
              className="px-3 py-1.5 rounded-md border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-xs font-medium text-zinc-700 transition-colors cursor-pointer"
            >
              Demo Agent
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
