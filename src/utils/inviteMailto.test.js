import { describe, it, expect } from 'vitest'
import {
  INVITE_ADDRESS,
  INVITE_SUBJECT,
  INVITE_BODY,
  CONSENT_LINE,
  inviteMailto,
  inviteGmailUrl,
  inviteOutlookUrl,
  inviteCopyText,
} from './inviteMailto.js'

// Read a query parameter from a URL exactly as encodeURIComponent wrote it.
const param = (url, name) => {
  const pair = url.split(/[?&]/).find((p) => p.startsWith(`${name}=`))
  return pair === undefined ? undefined : decodeURIComponent(pair.slice(name.length + 1))
}

describe('invite email template', () => {
  it('includes the newsletter consent line as its own deletable paragraph', () => {
    expect(CONSENT_LINE).toBe(
      'It is ok to email me (about once a month) about ZATech competitions, events and news.'
    )
    expect(INVITE_BODY).toContain(`\n\n${CONSENT_LINE}\n\n`)
  })

  it('builds the mailto link from the shared template', () => {
    expect(inviteMailto.startsWith(`mailto:${INVITE_ADDRESS}?`)).toBe(true)
    expect(param(inviteMailto, 'subject')).toBe(INVITE_SUBJECT)
    expect(param(inviteMailto, 'body')).toBe(INVITE_BODY)
  })

  it('builds the Gmail compose link from the shared template', () => {
    expect(inviteGmailUrl.startsWith('https://mail.google.com/mail/?view=cm&fs=1&')).toBe(true)
    expect(param(inviteGmailUrl, 'to')).toBe(INVITE_ADDRESS)
    expect(param(inviteGmailUrl, 'su')).toBe(INVITE_SUBJECT)
    expect(param(inviteGmailUrl, 'body')).toBe(INVITE_BODY)
  })

  it('builds the Outlook compose link from the shared template', () => {
    expect(inviteOutlookUrl.startsWith('https://outlook.live.com/mail/0/deeplink/compose?')).toBe(true)
    expect(param(inviteOutlookUrl, 'to')).toBe(INVITE_ADDRESS)
    expect(param(inviteOutlookUrl, 'subject')).toBe(INVITE_SUBJECT)
    expect(param(inviteOutlookUrl, 'body')).toBe(INVITE_BODY)
  })

  it('encodes spaces as %20 and newlines as %0A, never as +', () => {
    for (const url of [inviteMailto, inviteGmailUrl, inviteOutlookUrl]) {
      expect(url).not.toMatch(/[ \n+]/)
      expect(url).toContain('%0A%0A')
    }
  })

  it('copies the address, subject and full message as plain text', () => {
    expect(inviteCopyText).toBe(
      `To: invite@zatech.co.za\nSubject: ZATech invite request - [Your Name]\n\n${INVITE_BODY}`
    )
    expect(inviteCopyText).toContain(CONSENT_LINE)
  })
})
