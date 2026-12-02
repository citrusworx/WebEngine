import { LegalPage } from "./LegalPage";

const SECTIONS = [
  {
    heading: "Using this site",
    paragraphs: [
      "These terms govern your use of the It's Not Trivial! promotional site and the Founding Contender waitlist. By using the site or submitting your email, you agree to these terms. If you do not agree, do not use the site."
    ]
  },
  {
    heading: "Alpha and playtest status",
    paragraphs: [
      "It's Not Trivial! is in an early Alpha phase. Modes, features, schedules, and availability may change, be delayed, or be withdrawn. Submitting your email does not guarantee an invitation or access to the Alpha."
    ]
  },
  {
    heading: "Waitlist and communications",
    paragraphs: [
      "We use the email address you submit to manage the Founding Contender waitlist and to send Alpha-related updates. You can ask to be removed from the waitlist at any time."
    ]
  },
  {
    heading: "Acceptable use",
    paragraphs: [
      "Submit only an email address you are allowed to use. Do not submit another person's email without their permission, attempt to disrupt the site, or use automated means to flood the signup form."
    ]
  },
  {
    heading: "Intellectual property",
    paragraphs: [
      "The It's Not Trivial! name, key art, copy, game materials, and related marks belong to Winkles Interactive. These terms do not grant ownership of or a license to reuse those materials."
    ]
  },
  {
    heading: "Feedback",
    paragraphs: [
      "If you send ideas, suggestions, or other feedback, we may use them to improve the game and the Arena experience without obligation or compensation."
    ]
  },
  {
    heading: "Third-party services",
    paragraphs: [
      "The site may link to third-party platforms or services. Their own terms and privacy practices apply when you use them."
    ]
  },
  {
    heading: "Disclaimer",
    paragraphs: [
      "The site and the Alpha are provided as they are, without warranties of any kind to the extent permitted by law. We do not promise uninterrupted availability, error-free operation, or a particular release date."
    ]
  },
  {
    heading: "Limitation of liability",
    paragraphs: [
      "To the extent permitted by law, Winkles Interactive is not liable for indirect, incidental, or consequential losses arising from your use of the site or the Alpha."
    ]
  },
  {
    heading: "Changes",
    paragraphs: [
      "We may update these terms as the project develops. The date at the top of this page shows the latest revision."
    ]
  },
  {
    heading: "Contact",
    paragraphs: [
      "Questions about these terms can be sent through the contact channel provided in your Alpha invitation."
    ]
  }
] as const;

export function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      updated="November 30, 2026"
      intro="These terms describe the current It's Not Trivial! promotional site and Founding Contender waitlist. They are written for the Alpha phase and may change as the Arena develops."
      sections={[...SECTIONS]}
    />
  );
}
