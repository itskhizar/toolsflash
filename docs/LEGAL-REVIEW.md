# Legal Pages Review Checklist (Not Legal Advice)

> **IMPORTANT DISCLAIMER**: The About (`/about`), Contact (`/contact`), Privacy Policy (`/privacy-policy`), Terms of Service (`/terms`), Cookie Policy (`/cookie-policy`), and Disclaimer & DMCA (`/disclaimer`) pages generated in this repository are **practical templates tailored to ToolsFlash's technical architecture—they are NOT legal advice**. Before launching publicly or applying for Google AdSense, have qualified legal counsel review and adapt every page for your specific jurisdiction, business entity, and target audience.

---

## Jurisdiction & Compliance Items for the Owner to Verify

1. **Operator Identity & Mailing Address**:
   - Confirm whether you operate as an individual sole proprietor or registered company (LLC/Ltd) and update operator naming across `/about`, `/privacy-policy`, and `/terms`.
   - If your jurisdiction (e.g. Germany *Impressum*, EU/UK commercial rules, or CAN-SPAM) requires a physical/mailing address on `/contact`, set `PUBLIC_CONTACT_ADDRESS` in `.env`.
2. **Email Deliverability**:
   - Ensure `support@toolsflash.org` and `privacy@toolsflash.org` are active, monitored mailboxes (Cloudflare Email Routing or your domain mail host) and actually answered within the stated 1–2 business days.
3. **Google AdSense & Google-Certified CMP (EEA / UK / Switzerland)**:
   - Confirm that Google's mandatory third-party vendor / cookie disclosures and opt-out links (`adssettings.google.com`, `optout.aboutads.info`) remain intact on `/privacy-policy` and `/cookie-policy`.
   - Before enabling `PUBLIC_ADS_ENABLED=true` for visitors in the EEA, UK, or Switzerland, enable Google's built-in **Privacy & Messaging (Funding Choices)** TCF v2.2 CMP inside your AdSense dashboard (or another Google-certified CMP) to satisfy Google EU User Consent Policy alongside the site's consent banner.
4. **GDPR / UK GDPR / CCPA / CPRA**:
   - Verify data retention timelines (server access logs, contact form submissions) match your actual Cloudflare, Nginx, and backup retention settings.
   - Verify your response process for data deletion/access requests received at `privacy@toolsflash.org`.
5. **Truthfulness of Technical Privacy Claims**:
   - Our Privacy Policy accurately discloses that file tools run in the browser AND notes the two optional client-side public lookups (`open.er-api.com` for Currency Converter and Tesseract traineddata for OCR).
   - If you add ANY future server-side tool (such as Gotenberg for office conversions), you MUST update `/privacy-policy` and `/about` *before* launching that tool, clearly stating upload handling and automatic file deletion windows.
6. **Governing Law & Dispute Clause**:
   - Have counsel add an appropriate governing-law / venue clause and liability cap tailored to your country/state in `/terms`.
