import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FloatingNavBar } from './FloatingNavBar'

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

describe('FloatingNavBar Component', () => {
  it('renders 4 items for admin and marks active nested project path', () => {
    render(<FloatingNavBar token="token-admin" isAdmin={true} currentPath="/projects/10" />)

    const nav = screen.getByRole('navigation', { name: 'Navigasi mengambang' })
    expect(nav).toBeInTheDocument()

    expect(screen.getByRole('link', { name: 'Beranda' })).not.toHaveAttribute('aria-current')
    expect(screen.getByRole('link', { name: 'Proyek' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Dasbor' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Pengguna' })).toBeInTheDocument()
  })

  it('hides admin users link for non-admin members and highlights active dashboard route', () => {
    render(<FloatingNavBar token="token-member" isAdmin={false} currentPath="/dashboard" />)

    expect(screen.queryByRole('link', { name: 'Pengguna' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Dasbor' })).toHaveAttribute('aria-current', 'page')
  })

  it('renders guest shortcuts when token is null', () => {
    render(<FloatingNavBar token={null} isAdmin={false} currentPath="/login" />)

    expect(screen.getByRole('link', { name: 'Beranda' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Masuk' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Daftar' })).toBeInTheDocument()
  })

  it('returns null when isHidden is true', () => {
    const { container } = render(
      <FloatingNavBar token="token-admin" isAdmin={true} currentPath="/projects" isHidden={true} />
    )

    expect(container.firstChild).toBeNull()
  })
})
