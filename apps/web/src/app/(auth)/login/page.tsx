import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuthCard } from '@/features/auth/components/AuthCard';
import { RedirectIfSignedIn } from '@/features/auth/components/RedirectIfSignedIn';
import { SignInForm } from '@/features/auth/components/SignInForm';

export const metadata: Metadata = { title: 'Entrar' };

export default function LoginPage() {
  return (
    <AuthCard
      title="Entrar"
      subtitle="Que bom te ver de novo."
      footer={{ text: 'Ainda não tem conta?', linkLabel: 'Criar conta', href: '/signup' }}
    >
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
      <SignInForm />
    </AuthCard>
  );
}
