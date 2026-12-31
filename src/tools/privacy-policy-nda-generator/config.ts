import type { ToolConfig } from '@/lib/tool-types';

export const privacyPolicyNdaGeneratorConfig: ToolConfig = {
  slug: 'privacy-policy-nda-generator',
  name: 'Privacy Policy & NDA Generator',
  category: 'text',
  badge: 'Legal',
  status: 'live',
  tier: 'free',
  source: 'registry',
  library: 'Pure TypeScript',
  applicationCategory: 'BusinessApplication',
  privacyBadge: 'Drafted in your browser — zero uploads',
  seoTitle: 'Free Privacy Policy & NDA Generator | ToolsFlash.org',
  seoDescription:
    'Generate GDPR, CCPA & AdSense website privacy policies or mutual/one-way NDA templates in HTML, Markdown, or text locally. Not legal advice.',
  h1: 'Free Privacy Policy & NDA Template Generator (HTML & Markdown)',
  intro:
    'Privacy Policy & NDA Generator creates structured starter drafts for website Privacy Policies (including GDPR, CCPA, and Google AdSense cookie clauses) and Mutual or One-Way Non-Disclosure Agreements directly in your browser—ready to copy or export as HTML, Markdown, or plain text.',
  shortDescription: 'Draft GDPR/CCPA/AdSense privacy policies and mutual or one-way NDAs locally.',
  icon: 'text-pdf',
  howTo: [
    'Choose whether you want to generate a Website Privacy Policy (GDPR/CCPA/AdSense) or a Mutual / One-Way NDA draft.',
    'Fill in your website or company details, contact email, jurisdiction, effective date, and toggle the exact clauses that apply to your business.',
    'Preview the formatted document in Plain Text, Markdown, or clean semantic HTML.',
    'Click Copy or Download (.html, .md, or .txt) and have a qualified attorney review the draft before publishing or signing.',
  ],
  whyUse: [
    'Covers essential Google AdSense advertising cookie disclosures alongside GDPR (EU/UK) and CCPA/CPRA (California) compliance sections in seconds.',
    'Switches seamlessly between Mutual NDAs (for joint partnerships) and One-Way NDAs (for contractors, freelancers, and agency pitches).',
    'Exports clean, ready-to-paste semantic HTML, Markdown, or plain text with zero watermarks or forced brand backlinks.',
    'Drafts every word locally inside your browser tab so party names, project purposes, and contact emails are never stored on any server.',
  ],
  tips: [
    'Always customize the Privacy Policy to name every real analytics, payment, or email service your site actually runs before publishing it live.',
    'Before signing an NDA with a client or investor, verify the confidentiality duration (typically 2 to 5 years) and governing state law.',
    'Convert your finished NDA draft straight into a clean paginated PDF using our Text to PDF tool and sign it privately with Sign PDF.',
  ],
  privacyNote:
    'All Privacy Policy and NDA drafts are assembled strictly inside local browser JavaScript. ToolsFlash never receives, logs, or stores company names or contract terms.',
  limitations: [
    'NOT LEGAL ADVICE: Generated documents are starter educational templates only and do not constitute legal advice or create an attorney-client relationship.',
    'Specialized industries (HIPAA healthcare, fintech, children’s platforms, or enterprise SaaS DPAs) require custom drafting by a licensed attorney.',
    'Always review statutory compliance requirements in your specific jurisdiction before relying on any legal template.',
  ],
  faq: [
    {
      q: 'Is a generated Privacy Policy or NDA considered legal advice?',
      a: 'No. These outputs are structured starter templates designed to save drafting time and highlight standard clauses. Always have a licensed attorney review legal policies or agreements before publishing or signing.',
    },
    {
      q: 'Does the Privacy Policy generator include required Google AdSense disclosures?',
      a: 'Yes. Keeping the Google AdSense toggle enabled automatically adds clear third-party advertising cookie disclosures and Google Ads Settings opt-out guidance required for publisher transparency.',
    },
    {
      q: 'When should I use a Mutual NDA vs. a One-Way NDA?',
      a: 'Use a Mutual NDA when both companies will share sensitive data (such as a joint venture or software integration). Use a One-Way NDA when only one party discloses proprietary details (such as hiring a freelance contractor).',
    },
    {
      q: 'Can I export clean HTML to paste straight into my website?',
      a: 'Yes. Switch the output preview to HTML and click Copy or Download .html to get clean semantic heading, paragraph, and list tags with zero bloated styling.',
    },
    {
      q: 'Are my company or client names saved on ToolsFlash servers?',
      a: 'No. Document assembly runs 100% inside your browser tab with zero server transmission.',
    },
  ],
  related: [
    'legal-cost-calculator',
    'text-to-pdf',
    'sign-pdf',
    'word-counter',
  ],
  keywords: [
    'free privacy policy generator',
    'adsense privacy policy generator',
    'gdpr ccpa privacy policy generator',
    'free nda template generator',
    'mutual nda generator online',
    'freelance nda draft builder',
  ],
};
