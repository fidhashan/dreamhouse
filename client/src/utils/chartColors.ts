// Fixed-order categorical palette (validated: worst adjacent CVD ΔE 9.1, normal-vision ΔE 19.6).
// Assign by position, never cycle or reassign on filter changes.
export const CHART_COLORS = [
  '#2a78d6', // blue
  '#eb6834', // orange
  '#1baf7a', // aqua
  '#eda100', // yellow
  '#e87ba4', // magenta
  '#008300', // green
  '#4a3aa7', // violet
  '#e34948', // red
] as const;

export const CHART_INK = {
  primary: '#0b0b0b',
  secondary: '#52514e',
  muted: '#898781',
  grid: '#e1e0d9',
  axis: '#c3c2b7',
};

export const STATUS_COLORS = {
  good: '#0ca30c',
  warning: '#fab219',
  serious: '#ec835a',
  critical: '#d03b3b',
};

export const paymentStatusColor = (status: string) => {
  if (status === 'Paid') return STATUS_COLORS.good;
  if (status === 'Partially Paid') return STATUS_COLORS.warning;
  return STATUS_COLORS.critical;
};
