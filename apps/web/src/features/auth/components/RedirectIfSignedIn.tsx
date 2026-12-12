import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';

/** Sends a signed-in person from the sign-in and sign-up screens to the home screen. */
export async function RedirectIfSignedIn() {
  if (await getCurrentUser()) redirect('/');
  return null;
}
