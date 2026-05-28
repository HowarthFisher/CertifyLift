'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { validateOrder } from '@/app/actions/validate-order'
import { generateCertificate } from '@/app/actions/generate-certificate'

const ATTACHMENT_POINTS = [
  'Eye Bolt',
  'Shackle (Bow)',
  'Shackle (Dee)',
  'Swivel Hook',
  'Clevis Hook',
  'D-Ring',
  'Lifting Lug / Pad Eye',
  'Master Link',
  'Beam Clamp',
  'Plate Clamp',
]

const DEVICE_STYLES = [
  'Single Leg Chain Sling',
  '2-Leg Chain Sling',
  '3-Leg Chain Sling',
  '4-Leg Chain Sling',
  'Single Leg Wire Rope Sling',
  '2-Leg Wire Rope Sling',
  'Round Sling',
  'Flat Web Sling',
  'Lifting Beam',
  'Spreader Bar',
  'Beam Clamp',
  'Lifting Lug / Pad Eye',
  'C-Hook',
  'Pallet Lifter',
]

const AU_STATES = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT']

function FieldError({ message }) {
  if (!message) return null
  return (
    <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1.5">
      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
      </svg>
      {message}
    </p>
  )
}

function Label({ htmlFor, children, unit }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-semibold text-slate-700 mb-1.5">
      {children}
      {unit && <span className="ml-1.5 text-slate-400 font-normal text-xs">{unit}</span>}
    </label>
  )
}

function inputClass(hasError) {
  return `w-full rounded-lg border px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:ring-2 ${
    hasError
      ? 'border-red-400 bg-red-50 focus:ring-red-200'
      : 'border-slate-300 bg-white focus:border-blue-500 focus:ring-blue-100'
  }`
}

function ValidateButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full py-3.5 px-6 rounded-xl bg-blue-600 text-white font-semibold text-sm tracking-wide transition-all hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed shadow-md shadow-blue-200"
    >
      {pending ? (
        <span className="flex items-center justify-center gap-2">
          <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          Validating specifications…
        </span>
      ) : (
        'Validate & Continue →'
      )}
    </button>
  )
}

function GenerateButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full py-3.5 px-6 rounded-xl bg-slate-900 text-white font-semibold text-sm tracking-wide transition-all hover:bg-slate-700 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
    >
      {pending ? (
        <span className="flex items-center justify-center gap-2">
          <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          Generating certificate…
        </span>
      ) : (
        'Generate Certificate (dev mode)'
      )}
    </button>
  )
}

