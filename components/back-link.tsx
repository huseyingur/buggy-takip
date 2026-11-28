import Link from "next/link";

// "Geri" bağlantısı: en az 44px yüksekliğinde (parmakla rahat basılır).
export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-medium text-sky-700 hover:bg-sky-50">
      <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
        <path d="M12 5l-5 5 5 5" />
      </svg>
      {children}
    </Link>
  );
}
