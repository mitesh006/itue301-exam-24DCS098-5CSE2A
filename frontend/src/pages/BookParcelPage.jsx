import { useEffect, useState } from 'react';

const FALLBACK_HUBS = [
  { _id: 'hub-1', name: 'Mumbai Central Hub', city: 'Mumbai', pincode: '400001', isOperational: true },
  { _id: 'hub-2', name: 'Bengaluru Tech Hub', city: 'Bengaluru', pincode: '560001', isOperational: true },
  { _id: 'hub-3', name: 'Delhi North Hub', city: 'Delhi', pincode: '110001', isOperational: false },
];

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');
  const [hubNotice, setHubNotice] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let ignore = false;
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

    async function loadHubs() {
      try {
        const res = await fetch(`${apiUrl}/hubs`);
        if (!res.ok) throw new Error('Failed to load hubs');
        const payload = await res.json();
        const list = Array.isArray(payload) ? payload : payload.data || payload.hubs || [];
        if (!ignore && list.length > 0) {
          setHubs(list);
          const firstOperational = list.find((h) => h.isOperational !== false) || list[0];
          setOriginHubId(firstOperational._id);
          return;
        }
        throw new Error('Empty hub list');
      } catch {
        if (!ignore) {
          setHubs(FALLBACK_HUBS);
          setOriginHubId(FALLBACK_HUBS[0]._id);
          setHubNotice('Showing sample hubs until backend /api/v1/hubs is active.');
        }
      }
    }

    loadHubs();
    return () => {
      ignore = true;
    };
  }, []);

  // Derived directly during render — never stored in useState
  const parsedWeight = parseFloat(weightKg);
  const hasValidWeight = Number.isFinite(parsedWeight) && parsedWeight > 0;
  const estimate = hasValidWeight
    ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    setConfirmation(null);

    if (!originHubId) {
      setFormError('Please select an origin hub.');
      return;
    }
    if (!destinationCity.trim()) {
      setFormError('Destination city is required.');
      return;
    }
    if (!hasValidWeight || parsedWeight < 0.1 || parsedWeight > 30) {
      setFormError('Weight must be between 0.1 kg and 30 kg.');
      return;
    }

    const previewTrackingId = `SP${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
    setConfirmation({
      trackingId: previewTrackingId,
      charge: estimate,
      destinationCity: destinationCity.trim(),
    });
  };

  return (
    <section className="max-w-2xl mx-auto">
      <div className="mb-6">
        <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
          New Shipment
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-zinc-950 tracking-tight">
          Book a Parcel
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Select an origin hub, enter shipment weight, and review your live fare calculation.
        </p>
      </div>

      {hubNotice && (
        <div className="mb-4 px-3.5 py-2.5 rounded-lg border border-zinc-200 bg-white text-xs text-zinc-600">
          {hubNotice}
        </div>
      )}

      {confirmation && (
        <div className="mb-6 p-4 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-900">
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-700">
            Booking Confirmed
          </p>
          <p className="mt-1 text-sm">
            Shipment to <span className="font-semibold">{confirmation.destinationCity}</span>{' '}
            booked for <span className="font-mono font-semibold">₹{confirmation.charge}</span>.
          </p>
          <p className="mt-1.5 text-xs text-emerald-800">
            Tracking ID:{' '}
            <span className="font-mono font-semibold px-1.5 py-0.5 rounded bg-white border border-emerald-200">
              {confirmation.trackingId}
            </span>
          </p>
        </div>
      )}

      {formError && (
        <div className="mb-4 px-3.5 py-2.5 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700">
          {formError}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-zinc-200 rounded-lg p-6 space-y-5"
      >
        <div>
          <label
            htmlFor="origin-hub"
            className="block text-xs font-medium text-zinc-700 mb-1.5"
          >
            Origin Hub
          </label>
          <select
            id="origin-hub"
            value={originHubId}
            onChange={(e) => setOriginHubId(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 focus:outline-none focus:border-zinc-950"
          >
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id}>
                {hub.name} — {hub.city} ({hub.pincode})
                {hub.isOperational === false ? ' [Offline]' : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="destination-city"
            className="block text-xs font-medium text-zinc-700 mb-1.5"
          >
            Destination City
          </label>
          <input
            id="destination-city"
            type="text"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            placeholder="e.g. Pune, Hyderabad, Jaipur"
            className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="weight-kg"
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              Weight (kg)
            </label>
            <input
              id="weight-kg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="2.0"
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-zinc-300 rounded-md text-zinc-950 focus:outline-none focus:border-zinc-950"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-zinc-700 mb-1.5">
              Service Type
            </span>
            <div className="grid grid-cols-2 gap-2">
              {['standard', 'express'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setServiceType(type)}
                  className={`py-2 px-3 rounded-md text-xs font-medium capitalize border transition-colors cursor-pointer ${
                    serviceType === type
                      ? 'bg-zinc-950 text-white border-zinc-950'
                      : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-50'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs text-zinc-500">
              Formula: (50 + 20 × kg){serviceType === 'express' ? ' × 1.5' : ''}
            </p>
            <p className="mt-0.5 text-base font-medium text-zinc-950">
              Estimated charge:{' '}
              <span className="font-mono font-semibold tabular-nums">
                ₹{estimate}
              </span>
            </p>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Confirm Booking
          </button>
        </div>
      </form>
    </section>
  );
}
