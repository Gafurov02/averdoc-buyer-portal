import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AverDoc — кабинет покупателя',
  description: 'Статус заявки, подобранные товары и документы в одном месте.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}
