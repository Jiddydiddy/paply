import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — Paply",
  description: "How Paply collects, uses, and protects your personal data. UK GDPR compliant.",
};

const CSS = `
:root{--mint:#E5FFFA;--navy:#081B50;--coral:#FF4D3D;--green:#00E27A;--cream:#F4F3EF;--muted:rgba(8,27,80,0.55);--border:rgba(8,27,80,0.1);--surface:rgba(8,27,80,0.04)}
*{box-sizing:border-box;margin:0;padding:0}
.legal-page{background:var(--mint);color:var(--navy);font-family:'DM Sans',sans-serif;font-size:15px;line-height:1.75;min-height:100vh}
nav{display:flex;align-items:center;justify-content:space-between;padding:0 2.5rem;height:60px;background:rgba(229,255,250,0.95);backdrop-filter:blur(12px);border-bottom:1px solid var(--border);position:sticky;top:0;z-index:10}
.logo{display:flex;align-items:center;gap:9px;text-decoration:none}
.logo-icon{width:32px;height:32px;background:var(--coral);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;color:white;font-family:'Syne',sans-serif}
.logo-text{font-family:'Syne',sans-serif;font-weight:800;font-size:18px;color:var(--navy)}
.nav-right{font-size:12px;color:var(--muted);font-family:'DM Mono',monospace}
.page{max-width:780px;margin:0 auto;padding:4rem 2rem 6rem}
.doc-label{font-family:'DM Mono',monospace;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:var(--coral);margin-bottom:1rem}
.doc-title{font-family:'Syne',sans-serif;font-size:clamp(28px,4vw,42px);font-weight:800;letter-spacing:-0.02em;line-height:1.1;margin-bottom:1rem}
.doc-meta{display:flex;gap:1.5rem;flex-wrap:wrap;margin-bottom:3rem}
.doc-meta-item{font-size:12px;color:var(--muted);font-family:'DM Mono',monospace}
.intro-box{background:white;border:1px solid var(--border);border-left:3px solid var(--coral);border-radius:12px;padding:1.25rem 1.5rem;margin-bottom:3rem;font-size:14px;color:var(--muted);line-height:1.7}
.intro-box strong{color:var(--navy)}
.clause{margin-bottom:2.5rem;scroll-margin-top:80px}
.clause-num{font-family:'DM Mono',monospace;font-size:10px;letter-spacing:0.1em;text-transform:uppercase;color:var(--coral);margin-bottom:6px}
.clause h2{font-family:'Syne',sans-serif;font-size:18px;font-weight:700;margin-bottom:1rem;padding-bottom:8px;border-bottom:1px solid var(--border)}
.clause p{font-size:14px;color:var(--muted);margin-bottom:0.875rem}
.clause p strong{color:var(--navy)}
.clause ul{padding-left:1.25rem;margin-bottom:0.875rem}
.clause li{font-size:14px;color:var(--muted);padding:3px 0}
.clause li strong{color:var(--navy)}
.data-table{width:100%;border-collapse:collapse;margin:1rem 0;font-size:13px}
.data-table th{text-align:left;font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:var(--muted);font-family:'DM Mono',monospace;font-weight:400;padding:8px 12px;border-bottom:2px solid var(--border)}
.data-table td{padding:10px 12px;border-bottom:1px solid var(--border);color:var(--muted);vertical-align:top}
.data-table td:first-child{color:var(--navy);font-weight:500}
.data-table tr:last-child td{border-bottom:none}
.rights-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:1rem 0}
.right-card{background:white;border:1px solid var(--border);border-radius:10px;padding:1rem}
.right-title{font-size:13px;font-weight:600;color:var(--navy);margin-bottom:4px}
.right-desc{font-size:12px;color:var(--muted);line-height:1.5}
.contact-card{background:var(--navy);color:var(--cream);border-radius:14px;padding:1.5rem;margin-top:2rem}
.contact-card h3{font-family:'Syne',sans-serif;font-size:16px;font-weight:700;margin-bottom:1rem}
.contact-row{display:flex;gap:8px;align-items:baseline;margin-bottom:6px;font-size:13px}
.contact-label{color:rgba(244,243,239,0.45);font-family:'DM Mono',monospace;font-size:11px;min-width:60px}
.contact-val{color:rgba(244,243,239,0.8)}
.contact-val a{color:var(--coral);text-decoration:none}
footer{background:var(--navy);padding:2rem 2.5rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem}
.foot-logo{display:flex;align-items:center;gap:8px}
.foot-icon{width:26px;height:26px;background:var(--coral);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:white;font-family:'Syne',sans-serif}
.foot-name{font-family:'Syne',sans-serif;font-size:14px;font-weight:700;color:var(--cream)}
.foot-links{display:flex;gap:1.5rem}
.foot-links a{font-size:12px;color:rgba(244,243,239,0.4);text-decoration:none}
.foot-copy{font-size:11px;color:rgba(244,243,239,0.25);font-family:'DM Mono',monospace}
@media(max-width:600px){.rights-grid{grid-template-columns:1fr}nav{padding:0 1rem}.page{padding:2rem 1rem 4rem}}
`;

