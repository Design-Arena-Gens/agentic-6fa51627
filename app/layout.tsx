import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'JurisAgent BR',
  description: 'Pesquisa de jurisprud?ncia, temas e decis?es vinculantes nos tribunais brasileiros',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen">
        {children}
      </body>
    </html>
  );
}
