'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { clientTokenKey, setToken } from '@/lib/auth';

function normalizeRuPhone(raw: string) {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `+7${digits}`;
  if (digits.length === 11 && (digits.startsWith('7') || digits.startsWith('8'))) {
    return `+7${digits.slice(1)}`;
  }
  return null;
}

export default function ClientLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ phone?: string; password?: string }>({});

  const handleSubmit = async () => {
    setErrorText(null);
    setFieldErrors({});

    const normalizedPhone = normalizeRuPhone(phone);
    const phoneError = normalizedPhone ? undefined : 'Введите 10 или 11 цифр телефона (Россия)';
    const passwordError = password.length >= 6 ? undefined : 'Пароль должен быть минимум 6 символов';

    if (phoneError || passwordError) {
      setFieldErrors({ phone: phoneError, password: passwordError });
      return;
    }

    try {
      const endpoint = mode === 'register' ? '/auth/client/register' : '/auth/client/login';
      const payload =
        mode === 'register'
          ? { phone, password, name: name || undefined }
          : { phone, password };

      const response = await apiRequest<{ accessToken: string }>(endpoint, {
        method: 'POST',
        body: {
          ...payload,
          phone: normalizedPhone ?? phone,
        },
      });

      setToken(clientTokenKey, response.accessToken);
      router.push('/client/orders');
    } catch (error) {
      setErrorText('Не удалось войти. Проверьте номер и пароль.');
      console.error(error);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-slate-200 to-slate-100 p-4">
      <div className="card w-full max-w-md space-y-3">
        <div className="flex gap-2 text-sm">
          <button
            className={`flex-1 rounded border px-3 py-2 ${mode === 'login' ? 'bg-slate-900 text-white' : ''}`}
            onClick={() => setMode('login')}
          >
            Вход
          </button>
          <button
            className={`flex-1 rounded border px-3 py-2 ${mode === 'register' ? 'bg-slate-900 text-white' : ''}`}
            onClick={() => setMode('register')}
          >
            Регистрация
          </button>
        </div>

        <h1 className="text-2xl font-bold">
          {mode === 'register' ? 'Регистрация клиента' : 'Вход клиента'}
        </h1>

        <input
          className="w-full rounded border p-2"
          placeholder="Телефон (+7999...)"
          value={phone}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={11}
          onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, '');
            setPhone(digits);
          }}
        />
        <div className="text-xs text-slate-500">
          {normalizeRuPhone(phone)
            ? `Будет сохранено как ${normalizeRuPhone(phone)}`
            : 'Введите 10 или 11 цифр (только цифры)'}
        </div>
        {fieldErrors.phone && <div className="text-xs text-red-600">{fieldErrors.phone}</div>}

        {mode === 'register' && (
          <input
            className="w-full rounded border p-2"
            placeholder="Имя (необязательно)"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        )}

        <input
          className="w-full rounded border p-2"
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {fieldErrors.password && <div className="text-xs text-red-600">{fieldErrors.password}</div>}

        <button onClick={handleSubmit} className="w-full rounded bg-brand-700 py-2 text-white">
          {mode === 'register' ? 'Создать аккаунт' : 'Войти'}
        </button>

        {errorText && <p className="text-sm text-red-600">{errorText}</p>}
      </div>
    </div>
  );
}
