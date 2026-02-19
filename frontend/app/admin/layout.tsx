'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ReactNode, useEffect } from 'react';
import { adminTokenKey, clearToken, getToken } from '@/lib/auth';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (!isLoginPage && !getToken(adminTokenKey)) {
      router.replace('/admin/login');
    }
  }, [isLoginPage, router]);

  if (isLoginPage) return <>{children}</>;

  const handleLogout = () => {
    clearToken(adminTokenKey);
    router.replace('/admin/login');
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="hidden md:fixed md:left-0 md:top-0 md:block md:h-full md:w-60 md:border-r md:border-slate-200 md:bg-white md:p-4">
        <h2 className="mb-6 text-lg font-bold text-brand-900">Панель мастера</h2>
        <nav className="space-y-2">
          <Link href="/admin/orders" className="block rounded px-3 py-2 hover:bg-slate-100">Заказы</Link>
          <Link href="/admin/parts" className="block rounded px-3 py-2 hover:bg-slate-100">Запчасти</Link>
          <Link href="/admin/stats" className="block rounded px-3 py-2 hover:bg-slate-100">Статистика</Link>
          <button className="mt-4 rounded bg-slate-800 px-3 py-2 text-white" onClick={handleLogout}>
            Выйти
          </button>
        </nav>
      </aside>

      <header className="md:hidden bg-white border-b border-slate-200 p-3">
        <div className="flex items-center justify-between">
          <div className="font-bold text-brand-900">Панель мастера</div>
          <button className="rounded bg-slate-800 px-3 py-2 text-xs text-white" onClick={handleLogout}>
            Выйти
          </button>
        </div>
        <nav className="mt-3 flex gap-2 overflow-x-auto">
          <Link href="/admin/orders" className="rounded bg-slate-100 px-3 py-2 text-sm">Заказы</Link>
          <Link href="/admin/parts" className="rounded bg-slate-100 px-3 py-2 text-sm">Запчасти</Link>
          <Link href="/admin/stats" className="rounded bg-slate-100 px-3 py-2 text-sm">Статистика</Link>
        </nav>
      </header>

      <main className="p-4 md:ml-60 md:p-6">{children}</main>
    </div>
  );
}
