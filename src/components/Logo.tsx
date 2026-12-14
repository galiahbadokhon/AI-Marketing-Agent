import Link from "next/link";

/** Tempo logo — the same mark as the presentation. Uses token colours only. */
export function LogoMark() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="var(--purple-500)" />
      <path d="M13 9.5v15.5a4.5 4.5 0 0 0 4.5 4.5H19" fill="none" stroke="var(--on-primary)" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M8.8 15.6h9.4M24.6 24.8v4.4" stroke="var(--on-primary)" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M31 12.5v16.7" stroke="var(--mint-500)" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link className="logo" href={href} aria-label="Tempo">
      <LogoMark />
      <span className="h2">Tempo</span>
    </Link>
  );
}
