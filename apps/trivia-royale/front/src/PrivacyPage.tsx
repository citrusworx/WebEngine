import { LegalPage } from "./LegalPage";

const SECTIONS = [
  {
    heading: "What we collect",
    paragraphs: [
      "We collect the email address you submit to the Founding Contender waitlist. Our hosting provider may also process basic technical information, such as request time, browser type, and IP address, in standard server logs."
    ]
  },
  {
    heading: "Why we collect it",
    paragraphs: [
      "We use your email address to manage the waitlist, evaluate Alpha recruitment, and send Alpha-related updates. We do not use it for unrelated marketing."
    ]
  },
  {
    heading: "What we do not do",
    paragraphs: [
      "We do not sell your email address. We do not share it with advertisers or unrelated third parties."
    ]
  },
  {
    heading: "When we share it",
    paragraphs: [
      "We may share your email with service providers that host the site or deliver email on our behalf, only as needed to operate the waitlist. We may also disclose information when required by law."
    ]
  },
  {
    heading: "How long we keep it",
    paragraphs: [
      "We keep waitlist entries until Alpha recruitment closes or until you ask to be removed. After that, we delete or anonymize the entry unless we are required to retain it."
    ]
  },
  {
    heading: "Security",
    paragraphs: [
      "We use reasonable technical measures to protect waitlist data. No method of storage or transmission is completely secure, so we cannot promise absolute security."
    ]
  },
  {
    heading: "Your choices",
    paragraphs: [
      "You can ask to access, correct, or delete your waitlist entry, and you can unsubscribe from Alpha emails. Contact us through the channel provided in your Alpha invitation."
    ]
  },
  {
    heading: "Children",
    paragraphs: [
      "If you are under the age of majority where you live, use the site with permission from a parent or guardian. If we learn that we collected a child's information without the required permission, we will delete it."
    ]
  },
  {
    heading: "Cookies and analytics",
    paragraphs: [
      "The promotional site does not use advertising cookies. Our hosting provider may process standard request logs. If we add analytics later, we will update this notice."
    ]
  },
  {
    heading: "Changes",
    paragraphs: [
      "We may update this notice as the project develops. The date at the top of this page shows the latest revision."
    ]
  },
  {
    heading: "Contact",
    paragraphs: [
      "Questions about privacy can be sent through the contact channel provided in your Alpha invitation."
    ]
  }
] as const;

export function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="November 30, 2026"
      intro="This notice explains how Winkles Interactive handles information submitted through the It's Not Trivial! promotional site and Founding Contender waitlist."
      sections={[...SECTIONS]}
    />
  );
}
