import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { SignOutButton } from '@/features/auth/components/SignOutButton';
import { getCurrentUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Início' };

// Private. Provisional home of WEB-03: the real Home (chat, indicators) comes with WEB-05.
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-8 px-4 py-10">
      <p className="font-heading text-2xl font-extrabold tracking-tight text-primary">Carlo</p>
      <Suspense fallback={<p className="text-ink-muted">Carregando…</p>}>
        <Greeting />
      </Suspense>
    </main>
  );
}

// Reads the session at request time, behind the Suspense boundary. A visitor, or a session the
// API no longer accepts, goes to sign-in.
async function Greeting() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  return (
    <section className="flex flex-col gap-6 rounded-card bg-surface p-6 shadow-card sm:p-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Olá, {user.name}!</h1>
        <p className="text-ink-muted">Você entrou como {user.email}.</p>
      </div>
      <p className="text-ink-muted">Em breve: sua garagem e a conversa com o Carlo.</p>
      <SignOutButton />
    </section>
  );
}
