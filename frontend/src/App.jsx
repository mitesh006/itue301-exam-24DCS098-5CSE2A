export default function App() {
  return (
    <main className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white border border-zinc-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="font-mono text-xs uppercase tracking-wider text-zinc-500">
            SwiftParcel System
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            Scaffolded
          </span>
        </div>
        <h1 className="text-lg font-semibold text-zinc-950 tracking-tight">
          Courier Booking &amp; Tracking
        </h1>
        <p className="mt-1.5 text-sm text-zinc-500">
          Frontend workspace initialized with Vite, React, and Tailwind CSS.
        </p>
      </div>
    </main>
  );
}
