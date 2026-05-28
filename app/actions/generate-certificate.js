'use server'

import { redirect } from 'next/navigation'
import { randomBytes } from 'crypto'
import fs from 'fs'
import path from 'path'
import { generatePDF } from '@/lib/generate-pdf'
import { saveCertToLog } from '@/lib/audit-log'
import { sendCertificateEmail } from '@/lib/send-email'

function makeCertId() {
  const d = new Date()
  const date = d.toISOString().slice(0, 10).replace(/-/g, '')
  const rand = randomBytes(2).toString('hex').toUpperCase()
  return `CL-${date}-${rand}`
}

const PRODUCT_NAMES = {
  'engineering-certificate': 'Lifting Device Compliance Certificate',
  'generic-sid': 'Generic SiD',
}

export async function generateCertificate(prevState, formData) {
  const raw = {
    certificateType: formData.get('certificateType'),
    swl:             parseFloat(formData.get('swl')),
    length:          parseFloat(formData.get('length')),
    width:           parseFloat(formData.get('width')),
    attachmentPoint: formData.get('attachmentPoint'),
    deviceStyle:     formData.get('deviceStyle'),
    deviceSerial:    formData.get('deviceSerial')?.trim() ?? '',
    customerName:    formData.get('customerName')?.trim() ?? '',
    email:           formData.get('email')?.trim().toLowerCase() ?? '',
  }

  const errors = {}

  if (!raw.customerName || raw.customerName.length < 2) {
    errors.customerName = 'Please enter your full name.'
  }
  if (!raw.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.email)) {
    errors.email = 'Please enter a valid email address.'
  }
  if (isNaN(raw.swl) || raw.swl <= 0) {
    errors.general = 'Device specification data is invalid. Please go back and revalidate.'
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors, values: raw }
  }

  const certId      = makeCertId()
  const productName = PRODUCT_NAMES[raw.certificateType] ?? raw.certificateType
  const issueDate   = new Date().toLocaleDateString('en-AU', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

  // Generate PDF
  let pdfBuffer
  try {
    pdfBuffer = await generatePDF({ certId, productName, ...raw })
  } catch (err) {
    console.error('[generate-certificate] PDF error:', err)
    return {
      success: false,
      errors: { general: 'Certificate generation failed — please try again.' },
      values: raw,
    }
  }

  // Save PDF to disk
  const certDir = path.join(process.cwd(), 'data', 'certificates')
  if (!fs.existsSync(certDir)) fs.mkdirSync(certDir, { recursive: true })
  fs.writeFileSync(path.join(certDir, `${certId}.pdf`), pdfBuffer)

  // Audit log (non-fatal)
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
      issuedAt,
    })
  } catch (err) {
    console.error('[generate-certificate] Audit log error:', err)
  }

  // Email (non-fatal — user can still download)
  try {
    await sendCertificateEmail({
      to: raw.email,
      customerName: raw.customerName,
      certId,
      productName,
      issueDate,
      pdfBuffer,
    })
  } catch (err) {
    console.error('[generate-certificate] Email error:', err)
  }

  redirect(`/certificate/${certId}`)
}
