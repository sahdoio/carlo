type SubmitButtonProps = {
  busy: boolean;
  label: string;
  busyLabel: string;
};

export function SubmitButton({ busy, label, busyLabel }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="h-12 rounded-control bg-primary px-6 font-heading text-base font-semibold text-surface transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
    >
      {busy ? busyLabel : label}
    </button>
  );
}
