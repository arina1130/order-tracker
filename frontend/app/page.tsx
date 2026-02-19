import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-brand-100 to-slate-100 p-10">
      <div className="mx-auto max-w-3xl card space-y-5">
        <h1 className="text-3xl font-bold text-brand-900">Система учета ремонта инструментов</h1>
        <p className="text-slate-600">Единый интерфейс для мастерской: заказы, склад, статистика.</p>
        <div className="flex gap-3">
          <Link className="rounded bg-brand-700 px-4 py-2 text-white" href="/admin/login">Вход для мастера</Link>
          <Link className="rounded bg-slate-800 px-4 py-2 text-white" href="/client/login">Вход для клиента</Link>
        </div>
      </div>
    </main>
  );
}
