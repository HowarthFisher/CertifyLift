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
}) {
  const pdfDoc = await PDFDocument.create()
  pdfDoc.setTitle('Engineering Certificate')
  pdfDoc.setAuthor('David Fisher — Howarth Fisher')
  pdfDoc.setCreationDate(new Date())

  const page = pdfDoc.addPage([W, H])
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
  const reg  = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const obl  = await pdfDoc.embedFont(StandardFonts.HelveticaOblique)

  // ── Images ────────────────────────────────────────────────────────
  let hfLogo = null, hfLogoDims = null
  try {
    const bytes = fs.readFileSync(path.join(process.cwd(), 'public', 'hf-logo.png'))
    hfLogo = await pdfDoc.embedPng(bytes)
    const raw = hfLogo.scale(1)
    const th = 26
    hfLogoDims = { width: raw.width * (th / raw.height), height: th }
  } catch { /* skip if missing */ }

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

  // ── Helpers ───────────────────────────────────────────────────────
  const p = page
  const S  = 9    // body font size
  const RH = 14   // standard row height
  const HDR = 12  // section header height

  function t(text, x, y, font = reg, size = S, color = BLACK) {
    p.drawText(text, { x, y, size, font, color })
  }

  // bordered box with optional fill
  function bx(x, y, w, h, fillColor = WHITE, lw = 0.5) {
    p.drawRectangle({ x, y, width: w, height: h, color: fillColor, borderColor: BLACK, borderWidth: lw })
  }

  function hl(x1, y, x2, lw = 0.5) {
    p.drawLine({ start: { x: x1, y }, end: { x: x2, y }, thickness: lw, color: BLACK })
  }
  function vl(x, y1, y2, lw = 0.5) {
    p.drawLine({ start: { x, y: y1 }, end: { x, y: y2 }, thickness: lw, color: BLACK })
  }

  // word-wrap draw, returns new y after last line
  function tw(text, x, y, maxW, font = reg, size = S, lh = 11, color = BLACK) {
    const words = text.split(' ')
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

  // count wrap lines for pre-sizing
  function wrapLines(text, font, size, maxW) {
    const words = text.split(' ')
    let line = '', count = 0
    for (const word of words) {
      const test = line ? `${line} ${word}` : word
      if (font.widthOfTextAtSize(test, size) > maxW && line) {
        count++; line = word
      } else line = test
    }
    return line ? count + 1 : count
  }

  // ── Column layout (proportional from DOCX DXA) ───────────────────
  const LX = ML
  const C1  = 86   // label col  (~1736/9640 × CW)
  const C2  = 231  // value col  (~4644/9640 × CW)
  const C3  = CW - C1 - C2   // right col ≈ 165pt
  const LEFT_W = C1 + C2     // left portion width ≈ 317pt

  let cy = H - 18  // current y, working top-to-bottom

  // ── Title section ─────────────────────────────────────────────────
  hl(LX, cy, LX + CW, 2.5)
  cy -= 2

  const TR  = 22
  const HFW = 85   // grey "Howarth Fisher" box width

  // left: title text
  t('LIFTING DEVICE COMPLIANCE CERTIFICATE', LX + 2, cy - TR + 7, bold, 12)

  // right: grey box — always show text label
  bx(LX + CW - HFW, cy - TR, HFW, TR, GREY)
  t('Howarth Fisher', LX + CW - HFW + 4, cy - TR + 7, bold, 8)

  cy -= TR
  hl(LX, cy, LX + CW, 2.5)
  cy -= 6

  // ── "To:" recipient ───────────────────────────────────────────────
  // row 1: "To:" | [customer name] | "Owner / Agent"
  const toStr = 'To:'
  t(toStr, LX + C1 - reg.widthOfTextAtSize(toStr, S) - 3, cy - RH + 4, reg, S)
  bx(LX + C1, cy - RH, C2, RH)
  t(customerName, LX + C1 + 3, cy - RH + 4, bold, S)
  vl(LX + LEFT_W, cy, cy - RH)
  t('Owner / Agent', LX + LEFT_W + 4, cy - RH + 4, obl, 8)
  cy -= RH

  // row 2: [empty] | [email] | "Email"
  bx(LX + C1, cy - RH, C2, RH)
  t(email, LX + C1 + 3, cy - RH + 4, reg, 7.5)
  vl(LX + LEFT_W, cy, cy - RH)
  t('Email address', LX + LEFT_W + 4, cy - RH + 4, obl, 8)
  cy -= RH
  cy -= 5

  // ── Certifier details ─────────────────────────────────────────────
  bx(LX, cy - HDR, LEFT_W, HDR)
  t('Certifier details:', LX + 3, cy - HDR + 3, bold, S)
  bx(LX + LEFT_W, cy - HDR, C3, HDR, GREY)
  cy -= HDR
  const certDataTopY = cy  // save top of data rows for logo placement

  // "From:" | "David Fisher"
  t('From:', LX + 3, cy - RH + 4, reg, S)
  bx(LX + C1, cy - RH, LEFT_W - C1, RH)
  t('David Fisher', LX + C1 + 3, cy - RH + 4, bold, S)
  cy -= RH

  // "13 Willowdene Avenue"
  bx(LX + C1, cy - RH, LEFT_W - C1, RH)
  t('13 Willowdene Avenue', LX + C1 + 3, cy - RH + 4, reg, S)
  cy -= RH

  // "Sandy Bay  TAS" | "7005"
  const sbW = 148, gW = 10, pcW = LEFT_W - C1 - sbW - gW
  bx(LX + C1, cy - RH, sbW, RH)
  t('Sandy Bay  TAS', LX + C1 + 3, cy - RH + 4, reg, S)
  bx(LX + C1 + sbW + gW, cy - RH, pcW, RH)
  t('7005', LX + C1 + sbW + gW + 3, cy - RH + 4, reg, S)
  cy -= RH

  // "Accreditation No:" | "CC2341H" | "Email address:" | "info@howarthfisher.com"
  const aLW = C1, aVW = 125, eLW = 88, eVW = CW - aLW - aVW - eLW
  t('Accreditation No:', LX + 3, cy - RH + 4, reg, S)
  bx(LX + aLW, cy - RH, aVW, RH)
  t('CC2341H', LX + aLW + 3, cy - RH + 4, reg, S)
  t('Email address:', LX + aLW + aVW + 3, cy - RH + 4, reg, 8)
  bx(LX + aLW + aVW + eLW, cy - RH, eVW, RH)
  t('info@howarthfisher.com', LX + aLW + aVW + eLW + 3, cy - RH + 4, reg, S)
  cy -= RH

  // "Speciality area of Expertise:"
  const spVW = CW - C1
  t('Speciality area of', LX + 3, cy - RH + 4, reg, S)
  bx(LX + C1, cy - RH, spVW, RH)
  t('Civil and Structural Engineer', LX + C1 + 3, cy - RH + 4, reg, S)
  cy -= RH
  t('Expertise:', LX + 3, cy - RH + 4, reg, S)
  bx(LX + C1, cy - RH, spVW, RH)
  cy -= RH

  // HF logo centred in the right column (C3) of the certifier data rows
  if (hfLogo && hfLogoDims) {
    const certDataH = certDataTopY - cy   // total height of data rows (6 × RH)
    const scale = Math.min((C3 - 8) / hfLogoDims.width, (certDataH - 8) / hfLogoDims.height)
    const lw = hfLogoDims.width  * scale
    const lh = hfLogoDims.height * scale
    p.drawImage(hfLogo, {
      x: LX + LEFT_W + (C3 - lw) / 2,
      y: cy + (certDataH - lh) / 2,
      width: lw,
      height: lh,
    })
  }

  cy -= 5

  // ── Details of work ───────────────────────────────────────────────
  bx(LX, cy - HDR, LEFT_W, HDR)
  t('Details of work:', LX + 3, cy - HDR + 3, bold, S)
  bx(LX + LEFT_W, cy - HDR, C3, HDR, GREY)
  cy -= HDR

  // work address
  t('Address:', LX + 3, cy - RH + 4, reg, S)
  bx(LX + C1, cy - RH, LEFT_W - C1, RH)
  t('Refer to device identification label', LX + C1 + 3, cy - RH + 4, reg, 8)
  cy -= RH

  // device spec rows with italic right-column label
  const dRightX = LX + LEFT_W
  const serialVal = deviceSerial?.trim() || 'As marked on device'
  const rows = [
    ['Device type:',       deviceStyle,                                                        '(description of the'],
    ['Safe Working Load:', `${Number(swl).toLocaleString()} kg`,                               'work or part work'],
    ['Overall length:',    `${Number(length).toLocaleString()} mm  x  ${Number(width).toLocaleString()} mm`, 'being certified)'],
    ['Attachment point:',  attachmentPoint,                                                    ''],
    ['Device serial / ID:', serialVal,                                                         ''],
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

  // ── Certificate details ───────────────────────────────────────────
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

  // ── Documents / Calculations ──────────────────────────────────────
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

  // ── Certification Notes box ───────────────────────────────────────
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

  // pre-compute box height
  let notesH = NPD * 2
  notesH += NLH + 3                                         // "Certification Notes:" header
  notesH += wrapLines(certNotes, reg, NFS, NW) * NLH + 6
  notesH += NLH + 3                                         // "Substance of Certificate:" header
  notesH += wrapLines(sub1, reg, NFS, NW) * NLH + 4
  notesH += wrapLines(sub2, reg, NFS, NW) * NLH + 4
  notesH += wrapLines(sub3, reg, NFS, NW) * NLH + 4
  notesH += wrapLines(sub4, reg, NFS, NW) * NLH + 4
  notesH += wrapLines(sub5, reg, NFS, NW) * NLH + 6
  notesH += NLH + 3                                         // "Exclusion and limitations" header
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

  // ── "I certify..." ────────────────────────────────────────────────
  t('I certify the matters described in this certificate.', LX, cy - 11, bold, S)
  cy -= 16

  // ── Signed / Date / Certificate No ───────────────────────────────
  // Reserve vertical space for the stamp image sitting above the signature line
  const sigH = (stamp && stampDims) ? stampDims.height + 4 : 0
  cy -= sigH

  if (stamp && stampDims) {
    p.drawImage(stamp, {
      x: LX + 46,
      y: cy,              // bottom of image aligned with the signature line level
      width:  stampDims.width,
      height: stampDims.height,
    })
  }

  t('Signed:', LX, cy - 10, obl, 8)
  hl(LX + 44, cy - 11, LX + 190, 0.4)
  t(`Date: ${issueDate}`, LX + 200, cy - 10, obl, 8)
  t('Certificate No', LX + 370, cy - 10, obl, 8)
  cy -= 16

  // ── Bottom table ──────────────────────────────────────────────────
  cy -= 4
  const BH = 20
  const bc = [50, 195, 120, CW - 50 - 195 - 120]

  t('Certifier:', LX + 2, cy - BH + 12, reg, S)
  t('(name / accreditation)', LX + 2, cy - BH + 3, reg, 6)

  bx(LX + bc[0], cy - BH, bc[1], BH)
  t('David Fisher  /  CC2341H', LX + bc[0] + 3, cy - BH + 11, bold, S)
  t('B.E (Hons), Eng Exec, FIEAust, CPEng, NER', LX + bc[0] + 3, cy - BH + 3, reg, 6.5)

  bx(LX + bc[0] + bc[1], cy - BH, bc[2], BH)
  t('Date:', LX + bc[0] + bc[1] + 3, cy - BH + 12, reg, 8)
  t(issueDate, LX + bc[0] + bc[1] + 3, cy - BH + 3, bold, 7.5)

  bx(LX + bc[0] + bc[1] + bc[2], cy - BH, bc[3], BH)
  t('Certificate No:', LX + bc[0] + bc[1] + bc[2] + 3, cy - BH + 12, reg, 8)
  t(certId, LX + bc[0] + bc[1] + bc[2] + 3, cy - BH + 3, bold, 8)

  cy -= BH + 6

  // ── DEV MODE notice ───────────────────────────────────────────────
  const devMsg = 'DEV MODE - This certificate was generated without payment and is not valid for regulatory, legal, or insurance purposes.'
  tw(devMsg, LX, cy - 10, CW, bold, 8, 11, RED)

  return Buffer.from(await pdfDoc.save())
}
