import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { Modal } from './Modal'

function ModalWithTriggerHarness() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div>
      <button type="button" onClick={() => setIsOpen(true)}>
        Buka Dialog
      </button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Dialog Fokus">
        <div className="space-y-2">
          <input type="text" placeholder="Input pertama" />
          <button type="button" onClick={() => setIsOpen(false)}>
            Simpan
          </button>
        </div>
      </Modal>
    </div>
  )
}

describe('Modal Component', () => {
  it('does not render when isOpen is false', () => {
    render(
      <Modal isOpen={false} onClose={vi.fn()} title="Judul Modal">
        <p>Konten Modal</p>
      </Modal>
    )

    expect(screen.queryByText('Judul Modal')).not.toBeInTheDocument()
    expect(screen.queryByText('Konten Modal')).not.toBeInTheDocument()
  })

  it('renders title linked via aria-labelledby and children when isOpen is true', () => {
    render(
      <Modal isOpen={true} onClose={vi.fn()} title="Judul Modal">
        <p>Konten Modal</p>
      </Modal>
    )

    const dialog = screen.getByRole('dialog')
    const heading = screen.getByText('Judul Modal')
    expect(dialog).toHaveAttribute('aria-labelledby', heading.id)
    expect(screen.getByText('Konten Modal')).toBeInTheDocument()
  })

  it('triggers onClose when close button is clicked', async () => {
    const handleClose = vi.fn()
    const user = userEvent.setup()

    render(
      <Modal isOpen={true} onClose={handleClose} title="Judul Modal">
        <p>Konten</p>
      </Modal>
    )

    const closeButton = screen.getByRole('button', { name: 'Tutup dialog' })
    await user.click(closeButton)

    expect(handleClose).toHaveBeenCalledTimes(1)
  })

  it('triggers onClose when Escape key is pressed', async () => {
    const handleClose = vi.fn()
    const user = userEvent.setup()

    render(
      <Modal isOpen={true} onClose={handleClose} title="Judul Modal">
        <p>Konten</p>
      </Modal>
    )

    await user.keyboard('{Escape}')
    expect(handleClose).toHaveBeenCalledTimes(1)
  })

  it('traps Tab and Shift+Tab focus inside modal and restores focus to trigger on close', async () => {
    const user = userEvent.setup()
    render(<ModalWithTriggerHarness />)

    const triggerButton = screen.getByRole('button', { name: 'Buka Dialog' })
    await user.click(triggerButton)

    const closeButton = screen.getByRole('button', { name: 'Tutup dialog' })
    const input = screen.getByPlaceholderText('Input pertama')
    const saveButton = screen.getByRole('button', { name: 'Simpan' })

    expect(closeButton).toHaveFocus()

    await user.keyboard('{Shift>}{Tab}{/Shift}')
    expect(saveButton).toHaveFocus()

    await user.tab()
    expect(closeButton).toHaveFocus()

    await user.tab()
    expect(input).toHaveFocus()

    await user.tab()
    expect(saveButton).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(triggerButton).toHaveFocus()
  })
})
