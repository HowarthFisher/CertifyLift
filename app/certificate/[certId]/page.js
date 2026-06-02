import { notFound } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { getCertificate } from '@/lib/audit-log'

export async function generateMetadata({ params }) {
  const { certId } = await params
  return { title: `Certificate ${certId} — CertifyLift` }
}

export default async function CertificatePage({ params }) {
  const { certId } = await params
  const cert = getCertificate(certId)
  if (!cert) notFound()

  const productName =
    cert.product_name ??
    (cert.certificate_type === 'engineering-certificate'
      ? 'Lifting Device Compliance Certificate'
      : 'Generic SiD')

  const issueDate = new Date(cert.created_at).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

  const details = [
    { label: 'Certificate No',      value: cert.cert_id,                      mono: true },
    { label: 'Certificate Type',    value: productName },
    { label: 'Date of Issue',       value: issueDate },
    { label: 'Issued To',           value: cert.customer_name },
    { label: 'Email',               value: cert.email },
    { label: 'Safe Working Load',   value: `${Number(cert.swl).toLocaleString()} kg` },
    { label: 'Length',              value: `${Number(cert.length).toLocaleString()} mm` },
    { label: 'Width',               value: `${Number(cert.width).toLocaleString()} mm` },
    { label: 'Attachment Point',    value: cert.attachment_type },
    { label: 'Device Style',        value: cert.style },
  ]

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-1 bg-slate-50 px-6 py-12 md:py-16">
        <div className="max-w-lg mx-auto">

          {/* Success header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 mb-5">
              <svg className="w-8 h-8 text-emerald-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Certificate Generated</h1>
            <p className="text-slate-500 text-sm leading-relaxed">
              Your <strong className="text-slate-700">{productName}</strong> is ready.
              A copy has been sent to <strong className="text-slate-700">{cert.email}</strong>.
            </p>
          </div>

          {/* Certificate details card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-5">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                Certificate Details
              </p>
            </div>
            <dl className="divide-y divide-slate-100">
              {details.map(({ label, value, mono }) => (
                <div key={label} className="flex justify-between items-center px-6 py-3.5 gap-4">
                  <dt className="text-sm text-slate-500 shrink-0">{label}</dt>
                  <dd
                    className={`text-sm font-semibold text-right truncate ${
                      mono ? 'font-mono text-blue-600' : 'text-slate-900'
                    }`}
                  >
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Download */}
          <a
            href={`/api/certificate/${certId}`}
            className="flex items-center justify-center gap-2.5 w-full py-3.5 px-6 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors shadow-md shadow-blue-200 hover:shadow-lg mb-3"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" />
              <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
            </svg>
            Download Certificate PDF
          </a>

          {cert.certificate_type === 'bundle' && (
            <a
              href={`/api/certificate/${certId}/sid`}
              className="flex items-center justify-center gap-2.5 w-full py-3.5 px-6 rounded-xl bg-slate-800 text-white font-semibold text-sm hover:bg-slate-700 transition-colors shadow-sm mb-3"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" />
                <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
              </svg>
              Download SiD Document PDF
            </a>
          )}

          <div className="text-center mb-8">
            <Link href="/" className="text-sm text-blue-600 hover:underline">
              ← Generate another certificate
            </Link>
          </div>

          {/* Dev mode notice */}
          <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3.5">
            <svg className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
            <p className="text-xs text-amber-700 leading-relaxed">
              <strong>Dev mode:</strong> This certificate was generated without payment and is
              not valid for regulatory or insurance purposes. Stripe integration will be added in Phase 3.
            </p>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}
