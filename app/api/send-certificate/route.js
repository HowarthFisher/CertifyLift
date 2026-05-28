import { NextResponse } from 'next/server'
import { sendCertificateEmail } from '@/lib/send-email'

/**
 * POST /api/send-certificate
 *
 * Sends a generated certificate PDF to a customer via email.
 * Intended for use by external callers (e.g. Stripe webhook after payment).
 * Internal server actions should call sendCertificateEmail() directly.
 *
 * Body (JSON):
 *   to           {string} Recipient email address
 *   customerName {string} Customer full name
 *   certId       {string} Certificate ID
 *   productName  {string} Certificate type label
 *   issueDate    {string} Formatted issue date
 *   pdfBase64    {string} PDF file encoded as base64
 */
export async function POST(request) {
  let body
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { to, customerName, certId, productName, issueDate, pdfBase64 } = body

  if (!to || !certId || !pdfBase64) {
    return NextResponse.json(
      { error: 'Missing required fields: to, certId, pdfBase64' },
      { status: 400 }
    )
  }

  let pdfBuffer
  try {
    pdfBuffer = Buffer.from(pdfBase64, 'base64')
  } catch {
    return NextResponse.json({ error: 'pdfBase64 is not valid base64' }, { status: 400 })
  }

  try {
    await sendCertificateEmail({ to, customerName, certId, productName, issueDate, pdfBuffer })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[POST /api/send-certificate] Resend error:', err)
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
  }
}
