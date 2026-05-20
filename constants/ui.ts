export const APP_COPY = {
  title: 'Statecraft',
  tagline: 'Model states and transitions before you build the UI.',
  linksNavLabel: 'Project links',
} as const

export const PROJECT_LINKS = [
  {
    id: 'live-demo',
    label: 'Live demo',
    href: 'https://statecraft-lyart.vercel.app/',
  },
  {
    id: 'github',
    label: 'GitHub',
    href: 'https://github.com/jagwaw/statecraft',
  },
] as const

export const FLOW_STORE_COPY = {
  loadSuccess: 'Flow loaded from browser storage.',
  loadEmpty: 'No saved flow in storage. Using default example.',
  saveLabel: 'Save to storage',
  saveSuccess: 'Flow saved to browser storage.',
  parseError: 'Invalid flow JSON.',
  exportLabel: 'Export JSON',
  importLabel: 'Import JSON',
  importApplyLabel: 'Apply JSON',
  resetLabel: 'Reset to example',
  applySuccess: 'Flow updated.',
  exampleLoaded: 'Example flow loaded.',
} as const

export const TOAST_COPY = {
  dismiss: 'Dismiss notification',
} as const
