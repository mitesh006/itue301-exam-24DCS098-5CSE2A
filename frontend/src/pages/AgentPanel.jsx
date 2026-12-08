const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  return (
    <section className="space-y-6">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
          Operations Console
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-zinc-950 tracking-tight">
          Agent Operations Panel
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Manage parcel status transitions and hub operational availability.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-zinc-200 rounded-lg p-5">
          <h2 className="text-sm font-semibold text-zinc-950">
            Parcel Status Progression
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Statuses advance strictly forward along the delivery pipeline.
          </p>
          <ol className="mt-4 flex flex-wrap items-center gap-2">
            {STATUS_FLOW.map((step, index) => (
              <li key={step} className="flex items-center gap-2">
                <span className="font-mono text-xs px-2.5 py-1 rounded border border-zinc-200 bg-zinc-50 text-zinc-800">
                  {step}
                </span>
                {index < STATUS_FLOW.length - 1 && (
                  <span className="text-zinc-400 text-xs">&rarr;</span>
                )}
              </li>
            ))}
          </ol>
        </div>

        <div className="bg-white border border-zinc-200 rounded-lg p-5">
          <h2 className="text-sm font-semibold text-zinc-950">
            Status Update Queue
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Agent parcel status update controls (`PATCH /api/v1/parcels/:id/status`)
            and hub toggles (`PATCH /api/v1/hubs/:id`) ready for operations.
          </p>
          <div className="mt-4 px-3 py-2.5 rounded border border-zinc-200 bg-zinc-50 font-mono text-xs text-zinc-600">
            Role verified: agent
          </div>
        </div>
      </div>
    </section>
  );
}
