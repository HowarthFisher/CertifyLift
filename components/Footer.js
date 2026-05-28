import Link from "next/link";
import Logo from "@/components/Logo";

export default function Footer() {
  return (
    <footer className="bg-slate-900 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <Logo className="w-5 h-5 text-blue-400" />
            <span className="text-white font-bold text-sm tracking-tight">
              Certify<span className="text-blue-400">Lift</span>
            </span>
          </div>

          <p className="text-slate-500 text-xs text-center">
            © {new Date().getFullYear()} CertifyLift. All certificates are issued by a licensed structural engineer.
          </p>

          <div className="flex gap-6 text-xs text-slate-500">
            <Link href="/terms" className="hover:text-slate-300 transition-colors">
              Terms of Service
            </Link>
            <Link href="/privacy" className="hover:text-slate-300 transition-colors">
              Privacy Policy
            </Link>
            <a href="mailto:support@certifylift.com" className="hover:text-slate-300 transition-colors">
              Support
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
