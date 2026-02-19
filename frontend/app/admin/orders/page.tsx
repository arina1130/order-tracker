'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { adminTokenKey, getToken } from '@/lib/auth';
import { Order } from '@/types';
import { StatusBadge } from '@/components/status-badge';

interface CreateOrderForm {
  clientPhone: string;
  clientName?: string;
  toolName: string;
  description: string;
  price?: number;
}

interface ClientOption {
  id: string;
  phone: string;
  name?: string;
  _count: { orders: number };
}

export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [errorText, setErrorText] = useState<string | null>(null);
  const { register, handleSubmit, reset, setValue, formState: { isSubmitting } } = useForm<CreateOrderForm>();

  const loadOrders = async () => {
    const token = getToken(adminTokenKey);
    if (!token) return;
    const data = await apiRequest<Order[]>('/orders', { token });
    setOrders(data);
  };

  const loadClients = async () => {
    const token = getToken(adminTokenKey);
    if (!token) return;
    const data = await apiRequest<ClientOption[]>('/orders/clients', { token });
    setClients(data);
  };

  useEffect(() => {
    Promise.all([loadOrders(), loadClients()]).catch(console.error);
  }, []);

  const onPhoneChange = (phone: string) => {
    const client = clients.find((item) => item.phone === phone);
    if (!client) return;
    setValue('clientName', client.name ?? '');
  };

  const onSubmit = async (values: CreateOrderForm) => {
    setErrorText(null);
    const token = getToken(adminTokenKey);
    if (!token) return;

    try {
      await apiRequest('/orders', {
        method: 'POST',
        token,
        body: {
          ...values,
          price: values.price ?? undefined,
        },
      });
      reset();
      await Promise.all([loadOrders(), loadClients()]);
    } catch (error) {
      setErrorText('Не удалось создать заказ. Проверьте введенные данные.');
      console.error(error);
    }
  };

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-brand-900">Заказы</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="card grid gap-2 md:grid-cols-2">
        <input
          list="client-phones"
          className="rounded border p-2"
          placeholder="Телефон клиента (+7999...)"
          {...register('clientPhone', {
            required: true,
            onChange: (event) => onPhoneChange(event.target.value),
          })}
        />
        <datalist id="client-phones">
          {clients.map((client) => (
            <option
              key={client.id}
              value={client.phone}
              label={`${client.name ?? 'Без имени'} · заказов: ${client._count.orders}`}
            />
          ))}
        </datalist>

        <input
          className="rounded border p-2"
          placeholder="Имя клиента (необязательно)"
          {...register('clientName')}
        />
        <input
          className="rounded border p-2"
          placeholder="Инструмент"
          {...register('toolName', { required: true })}
        />
        <input
          className="rounded border p-2"
          placeholder="Цена (необязательно)"
          type="number"
          step="0.01"
          {...register('price', { valueAsNumber: true })}
        />
        <textarea
          className="rounded border p-2 md:col-span-2"
          placeholder="Описание неисправности"
          rows={3}
          {...register('description', { required: true })}
        />
        <button disabled={isSubmitting} className="rounded bg-brand-700 py-2 text-white md:col-span-2">
          {isSubmitting ? 'Создаем...' : 'Создать заказ'}
        </button>
        {errorText && <p className="text-sm text-red-600 md:col-span-2">{errorText}</p>}
      </form>

      <div className="card hidden md:block overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-left text-slate-500">
            <tr>
              <th className="pb-2">Клиент</th>
              <th className="pb-2">Инструмент</th>
              <th className="pb-2">Статус</th>
              <th className="pb-2">Цена</th>
              <th className="pb-2">Создан</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr
                key={order.id}
                className="border-t cursor-pointer hover:bg-slate-50"
                onClick={() => router.push(`/admin/orders/${order.id}`)}
              >
                <td className="py-2">{order.client.phone}</td>
                <td className="py-2">{order.toolName}</td>
                <td className="py-2"><StatusBadge status={order.status} /></td>
                <td className="py-2">{order.price ?? '-'}</td>
                <td className="py-2">{new Date(order.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 md:hidden">
        {orders.map((order) => (
          <button
            key={order.id}
            className="card text-left"
            onClick={() => router.push(`/admin/orders/${order.id}`)}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-slate-500">Клиент</div>
                <div className="font-semibold">{order.client.phone}</div>
              </div>
              <StatusBadge status={order.status} />
            </div>
            <div className="mt-2">
              <div className="text-sm text-slate-500">Инструмент</div>
              <div>{order.toolName}</div>
            </div>
            <div className="mt-2 flex justify-between text-sm">
              <div>
                <div className="text-slate-500">Цена</div>
                <div>{order.price ?? '-'}</div>
              </div>
              <div>
                <div className="text-slate-500">Создан</div>
                <div>{new Date(order.createdAt).toLocaleDateString()}</div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
