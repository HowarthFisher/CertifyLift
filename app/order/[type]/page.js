import { notFound } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import OrderForm from '@/components/OrderForm'

const PRODUCTS = {
  'bundle': {
    name: 'Certificate + SiD Bundle',
    price: '$129 AUD',
    description: 'The complete compliance package — Engineering Certificate plus Generic SiD document, both stamped and issued by a licensed structural engineer.',
    highlighted: true,
    tier: 'Best Value Bundle',
  },
  'engineering-certificate': {
    name: 'Engineering Certificate',
    price: '$99 AUD',
    description: 'Full engineering sign-off. Stamped and signed by a licensed structural engineer.',
    highlighted: false,
    tier: 'Full Engineering Sign-Off',
  },
  'generic-sid': {
    name: 'Generic SiD',
    price: '$55 AUD',
    description: 'Standard Safe in Design document for routine lifting device compliance.',
    highlighted: false,
    tier: 'Standard Document',
  },
};

export async function generateMetadata({ params }) {
  const { type } = await params;
  const product = PRODUCTS[type];
  if (!product) return {};
  return {
    title: `Order ${product.name} — CertifyLift`,
    description: product.description,
  };
}

export default async function OrderPage({ params }) {
  const { type } = await params;
  const product = PRODUCTS[type];
  if (!product) notFound();

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-1 bg-slate-50 px-6 py-12 md:py-16">
        <div className="max-w-lg mx-auto">

          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-slate-400 mb-8">
            <Link href="/" className="hover:text-slate-600 transition-colors">Home</Link>
            <span>/</span>
            <span className="text-slate-600">{product.name}</span>
          </nav>

          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-2 h-2 rounded-full ${product.highlighted ? 'bg-blue-500' : 'bg-slate-400'}`} />
              <span className={`text-xs font-semibold uppercase tracking-widest ${product.highlighted ? 'text-blue-600' : 'text-slate-400'}`}>
                {product.tier}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">{product.name}</h1>
            <p className="text-slate-500 text-sm leading-relaxed">{product.description}</p>
          </div>

          {/* Form card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
            <div className="mb-6 pb-6 border-b border-slate-100">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">
                Step 1 of 2 — Device Specifications
              </p>
              <p className="text-slate-600 text-sm">
                Enter your lifting device specifications. All values are validated against the
                licensed engineer&apos;s safe design envelope before payment is taken.
              </p>
            </div>

            <OrderForm
              certificateType={type}
              productName={product.name}
              price={product.price}
            />
          </div>

          {/* Assurance footnote */}
          <div className="mt-6 flex items-start gap-2.5 text-xs text-slate-400">
            <svg className="w-4 h-4 mt-0.5 shrink-0 text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <p>
              Certificates outside the safe engineering envelope will not be issued. This protects
              both you and the people working with the equipment.
            </p>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
