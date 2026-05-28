import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import fs from 'fs'
import path from 'path'

const BLACK = rgb(0, 0, 0)
const GREY  = rgb(0.82, 0.82, 0.82)
const WHITE = rgb(1, 1, 1)
const RED   = rgb(0.72, 0.11, 0.11)

const W = 595.28, H = 841.89
const ML = 58, MR = 55
const CW = W - ML - MR   // ≈ 482pt

export async function generatePDF({
  certId, certificateType, productName,
  swl, length, width, attachmentPoint, deviceStyle,
  deviceSerial,
  customerName, email,
  siteName, streetAddress, suburb, state, postcode,
}) {
  // ── Engineer details from env ──────────────────────────────────
  const engName       = process.env.ENGINEER_NAME             || 'Your Name'
  const engEmail      = process.env.ENGINEER_EMAIL            || 'support@certifylift.com'
  const engAddrLine1  = process.env.ENGINEER_ADDRESS_LINE1    || 'Your Street Address'
  const engSuburb     = process.env.ENGINEER_ADDRESS_SUBURB   || 'Your Suburb'
  const engState      = process.env.ENGINEER_STATE            || 'TAS'
  const engPostcode   = process.env.ENGINEER_POSTCODE         || '7000'
  const engAccredNo   = process.env.ENGINEER_ACCREDITATION_NO || 'Your Accreditation No'
  const engSpeciality = process.env.ENGINEER_SPECIALITY       || 'Civil and Structural Engineer'

  const pdfDoc = await PDFDocument.create()
  pdfDoc.setTitle('Lifting Device Compliance Certificate')
  pdfDoc.setAuthor(engName)
  pdfDoc.setCreationDate(new Date())

  const page = pdfDoc.addPage([W, H])
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
  const reg  = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const obl  = await pdfDoc.embedFont(StandardFonts.HelveticaOblique)

  // ── Stamp image (signature) ────────────────────────────────────
  let stamp = null, stampDims = null
  try {
    const bytes = fs.readFileSync(path.join(process.cwd(), 'public', 'engineer-stamp.png'))
    stamp = await pdfDoc.embedPng(bytes)
    const raw = stamp.scale(1)
    const tw = 80
    stampDims = { width: tw, height: raw.height * (tw / raw.width) }
  } catch { /* skip if missing */ }

  const issueDate = new Date().toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

  // ── Helpers ────────────────────────────────────────────────────
  const p = page
  const S   = 9    // body font size
  const RH  = 14   // standard row height
  const HDR = 12   // section header height

  function t(text, x, y, font = reg, size = S, color = BLACK) {
    p.drawText(String(text ?? ''), { x, y, size, font, color })
  }
  function bx(x, y, w, h, fillColor = WHITE, lw = 0.5) {
    p.drawRectangle({ x, y, width: w, height: h, color: fillColor, borderColor: BLACK, borderWidth: lw })
  }
  function hl(x1, y, x2, lw = 0.5) {
    p.drawLine({ start: { x: x1, y }, end: { x: x2, y }, thickness: lw, color: BLACK })
  }
  function vl(x, y1, y2, lw = 0.5) {
    p.drawLine({ start: { x, y: y1 }, end: { x, y: y2 }, thickness: lw, color: BLACK })
  }
  function tw(text, x, y, maxW, font = reg, size = S, lh = 11, color = BLACK) {
    const words = String(text ?? '').split(' ')
    let line = '', cy = y
    for (const word of words) {
      const test = line ? `${line} ${word}` : word
      if (font.widthOfTextAtSize(test, size) > maxW && line) {
        p.drawText(line, { x, y: cy, size, font, color })
        cy -= lh; line = word
      } else line = test
    }
    if (line) { p.drawText(line, { x, y: cy, size, font, color }); cy -= lh }
    return cy
  }
  function wrapLines(text, font, size, maxW) {
    const words = String(text ?? '').split(' ')
    let line = '', count = 0
    for (const word of words) {
      const test = line ? `${line} ${word}` : word
      if (font.widthOfTextAtSize(test, size) > maxW && line) {
        count++; line = word
      } else line = test
    }
    return line ? count + 1 : count
  }

  // ── Column layout ──────────────────────────────────────────────
  const LX    = ML
  const C1    = 86
  const C2    = 231
  const C3    = CW - C1 - C2
  const LEFT_W = C1 + C2

  let cy = H - 18

  // ── Title ──────────────────────────────────────────────────────
  hl(LX, cy, LX + CW, 2.5)
  cy -= 2

  const TR  = 22
  const HFW = 85

  t('LIFTING DEVICE COMPLIANCE CERTIFICATE', LX + 2, cy - TR + 7, bold, 12)
  bx(LX + CW - HFW, cy - TR, HFW, TR, GREY)
  t('CertifyLift', LX + CW - HFW + 4, cy - TR + 7, bold, 8)

  cy -= TR
  hl(LX, cy, LX + CW, 2.5)
  cy -= 6

  // ── "To:" recipient ────────────────────────────────────────────
  const toStr = 'To:'
  t(toStr, LX + C1 - reg.widthOfTextAtSize(toStr, S) - 3, cy - RH + 4, reg, S)
  bx(LX + C1, cy - RH, C2, RH)
  t(customerName, LX + C1 + 3, cy - RH + 4, bold, S)
  vl(LX + LEFT_W, cy, cy - RH)
  t('Owner / Agent', LX + LEFT_W + 4, cy - RH + 4, obl, 8)
  cy -= RH

  bx(LX + C1, cy - RH, C2, RH)
  t(email, LX + C1 + 3, cy - RH + 4, reg, 7.5)
  vl(LX + LEFT_W, cy, cy - RH)
  t('Email address', LX + LEFT_W + 4, cy - RH + 4, obl, 8)
  cy -= RH
  cy -= 5

  // ── Certifier details ──────────────────────────────────────────
  bx(LX, cy - HDR, LEFT_W, HDR)
  t('Certifier details:', LX + 3, cy - HDR + 3, bold, S)
  bx(LX + LEFT_W, cy - HDR, C3, HDR, GREY)
  cy -= HDR
  const certDataTopY = cy

  t('From:', LX + 3, cy - RH + 4, reg, S)
  bx(LX + C1, cy - RH, LEFT_W - C1, RH)
  t(engName, LX + C1 + 3, cy - RH + 4, bold, S)
  cy -= RH

  bx(LX + C1, cy - RH, LEFT_W - C1, RH)
  t(engAddrLine1, LX + C1 + 3, cy - RH + 4, reg, S)
  cy -= RH

  const sbW = 148, gW = 10, pcW = LEFT_W - C1 - sbW - gW
  bx(LX + C1, cy - RH, sbW, RH)
  t(`${engSuburb}  ${engState}`, LX + C1 + 3, cy - RH + 4, reg, S)
  bx(LX + C1 + sbW + gW, cy - RH, pcW, RH)
  t(engPostcode, LX + C1 + sbW + gW + 3, cy - RH + 4, reg, S)
  cy -= RH

  const aLW = C1, aVW = 125, eLW = 88, eVW = CW - aLW - aVW - eLW
  t('Accreditation No:', LX + 3, cy - RH + 4, reg, S)
  bx(LX + aLW, cy - RH, aVW, RH)
  t(engAccredNo, LX + aLW + 3, cy - RH + 4, reg, S)
  t('Email address:', LX + aLW + aVW + 3, cy - RH + 4, reg, 8)
  bx(LX + aLW + aVW + eLW, cy - RH, eVW, RH)
  t(engEmail, LX + aLW + aVW + eLW + 3, cy - RH + 4, reg, S)
  cy -= RH

  const spVW = CW - C1
  t('Speciality area of', LX + 3, cy - RH + 4, reg, S)
  bx(LX + C1, cy - RH, spVW, RH)
  t(engSpeciality, LX + C1 + 3, cy - RH + 4, reg, S)
  cy -= RH
  t('Expertise:', LX + 3, cy - RH + 4, reg, S)
  bx(LX + C1, cy - RH, spVW, RH)
  cy -= RH

  cy -= 5

  // ── Details of work ────────────────────────────────────────────
  bx(LX, cy - HDR, LEFT_W, HDR)
  t('Details of work:', LX + 3, cy - HDR + 3, bold, S)
  bx(LX + LEFT_W, cy - HDR, C3, HDR, GREY)
  cy -= HDR

  // address — 3 rows
  const addrSuburb = suburb || ''
  const addrState  = state  || ''
  const addrPc     = postcode || ''

  t('Address:', LX + 3, cy - RH + 4, reg, S)
  bx(LX + C1, cy - RH, C2, RH)
  t(siteName || '', LX + C1 + 3, cy - RH + 4, reg, 8)
  vl(LX + LEFT_W, cy, cy - RH)
  cy -= RH

  bx(LX + C1, cy - RH, C2, RH)
  t(streetAddress || '', LX + C1 + 3, cy - RH + 4, reg, 8)
  vl(LX + LEFT_W, cy, cy - RH)
  cy -= RH

  bx(LX + C1, cy - RH, C2, RH)
  t(`${addrSuburb}  ${addrState}  ${addrPc}`, LX + C1 + 3, cy - RH + 4, reg, 8)
  vl(LX + LEFT_W, cy, cy - RH)
  cy -= RH

  // device spec rows
  const dRightX  = LX + LEFT_W
  const serialVal = deviceSerial?.trim() || 'As marked on device'
  const rows = [
    ['Device type:',        deviceStyle,                                                                          '(description of the'],
    ['Safe Working Load:',  `${Number(swl).toLocaleString()} kg`,                                                 'work or part work'],
    ['Overall length:',     `${Number(length).toLocaleString()} mm  x  ${Number(width).toLocaleString()} mm`,    'being certified)'],
    ['Attachment point:',   attachmentPoint,                                                                      ''],
    ['Device serial / ID:', serialVal,                                                                            ''],
  ]

  for (const [lbl, val, note] of rows) {
    if (lbl) t(lbl, LX + 3, cy - RH + 4, reg, S)
    bx(LX + C1, cy - RH, C2, RH)
    t(val, LX + C1 + 3, cy - RH + 4, reg, 8)
    vl(dRightX, cy, cy - RH)
    if (note) t(note, dRightX + 3, cy - RH + 4, obl, 7.5)
    cy -= RH
  }
  cy -= 5

  // ── Certificate details ────────────────────────────────────────
  bx(LX, cy - HDR, LEFT_W, HDR)
  t('Certificate details:', LX + 3, cy - HDR + 3, bold, S)
  bx(LX + LEFT_W, cy - HDR, C3, HDR, GREY)
  cy -= HDR

  const CTH = 15
  t('Certificate type:', LX + 3, cy - CTH + 4, reg, S)
  bx(LX + C1, cy - CTH, C2, CTH)
  t('Lifting device - in-service compliance assessment', LX + C1 + 3, cy - CTH + 4, reg, S)
  cy -= CTH
  cy -= 4

  t('In issuing this certificate the following matters are relevant -', LX, cy - 11, reg, S)
  cy -= 14

  // ── Documents / Calculations ───────────────────────────────────
  const dLW = 100
  const dVW = CW - dLW

  t('Documents:', LX + 2, cy - RH + 4, reg, S)
  bx(LX + dLW, cy - RH, dVW, RH)
  t('Device identification label and markings', LX + dLW + 3, cy - RH + 4, reg, S)
  cy -= RH

  t('Basis of certification:', LX + 2, cy - RH + 4, reg, S)
  bx(LX + dLW, cy - RH, dVW, RH)
  t('Visual inspection and assessment against applicable Australian Standards', LX + dLW + 3, cy - RH + 4, reg, 7.5)
  cy -= RH
  cy -= 4

  // ── Certification Notes box ────────────────────────────────────
  const NFS = 8
  const NLH = 11
  const NPD = 4
  const NW  = CW - NPD * 2

  const certNotes = 'This certificate has been issued in accordance with applicable Australian Standards including AS 4991 (Lifting devices), relevant WHS Regulations, and the engineer\'s professional assessment. The device must be marked with its SWL and this certificate must be retained by the owner for the life of the device.'
  const sub1 = 'The lifting device described in this certificate has been assessed by the certifying engineer and is considered suitable for use at the stated Safe Working Load (SWL) under the following conditions:'
  const sub2 = 'The device must be used in accordance with the manufacturer\'s instructions and relevant Australian Standards. The SWL stated on this certificate must not be exceeded under any circumstances.'
  const sub3 = 'This certificate is issued on the basis that the device was presented in a serviceable condition at the time of assessment. This certificate becomes invalid if the device is altered, repaired, or modified in any way after the date of issue.'
  const sub4 = 'The device must be removed from service and re-inspected if it shows signs of visible damage, deformation, corrosion, or wear. Periodic inspection by a competent person is required in accordance with AS 4991 and relevant WHS regulations.'
  const sub5 = 'This certificate does not authorise the use of the device in applications involving people, personnel platforms, or any application prohibited by Australian Standards or WHS legislation.'
  const excl = 'This certificate is valid only for the device and configuration described above. It does not cover any other device, configuration, or application. The certifying engineer accepts no liability for incorrect information provided by the purchaser, misuse of the device, or use of the device outside the conditions stated in this certificate. Any modification to the device after the date of issue will render this certificate invalid. It is the responsibility of the owner/operator to ensure the device is inspected at regular intervals by a competent person.'

  let notesH = NPD * 2
  notesH += NLH + 3
  notesH += wrapLines(certNotes, reg, NFS, NW) * NLH + 6
  notesH += NLH + 3
  notesH += wrapLines(sub1, reg, NFS, NW) * NLH + 4
  notesH += wrapLines(sub2, reg, NFS, NW) * NLH + 4
  notesH += wrapLines(sub3, reg, NFS, NW) * NLH + 4
  notesH += wrapLines(sub4, reg, NFS, NW) * NLH + 4
  notesH += wrapLines(sub5, reg, NFS, NW) * NLH + 6
  notesH += NLH + 3
  notesH += wrapLines(excl, reg, NFS, NW) * NLH

  bx(LX, cy - notesH, CW, notesH)

  let ny = cy - NPD - NLH
  t('Certification Notes:', LX + NPD, ny, reg, NFS)
  hl(LX + NPD, ny - 1, LX + NPD + reg.widthOfTextAtSize('Certification Notes:', NFS), 0.4)
  ny -= NLH + 3

  ny = tw(certNotes, LX + NPD, ny, NW, reg, NFS, NLH)
  ny -= 6

  t('Substance of Certificate:', LX + NPD, ny, reg, NFS)
  hl(LX + NPD, ny - 1, LX + NPD + reg.widthOfTextAtSize('Substance of Certificate:', NFS), 0.4)
  ny -= NLH + 3

  ny = tw(sub1, LX + NPD, ny, NW, reg, NFS, NLH)
  ny -= 4
  ny = tw(sub2, LX + NPD, ny, NW, reg, NFS, NLH)
  ny -= 4
  ny = tw(sub3, LX + NPD, ny, NW, reg, NFS, NLH)
  ny -= 4
  ny = tw(sub4, LX + NPD, ny, NW, reg, NFS, NLH)
  ny -= 4
  ny = tw(sub5, LX + NPD, ny, NW, reg, NFS, NLH)
  ny -= 6

  t('Exclusion and limitations for this Certificate:', LX + NPD, ny, reg, NFS)
  hl(LX + NPD, ny - 1, LX + NPD + reg.widthOfTextAtSize('Exclusion and limitations for this Certificate:', NFS), 0.4)
  ny -= NLH + 3
  tw(excl, LX + NPD, ny, NW, reg, NFS, NLH)

  cy -= notesH + 5

  // ── "I certify..." ─────────────────────────────────────────────
  t('I certify the matters described in this certificate.', LX, cy - 11, bold, S)
  cy -= 16

  // ── Signed / Date / Certificate No ────────────────────────────
  const sigH = (stamp && stampDims) ? stampDims.height + 4 : 0
  cy -= sigH

  if (stamp && stampDims) {
    p.drawImage(stamp, {
      x: LX + 46,
      y: cy,
      width:  stampDims.width,
      height: stampDims.height,
    })
  }

  t('Signed:', LX, cy - 10, obl, 8)
  hl(LX + 44, cy - 11, LX + 190, 0.4)
  t(`Date: ${issueDate}`, LX + 200, cy - 10, obl, 8)
  t('Certificate No', LX + 370, cy - 10, obl, 8)
  cy -= 16

  // ── Bottom table ───────────────────────────────────────────────
  cy -= 4
  const BH = 20
  const bc = [50, 195, 120, CW - 50 - 195 - 120]

  t('Certifier:', LX + 2, cy - BH + 12, reg, S)
  t('(name / accreditation)', LX + 2, cy - BH + 3, reg, 6)

  bx(LX + bc[0], cy - BH, bc[1], BH)
  t(`${engName}  /  ${engAccredNo}`, LX + bc[0] + 3, cy - BH + 6, bold, S)

  bx(LX + bc[0] + bc[1], cy - BH, bc[2], BH)
  t('Date:', LX + bc[0] + bc[1] + 3, cy - BH + 12, reg, 8)
  t(issueDate, LX + bc[0] + bc[1] + 3, cy - BH + 3, bold, 7.5)

  bx(LX + bc[0] + bc[1] + bc[2], cy - BH, bc[3], BH)
  t('Certificate No:', LX + bc[0] + bc[1] + bc[2] + 3, cy - BH + 12, reg, 8)
  t(certId, LX + bc[0] + bc[1] + bc[2] + 3, cy - BH + 3, bold, 8)

  cy -= BH + 6

  // ── DEV MODE notice ────────────────────────────────────────────
  const devMsg = 'DEV MODE - This certificate was generated without payment and is not valid for regulatory, legal, or insurance purposes.'
  tw(devMsg, LX, cy - 10, CW, bold, 8, 11, RED)

  return Buffer.from(await pdfDoc.save())
}
