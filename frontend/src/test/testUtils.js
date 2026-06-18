import { fireEvent } from '@testing-library/react'

export function simulateSwipe(element, { startX = 100, startY = 50, endX = 0, endY = 50, steps = 5 } = {}) {
  fireEvent.mouseDown(element, { clientX: startX, clientY: startY, button: 0, bubbles: true })

  const stepX = (endX - startX) / steps
  const stepY = (endY - startY) / steps

  for (let i = 1; i <= steps; i++) {
    const x = startX + stepX * i
    const y = startY + stepY * i
    fireEvent.mouseMove(element, { clientX: x, clientY: y, bubbles: true })
  }

  fireEvent.mouseUp(element, { clientX: endX, clientY: endY, bubbles: true })
}

export function simulateTouchSwipe(element, { startX = 100, startY = 50, endX = 0, endY = 50, steps = 5 } = {}) {
  const createTouch = (x, y) => [{ clientX: x, clientY: y, identifier: 0 }]

  fireEvent.touchStart(element, { touches: createTouch(startX, startY), bubbles: true })

  const stepX = (endX - startX) / steps
  const stepY = (endY - startY) / steps

  for (let i = 1; i <= steps; i++) {
    const x = startX + stepX * i
    const y = startY + stepY * i
    fireEvent.touchMove(element, { touches: createTouch(x, y), bubbles: true, preventDefault: vi.fn() })
  }

  fireEvent.touchEnd(element, { changedTouches: createTouch(endX, endY), bubbles: true })
}

export function getTransformX(element) {
  const transform = element.style.transform
  if (!transform) return 0
  const match = transform.match(/translateX\(([-\d.]+)px\)/)
  return match ? parseFloat(match[1]) : 0
}
