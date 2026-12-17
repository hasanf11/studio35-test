import { forwardRef } from 'react'

// The Studio 35 mark drawn as layered strokes: each digit is one path stroked four times,
// alternating line and background colour, which gives the logo's parallel lines.
export const PATH_3 = 'M112 38 H186 A49 49 0 0 1 186 136 H146 M146 136 H192 A54 54 0 0 1 192 244 H104'
export const PATH_5 = 'M298 150 H222 V198 H246 A46 46 0 0 1 246 290 H184'
const LAYERS = [
  { w: 30, ink: true },
  { w: 23.5, ink: false },
  { w: 16.5, ink: true },
  { w: 10, ink: false },
]

type Props = { size?: number | string; ink?: string; bg?: string; className?: string; animated?: boolean; title?: string }

const LogoMark = forwardRef<SVGSVGElement, Props>(function LogoMark(
  { size = 64, ink = '#f6f1e8', bg = '#3e7379', className, animated, title = 'Studio 35' },
  ref,
) {
  const digit = (d: string, cls: string) =>
    LAYERS.map((l, i) => (
      <path
        key={i}
        d={d}
        pathLength={1}
        className={animated ? cls : undefined}
        fill="none"
        stroke={l.ink ? ink : bg}
        strokeWidth={l.w}
        strokeLinejoin="round"
        style={animated ? { strokeDasharray: 1, strokeDashoffset: 1 } : undefined}
      />
    ))
  return (
    <svg ref={ref} viewBox="0 0 320 320" width={size} height={size} className={className} role="img" aria-label={title}>
      <rect width="320" height="320" fill={bg} className={animated ? 'lm-bg' : undefined} />
      <g className={animated ? 'lm-word' : undefined}>
        <text
          x="0"
          y="0"
          transform="translate(70 292) rotate(-90)"
          fill={ink}
          fontFamily="Manrope Variable, Manrope, sans-serif"
          fontWeight={300}
          fontSize="50"
          letterSpacing="3"
        >
          STUDIO
        </text>
      </g>
      <g>{digit(PATH_3, 'lm-3')}</g>
      <g>{digit(PATH_5, 'lm-5')}</g>
    </svg>
  )
})

export default LogoMark
