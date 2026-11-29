import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  MapPin,
  Users,
  Search,
  Plus,
  Pencil,
  Wrench,
  CheckCircle2,
  Trash2,
  CalendarPlus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import { RoomTypeBadge } from '../components/StatusBadge';
import RoomFormModal from '../components/RoomFormModal';
import BookingRequestModal from '../components/BookingRequestModal';

const TYPE_FILTERS = [
  { label: 'All Types', value: '' },
  { label: 'Classroom', value: 'CLASSROOM' },
  { label: 'Lab', value: 'LAB' },
  { label: 'Seminar Room', value: 'SEMINAR_ROOM' },
];

export default function RoomsPage() {
  const { user } = useAuth();
  const canManageRooms = user?.role === 'STAFF' || user?.role === 'ADMIN';

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: '',
    search: '',
    minCapacity: '',
    date: new Date().toISOString().slice(0, 10),
  });

  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [bookingRoom, setBookingRoom] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.type) params.type = filters.type;
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.minCapacity) params.minCapacity = filters.minCapacity;

      const res = await api.get('/rooms', { params });
      setRooms(res.data.data.rooms || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load rooms');
    } finally {
      setLoading(false);
    }
  }, [filters.type, filters.search, filters.minCapacity]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRooms();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchRooms]);

  async function handleToggleStatus(room) {
    setBusyId(room.id);
    try {
      const res = await api.patch(`/rooms/${room.id}/toggle-status`);
      const updated = res.data.data.room;
      setRooms((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      toast.success(`${updated.room_number} marked ${updated.status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update room status');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteRoom(room) {
    if (!window.confirm(`Delete ${room.name} (${room.room_number})?`)) return;
    setBusyId(room.id);
    try {
      await api.delete(`/rooms/${room.id}`);
      setRooms((prev) => prev.filter((r) => r.id !== room.id));
      toast.success('Room deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to delete room');
    } finally {
      setBusyId(null);
    }
  }

  function resetFilters() {
    setFilters((prev) => ({
      ...prev,
      type: '',
      search: '',
      minCapacity: '',
    }));
  }

  return (
    <DashboardLayout title={canManageRooms ? 'Rooms & Schedule' : 'Browse Rooms'}>
      <div className="space-y-6">
        {/* Header & Add Room button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Academic Spaces</h2>
            <p className="text-sm text-slate-600">
              {canManageRooms
                ? 'Manage classrooms, labs, and seminar rooms or toggle maintenance status.'
                : 'Filter available rooms and inspect schedules to request a booking.'}
            </p>
          </div>
          {canManageRooms && (
            <button
              type="button"
              onClick={() => {
                setEditingRoom(null);
                setRoomModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Room
            </button>
          )}
        </div>

        {/* Filter Bar */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-xs p-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {TYPE_FILTERS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, type: item.value }))}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                  filters.type === item.value
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                placeholder="Search name, number, or building..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <input
                type="number"
                min="1"
                value={filters.minCapacity}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, minCapacity: e.target.value }))
                }
                placeholder="Minimum capacity (seats)"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <input
                type="date"
                value={filters.date}
                onChange={(e) => setFilters((prev) => ({ ...prev, date: e.target.value }))}
                aria-label="Inspect schedule date"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </section>

        {/* Room Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 animate-pulse"
              >
                <div className="h-5 w-2/3 bg-slate-200 rounded" />
                <div className="h-4 w-1/2 bg-slate-100 rounded" />
                <div className="h-16 bg-slate-100 rounded" />
                <div className="h-9 bg-slate-200 rounded-lg" />
              </div>
            ))}
          </div>
        ) : rooms.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-12 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">No rooms found</h3>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              {filters.type || filters.search || filters.minCapacity
                ? 'No rooms match your current filters.'
                : 'No academic rooms have been added yet.'}
            </p>
            {filters.type || filters.search || filters.minCapacity ? (
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Reset Filters
              </button>
            ) : canManageRooms ? (
              <button
                type="button"
                onClick={() => {
                  setEditingRoom(null);
                  setRoomModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
              >
                <Plus className="w-4 h-4" />
                Add First Room
              </button>
            ) : null}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {rooms.map((room) => {
              const isMaintenance = room.status === 'MAINTENANCE';
              const isBusy = busyId === room.id;

              return (
                <article
                  key={room.id}
                  className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">
                          {room.room_number}
                        </p>
                        <h3 className="text-base font-bold text-slate-900 mt-0.5">
                          {room.name}
                        </h3>
                      </div>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          isMaintenance
                            ? 'bg-rose-100 text-rose-800 border-rose-200'
                            : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {isMaintenance ? 'Maintenance' : 'Active'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <RoomTypeBadge type={room.type} />
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        {room.capacity} seats
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {room.building}, {room.floor}
                      </span>
                    </div>

                    {Array.isArray(room.amenities) && room.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {room.amenities.map((amenity) => (
                          <span
                            key={amenity}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium"
                          >
                            {amenity}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    {!canManageRooms ? (
                      <button
                        type="button"
                        disabled={isMaintenance}
                        onClick={() => setBookingRoom(room)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold transition-colors"
                      >
                        <CalendarPlus className="w-4 h-4" />
                        {isMaintenance ? 'Under Maintenance' : 'Request Booking'}
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRoom(room);
                            setRoomModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleStatus(room)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          {isMaintenance ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              Activate
                            </>
                          ) : (
                            <>
                              <Wrench className="w-3.5 h-3.5 text-amber-600" />
                              Maintenance
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteRoom(room)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                          aria-label={`Delete ${room.room_number}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <RoomFormModal
        isOpen={roomModalOpen}
        initialRoom={editingRoom}
        onClose={() => setRoomModalOpen(false)}
        onSaved={fetchRooms}
      />

      <BookingRequestModal
        isOpen={Boolean(bookingRoom)}
        room={bookingRoom}
        initialDate={filters.date}
        onClose={() => setBookingRoom(null)}
        onBooked={fetchRooms}
      />
    </DashboardLayout>
  );
}
