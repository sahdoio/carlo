import Link from 'next/link';
import type { ReactNode } from 'react';

type AuthCardProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: { text: string; linkLabel: string; href: '/login' | '/signup' };
};

/** The frame of the sign-in and sign-up screens: brand, card, link to the other screen. */
export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <main className="flex flex-1 items-start justify-center px-4 py-10 sm:items-center">
      <div className="flex w-full max-w-md flex-col gap-8">
        <header className="flex flex-col gap-1 text-center">
          <p className="font-heading text-2xl font-extrabold tracking-tight text-primary">Carlo</p>
          <p className="text-sm text-ink-muted">Seu assistente automotivo inteligente.</p>
        </header>
        <section className="flex flex-col gap-6 rounded-card bg-surface p-6 shadow-card sm:p-8">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="text-ink-muted">{subtitle}</p>
          </div>
          {children}
        </section>
        <p className="text-center text-sm text-ink-muted">
          {footer.text}{' '}
          <Link
            href={footer.href}
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            {footer.linkLabel}
          </Link>
        </p>
      </div>
    </main>
  );
}
