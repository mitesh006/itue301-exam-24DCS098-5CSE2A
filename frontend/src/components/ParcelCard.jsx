const STATUS_STYLES = {
  booked: 'bg-blue-50 text-blue-700 border-blue-200',
  'in-transit': 'bg-orange-50 text-orange-700 border-orange-200',
  'out-for-delivery': 'bg-purple-50 text-purple-700 border-purple-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-zinc-100 text-zinc-600 border-zinc-200',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusBadgeClass =
    STATUS_STYLES[status] || 'bg-zinc-100 text-zinc-600 border-zinc-200';

  return (
    <article className="bg-white border border-zinc-200 rounded-lg p-5 flex flex-col justify-between gap-4 hover:border-zinc-300 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
            Tracking ID
          </p>
          <h3 className="mt-0.5 font-mono text-sm font-semibold text-zinc-950 tabular-nums">
            {trackingId}
          </h3>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-end">
          {serviceType === 'express' && (
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border border-amber-300 bg-amber-50 text-amber-800">
              EXPRESS
            </span>
          )}
          <span
            className={`font-mono text-[11px] font-medium uppercase tracking-wide px-2.5 py-0.5 rounded-full border ${statusBadgeClass}`}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-zinc-100">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-zinc-400">
            Destination
          </p>
          <p className="mt-0.5 text-sm font-medium text-zinc-900">
            {destinationCity}
          </p>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-wider text-zinc-400">
            Weight
          </p>
          <p className="mt-0.5 font-mono text-sm text-zinc-900 tabular-nums">
            {weightKg} kg
          </p>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-wider text-zinc-400">
            Service
          </p>
          <p className="mt-0.5 text-sm capitalize text-zinc-900">
            {serviceType}
          </p>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-wider text-zinc-400">
            Charge
          </p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-zinc-950 tabular-nums">
            ₹{charge}
          </p>
        </div>
      </div>

      {status === 'booked' && (
        <div className="pt-3 border-t border-zinc-100 flex justify-end">
          <button
            type="button"
            onClick={() => onCancel && onCancel(trackingId)}
            className="px-3 py-1.5 rounded-md text-xs font-medium border border-red-200 text-red-700 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
