'use client';

import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { adminTokenKey, setToken } from '@/lib/auth';

interface LoginForm {
  username: string;
  password: string;
}

export default function AdminLoginPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>();
  const router = useRouter();

  const onSubmit = async (values: LoginForm) => {
    const response = await apiRequest<{ accessToken: string }>('/auth/login', {
      method: 'POST',
      body: values,
    });

    setToken(adminTokenKey, response.accessToken);
    router.push('/admin/orders');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-100 to-slate-100">
      <form onSubmit={handleSubmit(onSubmit)} className="card w-full max-w-md space-y-4">
        <h1 className="text-2xl font-bold text-brand-900">Вход для мастера</h1>
        <div>
          <input className="w-full rounded border p-2" placeholder="Логин" {...register('username', { required: true })} />
          {errors.username && <p className="text-xs text-red-600">Введите логин</p>}
        </div>
        <div>
          <input type="password" className="w-full rounded border p-2" placeholder="Пароль" {...register('password', { required: true })} />
          {errors.password && <p className="text-xs text-red-600">Введите пароль</p>}
        </div>
        <button disabled={isSubmitting} className="w-full rounded bg-brand-700 py-2 font-semibold text-white">
          {isSubmitting ? 'Входим...' : 'Войти'}
        </button>
      </form>
    </div>
  );
}
