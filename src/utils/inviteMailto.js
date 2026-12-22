// The one ready-made invite request email. Every way of sending it on the site
// (Gmail, Outlook, email app, copy to clipboard) is built from these values, so
// the versions cannot drift apart.
//
// The newsletter consent line is included by default; people delete it to opt out.
// Someone who writes their own email and does not mention it has not agreed.
export const INVITE_ADDRESS = "invite@zatech.co.za";
export const CONSENT_LINE =
  "It is ok to email me (about once a month) about ZATech competitions, events and news.";

export const INVITE_SUBJECT = "ZATech invite request - [Your Name]";

export const INVITE_BODY =
  `Hi, I'm [Your Name], a [Your Role] based in [Your Location].\n\n` +
  `I'd love to join ZATech to [Why you want to join].\n\n` +
  `I heard about the community through [How you found us].\n\n` +
  `You can check me out here: [LinkedIn/GitHub/Portfolio] – [URL].\n\n` +
  `${CONSENT_LINE}\n\n` +
  `Thanks for your time!\n[Your Name]`;

// encodeURIComponent (not URLSearchParams) so spaces become %20: mail clients
// do not all read "+" as a space.
const enc = encodeURIComponent;

export const inviteMailto =
  `mailto:${INVITE_ADDRESS}?subject=${enc(INVITE_SUBJECT)}&body=${enc(INVITE_BODY)}`;

export const inviteGmailUrl =
  `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(INVITE_ADDRESS)}` +
  `&su=${enc(INVITE_SUBJECT)}&body=${enc(INVITE_BODY)}`;

export const inviteOutlookUrl =
  `https://outlook.live.com/mail/0/deeplink/compose?to=${enc(INVITE_ADDRESS)}` +
  `&subject=${enc(INVITE_SUBJECT)}&body=${enc(INVITE_BODY)}`;

// Plain text for "Copy email": paste into any mail client.
export const inviteCopyText =
  `To: ${INVITE_ADDRESS}\nSubject: ${INVITE_SUBJECT}\n\n${INVITE_BODY}`;
