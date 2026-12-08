import { useState } from 'react';
import ParcelCard from '../components/ParcelCard';

const INITIAL_PREVIEW_PARCELS = [
  {
    _id: 'preview-1',
    trackingId: 'SP1733640100101',
    destinationCity: 'Pune',
    weightKg: 2,
    serviceType: 'express',
    status: 'booked',
    charge: 135,
  },
  {
    _id: 'preview-2',
    trackingId: 'SP1733640088204',
    destinationCity: 'Bengaluru',
    weightKg: 3.5,
    serviceType: 'standard',
    status: 'in-transit',
    charge: 120,
  },
  {
    _id: 'preview-3',
    trackingId: 'SP1733640044319',
    destinationCity: 'Chennai',
    weightKg: 1.5,
    serviceType: 'express',
    status: 'out-for-delivery',
    charge: 120,
  },
  {
    _id: 'preview-4',
    trackingId: 'SP1733639921402',
    destinationCity: 'Jaipur',
    weightKg: 5,
    serviceType: 'standard',
    status: 'delivered',
    charge: 150,
  },
  {
    _id: 'preview-5',
    trackingId: 'SP1733639812510',
    destinationCity: 'Surat',
    weightKg: 1,
    serviceType: 'standard',
    status: 'cancelled',
    charge: 70,
  },
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(INITIAL_PREVIEW_PARCELS);

  const handleCancel = (trackingId) => {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId
          ? { ...parcel, status: 'cancelled' }
          : parcel
      )
    );
  };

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
        <span className="font-mono text-xs text-zinc-500">
          {parcels.length} total shipments
        </span>
      </div>

      {parcels.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-lg p-8 text-center text-sm text-zinc-500">
          No parcels booked yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {parcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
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
