import { useEffect, useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { invPhiPow } from '../utils/phi'

export function PhiFade({ keyId, children }: { keyId: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    gsap.fromTo(
      ref.current,
      { opacity: 0, y: 8 * invPhiPow(1) },
      { opacity: 1, y: 0, duration: invPhiPow(1), ease: 'power2.out' },
    )
  }, [keyId])

  return (
    <div ref={ref} key={keyId}>
      {children}
    </div>
  )
}
