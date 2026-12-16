import Link from "next/link";

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center self-start text-sm font-semibold text-muted hover:text-accent"
    >
      ← {children}
    </Link>
  );
}
