import React, { useState, useEffect } from 'react';
import { Search, Users, CheckCircle2, XCircle } from 'lucide-react';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';

export default function ClassroomSearchPage() {
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  const [rooms, setRooms] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    department: '',
    building: '',
    capacity: '',
    date: new Date().toISOString().slice(0, 10),
    startTime: '09:00',
    endTime: '10:00',
  });
  const [bookingRoom, setBookingRoom] = useState(null);
  const [purpose, setPurpose] = useState('');

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params.append(k, v);
      });
      const { data } = await api.get(`/bookings/search-classrooms?${params.toString()}`);
      setRooms(data.data || []);
    } catch {
      addToast('Failed to load classrooms', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/departments?activeOnly=true').then((r) => setDepartments(r.data.data || []));
    api.get('/buildings?activeOnly=true').then((r) => setBuildings(r.data.data || []));
    fetchRooms();

    const socket = getSocket();
    if (!socket) return;
    const onRefresh = () => fetchRooms();
    socket.on('classroom:availabilityChanged', onRefresh);
    socket.on('booking:created', onRefresh);
    socket.on('booking:cancelled', onRefresh);
    socket.on('booking:expired', onRefresh);
    return () => {
      socket.off('classroom:availabilityChanged', onRefresh);
      socket.off('booking:created', onRefresh);
      socket.off('booking:cancelled', onRefresh);
      socket.off('booking:expired', onRefresh);
    };
  }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    try {
      await api.post('/bookings', {
        classroom: bookingRoom._id,
        date: filters.date,
        startTime: filters.startTime,
        endTime: filters.endTime,
        purpose,
      });
      addToast(`Booked ${bookingRoom.roomNumber} successfully`, 'success');
      setBookingRoom(null);
      setPurpose('');
      fetchRooms();
    } catch (err) {
      addToast(err.response?.data?.message || 'Booking failed', 'error');
    }
  };

  const canBook = ['student', 'faculty', 'admin'].includes(user?.role);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Classroom Search & Availability</h2>
      </div>

      <div className="card-enterprise p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <select
          className="input-field"
          value={filters.department}
          onChange={(e) => setFilters({ ...filters, department: e.target.value })}
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>
              {d.shortName}
            </option>
          ))}
        </select>

        <select
          className="input-field"
          value={filters.building}
          onChange={(e) => setFilters({ ...filters, building: e.target.value })}
        >
          <option value="">All Buildings</option>
          {buildings.map((b) => (
            <option key={b._id} value={b._id}>
              {b.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Min Capacity"
          className="input-field"
          value={filters.capacity}
          onChange={(e) => setFilters({ ...filters, capacity: e.target.value })}
        />

        <input
          type="date"
          className="input-field"
          value={filters.date}
          onChange={(e) => setFilters({ ...filters, date: e.target.value })}
        />

        <div className="flex gap-2 sm:col-span-2 lg:col-span-2">
          <input
            type="time"
            className="input-field min-w-0 flex-1"
            value={filters.startTime}
            onChange={(e) => setFilters({ ...filters, startTime: e.target.value })}
          />
          <input
            type="time"
            className="input-field min-w-0 flex-1"
            value={filters.endTime}
            onChange={(e) => setFilters({ ...filters, endTime: e.target.value })}
          />
        </div>

        <button onClick={fetchRooms} className="btn-primary sm:col-span-2 lg:col-span-1">
          <Search className="h-4 w-4" />
          Search
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card-enterprise p-5 h-40 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <div className="card-enterprise p-10 text-center text-slate-500">
          No classrooms match your search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rooms.map((room) => (
            <div key={room._id} className="card-enterprise p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{room.roomNumber}</h3>
                    <p className="text-xs text-slate-500">
                      {room.building?.name} • {room.floor?.floorName}
                    </p>
                  </div>
                  {room.liveStatus === 'ACTIVE' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> ACTIVE
                    </span>
                  ) : room.liveStatus === 'AVAILABLE' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> AVAILABLE
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
                      <XCircle className="h-3.5 w-3.5" /> {room.liveStatus || 'BOOKED'}
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-4 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-4 w-4" /> {room.capacity} seats
                  </span>
                  {room.department && (
                    <span className="rounded bg-navy-50 px-2 py-0.5 text-xs font-medium text-navy-700">
                      {room.department.shortName}
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(room.facilities || []).map((f) => (
                    <span key={f} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                      {f}
                    </span>
                  ))}
                </div>

                {room.nextAvailableSlot && (
                  <p className="mt-3 text-xs text-slate-500">
                    Next available: <span className="font-medium text-slate-700">{room.nextAvailableSlot}</span>
                  </p>
                )}
              </div>

              {canBook && room.isAvailableForSlot && (
                <button onClick={() => setBookingRoom(room)} className="btn-primary mt-4 w-full">
                  Book Room
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {bookingRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-slate-900">Book {bookingRoom.roomNumber}</h3>
            <p className="text-xs text-slate-500 mt-1">
              {filters.date} • {filters.startTime} - {filters.endTime}
            </p>
            <form onSubmit={handleBook} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Purpose</label>
                <textarea
                  required
                  rows={3}
                  className="input-field"
                  placeholder="e.g. CS8591 Lecture / Lab Session"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setBookingRoom(null)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
