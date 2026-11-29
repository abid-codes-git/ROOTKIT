import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl shadow-xs p-8 text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 mb-1">
          403 Access Denied
        </p>
        <h1 className="text-xl font-bold text-slate-900 mb-2">
          You don&apos;t have permission to view this page
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          This section is restricted to authorized roles. Return to your dashboard to continue.
        </p>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Overview
        </Link>
      </div>
    </div>
  );
}
