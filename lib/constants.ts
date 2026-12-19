export const DEFAULTS = {
  WIDTH: 1179,
  HEIGHT: 2556,
  THEME: 'amber',
  BIRTHDATE: '1990-01-01',
  LIFESPAN: 90,
} as const

export const layouts = ['days', 'months', 'quarters', 'life', 'orbit'] as const
export type Layout = (typeof layouts)[number]
export const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
