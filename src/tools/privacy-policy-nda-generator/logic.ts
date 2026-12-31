/**
 * Browser-side Website Privacy Policy (GDPR / CCPA / AdSense) & NDA Draft Template Generator.
 * 100% client-side — zero business details leave the user's browser.
 * Template draft only — NOT legal advice.
 */

export interface PrivacyPolicyInput {
  siteName: string;
  siteUrl: string;
  contactEmail: string;
  jurisdiction: string;
  effectiveDate: string;
  usesAdsense: boolean;
  usesAnalytics: boolean;
  collectsContactForms: boolean;
  hasUserAccounts: boolean;
  includeGdpr: boolean;
  includeCcpa: boolean;
}

export interface NdaDraftInput {
  disclosingParty: string;
  receivingParty: string;
  ndaType: 'mutual' | 'one-way';
  purpose: string;
  governingLaw: string;
  termYears: number;
  effectiveDate: string;
}

export interface GeneratedLegalDoc {
  title: string;
  markdown: string;
  html: string;
  plainText: string;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function markdownToSimpleHtml(md: string): string {
  const lines = md.split('\n');
  const out: string[] = [];
  let inList = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      if (inList) {
        out.push('</ul>');
        inList = false;
      }
      continue;
    }
    if (line.startsWith('# ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h1>${escapeHtml(line.slice(2))}</h1>`);
    } else if (line.startsWith('## ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h2>${escapeHtml(line.slice(3))}</h2>`);
    } else if (line.startsWith('- ')) {
      if (!inList) {
        out.push('<ul>');
        inList = true;
      }
      out.push(`<li>${escapeHtml(line.slice(2))}</li>`);
    } else {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<p>${escapeHtml(line)}</p>`);
    }
  }
  if (inList) out.push('</ul>');
  return out.join('\n');
}

export function generatePrivacyPolicy(input: PrivacyPolicyInput): GeneratedLegalDoc {
  const name = (input.siteName || 'Your Website').trim();
  const url = (input.siteUrl || 'https://example.com').trim();
  const email = (input.contactEmail || 'privacy@example.com').trim();
  const jurisdiction = (input.jurisdiction || 'United States').trim();
  const date = (input.effectiveDate || '2027-01-01').trim();

  const sections: string[] = [
    `# Privacy Policy for ${name}`,
    `Effective Date: ${date}`,
    `This Privacy Policy explains how ${name} (${url}) collects, uses, and protects information when you visit our website or use our services.`,
    '## 1. Information We Collect',
    `- Standard technical server logs (IP address, browser type, requested page, and timestamp) strictly for security, abuse prevention, and site reliability.`,
    ...(input.collectsContactForms
      ? [`- Contact information (such as your name, email address, and message) only when you voluntarily submit our contact or support form.`]
      : []),
    ...(input.hasUserAccounts
      ? [`- Account credentials and profile settings you provide when registering an account.`]
      : [`- No account registration is required to access our core public pages.`]),
    '## 2. Cookies, Analytics & Advertising',
    ...(input.usesAnalytics
      ? [`- We use web analytics tools to measure page performance and improve user experience. You may control analytics cookies via your browser settings or our consent banner.`]
      : [`- We minimize cookies strictly to essential functional preferences.`]),
    ...(input.usesAdsense
      ? [
          `- Third-party vendors, including Google (Google AdSense), use cookies to serve ads based on a user's prior visits to ${url} or other websites.`,
          `- Users may opt out of personalized advertising by visiting Google Ads Settings (https://adssettings.google.com/) or www.aboutads.info.`,
        ]
      : []),
    ...(input.includeGdpr
      ? [
          '## 3. European Economic Area & UK Rights (GDPR)',
          `If you reside in the EEA or UK, you have the right to access, rectify, erase, restrict, or port personal data we hold about you, and to withdraw consent at any time by emailing ${email}.`,
        ]
      : []),
    ...(input.includeCcpa
      ? [
          '## 4. California Privacy Rights (CCPA / CPRA)',
          `California residents have the right to request disclosure of personal information collected, request deletion of personal data, and opt out of the sale or sharing of personal information by contacting ${email}.`,
        ]
      : []),
    '## 5. Data Security & Children’s Privacy',
    `We apply reasonable technical and organizational safeguards appropriate to ${jurisdiction}. Our services are not directed to children under 13, and we do not knowingly collect personal data from children.`,
    '## 6. Contact Us',
    `If you have questions about this Privacy Policy or wish to exercise your privacy rights, email us at ${email}.`,
    '---',
    'Notice: Generated as a starter educational template — NOT legal advice. Review with a qualified privacy attorney before publishing.',
  ];

  const markdown = sections.join('\n\n');
  const html = markdownToSimpleHtml(markdown);
  const plainText = markdown.replace(/^#{1,3}\s+/gm, '');

  return { title: `Privacy Policy — ${name}`, markdown, html, plainText };
}

export function generateNdaDraft(input: NdaDraftInput): GeneratedLegalDoc {
  const partyA = (input.disclosingParty || 'Company A LLC').trim();
  const partyB = (input.receivingParty || 'Contractor / Recipient').trim();
  const purpose = (input.purpose || 'evaluating a potential business or freelance engagement').trim();
  const law = (input.governingLaw || 'State of Delaware, USA').trim();
  const term = Math.max(1, Math.min(10, Math.round(input.termYears || 2)));
  const date = (input.effectiveDate || '2027-01-01').trim();
  const isMutual = input.ndaType === 'mutual';

  const sections: string[] = [
    `# ${isMutual ? 'Mutual' : 'One-Way'} Non-Disclosure Agreement (Draft Template)`,
    `Effective Date: ${date}`,
    `This ${isMutual ? 'Mutual' : 'One-Way'} Non-Disclosure Agreement ("Agreement") is entered into between ${partyA} and ${partyB} (collectively, the "Parties") solely for the purpose of ${purpose} (the "Purpose").`,
    '## 1. Definition of Confidential Information',
    `"Confidential Information" means all non-public business, technical, financial, product, customer, source-code, or strategic information disclosed by ${isMutual ? 'either Party to the other' : `${partyA} to ${partyB}`} in written, oral, or electronic form that is designated confidential or reasonably understood to be confidential.`,
    '## 2. Confidentiality Obligations',
    `- Use Confidential Information solely to evaluate or perform the Purpose and for no competing commercial benefit.`,
    `- Protect Confidential Information using at least the same degree of care used for one's own proprietary data, and never less than reasonable care.`,
    `- Restrict access strictly to employees, contractors, or advisors with a need to know who are bound by comparable written confidentiality duties.`,
    '## 3. Standard Exclusions',
    `- Information that becomes publicly available through no breach of this Agreement.`,
    `- Information lawfully known before disclosure or independently developed without using Confidential Information.`,
    `- Disclosures strictly required by valid court order or law, provided prompt prior written notice is given where legally permitted.`,
    '## 4. Term & Return of Materials',
    `Confidentiality obligations under this Agreement remain in force for ${term} year(s) from the Effective Date. Upon written request, the receiving party will promptly return or certify destruction of all copies of Confidential Information.`,
    '## 5. No License & Governing Law',
    `Nothing in this Agreement grants intellectual property rights or obligates either Party to enter a final contract. This Agreement is governed by the laws of ${law}.`,
    '## 6. Signatures',
    `${partyA}: ___________________________   Date: ____________`,
    `${partyB}: ___________________________   Date: ____________`,
    '---',
    'Notice: Starter educational NDA template only — NOT legal advice. Have a licensed attorney review before signing.',
  ];

  const markdown = sections.join('\n\n');
  const html = markdownToSimpleHtml(markdown);
  const plainText = markdown.replace(/^#{1,3}\s+/gm, '');

  return {
    title: `${isMutual ? 'Mutual' : 'One-Way'} NDA — ${partyA} & ${partyB}`,
    markdown,
    html,
    plainText,
  };
}
