import { Link } from 'react-router-dom';
import { CalendarClock, ArrowLeft } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';

export default function PlaceholderPage({ title, phase, description }) {
  return (
    <DashboardLayout title={title}>
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-10 text-center max-w-xl mx-auto mt-6">
        <div className="mx-auto w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
          <CalendarClock className="w-6 h-6" />
        </div>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200 mb-3">
          Scheduled for {phase}
        </span>
        <h2 className="text-lg font-bold text-slate-900 mb-2">{title}</h2>
        <p className="text-sm text-slate-600 mb-6">{description}</p>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Overview
        </Link>
      </div>
    </DashboardLayout>
  );
}
