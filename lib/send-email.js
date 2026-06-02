import { Resend } from 'resend'

/**
 * Sends the generated certificate PDF(s) to the customer.
 *
 * @param {object} opts
 * @param {string} opts.to             Recipient email address
 * @param {string} opts.customerName   Customer's full name
 * @param {string} opts.certId         Certificate ID
 * @param {string} opts.productName    Human-readable certificate type
 * @param {string} opts.issueDate      Formatted issue date
 * @param {Buffer} opts.pdfBuffer      Main certificate PDF
 * @param {Buffer} [opts.sidPdfBuffer] Generic SiD PDF (bundle only)
 */
export async function sendCertificateEmail({
  to, customerName, certId, productName, issueDate, pdfBuffer, sidPdfBuffer,
}) {
  const key = process.env.RESEND_API_KEY
  if (!key || key.startsWith('re_placeholder')) {
    console.log(`[DEV] Email skipped — RESEND_API_KEY not configured. Would send "${certId}" to ${to}`)
    return
  }

  const engName     = process.env.ENGINEER_NAME             || 'Your Name'
  const engAccredNo = process.env.ENGINEER_ACCREDITATION_NO || 'Your Accreditation No'

  const resend = new Resend(key)

  const isBundle = !!sidPdfBuffer
  const attachments = [
    { filename: `${certId}.pdf`, content: pdfBuffer.toString('base64') },
  ]
  if (isBundle) {
    attachments.push({ filename: `${certId}-SID.pdf`, content: sidPdfBuffer.toString('base64') })
  }

  await resend.emails.send({
    from: 'CertifyLift <certificates@certifylift.com>',
    to,
    subject: `Your ${productName} — ${certId}`,
    text: [
      `Hi ${customerName},`,
      '',
      `Please find your ${isBundle ? 'documents' : 'certificate'} attached.`,
      ...(isBundle ? [
        '',
        `Attachments:`,
        `  1. ${certId}.pdf — Lifting Device Compliance Certificate`,
        `  2. ${certId}-SID.pdf — Generic Safe in Design Document`,
      ] : []),
      '',
      `Certificate No: ${certId}`,
      `Issued: ${issueDate}`,
      '',
      'Retain this certificate for the life of the device.',
      '',
      '---',
      `This certificate was issued under the professional responsibility of ${engName} (${engAccredNo}).`,
      'CertifyLift | support@certifylift.com',
    ].join('\n'),
    html: `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:32px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:6px;overflow:hidden;">

        <tr>
          <td style="background:#0f2044;padding:20px 28px;">
            <p style="margin:0;font-size:16px;font-weight:700;color:#ffffff;letter-spacing:0.02em;">CertifyLift</p>
            <p style="margin:4px 0 0;font-size:11px;color:#93c5fd;">Licensed Engineer Certified Documents</p>
          </td>
        </tr>

        <tr>
          <td style="padding:28px 28px 20px;">
            <p style="margin:0 0 16px;font-size:14px;color:#0f172a;">Hi ${customerName},</p>
            <p style="margin:0 0 20px;font-size:14px;color:#334155;line-height:1.6;">
              Please find your ${isBundle ? 'documents' : 'certificate'} attached.
            </p>

            ${isBundle ? `
            <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:4px;padding:12px 16px;margin-bottom:20px;">
              <p style="margin:0 0 8px;font-size:12px;font-weight:700;color:#0369a1;">Attachments included:</p>
              <p style="margin:0 0 4px;font-size:12px;color:#0c4a6e;">1. <strong>${certId}.pdf</strong> — Lifting Device Compliance Certificate</p>
              <p style="margin:0;font-size:12px;color:#0c4a6e;">2. <strong>${certId}-SID.pdf</strong> — Generic Safe in Design Document</p>
            </div>
            ` : ''}

            <table width="100%" cellpadding="0" cellspacing="0"
              style="border:1px solid #e2e8f0;border-radius:4px;font-size:13px;margin-bottom:20px;">
              <tr style="border-bottom:1px solid #e2e8f0;">
                <td style="padding:10px 14px;color:#64748b;width:40%;">Certificate No</td>
                <td style="padding:10px 14px;font-weight:700;color:#1e40af;font-family:monospace;">${certId}</td>
              </tr>
              <tr style="border-bottom:1px solid #e2e8f0;">
                <td style="padding:10px 14px;color:#64748b;">Certificate Type</td>
                <td style="padding:10px 14px;font-weight:600;color:#0f172a;">${productName}</td>
              </tr>
              <tr>
                <td style="padding:10px 14px;color:#64748b;">Issued</td>
                <td style="padding:10px 14px;color:#0f172a;">${issueDate}</td>
              </tr>
            </table>

            <p style="margin:0 0 24px;font-size:14px;color:#334155;line-height:1.6;">
              Retain this certificate for the life of the device.
            </p>
          </td>
        </tr>

        <tr>
          <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 28px;">
            <p style="margin:0;font-size:11px;color:#94a3b8;line-height:1.5;">
              Issued under the professional responsibility of <strong style="color:#64748b;">${engName}</strong>
              (${engAccredNo}).<br>
              CertifyLift &nbsp;|&nbsp; support@certifylift.com
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`,
    attachments,
  })
}
