// The bright ring (CR-07, CR-09): a color gradient cut out with a mask so its middle stays clear.
export const RING_GRADIENT = 'conic-gradient(from 200deg, #FFC107, #FF4F8B, #8E6CEF, #2FB7F0, #FFC107)'
export const RING_GLOW = 'drop-shadow(0 0 3px rgba(255, 168, 0, .45))'
export const ringMask = (px) => `radial-gradient(farthest-side, transparent calc(100% - ${px}px), #000 calc(100% - ${px - 0.5}px))`
