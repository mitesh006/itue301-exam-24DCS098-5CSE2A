import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let ignore = false;

    async function fetchMyParcels() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/parcels/my', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!ignore) {
          setParcels(res.data?.data || []);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!ignore) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchMyParcels();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    setActionError('');
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const res = await api.patch(
        `/parcels/${target._id}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedParcel = res.data?.data;
      if (updatedParcel) {
        setParcels((prev) =>
          prev.map((parcel) =>
            parcel._id === updatedParcel._id ? updatedParcel : parcel
          )
        );
      }
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setActionError(
        err.response?.data?.message || 'Unable to cancel parcel. Please try again.'
      );
    }
  };

  // Derive filtered list during render without extra API requests
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            Shipments
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-zinc-950 tracking-tight">
            My Parcels
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Track active deliveries, inspect charges, or cancel booked shipments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor="status-filter"
            className="text-xs font-medium text-zinc-600"
          >
            Status
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-zinc-300 rounded-md text-zinc-900 focus:outline-none focus:border-zinc-950"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <span className="font-mono text-xs text-zinc-500 tabular-nums">
            {filteredParcels.length} shown
          </span>
        </div>
      </div>

      {actionError && (
        <div className="px-4 py-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-zinc-200 rounded-lg p-10 text-center">
          <p className="font-mono text-xs text-zinc-500">
            Loading your parcels…
          </p>
        </div>
      ) : error ? (
        <div className="bg-white border border-red-200 rounded-lg p-8 text-center text-sm text-red-700">
          {error}
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-lg p-8 text-center text-sm text-zinc-500">
          {parcels.length === 0
            ? 'No parcels booked yet.'
            : `No parcels found with status "${statusFilter}".`}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
