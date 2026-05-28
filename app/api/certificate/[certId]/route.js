import fs from 'fs'
import path from 'path'
import { getCertificate } from '@/lib/audit-log'

export async function GET(_req, { params }) {
  const { certId } = await params

  const cert = getCertificate(certId)
  if (!cert) {
    return new Response('Certificate not found', { status: 404 })
  }

  const filePath = path.join(process.cwd(), 'data', 'certificates', `${certId}.pdf`)
  if (!fs.existsSync(filePath)) {
    return new Response('Certificate file not found', { status: 404 })
  }

  const pdf = fs.readFileSync(filePath)

  return new Response(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${certId}.pdf"`,
      'Content-Length': String(pdf.length),
      'Cache-Control': 'no-store',
    },
  })
}
