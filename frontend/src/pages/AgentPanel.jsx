import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const STATUS_STYLES = {
  booked: 'bg-blue-50 text-blue-700 border-blue-200',
  'in-transit': 'bg-orange-50 text-orange-700 border-orange-200',
  'out-for-delivery': 'bg-purple-50 text-purple-700 border-purple-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-zinc-100 text-zinc-600 border-zinc-200',
};

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadOperationsData() {
      setLoading(true);
      setError('');
      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          api.get('/parcels', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          api.get('/hubs'),
        ]);
        if (!ignore) {
          setParcels(parcelsRes.data?.data || []);
          setHubs(hubsRes.data?.data || []);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              'Unable to load operations data. Please try again.'
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadOperationsData();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const getNextStatus = (currentStatus) => {
    const idx = STATUS_FLOW.indexOf(currentStatus);
    if (idx === -1 || idx >= STATUS_FLOW.length - 1) return null;
    return STATUS_FLOW[idx + 1];
  };

  const handleAdvanceStatus = async (parcelId, nextStatus) => {
    setActionError('');
    setUpdatingId(parcelId);
    try {
      const res = await api.patch(
        `/parcels/${parcelId}/status`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const updated = res.data?.data;
      if (updated) {
        setParcels((prev) =>
          prev.map((p) =>
            p._id === updated._id
              ? { ...p, status: updated.status, updatedAt: updated.updatedAt }
              : p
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
        err.response?.data?.message || 'Unable to update parcel status.'
      );
    } finally {
      setUpdatingId('');
    }
  };

  const handleToggleHub = async (hubId) => {
    setActionError('');
    setUpdatingId(hubId);
    try {
      const res = await api.patch(
        `/hubs/${hubId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const updatedHub = res.data?.data;
      if (updatedHub) {
        setHubs((prev) =>
          prev.map((h) => (h._id === updatedHub._id ? updatedHub : h))
        );
      }
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setActionError(
        err.response?.data?.message || 'Unable to update hub status.'
      );
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            Operations Console
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-zinc-950 tracking-tight">
            Agent Operations Panel
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Advance parcel statuses forward and toggle hub operational availability.
          </p>
        </div>

        <ol className="flex flex-wrap items-center gap-1.5">
          {STATUS_FLOW.map((step, index) => (
            <li key={step} className="flex items-center gap-1.5">
              <span className="font-mono text-[11px] px-2 py-0.5 rounded border border-zinc-200 bg-white text-zinc-700">
                {step}
              </span>
              {index < STATUS_FLOW.length - 1 && (
                <span className="text-zinc-400 text-xs">&rarr;</span>
              )}
            </li>
          ))}
        </ol>
      </div>

      {actionError && (
        <div className="px-4 py-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-zinc-200 rounded-lg p-10 text-center">
          <p className="font-mono text-xs text-zinc-500">
            Loading operations queue…
          </p>
        </div>
      ) : error ? (
        <div className="bg-white border border-red-200 rounded-lg p-8 text-center text-sm text-red-700">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-950">
                Parcel Status Queue
              </h2>
              <span className="font-mono text-xs text-zinc-500 tabular-nums">
                {parcels.length} parcels
              </span>
            </div>

            {parcels.length === 0 ? (
              <div className="p-6 text-center text-sm text-zinc-500">
                No parcels in the system yet.
              </div>
            ) : (
              <div className="divide-y divide-zinc-200">
                {parcels.map((parcel) => {
                  const nextStatus = getNextStatus(parcel.status);
                  const badgeClass =
                    STATUS_STYLES[parcel.status] ||
                    'bg-zinc-100 text-zinc-600 border-zinc-200';

                  return (
                    <div
                      key={parcel._id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-sm font-semibold text-zinc-950">
                            {parcel.trackingId}
                          </span>
                          {parcel.serviceType === 'express' && (
                            <span className="font-mono text-[11px] font-semibold uppercase px-1.5 py-0.5 rounded border border-amber-300 bg-amber-50 text-amber-800">
                              EXPRESS
                            </span>
                          )}
                          <span
                            className={`font-mono text-[11px] font-medium uppercase px-2 py-0.5 rounded-full border ${badgeClass}`}
                          >
                            {parcel.status}
                          </span>
                        </div>

                        <p className="text-xs text-zinc-500">
                          {parcel.originHubId?.city || 'Hub'} &rarr;{' '}
                          <span className="text-zinc-900 font-medium">
                            {parcel.destinationCity}
                          </span>{' '}
                          · <span className="font-mono">{parcel.weightKg} kg</span> ·{' '}
                          <span className="font-mono">₹{parcel.charge}</span>
                          {parcel.customerId?.email && (
                            <span> · {parcel.customerId.email}</span>
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {nextStatus ? (
                          <button
                            type="button"
                            disabled={updatingId === parcel._id}
                            onClick={() =>
                              handleAdvanceStatus(parcel._id, nextStatus)
                            }
                            className="px-3 py-1.5 rounded-md bg-zinc-950 hover:bg-zinc-800 disabled:opacity-50 text-white text-xs font-medium transition-colors cursor-pointer"
                          >
                            {updatingId === parcel._id
                              ? 'Updating…'
                              : `Advance to ${nextStatus}`}
                          </button>
                        ) : (
                          <span className="font-mono text-[11px] text-zinc-400 uppercase">
                            Terminal state
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-950">
                Hub Operational Controls
              </h2>
              <span className="font-mono text-xs text-zinc-500 tabular-nums">
                {hubs.length} hubs
              </span>
            </div>

            <div className="divide-y divide-zinc-200">
              {hubs.map((hub) => (
                <div
                  key={hub._id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-zinc-950">
                        {hub.name}
                      </span>
                      <span
                        className={`font-mono text-[11px] px-2 py-0.5 rounded-full border ${
                          hub.isOperational
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-zinc-100 text-zinc-600 border-zinc-200'
                        }`}
                      >
                        {hub.isOperational ? 'Operational' : 'Offline'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      {hub.city} ·{' '}
                      <span className="font-mono">{hub.pincode}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={updatingId === hub._id}
                    onClick={() => handleToggleHub(hub._id)}
                    className="px-3 py-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 disabled:opacity-50 text-xs font-medium text-zinc-800 transition-colors cursor-pointer"
                  >
                    {updatingId === hub._id
                      ? 'Saving…'
                      : hub.isOperational
                        ? 'Mark Offline'
                        : 'Mark Operational'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
