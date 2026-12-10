import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { createRef } from 'react'
import { act, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { NavbarHeader } from './NavbarHeader'

vi.mock('@tanstack/react-router', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('@tanstack/react-router')
  return {
    ...actual,
    Link: ({
      children,
      to,
      ...rest
    }: { children: ReactNode; to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a href={to} {...rest}>
        {children}
      </a>
    ),
  }
})

vi.mock('@/features/notifications/components/NotificationDropdown', () => ({
  NotificationDropdown: () => <div data-testid="notification-dropdown-mock" />,
}))

describe('NavbarHeader Component', () => {
  function renderHeader(currentPath = '/projects/10') {
    return render(
      <NavbarHeader
        user={{
          id: 1,
          name: 'Rizki',
          email: 'rizki@mail.com',
          roles: ['admin'],
        }}
        token="admin-token"
        isAdmin={true}
        currentPath={currentPath}
        isDrawerOpen={false}
        drawerTriggerRef={createRef<HTMLButtonElement>()}
        profileTriggerRef={createRef<HTMLButtonElement>()}
        onOpenDrawer={vi.fn()}
        onOpenProfile={vi.fn()}
        onLogout={vi.fn()}
      />
    )
  }

  it('marks active navigation item on sticky desktop header', () => {
    renderHeader('/projects/10')

    const nav = screen.getByRole('navigation', { name: 'Navigasi utama' })
    expect(nav).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Proyek' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Beranda' })).not.toHaveAttribute('aria-current')
  })

  it('renders floating container inside sticky banner', () => {
    renderHeader('/projects/10')

    const header = screen.getByRole('banner')
    const floatingBar = header.querySelector('[data-floating-bar="true"]')

    expect(header).toHaveClass('sticky', 'top-2.5')
    expect(floatingBar).not.toBeNull()
    expect(floatingBar).toHaveClass('rounded-2xl', 'backdrop-blur-lg')
  })

  it('toggles data-scrolled state based on window scroll position', () => {
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true })
    renderHeader('/projects')

    const header = screen.getByRole('banner')
    expect(header).toHaveAttribute('data-scrolled', 'false')

    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 24, writable: true, configurable: true })
      window.dispatchEvent(new Event('scroll'))
    })
    expect(header).toHaveAttribute('data-scrolled', 'true')

    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true })
      window.dispatchEvent(new Event('scroll'))
    })
    expect(header).toHaveAttribute('data-scrolled', 'false')
  })
})
