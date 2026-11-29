const STATUS_STYLES = {
  PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
  APPROVED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  REJECTED: 'bg-rose-100 text-rose-800 border-rose-200',
  CANCELLED: 'bg-slate-100 text-slate-700 border-slate-200',
};

const ROLE_STYLES = {
  STUDENT: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  STAFF: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  ADMIN: 'bg-slate-900 text-white border-slate-700',
};

const ROOM_TYPE_STYLES = {
  CLASSROOM: 'bg-blue-100 text-blue-800 border-blue-200',
  LAB: 'bg-violet-100 text-violet-800 border-violet-200',
  SEMINAR_ROOM: 'bg-amber-100 text-amber-800 border-amber-200',
};

const ROOM_TYPE_LABELS = {
  CLASSROOM: 'Classroom',
  LAB: 'Lab',
  SEMINAR_ROOM: 'Seminar Room',
};

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.CANCELLED;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}
    >
      {status}
    </span>
  );
}

export function RoleBadge({ role }) {
  const style = ROLE_STYLES[role] || ROLE_STYLES.STUDENT;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}
    >
      {role}
    </span>
  );
}

export function RoomTypeBadge({ type }) {
  const style = ROOM_TYPE_STYLES[type] || ROOM_TYPE_STYLES.CLASSROOM;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}
    >
      {ROOM_TYPE_LABELS[type] || type}
    </span>
  );
}
