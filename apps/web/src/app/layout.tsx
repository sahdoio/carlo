import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const inter = Inter({ variable: '--font-inter', subsets: ['latin'] });
const jakarta = Plus_Jakarta_Sans({ variable: '--font-plus-jakarta-sans', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: 'Carlo', template: '%s · Carlo' },
  description: 'Seu assistente automotivo inteligente.',
};

export const viewport: Viewport = {
  themeColor: '#0866F5',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${jakarta.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
