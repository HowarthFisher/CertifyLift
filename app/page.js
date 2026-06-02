import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";
import TrustBar from "@/components/TrustBar";
import Footer from "@/components/Footer";

const STEPS = [
  { step: "1", label: "Scan QR code", detail: "QR code on your lifting device" },
  { step: "2", label: "Choose type", detail: "Engineering Certificate or SiD" },
  { step: "3", label: "Enter specs", detail: "SWL, dimensions & configuration" },
  { step: "4", label: "Pay & receive", detail: "Instant PDF to your email" },
];

const PRODUCTS = [
  {
    id: "bundle",
    name: "Certificate + SiD Bundle",
    tier: "Best Value Bundle",
    badge: "Most Popular",
    description:
      "The complete compliance package. Includes a fully stamped Engineering Certificate and a Generic Safe in Design document — everything you need for insurance, audits, and site records.",
    price: "$129",
    priceNote: "AUD per bundle",
    features: [
      "Lifting Device Compliance Certificate",
      "Generic Safe in Design (SiD) document",
      "Licensed engineer stamp & signature",
      "SWL calculations & design envelope",
      "Both documents delivered instantly by email",
      "Audit log entry retained for 7 years",
    ],
    cta: "Get Bundle",
    highlighted: true,
  },
  {
    id: "engineering-certificate",
    name: "Engineering Certificate",
    tier: "Full Engineering Sign-Off",
    badge: null,
    description:
      "A fully stamped certificate issued by a licensed structural engineer. Required for insurance, compliance audits, and high-risk lift operations.",
    price: "$99",
    priceNote: "AUD per certificate",
    features: [
      "Licensed engineer stamp & signature",
      "Full compliance documentation",
      "SWL calculations & design envelope",
      "Suitable for insurance & legal records",
      "Delivered as a signed PDF within minutes",
      "Audit log entry retained for 7 years",
    ],
    cta: "Get Engineering Certificate",
    highlighted: false,
  },
  {
    id: "generic-sid",
    name: "Generic SiD",
    tier: "Standard Document",
    badge: null,
    description:
      "A standard Safe in Design document for routine lifting devices. Ideal for internal records, site compliance, and non-critical operations.",
    price: "$55",
    priceNote: "AUD per document",
    features: [
      "Standardised Safe in Design format",
      "Device specification record",
      "Basic compliance documentation",
      "Fast PDF generation & email delivery",
      "Suitable for internal site records",
      "Audit log entry included",
    ],
    cta: "Get Generic SiD",
    highlighted: false,
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-1">
        {/* ── Hero ── */}
        <section className="bg-slate-900 text-white px-6 pt-20 pb-24 md:pt-28 md:pb-32">
          <div className="max-w-4xl mx-auto text-center">
            {/* Trust badge */}
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 border border-blue-500/25 px-4 py-1.5 mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              <span className="text-blue-300 text-xs font-semibold uppercase tracking-widest">
                Licensed Structural Engineer Certified
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6">
              Certified lifting device
              <br />
              <span className="text-blue-400">documents in minutes</span>
            </h1>

            <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-14">
              Scan the QR code on your device, enter your specifications, pay
              securely, and receive a stamped PDF certificate — issued by a
              licensed structural engineer.
            </p>

            {/* How it works steps */}
            <div className="relative max-w-3xl mx-auto">
              {/* Connector line */}
              <div className="absolute top-5 left-[calc(12.5%+18px)] right-[calc(12.5%+18px)] h-px bg-slate-700 hidden md:block" />

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-4">
                {STEPS.map(({ step, label, detail }) => (
                  <div key={step} className="flex flex-col items-center gap-3 relative">
                    <div className="w-10 h-10 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center ring-4 ring-slate-900 z-10 shrink-0">
                      {step}
                    </div>
                    <div className="text-center">
                      <p className="text-white font-semibold text-sm">{label}</p>
                      <p className="text-slate-500 text-xs mt-0.5 leading-snug">{detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Product Cards ── */}
        <section className="px-6 py-16 md:py-20 bg-slate-50">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">
                Certificate Types
              </p>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
                Choose your certificate
              </h2>
              <p className="text-slate-500 max-w-md mx-auto leading-relaxed">
                Select the document type that matches your compliance requirements.
                All documents are delivered instantly as a stamped PDF.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PRODUCTS.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <p className="text-center text-slate-400 text-xs mt-8">
              Not sure which to choose?{" "}
              <a
                href="mailto:support@certifylift.com"
                className="text-blue-600 hover:underline"
              >
                Contact us
              </a>{" "}
              and we&apos;ll guide you.
            </p>
          </div>
        </section>

        <TrustBar />

        {/* ── Compliance note ── */}
        <section className="bg-slate-50 px-6 py-10 border-t border-slate-200">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-slate-400 text-sm leading-relaxed">
              All certificates are validated against a safe engineering envelope
              before issuance. Certificates outside design parameters will not be
              generated. CertifyLift certificates are issued under the professional
              responsibility of a registered structural engineer.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
