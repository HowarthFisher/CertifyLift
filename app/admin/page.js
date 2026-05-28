import { cookies } from 'next/headers'
import { getAllCerts } from '@/lib/audit-log'
import { loginAdmin, logoutAdmin, revokeAdminCert } from './actions'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Admin — CertifyLift',
  robots: 'noindex, nofollow',
}

// ── Login page ────────────────────────────────────────────────────────────────

function LoginPage({ hasError }) {
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm w-full max-w-sm p-8">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">
            CertifyLift
          </p>
          <h1 className="text-xl font-bold text-slate-900">Admin Access</h1>
          <p className="text-sm text-slate-500 mt-1">Certificate management dashboard</p>
        </div>

        {hasError && (
          <div className="mb-4 flex items-center gap-2.5 rounded-lg bg-red-50 border border-red-200 px-4 py-3">
            <svg className="w-4 h-4 text-red-500 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-red-700">Incorrect password. Please try again.</p>
          </div>
        )}

        <form action={loginAdmin} className="space-y-4">
          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoFocus
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Enter admin password"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-lg bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors"
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  )
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const isActive = status === 'active'
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        isActive
          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
          : 'bg-red-50 text-red-700 ring-1 ring-red-200'
      }`}
    >
      {status}
    </span>
  )
}

function Dashboard({ certs }) {
  const total   = certs.length
  const active  = certs.filter((c) => c.status === 'active').length
  const revoked = total - active

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-screen-xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">CertifyLift</p>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">Certificate Admin</h1>
          </div>
          <form action={logoutAdmin}>
            <button
              type="submit"
              className="text-sm text-slate-500 hover:text-slate-900 transition-colors px-3 py-1.5 rounded-lg hover:bg-slate-100"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-6 py-8 space-y-6">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">
              Total Issued
            </p>
            <p className="text-3xl font-extrabold text-slate-900">{total}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">
              Active
            </p>
            <p className="text-3xl font-extrabold text-emerald-600">{active}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">
              Revoked
            </p>
            <p className="text-3xl font-extrabold text-red-600">{revoked}</p>
          </div>
        </div>

        {/* Table */}
        {total === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 px-6 py-16 text-center">
            <p className="text-slate-400 text-sm">No certificates have been issued yet.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-widest text-slate-400 whitespace-nowrap">
                      #
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-widest text-slate-400 whitespace-nowrap">
                      Cert ID
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-widest text-slate-400 whitespace-nowrap">
                      Customer
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-widest text-slate-400 whitespace-nowrap">
                      Email
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-widest text-slate-400 whitespace-nowrap">
                      Product Type
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-widest text-slate-400 whitespace-nowrap">
                      SWL
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-widest text-slate-400 whitespace-nowrap">
                      Date Issued
                    </th>
                    <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-widest text-slate-400 whitespace-nowrap">
                      Status
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-widest text-slate-400 whitespace-nowrap">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {certs.map((cert) => (
                    <tr
                      key={cert.cert_id}
                      className={`transition-colors hover:bg-slate-50 ${
                        cert.status === 'revoked' ? 'opacity-60' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5 text-slate-400 tabular-nums text-xs">
                        {cert.record_no ?? '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <a
                          href={`/certificate/${cert.cert_id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-xs font-semibold text-blue-600 hover:underline"
                        >
                          {cert.cert_id}
                        </a>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-900 whitespace-nowrap">
                        {cert.customer_name}
                      </td>
                      <td className="px-4 py-3.5 text-slate-500">
                        {cert.email}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 max-w-[180px] truncate">
                        {cert.product_name ?? cert.certificate_type}
                      </td>
                      <td className="px-4 py-3.5 text-slate-900 text-right tabular-nums whitespace-nowrap">
                        {Number(cert.swl).toLocaleString()} kg
                      </td>
                      <td className="px-4 py-3.5 text-slate-500 text-xs whitespace-nowrap">
                        {new Date(cert.created_at).toLocaleDateString('en-AU', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <StatusBadge status={cert.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {cert.status === 'active' ? (
                          <form action={revokeAdminCert}>
                            <input type="hidden" name="certId" value={cert.cert_id} />
                            <button
                              type="submit"
                              className="text-xs font-semibold text-red-600 hover:text-red-800 transition-colors px-2 py-1 rounded hover:bg-red-50"
                            >
                              Revoke
                            </button>
                          </form>
                        ) : (
                          <span className="text-xs text-slate-300 px-2 py-1">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

// ── Page entry ────────────────────────────────────────────────────────────────

export default async function AdminPage({ searchParams }) {
  const { error } = await searchParams

  const cookieStore = await cookies()
  const isAuthed =
    !!process.env.ADMIN_PASSWORD &&
    cookieStore.get('admin_auth')?.value === process.env.ADMIN_PASSWORD

  if (!isAuthed) {
    return <LoginPage hasError={!!error} />
  }

  const certs = getAllCerts()
  return <Dashboard certs={certs} />
}
