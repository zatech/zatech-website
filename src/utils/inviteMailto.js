// Pre-filled invite request email, shared by every "email us" link on the site.
// The consent line is included by default; people can delete it before sending.
export const INVITE_ADDRESS = "invite@zatech.co.za";
export const CONSENT_LINE =
  "It is ok to email me (about once a month) about ZATech competitions, events and news.";

const subject = "ZATech invite request - [Your Name]";
const body =
  `Hi, I'm [Your Name], a [Your Role] based in [Your Location].\n\n` +
  `I'd love to join ZATech to [Why you want to join].\n\n` +
  `I heard about the community through [How you found us].\n\n` +
  `You can check me out here: [LinkedIn/GitHub/Portfolio] – [URL].\n\n` +
  `${CONSENT_LINE}\n\n` +
  `Thanks for your time!\n[Your Name]`;

export const inviteMailto =
  `mailto:${INVITE_ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
