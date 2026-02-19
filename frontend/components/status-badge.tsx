import { OrderStatus } from '@/types';

const statusColor: Record<OrderStatus, string> = {
  ACCEPTED: 'bg-slate-100 text-slate-700',
  DIAGNOSTIC: 'bg-cyan-100 text-cyan-700',
  WAITING_PARTS: 'bg-amber-100 text-amber-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  READY: 'bg-emerald-100 text-emerald-700',
  ISSUED: 'bg-violet-100 text-violet-700',
};

const statusLabel: Record<OrderStatus, string> = {
  ACCEPTED: 'Принят',
  DIAGNOSTIC: 'Диагностика',
  WAITING_PARTS: 'Ожидание запчастей',
  IN_PROGRESS: 'В работе',
  READY: 'Готов',
  ISSUED: 'Выдан',
};

export function getStatusLabel(status: OrderStatus) {
  return statusLabel[status];
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`badge ${statusColor[status]}`}>{getStatusLabel(status)}</span>;
}
