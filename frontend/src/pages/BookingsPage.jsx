import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { useToastStore } from '../store/toastStore';

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToastStore();

  const loadBookings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings');
      setBookings(data.data || []);
    } catch {
      addToast('Failed to load bookings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
    const socket = getSocket();
    if (!socket) return;
    const onRefresh = () => loadBookings();
    socket.on('booking:created', onRefresh);
    socket.on('booking:cancelled', onRefresh);
    socket.on('booking:expired', onRefresh);
    return () => {
      socket.off('booking:created', onRefresh);
      socket.off('booking:cancelled', onRefresh);
      socket.off('booking:expired', onRefresh);
    };
  }, []);

  const handleCancel = async (id) => {
    try {
      await api.patch(`/bookings/${id}/cancel`, { reason: 'Cancelled by user' });
      addToast('Booking cancelled', 'success');
      loadBookings();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not cancel booking', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Bookings & Reservations</h2>

      <div className="card-enterprise overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Code</th>
              <th className="px-4 py-3 font-medium">Room</th>
              <th className="px-4 py-3 font-medium">Date & Time</th>
              <th className="px-4 py-3 font-medium">Purpose</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Loading bookings...
                </td>
              </tr>
            ) : bookings.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  No bookings found.
                </td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr key={b._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs">{b.bookingCode}</td>
                  <td className="px-4 py-3 font-medium">
                    {b.classroom?.roomNumber} ({b.classroom?.building?.name})
                  </td>
                  <td className="px-4 py-3">
                    {b.date} • {b.startTime} - {b.endTime}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{b.purpose}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        b.status === 'CONFIRMED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : b.status === 'EXPIRED'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {b.status === 'CONFIRMED' && (
                      <button
                        onClick={() => handleCancel(b._id)}
                        className="text-xs font-medium text-red-600 hover:underline"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
