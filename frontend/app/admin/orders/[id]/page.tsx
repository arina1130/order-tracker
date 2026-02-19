'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { adminTokenKey, getToken } from '@/lib/auth';
import { Order, OrderStatus } from '@/types';
import { getStatusLabel, StatusBadge } from '@/components/status-badge';
import { StatusTimeline } from '@/components/status-timeline';

const statuses: OrderStatus[] = [
  'ACCEPTED',
  'DIAGNOSTIC',
  'WAITING_PARTS',
  'IN_PROGRESS',
  'READY',
  'ISSUED',
];

export default function AdminOrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);

  const load = async () => {
    const token = getToken(adminTokenKey);
    if (!token) return;
    const data = await apiRequest<Order>(`/orders/${id}`, { token });
    setOrder(data);
  };

  useEffect(() => {
    load().catch(console.error);
  }, [id]);

  const changeStatus = async (status: OrderStatus) => {
    const token = getToken(adminTokenKey);
    if (!token) return;
    await apiRequest(`/orders/${id}/status`, {
      method: 'POST',
      token,
      body: { status },
    });
    await load();
  };

  if (!order) return <div>Загрузка...</div>;

  return (
    <section className="grid gap-4 lg:grid-cols-3">
      <div className="card lg:col-span-2 space-y-3">
        <h1 className="text-xl font-bold">{order.toolName}</h1>
        <p className="text-slate-600">{order.description}</p>
        <div><StatusBadge status={order.status} /></div>
        <div className="flex flex-wrap gap-2">
          {statuses.map((status) => (
            <button
              key={status}
              onClick={() => changeStatus(status)}
              className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-100"
            >
              {getStatusLabel(status)}
            </button>
          ))}
        </div>
      </div>
      <div className="card">
        <h2 className="mb-3 font-semibold">История статусов</h2>
        <StatusTimeline history={order.statusHistory} />
      </div>
    </section>
  );
}
