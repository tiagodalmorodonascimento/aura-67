import type { Metadata } from 'next';
import './globals.css';
import './polish.css';
import './candle-light.css';
import './postit-mechanics.css';
import './unificado.css';


export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: 'Nexo — Sua vida em movimento',
  description: 'Tarefas, agenda, notas e um assistente pessoal em um só lugar.',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title: 'Nexo — Sua vida em movimento',
    description: 'Tarefas, agenda, notas e um assistente pessoal em um só lugar.',
    images: ['/og.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nexo — Sua vida em movimento',
    description: 'Tarefas, agenda, notas e um assistente pessoal em um só lugar.',
    images: ['/og.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        className="antialiased"
      >
        {children}
      </body>
    </html>
  );
}
