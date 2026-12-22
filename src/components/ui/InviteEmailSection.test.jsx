import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '../../i18n'
import InviteEmailSection from './InviteEmailSection.jsx'
import {
  INVITE_ADDRESS,
  inviteMailto,
  inviteGmailUrl,
  inviteOutlookUrl,
  inviteCopyText,
} from '../../utils/inviteMailto.js'

const setClipboard = (writeText) =>
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

// userEvent.setup() installs its own clipboard stub, so set ours after it.
const setup = (writeText = vi.fn().mockResolvedValue(undefined)) => {
  const user = userEvent.setup()
  render(<InviteEmailSection />)
  setClipboard(writeText)
  const toggle = screen.getByRole('button', { name: 'More ways to send' })
  return { user, writeText, toggle }
}

const menu = () => screen.queryByRole('menu')
const item = (name) => screen.getByRole('menuitem', { name })

describe('InviteEmailSection split send button', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('sends in Gmail from the main button, in a new tab', () => {
    setup()
    const main = screen.getByRole('link', { name: /^Send in Gmail/ })
    expect(main).toHaveAttribute('href', inviteGmailUrl)
    expect(main).toHaveAttribute('target', '_blank')
    expect(main.getAttribute('rel')).toMatch(/\bnoopener\b/)
    expect(main).toHaveAccessibleName('Send in Gmail (opens in a new tab)')
  })

  it('has a closed, correctly labelled menu button', () => {
    const { toggle } = setup()
    expect(toggle).toHaveAttribute('aria-haspopup', 'menu')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    const menuEl = document.getElementById(toggle.getAttribute('aria-controls'))
    expect(menuEl).toHaveAttribute('role', 'menu')
    expect(menuEl).not.toBeVisible()
    expect(menuEl).toHaveAttribute('aria-labelledby', toggle.id)
  })

  it('lists the other options in order, built from the shared template', async () => {
    const { user, toggle } = setup()
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByRole('menuitem').map((el) => el.textContent)).toEqual([
      'Send in Outlook (opens in a new tab)',
      'Send in email app',
      'Copy email',
      'Copy address',
    ])
    const outlook = item(/Send in Outlook/)
    expect(outlook).toHaveAttribute('href', inviteOutlookUrl)
    expect(outlook).toHaveAttribute('target', '_blank')
    expect(outlook.getAttribute('rel')).toMatch(/\bnoopener\b/)
    expect(item('Send in email app')).toHaveAttribute('href', inviteMailto)
  })

  it('works from the keyboard: Enter opens, arrows move, Escape returns to the arrow', async () => {
    const { user, toggle } = setup()
    toggle.focus()
    await user.keyboard('{Enter}')
    expect(menu()).toBeVisible()
    expect(item(/Send in Outlook/)).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(item('Send in email app')).toHaveFocus()
    await user.keyboard('{ArrowUp}{ArrowUp}')
    expect(item('Copy address')).toHaveFocus() // wraps around
    await user.keyboard('{Home}')
    expect(item(/Send in Outlook/)).toHaveFocus()
    await user.keyboard('{End}')
    expect(item('Copy address')).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(menu()).toBeNull()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()
  })

  it('opens on ArrowDown at the first item and on ArrowUp at the last', async () => {
    const { user, toggle } = setup()
    toggle.focus()
    await user.keyboard('{ArrowDown}')
    expect(item(/Send in Outlook/)).toHaveFocus()
    await user.keyboard('{Escape}{ArrowUp}')
    expect(item('Copy address')).toHaveFocus()
  })

  it('closes on an outside click without moving focus there', async () => {
    const { user, toggle } = setup()
    await user.click(toggle)
    expect(menu()).toBeVisible()
    await user.click(screen.getByRole('heading', { name: 'Want an invite?' }))
    expect(menu()).toBeNull()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('copies the full email, closes the menu and announces it', async () => {
    const { user, writeText, toggle } = setup()
    await user.click(toggle)
    await user.click(item('Copy email'))
    expect(writeText).toHaveBeenCalledWith(inviteCopyText)
    expect(menu()).toBeNull()
    expect(toggle).toHaveFocus()
    expect(screen.getByRole('status')).toHaveTextContent(/^Copied the email/)
  })

  it('copies the address from the last menu item', async () => {
    const { user, writeText, toggle } = setup()
    toggle.focus()
    await user.keyboard('{ArrowUp}{Enter}')
    expect(writeText).toHaveBeenCalledWith(INVITE_ADDRESS)
    expect(screen.getByRole('status')).toHaveTextContent(`Copied ${INVITE_ADDRESS}.`)
  })

  it('says so when the browser refuses to copy', async () => {
    const { user, toggle } = setup(vi.fn().mockRejectedValue(new Error('denied')))
    const original = document.execCommand
    document.execCommand = vi.fn(() => false)
    try {
      await user.click(toggle)
      await user.click(item('Copy email'))
      expect(await screen.findByRole('status')).toHaveTextContent(/Couldn't copy/)
    } finally {
      document.execCommand = original
    }
  })

  it('shows the address as text and no separate copy button', () => {
    setup()
    expect(screen.getByText(INVITE_ADDRESS, { selector: '.invite-email' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Copy address' })).toBeNull()
  })

  it('asks about the newsletter and explains how to opt out', () => {
    setup()
    expect(screen.getByText(/whether you want our monthly newsletter/)).toBeInTheDocument()
    expect(
      screen.getByText(
        'Our ready-made email says yes to a monthly email about competitions, events and news. Delete that line to opt out.'
      )
    ).toBeInTheDocument()
  })
})
