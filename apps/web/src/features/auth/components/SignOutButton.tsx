'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { signOut } from '@/lib/api-client';
import { networkError } from '../form-state';
import { FormError } from './FormError';

/** DELETE /api/session, then back to sign-in. */
export function SignOutButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function handleClick() {
    setFailed(false);
    startTransition(async () => {
      try {
        await signOut();
        router.replace('/login');
        router.refresh();
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className="h-12 rounded-control border border-line bg-surface px-6 font-heading font-semibold text-ink transition hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
      >
        {pending ? 'Saindo…' : 'Sair'}
      </button>
      <FormError message={failed ? networkError : null} />
    </div>
  );
}
