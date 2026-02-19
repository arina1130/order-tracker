'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { apiRequest } from '@/lib/api';
import { adminTokenKey, getToken } from '@/lib/auth';
import { SparePart } from '@/types';

interface PartForm {
  name: string;
  sku: string;
  quantity: number;
  minQuantity: number;
  purchasePrice: number;
  sellPrice: number;
  supplier?: string;
}

export default function AdminPartsPage() {
  const [parts, setParts] = useState<SparePart[]>([]);
  const { register, handleSubmit, reset } = useForm<PartForm>();

  const load = async () => {
    const token = getToken(adminTokenKey);
    if (!token) return;
    const data = await apiRequest<SparePart[]>('/parts', { token });
    setParts(data);
  };

  useEffect(() => {
    load().catch(console.error);
  }, []);

  const onSubmit = async (values: PartForm) => {
    const token = getToken(adminTokenKey);
    if (!token) return;
    await apiRequest('/parts', { method: 'POST', token, body: values });
    reset();
    await load();
  };

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-brand-900">Склад запчастей</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="card grid gap-2 md:grid-cols-3">
        <input className="rounded border p-2" placeholder="Название" {...register('name', { required: true })} />
        <input className="rounded border p-2" placeholder="SKU" {...register('sku', { required: true })} />
        <input className="rounded border p-2" type="number" placeholder="Количество" {...register('quantity', { valueAsNumber: true })} />
        <input className="rounded border p-2" type="number" placeholder="Мин. остаток" {...register('minQuantity', { valueAsNumber: true })} />
        <input className="rounded border p-2" type="number" step="0.01" placeholder="Закупка" {...register('purchasePrice', { valueAsNumber: true })} />
        <input className="rounded border p-2" type="number" step="0.01" placeholder="Продажа" {...register('sellPrice', { valueAsNumber: true })} />
        <input className="rounded border p-2 md:col-span-2" placeholder="Поставщик" {...register('supplier')} />
        <button className="rounded bg-brand-700 py-2 text-white">Добавить запчасть</button>
      </form>

      <div className="card hidden md:block overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500">
              <th>Название</th>
              <th>SKU</th>
              <th>Остаток</th>
              <th>Мин.</th>
              <th>Низкий остаток</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((part) => (
              <tr key={part.id} className="border-t">
                <td className="py-2">{part.name}</td>
                <td className="py-2">{part.sku}</td>
                <td className="py-2">{part.quantity}</td>
                <td className="py-2">{part.minQuantity}</td>
                <td className="py-2">{part.lowStock ? <span className="badge bg-red-100 text-red-700">НИЗКИЙ</span> : 'НОРМА'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 md:hidden">
        {parts.map((part) => (
          <div key={part.id} className="card">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-slate-500">Название</div>
                <div className="font-semibold">{part.name}</div>
              </div>
              {part.lowStock ? (
                <span className="badge bg-red-100 text-red-700">НИЗКИЙ</span>
              ) : (
                <span className="badge bg-emerald-100 text-emerald-700">НОРМА</span>
              )}
            </div>
            <div className="mt-2 text-sm text-slate-600">SKU: {part.sku}</div>
            <div className="mt-2 grid grid-cols-2 text-sm">
              <div>
                <div className="text-slate-500">Остаток</div>
                <div>{part.quantity}</div>
              </div>
              <div>
                <div className="text-slate-500">Мин.</div>
                <div>{part.minQuantity}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
