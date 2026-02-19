'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ReactNode, useEffect } from 'react';
import { clientTokenKey, clearToken, getToken } from '@/lib/auth';

export default function ClientLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/client/login';

  useEffect(() => {
    if (!isLoginPage && !getToken(clientTokenKey)) {
      router.replace('/client/login');
    }
  }, [isLoginPage, router]);

  if (isLoginPage) return <>{children}</>;

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b bg-white p-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link href="/client/orders" className="font-bold text-brand-900">Мои ремонты</Link>
          <button
            className="rounded bg-slate-800 px-3 py-2 text-sm text-white"
            onClick={() => {
              clearToken(clientTokenKey);
              router.replace('/client/login');
            }}
          >
            Выйти
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-6">{children}</main>
    </div>
  );
}
