// Design tokens — single source of truth for colors used across components

export const COLORS = {
  bg:         '#0d1514',
  surface:    '#192120',
  surfaceLow: '#151d1c',
  border:     'rgba(61,68,61,0.3)',
  green:      '#4be277',
  amber:      '#f5a623',
  red:        '#e05252',
  textPrimary: '#dce4e2',
  textMuted:   '#bccbb9',
  textFaint:   '#869585',
}

export const GRADE_COLORS = {
  A: { text: '#4be277', bg: '#1a3d24', border: '#2a5e38' },
  B: { text: '#6fcf97', bg: '#1c3320', border: '#2d5235' },
  C: { text: '#f5a623', bg: '#3a2e0a', border: '#5a4510' },
  D: { text: '#eb7134', bg: '#3a1a0a', border: '#5a2c10' },
  E: { text: '#e05252', bg: '#3a0a0a', border: '#5a1a1a' },
}

export const SAFETY_COLORS = {
  safe:    { text: '#4be277', bg: 'rgba(75,226,119,0.1)',  border: 'rgba(75,226,119,0.25)' },
  caution: { text: '#f5a623', bg: 'rgba(245,166,35,0.1)',  border: 'rgba(245,166,35,0.25)' },
  avoid:   { text: '#e05252', bg: 'rgba(224,82,82,0.1)',   border: 'rgba(224,82,82,0.25)' },
}

export const PROCESSING_LABELS = {
  1: 'Unprocessed',
  2: 'Minimally processed',
  3: 'Processed',
  4: 'Ultra-processed',
}

// Max file size for image upload (8MB)
export const MAX_FILE_SIZE = 8 * 1024 * 1024

// Backend base URL
export const API_BASE = '/api'

export const IMAGE_STEPS = [
  { key: 'preprocessing', label: 'Preparing image'      },
  { key: 'ocr',           label: 'Reading label'         },
  { key: 'preScore',      label: 'Calculating pre-score' },
  { key: 'analyzing',     label: 'AI deep analysis'      },
  { key: 'done',          label: 'Complete'              },
]

export const BARCODE_STEPS = [
  { key: 'lookup',    label: 'Looking up barcode' },
  { key: 'analyzing', label: 'AI deep analysis'   },
  { key: 'done',      label: 'Complete'           },
]