// ── Step 2: customer info + dev-mode generate ──────────────────
function OrderConfirmed({ data, productName, price }) {
  const [genState, genAction] = useActionState(generateCertificate, null)
  const genErrors = genState?.errors ?? {}
  const genValues = genState?.values ?? {}

  const specRows = [
    { label: 'Certificate type',  value: productName },
    { label: 'Safe Working Load', value: `${Number(data.swl).toLocaleString()} kg` },
    { label: 'Length',            value: `${Number(data.length).toLocaleString()} mm` },
    { label: 'Width',             value: `${Number(data.width).toLocaleString()} mm` },
    { label: 'Attachment point',  value: data.attachmentPoint },
    { label: 'Device style',      value: data.deviceStyle },
    { label: 'Site / Company',    value: data.siteName },
    { label: 'Address',           value: `${data.streetAddress}, ${data.suburb} ${data.state} ${data.postcode}` },
  ]

  return (
    <div className="space-y-6">
      {/* Validation success banner */}
      <div className="flex items-start gap-3 rounded-xl bg-emerald-50 border border-emerald-200 px-5 py-4">
        <svg className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
        </svg>
        <div>
          <p className="font-semibold text-emerald-800 text-sm">Specifications validated</p>
          <p className="text-emerald-700 text-sm mt-0.5">Your device is within the safe engineering envelope.</p>
        </div>
      </div>

      {/* Spec summary */}
      <div className="rounded-xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-50 px-5 py-3 border-b border-slate-200">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Order Summary</p>
        </div>
        <dl className="divide-y divide-slate-100">
          {specRows.map(({ label, value }) => (
            <div key={label} className="flex justify-between items-center px-5 py-3 gap-4">
              <dt className="text-sm text-slate-500 shrink-0">{label}</dt>
              <dd className="text-sm font-semibold text-slate-900 text-right">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="bg-slate-50 border-t border-slate-200 px-5 py-4 flex justify-between items-center">
          <span className="text-sm font-semibold text-slate-700">Total</span>
          <span className="text-2xl font-extrabold text-slate-900">{price}</span>
        </div>
      </div>

      {/* Step 2: customer details + generate */}
      <div className="border-t border-slate-100 pt-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">Step 2 — Your Details</p>
        <p className="text-sm text-slate-500 mb-5">Enter your name and email to receive the certificate.</p>

        <form action={genAction} noValidate className="space-y-4">
          {/* Pass validated device data as hidden fields */}
          <input type="hidden" name="certificateType"  value={data.certificateType} />
          <input type="hidden" name="swl"              value={data.swl} />
          <input type="hidden" name="length"           value={data.length} />
          <input type="hidden" name="width"            value={data.width} />
          <input type="hidden" name="attachmentPoint"  value={data.attachmentPoint} />
          <input type="hidden" name="deviceStyle"      value={data.deviceStyle} />
          {/* Address fields */}
          <input type="hidden" name="siteName"         value={data.siteName} />
          <input type="hidden" name="streetAddress"    value={data.streetAddress} />
          <input type="hidden" name="suburb"           value={data.suburb} />
          <input type="hidden" name="state"            value={data.state} />
          <input type="hidden" name="postcode"         value={data.postcode} />

          <div>
            <Label htmlFor="deviceSerial">
              Device serial / ID number
              <span className="ml-1.5 text-slate-400 font-normal text-xs">(optional — if marked on device)</span>
            </Label>
            <input
              id="deviceSerial"
              name="deviceSerial"
              type="text"
              defaultValue={genValues.deviceSerial ?? ''}
              placeholder="e.g. SL-2024-0042"
              className={inputClass(false)}
            />
          </div>

          <div>
            <Label htmlFor="customerName">Full Name</Label>
            <input
              id="customerName"
              name="customerName"
              type="text"
              defaultValue={genValues.customerName ?? ''}
              placeholder="e.g. John Smith"
              className={inputClass(!!genErrors.customerName)}
            />
            <FieldError message={genErrors.customerName} />
          </div>

          <div>
            <Label htmlFor="email">Email Address</Label>
            <input
              id="email"
              name="email"
              type="email"
              defaultValue={genValues.email ?? ''}
              placeholder="e.g. john@company.com"
              className={inputClass(!!genErrors.email)}
            />
            <FieldError message={genErrors.email} />
          </div>

          {genErrors.general && (
            <div className="flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              <svg className="w-4 h-4 mt-0.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
              {genErrors.general}
            </div>
          )}

          <GenerateButton />

          <p className="text-center text-xs text-slate-400">
            Dev mode — no payment required. PDF delivered by email and direct download.
          </p>
        </form>
      </div>
    </div>
  )
}

// ── Main form component ────────────────────────────────────────
export default function OrderForm({ certificateType, productName, price }) {
  const [state, formAction] = useActionState(validateOrder, null)

  if (state?.success) {
    return (
      <OrderConfirmed
        data={state.data}
        productName={productName}
        price={price}
      />
    )
  }

  const errors = state?.errors ?? {}
  const values = state?.values ?? {}

  return (
    <form action={formAction} noValidate className="space-y-6">
      <input type="hidden" name="certificateType" value={certificateType} />

      {/* SWL */}
      <div>
        <Label htmlFor="swl" unit="kg">Safe Working Load (SWL)</Label>
        <input
          id="swl"
          name="swl"
          type="number"
          min="1"
          max="25000"
          step="0.1"
          defaultValue={values.swl || ''}
          placeholder="e.g. 5000"
          className={inputClass(!!errors.swl)}
        />
        <FieldError message={errors.swl} />
      </div>

      {/* Dimensions */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="length" unit="mm">Length</Label>
          <input
            id="length"
            name="length"
            type="number"
            min="10"
            max="10000"
            step="1"
            defaultValue={values.length || ''}
            placeholder="e.g. 1200"
            className={inputClass(!!errors.length)}
          />
          <FieldError message={errors.length} />
        </div>
        <div>
          <Label htmlFor="width" unit="mm">Width</Label>
          <input
            id="width"
            name="width"
            type="number"
            min="10"
            max="10000"
            step="1"
            defaultValue={values.width || ''}
            placeholder="e.g. 400"
            className={inputClass(!!errors.width)}
          />
          <FieldError message={errors.width} />
        </div>
      </div>

      {/* Attachment point */}
      <div>
        <Label htmlFor="attachmentPoint">Attachment Point Type</Label>
        <select
          id="attachmentPoint"
          name="attachmentPoint"
          defaultValue={values.attachmentPoint || ''}
          className={inputClass(!!errors.attachmentPoint)}
        >
          <option value="" disabled>Select attachment point…</option>
          {ATTACHMENT_POINTS.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        <FieldError message={errors.attachmentPoint} />
      </div>

      {/* Device style */}
      <div>
        <Label htmlFor="deviceStyle">Device Style</Label>
        <select
          id="deviceStyle"
          name="deviceStyle"
          defaultValue={values.deviceStyle || ''}
          className={inputClass(!!errors.deviceStyle)}
        >
          <option value="" disabled>Select device style…</option>
          {DEVICE_STYLES.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        <FieldError message={errors.deviceStyle} />
      </div>

      {/* ── Location of use ──────────────────────────────────── */}
      <div className="border-t border-slate-100 pt-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4">
          Location of use
        </p>

        <div className="space-y-4">
          <div>
            <Label htmlFor="siteName">Site / Company Name</Label>
            <input
              id="siteName"
              name="siteName"
              type="text"
              defaultValue={values.siteName || ''}
              placeholder="e.g. Acme Construction"
              className={inputClass(!!errors.siteName)}
            />
            <FieldError message={errors.siteName} />
          </div>

          <div>
            <Label htmlFor="streetAddress">Street Address</Label>
            <input
              id="streetAddress"
              name="streetAddress"
              type="text"
              defaultValue={values.streetAddress || ''}
              placeholder="e.g. 123 Industrial Drive"
              className={inputClass(!!errors.streetAddress)}
            />
            <FieldError message={errors.streetAddress} />
          </div>

          <div>
            <Label htmlFor="suburb">Suburb</Label>
            <input
              id="suburb"
              name="suburb"
              type="text"
              defaultValue={values.suburb || ''}
              placeholder="e.g. Dandenong"
              className={inputClass(!!errors.suburb)}
            />
            <FieldError message={errors.suburb} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="state">State</Label>
              <select
                id="state"
                name="state"
                defaultValue={values.state || ''}
                className={inputClass(!!errors.state)}
              >
                <option value="" disabled>Select state…</option>
                {AU_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <FieldError message={errors.state} />
            </div>
            <div>
              <Label htmlFor="postcode">Postcode</Label>
              <input
                id="postcode"
                name="postcode"
                type="text"
                inputMode="numeric"
                maxLength={4}
                defaultValue={values.postcode || ''}
                placeholder="e.g. 3175"
                className={inputClass(!!errors.postcode)}
              />
              <FieldError message={errors.postcode} />
            </div>
          </div>
        </div>
      </div>

      {state?.success === false && Object.keys(errors).length > 0 && (
        <div className="flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          <svg className="w-4 h-4 mt-0.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
          Please correct the errors above before continuing.
        </div>
      )}

      <ValidateButton />

      <p className="text-center text-xs text-slate-400">
        Specifications are validated against the licensed engineer&apos;s safe design envelope.
        No payment is taken at this step.
      </p>
    </form>
  )
}
