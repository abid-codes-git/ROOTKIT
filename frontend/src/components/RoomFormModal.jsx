import { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';

const INITIAL_FORM = {
  name: '',
  room_number: '',
  type: 'CLASSROOM',
  capacity: '30',
  building: '',
  floor: '',
  amenities: '',
  status: 'ACTIVE',
};

export default function RoomFormModal({ isOpen, initialRoom, onClose, onSaved }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(initialRoom);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (initialRoom) {
      setForm({
        name: initialRoom.name || '',
        room_number: initialRoom.room_number || '',
        type: initialRoom.type || 'CLASSROOM',
        capacity: String(initialRoom.capacity ?? 30),
        building: initialRoom.building || '',
        floor: initialRoom.floor || '',
        amenities: Array.isArray(initialRoom.amenities)
          ? initialRoom.amenities.join(', ')
          : '',
        status: initialRoom.status || 'ACTIVE',
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [isOpen, initialRoom]);

  if (!isOpen) return null;

  function validate() {
    const nextErrors = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = 'Room name must be at least 2 characters';
    }
    if (!form.room_number.trim()) {
      nextErrors.room_number = 'Room number is required';
    }
    const cap = Number(form.capacity);
    if (!Number.isInteger(cap) || cap < 1) {
      nextErrors.capacity = 'Capacity must be a positive whole number';
    }
    if (!form.building.trim()) {
      nextErrors.building = 'Building is required';
    }
    if (!form.floor.trim()) {
      nextErrors.floor = 'Floor is required';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        room_number: form.room_number.trim(),
        type: form.type,
        capacity: Number(form.capacity),
        building: form.building.trim(),
        floor: form.floor.trim(),
        amenities: form.amenities
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        status: form.status,
      };

      if (isEditing) {
        await api.patch(`/rooms/${initialRoom.id}`, payload);
        toast.success('Room updated successfully');
      } else {
        await api.post('/rooms', payload);
        toast.success('Room created successfully');
      }

      onSaved();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to save room';
      toast.error(msg);
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white border border-slate-200 rounded-xl shadow-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white">
          <h2 className="text-lg font-bold text-slate-900">
            {isEditing ? `Edit Room (${initialRoom.room_number})` : 'Add New Room'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Room Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Algorithms Lecture Hall"
                className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  errors.name ? 'border-rose-400' : 'border-slate-300'
                }`}
              />
              {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Room Number
              </label>
              <input
                type="text"
                value={form.room_number}
                onChange={(e) => setForm({ ...form, room_number: e.target.value })}
                placeholder="CS-301"
                className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  errors.room_number ? 'border-rose-400' : 'border-slate-300'
                }`}
              />
              {errors.room_number && (
                <p className="mt-1 text-xs text-rose-600">{errors.room_number}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Room Type
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="CLASSROOM">Classroom</option>
                <option value="LAB">Lab</option>
                <option value="SEMINAR_ROOM">Seminar Room</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Capacity
              </label>
              <input
                type="number"
                min="1"
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  errors.capacity ? 'border-rose-400' : 'border-slate-300'
                }`}
              />
              {errors.capacity && (
                <p className="mt-1 text-xs text-rose-600">{errors.capacity}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ACTIVE">Active</option>
                <option value="MAINTENANCE">Maintenance</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Building
              </label>
              <input
                type="text"
                value={form.building}
                onChange={(e) => setForm({ ...form, building: e.target.value })}
                placeholder="Engineering Block B"
                className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  errors.building ? 'border-rose-400' : 'border-slate-300'
                }`}
              />
              {errors.building && (
                <p className="mt-1 text-xs text-rose-600">{errors.building}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Floor
              </label>
              <input
                type="text"
                value={form.floor}
                onChange={(e) => setForm({ ...form, floor: e.target.value })}
                placeholder="3rd Floor"
                className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  errors.floor ? 'border-rose-400' : 'border-slate-300'
                }`}
              />
              {errors.floor && <p className="mt-1 text-xs text-rose-600">{errors.floor}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Equipment &amp; Amenities (comma-separated)
            </label>
            <input
              type="text"
              value={form.amenities}
              onChange={(e) => setForm({ ...form, amenities: e.target.value })}
              placeholder="Projector, Whiteboard, Lab PCs, Air Conditioning"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isEditing ? 'Save Changes' : 'Create Room'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
