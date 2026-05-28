import Link from "next/link";
import Logo from "@/components/Logo";

export default function Navbar() {
  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <Logo className="w-7 h-7 text-blue-400 group-hover:text-blue-300 transition-colors" />
          <span className="text-white font-bold text-lg tracking-tight">
            Certify<span className="text-blue-400 group-hover:text-blue-300 transition-colors">Lift</span>
          </span>
        </Link>

        <nav className="flex items-center gap-6 text-sm">
          <span className="hidden sm:flex items-center gap-1.5 text-slate-400">
            <svg className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
            </svg>
            Licensed Engineer Certified
          </span>
          <a
            href="mailto:support@certifylift.com"
            className="text-slate-400 hover:text-white transition-colors"
          >
            Support
          </a>
        </nav>
      </div>
    </header>
  );
}
