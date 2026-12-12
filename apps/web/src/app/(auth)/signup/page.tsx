import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuthCard } from '@/features/auth/components/AuthCard';
import { RedirectIfSignedIn } from '@/features/auth/components/RedirectIfSignedIn';
import { SignUpForm } from '@/features/auth/components/SignUpForm';

export const metadata: Metadata = { title: 'Criar conta' };

export default function SignUpPage() {
  return (
    <AuthCard
      title="Criar conta"
      subtitle="Toda a história do seu carro, a uma conversa de distância."
      footer={{ text: 'Já tem conta?', linkLabel: 'Entrar', href: '/login' }}
    >
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
      <SignUpForm />
    </AuthCard>
  );
}
