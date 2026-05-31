import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'ImobIA — Painel',
  description: 'Painel de controle ImobIA',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-6">
          <span className="font-bold text-lg text-blue-600">ImobIA</span>
          <Link href="/conversas" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
            Conversas
          </Link>
          <Link href="/imoveis" className="text-sm text-gray-600 hover:text-blue-600 transition-colors">
            Imóveis
          </Link>
        </nav>
        <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
