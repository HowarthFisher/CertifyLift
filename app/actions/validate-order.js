'use server'

// ASSUMED engineering envelope — replace with actual parameters from the licensed engineer
const ENVELOPE = {
  swl:    { min: 1,  max: 25000 }, // kg
  length: { min: 10, max: 10000 }, // mm
  width:  { min: 10, max: 10000 }, // mm
}

const DEVICE_SWL_LIMITS = {
  'Single Leg Chain Sling':      10000,
  '2-Leg Chain Sling':           20000,
  '3-Leg Chain Sling':           25000,
  '4-Leg Chain Sling':           25000,
  'Single Leg Wire Rope Sling':  12000,
  '2-Leg Wire Rope Sling':       20000,
  'Round Sling':                  8000,
  'Flat Web Sling':               8000,
  'Lifting Beam':                25000,
  'Spreader Bar':                25000,
  'Beam Clamp':                   5000,
  'Lifting Lug / Pad Eye':       10000,
  'C-Hook':                      15000,
  'Pallet Lifter':                5000,
}

const VALID_STATES = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT']

export async function validateOrder(prevState, formData) {
  const raw = {
    certificateType: formData.get('certificateType'),
    swl:             parseFloat(formData.get('swl')),
    length:          parseFloat(formData.get('length')),
    width:           parseFloat(formData.get('width')),
    attachmentPoint: formData.get('attachmentPoint'),
    deviceStyle:     formData.get('deviceStyle'),
    // address of use
    siteName:        formData.get('siteName')?.trim()        ?? '',
    streetAddress:   formData.get('streetAddress')?.trim()   ?? '',
    suburb:          formData.get('suburb')?.trim()          ?? '',
    state:           formData.get('state')                   ?? '',
    postcode:        formData.get('postcode')?.trim()        ?? '',
  }

  const errors = {}

  // ── Device specs ───────────────────────────────────────────────
  if (isNaN(raw.swl) || raw.swl < ENVELOPE.swl.min) {
    errors.swl = `SWL must be at least ${ENVELOPE.swl.min} kg.`
  } else if (raw.swl > ENVELOPE.swl.max) {
    errors.swl = `SWL cannot exceed ${ENVELOPE.swl.max.toLocaleString()} kg — contact us for bespoke certification.`
  }

  if (isNaN(raw.length) || raw.length < ENVELOPE.length.min) {
    errors.length = `Length must be at least ${ENVELOPE.length.min} mm.`
  } else if (raw.length > ENVELOPE.length.max) {
    errors.length = `Length cannot exceed ${ENVELOPE.length.max.toLocaleString()} mm.`
  }

  if (isNaN(raw.width) || raw.width < ENVELOPE.width.min) {
    errors.width = `Width must be at least ${ENVELOPE.width.min} mm.`
  } else if (raw.width > ENVELOPE.width.max) {
    errors.width = `Width cannot exceed ${ENVELOPE.width.max.toLocaleString()} mm.`
  }

  if (!raw.attachmentPoint) errors.attachmentPoint = 'Please select an attachment point type.'
  if (!raw.deviceStyle)     errors.deviceStyle     = 'Please select a device style.'

  if (!errors.swl && !errors.deviceStyle && raw.deviceStyle) {
    const ceiling = DEVICE_SWL_LIMITS[raw.deviceStyle]
    if (ceiling && raw.swl > ceiling) {
      errors.swl = `${raw.swl.toLocaleString()} kg exceeds the safe limit of ${ceiling.toLocaleString()} kg for a ${raw.deviceStyle}. Reduce the SWL or select a higher-rated device style.`
    }
  }

  // ── Address of use ─────────────────────────────────────────────
  if (!raw.siteName)      errors.siteName      = 'Please enter the site or company name.'
  if (!raw.streetAddress) errors.streetAddress = 'Please enter the street address.'
  if (!raw.suburb)        errors.suburb        = 'Please enter the suburb.'
  if (!raw.state || !VALID_STATES.includes(raw.state)) {
    errors.state = 'Please select a state.'
  }
  if (!raw.postcode || !/^\d{4}$/.test(raw.postcode)) {
    errors.postcode = 'Please enter a valid 4-digit postcode.'
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors, values: raw }
  }

  return { success: true, data: raw }
}
