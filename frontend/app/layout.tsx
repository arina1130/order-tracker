import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Учет ремонта инструментов',
  description: 'Система управления ремонтом и заказами',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
