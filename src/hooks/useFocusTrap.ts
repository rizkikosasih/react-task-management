import { useEffect, useRef, type RefObject } from 'react'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true'
  )
}

export function useFocusTrap(
  isOpen: boolean,
  containerRef: RefObject<HTMLElement | null>,
  onClose: () => void,
  triggerRef?: RefObject<HTMLElement | null>
) {
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const previousOverflow = document.body.style.overflow
    const restoreTarget =
      triggerRef?.current ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null)

    document.body.style.overflow = 'hidden'

    const container = containerRef.current
    if (container) {
      const focusables = getFocusableElements(container)
      if (focusables.length > 0) {
        focusables[0].focus()
      } else {
        container.focus()
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
        return
      }

      if (e.key !== 'Tab') {
        return
      }

      const activeContainer = containerRef.current
      if (!activeContainer) {
        return
      }

      const focusables = getFocusableElements(activeContainer)
      if (focusables.length === 0) {
        e.preventDefault()
        activeContainer.focus()
        return
      }

      const firstElement = focusables[0]
      const lastElement = focusables[focusables.length - 1]
      const activeElement = document.activeElement

      if (e.shiftKey) {
        if (
          activeElement === firstElement ||
          activeElement === activeContainer ||
          !activeContainer.contains(activeElement)
        ) {
          e.preventDefault()
          lastElement.focus()
        }
      } else if (activeElement === lastElement || !activeContainer.contains(activeElement)) {
        e.preventDefault()
        firstElement.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow || 'unset'
      window.removeEventListener('keydown', handleKeyDown)
      if (restoreTarget && restoreTarget.isConnected) {
        restoreTarget.focus()
      }
    }
  }, [isOpen, containerRef, triggerRef])
}
