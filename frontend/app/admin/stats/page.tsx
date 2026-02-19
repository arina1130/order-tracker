'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import { adminTokenKey, getToken } from '@/lib/auth';

interface Summary {
  totalRevenue: number;
  totalOrders: number;
  averageCheck: number;
}

interface RevenueItem {
  day: string;
  revenue: string;
}

interface PartUsage {
  partId: string;
  name: string;
  sku: string;
  totalUsed: number;
}

export default function AdminStatsPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [revenue, setRevenue] = useState<RevenueItem[]>([]);
  const [partsUsage, setPartsUsage] = useState<PartUsage[]>([]);

  useEffect(() => {
    const token = getToken(adminTokenKey);
    if (!token) return;

    Promise.all([
      apiRequest<Summary>('/stats/summary', { token }),
      apiRequest<RevenueItem[]>('/stats/revenue', { token }),
      apiRequest<PartUsage[]>('/stats/parts-usage', { token }),
    ])
      .then(([sum, rev, usage]) => {
        setSummary(sum);
        setRevenue(rev);
        setPartsUsage(usage);
      })
      .catch(console.error);
  }, []);

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-brand-900">Статистика</h1>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="card"><div className="text-sm text-slate-500">Общая выручка</div><div className="text-2xl font-bold">{summary?.totalRevenue ?? 0}</div></div>
        <div className="card"><div className="text-sm text-slate-500">Всего заказов</div><div className="text-2xl font-bold">{summary?.totalOrders ?? 0}</div></div>
        <div className="card"><div className="text-sm text-slate-500">Средний чек</div><div className="text-2xl font-bold">{summary?.averageCheck?.toFixed(2) ?? 0}</div></div>
      </div>
      <div className="card">
        <h2 className="mb-2 font-semibold">Выручка по дням</h2>
        <ul className="space-y-1 text-sm">
          {revenue.map((item) => (
            <li key={item.day} className="flex justify-between border-b py-1">
              <span>{new Date(item.day).toLocaleDateString()}</span>
              <span>{item.revenue}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="card">
        <h2 className="mb-2 font-semibold">Топ используемых запчастей</h2>
        <ul className="space-y-1 text-sm">
          {partsUsage.map((item) => (
            <li key={item.partId} className="flex justify-between border-b py-1">
              <span>{item.name} ({item.sku})</span>
              <span>{item.totalUsed}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
