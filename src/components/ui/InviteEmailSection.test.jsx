import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, within, act } from '@testing-library/react'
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

describe('InviteEmailSection send actions', () => {
  let writeText

  beforeEach(() => {
    writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
  })

  const actions = () => within(screen.getByRole('group', { name: 'Send the ready-made email' }))

  it('links each option to the shared template', () => {
    render(<InviteEmailSection />)
    const group = actions()
    expect(group.getByRole('link', { name: /Open in Gmail/ })).toHaveAttribute('href', inviteGmailUrl)
    expect(group.getByRole('link', { name: /Open in Outlook/ })).toHaveAttribute('href', inviteOutlookUrl)
    expect(group.getByRole('link', { name: 'Email app' })).toHaveAttribute('href', inviteMailto)
  })

  it('opens webmail in a new tab with rel=noopener', () => {
    render(<InviteEmailSection />)
    for (const name of [/Open in Gmail/, /Open in Outlook/]) {
      const link = actions().getByRole('link', { name })
      expect(link).toHaveAttribute('target', '_blank')
      expect(link.getAttribute('rel')).toMatch(/\bnoopener\b/)
      expect(link).toHaveAccessibleName(/opens in a new tab/)
    }
  })

  it('copies the full email and announces it', async () => {
    const user = userEvent.setup()
    render(<InviteEmailSection />)
    // userEvent installs its own clipboard stub; put ours back.
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    await user.click(actions().getByRole('button', { name: 'Copy email' }))
    expect(writeText).toHaveBeenCalledWith(inviteCopyText)
    expect(screen.getByRole('status')).toHaveTextContent(/^Copied the email/)
  })

  it('copies the address on its own', async () => {
    const user = userEvent.setup()
    render(<InviteEmailSection />)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    await user.click(screen.getByRole('button', { name: 'Copy address' }))
    expect(writeText).toHaveBeenCalledWith(INVITE_ADDRESS)
    expect(screen.getByRole('status')).toHaveTextContent(`Copied ${INVITE_ADDRESS}.`)
  })

  it('says so when the browser refuses to copy', async () => {
    const user = userEvent.setup()
    render(<InviteEmailSection />)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
      configurable: true,
    })
    document.execCommand = vi.fn(() => false)
    await user.click(actions().getByRole('button', { name: 'Copy email' }))
    await act(async () => {})
    expect(screen.getByRole('status')).toHaveTextContent(/Couldn't copy/)
  })

  it('asks about the newsletter and explains how to opt out', () => {
    render(<InviteEmailSection />)
    expect(screen.getByText(/whether you want our monthly newsletter/)).toBeInTheDocument()
    expect(screen.getByText(/already says yes; delete that line to opt out/)).toBeInTheDocument()
  })
})
