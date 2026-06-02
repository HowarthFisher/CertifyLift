'use server'

import { redirect } from 'next/navigation'
import { randomBytes } from 'crypto'
import fs from 'fs'
import path from 'path'
import { generatePDF }    from '@/lib/generate-pdf'
import { generateSidPDF } from '@/lib/generate-sid-pdf'
import { saveCertToLog }  from '@/lib/audit-log'
import { sendCertificateEmail } from '@/lib/send-email'

function makeCertId() {
  const d = new Date()
  const date = d.toISOString().slice(0, 10).replace(/-/g, '')
  const rand = randomBytes(2).toString('hex').toUpperCase()
  return `CL-${date}-${rand}`
}

const PRODUCT_NAMES = {
  'bundle':                   'Certificate + SiD Bundle',
  'engineering-certificate':  'Lifting Device Compliance Certificate',
  'generic-sid':              'Generic SiD',
}

export async function generateCertificate(prevState, formData) {
  const raw = {
    certificateType: formData.get('certificateType'),
    swl:             parseFloat(formData.get('swl')),
    length:          parseFloat(formData.get('length')),
    width:           parseFloat(formData.get('width')),
    attachmentPoint: formData.get('attachmentPoint'),
    deviceStyle:     formData.get('deviceStyle'),
    deviceSerial:    formData.get('deviceSerial')?.trim()       ?? '',
    customerName:    formData.get('customerName')?.trim()       ?? '',
    email:           formData.get('email')?.trim().toLowerCase() ?? '',
    // address of use
    siteName:        formData.get('siteName')?.trim()       ?? '',
    streetAddress:   formData.get('streetAddress')?.trim()  ?? '',
    suburb:          formData.get('suburb')?.trim()         ?? '',
    state:           formData.get('state')                  ?? '',
    postcode:        formData.get('postcode')?.trim()       ?? '',
  }

  const errors = {}
  if (!raw.customerName || raw.customerName.length < 2) errors.customerName = 'Please enter your full name.'
  if (!raw.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.email)) errors.email = 'Please enter a valid email address.'
  if (isNaN(raw.swl) || raw.swl <= 0) errors.general = 'Device specification data is invalid. Please go back and revalidate.'

  if (Object.keys(errors).length > 0) {
    return { success: false, errors, values: raw }
  }

  const certId      = makeCertId()
  const productName = PRODUCT_NAMES[raw.certificateType] ?? raw.certificateType
  const issueDate   = new Date().toLocaleDateString('en-AU', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

  const isBundle  = raw.certificateType === 'bundle'
  const isSidOnly = raw.certificateType === 'generic-sid'

  // ── Generate PDFs ──────────────────────────────────────────────
  let pdfBuffer    = null
  let sidPdfBuffer = null

  const pdfParams = { certId, productName, ...raw }

  if (!isSidOnly) {
    try {
      pdfBuffer = await generatePDF(pdfParams)
    } catch (err) {
      console.error('[generate-certificate] Compliance cert PDF error:', err)
      return { success: false, errors: { general: 'Certificate generation failed — please try again.' }, values: raw }
    }
  }

  if (isBundle || isSidOnly) {
    try {
      sidPdfBuffer = await generateSidPDF(pdfParams)
    } catch (err) {
      console.error('[generate-certificate] SiD PDF error:', err)
      return { success: false, errors: { general: 'SiD document generation failed — please try again.' }, values: raw }
    }
  }

  // For SiD-only, the "main" file is the SiD
  const mainBuffer = pdfBuffer ?? sidPdfBuffer

  // ── Save to disk ───────────────────────────────────────────────
  const certDir = path.join(process.cwd(), 'data', 'certificates')
  if (!fs.existsSync(certDir)) fs.mkdirSync(certDir, { recursive: true })

  if (pdfBuffer)    fs.writeFileSync(path.join(certDir, `${certId}.pdf`),     pdfBuffer)
  if (sidPdfBuffer) fs.writeFileSync(path.join(certDir, `${certId}-sid.pdf`), sidPdfBuffer)

  // ── Audit log (non-fatal) ──────────────────────────────────────
  try {
    saveCertToLog({
      certId,
      customerName:   raw.customerName,
      email:          raw.email,
      swl:            raw.swl,
      length:         raw.length,
      width:          raw.width,
      dimensions:     `${raw.length} x ${raw.width} mm`,
      attachmentType: raw.attachmentPoint,
      style:          raw.deviceStyle,
      deviceSerial:   raw.deviceSerial,
      productType:    raw.certificateType,
      productName,
      issuedAt:       issueDate,
      siteName:       raw.siteName,
      streetAddress:  raw.streetAddress,
      suburb:         raw.suburb,
      state:          raw.state,
      postcode:       raw.postcode,
    })
  } catch (err) {
    console.error('[generate-certificate] Audit log error:', err)
  }

  // ── Email (non-fatal) ──────────────────────────────────────────
  try {
    await sendCertificateEmail({
      to:           raw.email,
      customerName: raw.customerName,
      certId,
      productName,
      issueDate,
      pdfBuffer:    mainBuffer,
      sidPdfBuffer: isBundle ? sidPdfBuffer : undefined,
    })
  } catch (err) {
    console.error('[generate-certificate] Email error:', err)
  }

  redirect(`/certificate/${certId}`)
}
