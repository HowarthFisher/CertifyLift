import fs from 'fs'
import path from 'path'

const CERT_PATH = path.join(process.cwd(), 'data', 'certificates.json')

// ── File helpers ──────────────────────────────────────────────────────────────

function ensureFile() {
  const dir = path.dirname(CERT_PATH)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  if (!fs.existsSync(CERT_PATH)) fs.writeFileSync(CERT_PATH, '[]', 'utf8')
}

function readAll() {
  ensureFile()
  try {
    return JSON.parse(fs.readFileSync(CERT_PATH, 'utf8'))
  } catch {
    return []
  }
}

function writeAll(entries) {
  ensureFile()
  fs.writeFileSync(CERT_PATH, JSON.stringify(entries, null, 2), 'utf8')
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Appends a new certificate record to data/certificates.json.
 * Automatically assigns the next record_no and sets status = 'active'.
 *
 * All snake_case fields on the record are kept compatible with
 * the certificate success page (cert.cert_id, cert.customer_name, etc.).
 */
export function saveCertToLog({
  certId,
  customerName,
  email,
  swl,
  length,
  width,
  dimensions,
  attachmentType,
  style,
  deviceSerial,
  productType,
  productName,
  issuedAt,
  // address of use
  siteName,
  streetAddress,
  suburb,
  state,
  postcode,
}) {
  const entries = readAll()
  const recordNo = entries.length + 1

  entries.push({
    // ── identity ───────────────────────────────
    record_no:        recordNo,
    cert_id:          certId,
    status:           'active',

    // ── customer ──────────────────────────────
    customer_name:    customerName,
    email,

    // ── product ───────────────────────────────
    certificate_type: productType,
    product_name:     productName ?? productType,

    // ── device ────────────────────────────────
    swl,
    length:           length ?? null,
    width:            width ?? null,
    dimensions:       dimensions ?? (length != null && width != null ? `${length} x ${width} mm` : null),
    attachment_type:  attachmentType,
    style,
    device_serial:    deviceSerial ?? '',

    // ── address of use ─────────────────────────
    site_name:        siteName      ?? '',
    street_address:   streetAddress ?? '',
    suburb:           suburb        ?? '',
    state:            state         ?? '',
    postcode:         postcode      ?? '',

    // ── timestamps ────────────────────────────
    created_at:       new Date().toISOString(),
    issued_at:        issuedAt ?? null,
    revoked_at:       null,
  })

  writeAll(entries)
}

/**
 * Returns a single certificate by cert_id, or null if not found.
 * Used by the certificate success page and PDF download route.
 */
export function getCertificate(certId) {
  return readAll().find((e) => e.cert_id === certId) ?? null
}

/**
 * Returns all certificates, newest first.
 * Used by the admin dashboard.
 */
export function getAllCerts() {
  return readAll().slice().reverse()
}

/**
 * Sets a certificate's status to 'revoked'.
 * Returns true if found and updated, false otherwise.
 */
export function revokeCert(certId) {
  const entries = readAll()
  const idx = entries.findIndex((e) => e.cert_id === certId)
  if (idx === -1) return false
  entries[idx].status     = 'revoked'
  entries[idx].revoked_at = new Date().toISOString()
  writeAll(entries)
  return true
}
