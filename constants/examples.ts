export const EXAMPLE_FLOW_OPTIONS = [
  { id: 'checkout', label: 'Checkout' },
  { id: 'file_upload', label: 'File upload' },
  { id: 'verification', label: 'Verification' },
] as const

export type ExampleFlowId = (typeof EXAMPLE_FLOW_OPTIONS)[number]['id']

export const EXAMPLES_COPY = {
  label: 'Example flow',
  loadLabel: 'Load example',
} as const