const BODY_HTML = `
<nav>
  <a href="/" class="logo"><div class="logo-icon">P.</div><span class="logo-text">Paply</span></a>
  <div class="nav-right">Legal · Privacy Policy</div>
</nav>
<div class="page">
  <div class="doc-label">Legal document</div>
  <h1 class="doc-title">Privacy Policy</h1>
  <div class="doc-meta">
    <span class="doc-meta-item">Version 1.0</span>
    <span class="doc-meta-item">Effective: 9 April 2026</span>
    <span class="doc-meta-item">UK GDPR compliant</span>
  </div>
  <div class="intro-box">
    <strong>Your privacy matters to us.</strong> This policy explains what data we collect, why we collect it, how we use it, and what rights you have under UK GDPR and the Data Protection Act 2018. We process personal data only to provide our services and will never sell your data to third parties. Questions? Contact us at <strong>privacy@paply.io</strong>.
  </div>

  <div class="clause">
    <div class="clause-num">Section 01</div>
    <h2>Who we are</h2>
    <p>Paply Ltd is the data controller for personal data collected through the Paply platform at paply.io. We are registered in England and Wales.</p>
    <p><strong>Data Controller:</strong> Paply Ltd</p>
    <p><strong>Contact:</strong> privacy@paply.io</p>
    <p><strong>Website:</strong> paply.io</p>
    <p>Where we process employee data on behalf of our customers (employers), the employer is the data controller and Paply acts as data processor. Our Data Processing Agreement governs this relationship.</p>
  </div>

  <div class="clause">
    <div class="clause-num">Section 02</div>
    <h2>What data we collect and why</h2>
    <table class="data-table">
      <thead><tr><th>Data type</th><th>What it includes</th><th>Why we collect it</th><th>Legal basis</th></tr></thead>
      <tbody>
        <tr><td>Account data</td><td>Name, email address, company name, job title, phone number</td><td>To create and manage your account, send you the service</td><td>Contract</td></tr>
        <tr><td>Employee data</td><td>Employee names, salaries, NI numbers, tax codes, start dates, departments</td><td>To provide payroll, benchmarking, and HR features</td><td>Contract / Legitimate interests</td></tr>
        <tr><td>Usage data</td><td>Pages visited, features used, clicks, session duration, browser type</td><td>To improve the product and fix bugs</td><td>Legitimate interests</td></tr>
        <tr><td>Payment data</td><td>Billing name, last 4 digits of card, subscription plan</td><td>To process your subscription payment</td><td>Contract</td></tr>
        <tr><td>Lead data</td><td>Email, phone, company, headcount, role, calculator inputs</td><td>To contact you about Paply and book demos</td><td>Consent / Legitimate interests</td></tr>
        <tr><td>Wellbeing data</td><td>Olive conversations, mood check-ins</td><td>To provide the employee wellbeing service</td><td>Consent (employee opt-in)</td></tr>
        <tr><td>Survey data</td><td>Anonymous employee survey responses</td><td>To calculate happiness scores for employers</td><td>Legitimate interests</td></tr>
      </tbody>
    </table>
  </div>

  <div class="clause">
    <div class="clause-num">Section 03</div>
    <h2>How we use your data</h2>
    <ul>
      <li><strong>Providing the service</strong> — processing payroll, generating benchmarks, running the dashboard, sending payslips</li>
      <li><strong>Communications</strong> — account confirmations, product updates, demo bookings, support responses</li>
      <li><strong>Improving the product</strong> — analysing usage patterns to make Paply better</li>
      <li><strong>Anonymised benchmarking</strong> — contributing aggregated, non-identifiable data to our UK salary and HR benchmarks</li>
      <li><strong>Legal compliance</strong> — meeting our obligations under UK law including HMRC requirements</li>
      <li><strong>Safety</strong> — detecting fraud, security incidents, and system abuse</li>
    </ul>
    <p>We never sell your personal data. We never use employee data for advertising. Olive wellbeing conversations are completely private and never shared with employers.</p>
  </div>

  <div class="clause">
    <div class="clause-num">Section 04</div>
    <h2>Who we share data with</h2>
    <p>We only share data with trusted sub-processors necessary to deliver the service:</p>
    <table class="data-table">
      <thead><tr><th>Sub-processor</th><th>Purpose</th><th>Location</th><th>Safeguards</th></tr></thead>
      <tbody>
        <tr><td>Supabase</td><td>Database, authentication, storage</td><td>EU / US</td><td>Standard Contractual Clauses</td></tr>
        <tr><td>Vercel</td><td>Hosting and content delivery</td><td>EU / US</td><td>Standard Contractual Clauses</td></tr>
        <tr><td>Stripe</td><td>Payment processing</td><td>EU / US</td><td>Standard Contractual Clauses</td></tr>
        <tr><td>Resend</td><td>Transactional email</td><td>US</td><td>Standard Contractual Clauses</td></tr>
        <tr><td>Anthropic</td><td>AI features (Ada, Olive)</td><td>US</td><td>Standard Contractual Clauses</td></tr>
      </tbody>
    </table>
    <p>We may also disclose data where required by law, court order, or to protect the safety of any person.</p>
  </div>

  <div class="clause">
    <div class="clause-num">Section 05</div>
    <h2>How long we keep your data</h2>
    <ul>
      <li><strong>Account and employee data</strong> — retained for the duration of your subscription plus 6 months after cancellation, then permanently deleted</li>
      <li><strong>Payroll records</strong> — retained for 6 years to meet HMRC legal requirements</li>
      <li><strong>Lead data</strong> — retained for 24 months from collection, or until you ask us to delete it</li>
      <li><strong>Olive wellbeing conversations</strong> — not retained beyond the session unless the user explicitly saves them</li>
      <li><strong>Usage analytics</strong> — retained for 12 months in identifiable form, then anonymised</li>
    </ul>
  </div>

  <div class="clause">
    <div class="clause-num">Section 06</div>
    <h2>Your rights under UK GDPR</h2>
    <div class="rights-grid">
      <div class="right-card"><div class="right-title">Right of access</div><div class="right-desc">Request a copy of all personal data we hold about you</div></div>
      <div class="right-card"><div class="right-title">Right to rectification</div><div class="right-desc">Ask us to correct inaccurate or incomplete data</div></div>
      <div class="right-card"><div class="right-title">Right to erasure</div><div class="right-desc">Request deletion of your data where there is no legal reason to keep it</div></div>
      <div class="right-card"><div class="right-title">Right to restrict processing</div><div class="right-desc">Ask us to pause processing while a dispute is resolved</div></div>
      <div class="right-card"><div class="right-title">Right to portability</div><div class="right-desc">Receive your data in a structured, machine-readable format</div></div>
      <div class="right-card"><div class="right-title">Right to object</div><div class="right-desc">Object to processing based on legitimate interests</div></div>
      <div class="right-card"><div class="right-title">Rights re: automated decisions</div><div class="right-desc">Request human review of any automated decisions that affect you</div></div>
      <div class="right-card"><div class="right-title">Right to withdraw consent</div><div class="right-desc">Withdraw consent at any time where processing is consent-based</div></div>
    </div>
    <p>To exercise any right, email privacy@paply.io. We will respond within 30 days. If you are unhappy with our response you have the right to complain to the ICO at ico.org.uk.</p>
  </div>

  <div class="clause">
    <div class="clause-num">Section 07</div>
    <h2>Cookies</h2>
    <p>We use a small number of cookies to make the platform work:</p>
    <ul>
      <li><strong>Essential cookies</strong> — session authentication, remembering your login. Cannot be disabled.</li>
      <li><strong>Analytics cookies</strong> — anonymous usage data to improve the product. Can be declined.</li>
    </ul>
    <p>We do not use advertising cookies, tracking pixels, or third-party marketing cookies. You can manage cookies in your browser settings at any time.</p>
  </div>

  <div class="clause">
    <div class="clause-num">Section 08</div>
    <h2>Changes to this policy</h2>
    <p>We may update this policy from time to time. We will notify you of material changes by email at least 14 days before they take effect. The current version is always available at paply.io/privacy.</p>
  </div>

  <div class="clause">
    <div class="clause-num">Section 09</div>
    <h2>Contact and complaints</h2>
    <div class="contact-card">
      <h3>Data queries and subject access requests</h3>
      <div class="contact-row"><span class="contact-label">Email</span><span class="contact-val"><a href="mailto:privacy@paply.io">privacy@paply.io</a></span></div>
      <div class="contact-row"><span class="contact-label">Response</span><span class="contact-val" style="color:rgba(244,243,239,0.5);font-size:12px;">Within 30 days for all GDPR requests</span></div>
      <div class="contact-row" style="margin-top:12px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.08);">
        <span class="contact-label" style="min-width:80px;">ICO</span>
        <span class="contact-val" style="color:rgba(244,243,239,0.5);font-size:12px;">If you are unhappy with our response, you can complain to the Information Commissioner's Office at ico.org.uk or call 0303 123 1113</span>
      </div>
    </div>
  </div>
</div>
<footer>
  <div class="foot-logo"><div class="foot-icon">P.</div><span class="foot-name">Paply</span></div>
  <div class="foot-links"><a href="/">Home</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/security">Security</a></div>
  <div class="foot-copy">© 2026 Paply Ltd · Registered in England &amp; Wales</div>
</footer>
`;

export default function PrivacyPage() {
  return (
    <div className="legal-page">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div dangerouslySetInnerHTML={{ __html: BODY_HTML }} />
    </div>
  );
}
