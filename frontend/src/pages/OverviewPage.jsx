import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import api from '../api/axios';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { RoleBadge } from '../components/StatusBadge';

export default function OverviewPage() {
  const { user } = useAuth();
  const [roomCount, setRoomCount] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadStats() {
      try {
        const res = await api.get('/rooms');
        if (active) {
          setRoomCount((res.data.data.rooms || []).length);
        }
      } catch (_err) {
        if (active) setRoomCount(0);
      }
    }
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  const kpis = [
    {
      label: 'Total Rooms',
      value: roomCount === null ? '...' : String(roomCount),
      helper: 'Classrooms, labs & seminar rooms',
      icon: Building2,
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Pending Requests',
      value: '—',
      helper: 'Live in Phase 3–4',
      icon: Clock,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Approved Bookings',
      value: '—',
      helper: 'Live in Phase 3–4',
      icon: CheckCircle2,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Rejected / Cancelled',
      value: '—',
      helper: 'Live in Phase 3–4',
      icon: XCircle,
      color: 'text-rose-600 bg-rose-50',
    },
  ];

  return (
    <DashboardLayout title="Overview">
      <div className="space-y-6">
        {/* Welcome banner */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-xs p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <h2 className="text-xl font-bold text-slate-900">Welcome, {user?.name}</h2>
              <RoleBadge role={user?.role} />
            </div>
            <p className="text-sm text-slate-600">
              ID: <span className="font-medium text-slate-800">{user?.student_or_staff_id}</span> ·{' '}
              {user?.email}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/rooms"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Browse Rooms
              <ArrowRight className="w-4 h-4" />
            </Link>
            {user?.role === 'STUDENT' && (
              <Link
                to="/my-bookings"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                My Bookings
              </Link>
            )}
            {(user?.role === 'STAFF' || user?.role === 'ADMIN') && (
              <Link
                to="/approvals"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                Approval Queue
              </Link>
            )}
          </div>
        </section>

        {/* KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 flex items-start justify-between"
              >
                <div>
                  <p className="text-sm font-medium text-slate-500">{card.label}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{card.value}</p>
                  <p className="text-xs text-slate-400 mt-1">{card.helper}</p>
                </div>
                <div className={`p-2.5 rounded-lg ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </section>

        {/* Phase Status Card */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-xs p-6">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Phase 2 Room Inventory &amp; Schedule Explorer Active
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Browse classrooms, labs, and seminar rooms with live filters, manage room status as
                staff/admin, and inspect daily slot availability from the Rooms view.
              </p>
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
