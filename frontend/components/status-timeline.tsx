import { StatusHistoryEntry } from '@/types';
import { getStatusLabel } from './status-badge';

export function StatusTimeline({ history }: { history: StatusHistoryEntry[] }) {
  return (
    <ol className="space-y-3">
      {history.map((entry) => (
        <li key={entry.id} className="border-l-2 border-slate-200 pl-3">
          <div className="text-sm font-semibold">{getStatusLabel(entry.status)}</div>
          <div className="text-xs text-slate-500">{new Date(entry.createdAt).toLocaleString()}</div>
          <div className="text-sm text-slate-700">{entry.note || '-'}</div>
          <div className="text-xs text-slate-400">Изменил: {entry.changedBy}</div>
        </li>
      ))}
    </ol>
  );
}
