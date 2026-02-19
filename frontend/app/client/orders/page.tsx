'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import { clientTokenKey, getToken } from '@/lib/auth';
import { Order } from '@/types';
import { StatusBadge } from '@/components/status-badge';
import { StatusTimeline } from '@/components/status-timeline';

export default function ClientOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const token = getToken(clientTokenKey);
    if (!token) return;
    apiRequest<Order[]>('/orders/client/my', { token }).then(setOrders).catch(console.error);
  }, []);

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-brand-900">Мои заказы</h1>
      {orders.map((order) => (
        <article key={order.id} className="card space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">{order.toolName}</h2>
              <p className="text-sm text-slate-600">{order.description}</p>
            </div>
            <StatusBadge status={order.status} />
          </div>
          <StatusTimeline history={order.statusHistory} />
        </article>
      ))}
    </section>
  );
}
