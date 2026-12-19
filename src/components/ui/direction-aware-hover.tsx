import { useState, type PointerEvent } from 'react'

// Adapted from Aceternity UI's Direction Aware Hover (21st.dev #963, MIT).
const directions = ['top', 'right', 'bottom', 'left'] as const

export function DirectionAwareHover({ imageUrl, href }: { imageUrl: string; href: string }) {
  const [direction, setDirection] = useState<(typeof directions)[number]>()

  function handlePointerEnter(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType === 'touch') return
    const { width, height, left, top } = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - left - width / 2) / width
    const y = (event.clientY - top - height / 2) / height
    const quadrant = Math.round(Math.atan2(y, x) / (Math.PI / 2) + 5) % 4
    setDirection(directions[quadrant])
  }

  return <a
    className="direction-aware-hover"
    href={href}
    tabIndex={-1}
    aria-hidden="true"
    data-direction={direction}
    onPointerEnter={handlePointerEnter}
    onPointerLeave={() => setDirection(undefined)}
  >
    <img src={imageUrl} width="480" height="460" loading="lazy" alt="" />
  </a>
}
