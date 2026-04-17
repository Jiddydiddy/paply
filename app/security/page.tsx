import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Security — Paply",
  description: "How Paply protects your payroll and employee data. Encryption, access controls, infrastructure certifications, and incident response.",
};

const CSS = `
:root{--mint:#E5FFFA;--navy:#081B50;--coral:#FF4D3D;--green:#00E27A;--amber:#F59E0B;--cream:#F4F3EF;--muted:rgba(8,27,80,0.55);--border:rgba(8,27,80,0.1);--surface:rgba(8,27,80,0.04)}
*{box-sizing:border-box;margin:0;padding:0}
.legal-page{background:var(--mint);color:var(--navy);font-family:'DM Sans',sans-serif;font-size:15px;line-height:1.75;min-height:100vh}
nav{display:flex;align-items:center;justify-content:space-between;padding:0 2.5rem;height:60px;background:rgba(229,255,250,0.95);backdrop-filter:blur(12px);border-bottom:1px solid var(--border);position:sticky;top:0;z-index:10}
.logo{display:flex;align-items:center;gap:9px;text-decoration:none}
.logo-icon{width:32px;height:32px;background:var(--coral);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;color:white;font-family:'Syne',sans-serif}
.logo-text{font-family:'Syne',sans-serif;font-weight:800;font-size:18px;color:var(--navy)}
.nav-right{font-size:12px;color:var(--muted);font-family:'DM Mono',monospace}
.hero{background:var(--navy);padding:5rem 2.5rem;text-align:center}
.hero-label{font-family:'DM Mono',monospace;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:var(--green);margin-bottom:1rem}
.hero h1{font-family:'Syne',sans-serif;font-size:clamp(32px,5vw,52px);font-weight:800;letter-spacing:-0.02em;color:var(--cream);margin-bottom:1rem}
.hero p{color:rgba(244,243,239,0.6);font-size:17px;max-width:560px;margin:0 auto}
.status-bar{background:rgba(0,226,122,0.08);border-bottom:1px solid rgba(0,226,122,0.15);padding:0.875rem 2.5rem;display:flex;align-items:center;justify-content:center;gap:10px}
.status-dot{width:8px;height:8px;background:var(--green);border-radius:50%;animation:pulse 2s infinite}
@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.6;transform:scale(0.8)}}
.status-text{font-size:13px;color:var(--navy);font-weight:500}
.status-time{font-size:12px;color:var(--muted);font-family:'DM Mono',monospace}
.page{max-width:1000px;margin:0 auto;padding:4rem 2rem 6rem}
.section{margin-bottom:3.5rem}
.section-label{font-family:'DM Mono',monospace;font-size:10px;letter-spacing:0.12em;text-transform:uppercase;color:var(--coral);margin-bottom:8px;padding-left:12px;border-left:2px solid var(--coral)}
.section h2{font-family:'Syne',sans-serif;font-size:22px;font-weight:700;margin-bottom:0.5rem}
.section-sub{color:var(--muted);font-size:14px;margin-bottom:2rem}
.security-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:1rem}
.security-card{background:white;border:1px solid var(--border);border-radius:16px;padding:1.5rem}
.card-icon{width:40px;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;margin-bottom:1rem}
.icon-green{background:rgba(0,226,122,0.1)}
.icon-coral{background:rgba(255,77,61,0.1)}
.icon-amber{background:rgba(245,158,11,0.1)}
.icon-navy{background:rgba(8,27,80,0.07)}
.card-title{font-family:'Syne',sans-serif;font-size:15px;font-weight:700;color:var(--navy);margin-bottom:6px}
.card-desc{font-size:13px;color:var(--muted);line-height:1.6}
.checklist{list-style:none;margin-top:10px}
.checklist li{display:flex;align-items:flex-start;gap:8px;font-size:13px;color:var(--muted);padding:4px 0}
.checklist li::before{content:'✓';color:var(--green);font-weight:700;font-size:12px;flex-shrink:0;margin-top:1px}
.infra-table{width:100%;border-collapse:collapse;font-size:13px}
.infra-table th{text-align:left;font-size:10px;letter-spacing:0.08em;text-transform:uppercase;color:var(--muted);font-family:'DM Mono',monospace;font-weight:400;padding:8px 12px;border-bottom:2px solid var(--border)}
.infra-table td{padding:12px;border-bottom:1px solid var(--border);color:var(--muted)}
.infra-table td:first-child{color:var(--navy);font-weight:500}
.infra-table tr:last-child td{border-bottom:none}
.badge-green{display:inline-flex;align-items:center;gap:4px;background:rgba(0,226,122,0.1);color:#00875A;font-size:11px;font-family:'DM Mono',monospace;padding:2px 8px;border-radius:20px}
.badge-amber{background:rgba(245,158,11,0.1);color:#92400E;font-size:11px;font-family:'DM Mono',monospace;padding:2px 8px;border-radius:20px}
.disclosure-box{background:var(--navy);border-radius:16px;padding:2rem}
.disclosure-box h3{font-family:'Syne',sans-serif;font-size:18px;font-weight:700;color:var(--cream);margin-bottom:0.75rem}
.disclosure-box p{font-size:14px;color:rgba(244,243,239,0.6);line-height:1.7;margin-bottom:1rem}
.disclosure-box a{color:var(--coral);text-decoration:none;font-weight:500}
.responsibility-grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
.resp-card{background:white;border:1px solid var(--border);border-radius:14px;padding:1.25rem}
.resp-title{font-size:12px;font-family:'DM Mono',monospace;letter-spacing:0.08em;text-transform:uppercase;color:var(--muted);margin-bottom:8px}
.resp-list{list-style:none}
.resp-list li{font-size:13px;color:var(--muted);padding:3px 0;display:flex;gap:6px}
.resp-list li::before{content:'→';color:var(--coral);font-size:11px;flex-shrink:0;margin-top:2px}
footer{background:var(--navy);padding:2rem 2.5rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem}
.foot-logo{display:flex;align-items:center;gap:8px}
.foot-icon{width:26px;height:26px;background:var(--coral);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:white;font-family:'Syne',sans-serif}
.foot-name{font-family:'Syne',sans-serif;font-size:14px;font-weight:700;color:var(--cream)}
.foot-links{display:flex;gap:1.5rem}
.foot-links a{font-size:12px;color:rgba(244,243,239,0.4);text-decoration:none}
.foot-copy{font-size:11px;color:rgba(244,243,239,0.25);font-family:'DM Mono',monospace}
@media(max-width:600px){.responsibility-grid{grid-template-columns:1fr}nav{padding:0 1rem}.page{padding:2rem 1rem 4rem}.hero{padding:3rem 1.5rem}}
`;

const BODY_HTML = `
<nav>
  <a href="/" class="logo"><div class="logo-icon">P.</div><span class="logo-text">Paply</span></a>
  <div class="nav-right">Security &amp; Trust</div>
</nav>

<div class="hero">
  <div class="hero-label">Security</div>
  <h1>Your data is safe with us.</h1>
  <p>We process payroll and employee data. That means security is not a feature — it is a foundation. Here is exactly how we protect your information.</p>
</div>

<div class="status-bar">
  <div class="status-dot"></div>
  <span class="status-text">All systems operational</span>
  <span class="status-time">paply.io · Updated April 2026</span>
</div>

<div class="page">

  <div class="section">
    <div class="section-label">Data protection</div>
    <h2>How we protect your data</h2>
    <p class="section-sub">Every piece of data you entrust to Paply is protected at multiple layers — in transit, at rest, and at the application level.</p>
    <div class="security-grid">
      <div class="security-card">
        <div class="card-icon icon-green">🔒</div>
        <div class="card-title">Encryption in transit</div>
        <div class="card-desc">All data transmitted between your browser and Paply is encrypted using TLS 1.2 or higher. We enforce HTTPS on all connections and redirect all HTTP traffic.</div>
      </div>
      <div class="security-card">
        <div class="card-icon icon-green">🗄️</div>
        <div class="card-title">Encryption at rest</div>
        <div class="card-desc">All data stored in our database is encrypted at rest using AES-256. Sensitive fields including NI numbers and salary data are additionally encrypted at the application layer.</div>
      </div>
      <div class="security-card">
        <div class="card-icon icon-coral">🛡️</div>
        <div class="card-title">Row Level Security</div>
        <div class="card-desc">Every database table uses Row Level Security (RLS). It is architecturally impossible for one organisation to read another organisation's data — the database enforces this, not just the application.</div>
      </div>
      <div class="security-card">
        <div class="card-icon icon-navy">🔑</div>
        <div class="card-title">Access controls</div>
        <div class="card-desc">Service role keys are never exposed to the browser. All sensitive API calls are server-side only. Employee data is scoped to the authenticated user's organisation at every layer.</div>
      </div>
      <div class="security-card">
        <div class="card-icon icon-amber">🔐</div>
        <div class="card-title">Authentication</div>
        <div class="card-desc">Passwordless authentication via magic link reduces credential theft risk. Sessions are managed securely via encrypted cookies with appropriate expiry. Multi-factor authentication available on request.</div>
      </div>
      <div class="security-card">
        <div class="card-icon icon-green">💾</div>
        <div class="card-title">Backups</div>
        <div class="card-desc">Daily automated database backups with point-in-time recovery. Backups are encrypted and stored in a separate geographic region. We test restoration procedures regularly.</div>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-label">Infrastructure</div>
    <h2>Our technology stack</h2>
    <p class="section-sub">We build on enterprise-grade infrastructure from providers with their own rigorous security certifications.</p>
    <div style="background:white;border:1px solid var(--border);border-radius:16px;overflow:hidden;">
      <table class="infra-table">
        <thead><tr><th>Component</th><th>Provider</th><th>Certifications</th><th>Data location</th></tr></thead>
        <tbody>
          <tr><td>Database</td><td>Supabase (PostgreSQL)</td><td><span class="badge-green">SOC 2 Type II</span></td><td>EU / US (SCCs)</td></tr>
          <tr><td>Hosting</td><td>Vercel</td><td><span class="badge-green">SOC 2 Type II</span></td><td>EU / US (SCCs)</td></tr>
          <tr><td>Payments</td><td>Stripe</td><td><span class="badge-green">PCI DSS Level 1</span></td><td>EU / US (SCCs)</td></tr>
          <tr><td>Email delivery</td><td>Resend</td><td><span class="badge-green">SOC 2</span></td><td>US (SCCs)</td></tr>
          <tr><td>AI processing</td><td>Anthropic</td><td><span class="badge-green">SOC 2 Type II</span></td><td>US (SCCs)</td></tr>
          <tr><td>CDN / DDoS</td><td>Vercel Edge Network</td><td><span class="badge-green">ISO 27001</span></td><td>Global</td></tr>
        </tbody>
      </table>
    </div>
    <p style="font-size:12px;color:var(--muted);margin-top:10px;">SCCs = Standard Contractual Clauses for GDPR-compliant international data transfers.</p>
  </div>

  <div class="section">
    <div class="section-label">Employee data</div>
    <h2>Special protections for sensitive data</h2>
    <p class="section-sub">Employee payroll data is among the most sensitive personal data we process. We apply additional protections beyond our standard security baseline.</p>
    <div class="security-grid">
      <div class="security-card">
        <div class="card-title">Olive conversations</div>
        <div class="card-desc">Employee conversations with Olive (our wellbeing AI) are completely private. Employers cannot see any conversation content. We do not log or store conversation content beyond the active session unless the employee explicitly saves it.</div>
        <ul class="checklist">
          <li>Employer has zero visibility</li>
          <li>No content retained after session ends</li>
          <li>Crisis detection routes to external services only</li>
        </ul>
      </div>
      <div class="security-card">
        <div class="card-title">Payroll data</div>
        <div class="card-desc">Salary, NI numbers, tax codes, and bank details receive additional encryption. Employees can only see their own data. Employers can only see data for their own organisation.</div>
        <ul class="checklist">
          <li>NI numbers encrypted at field level</li>
          <li>Bank details never stored by Paply</li>
          <li>Payslips access-controlled per employee</li>
        </ul>
      </div>
      <div class="security-card">
        <div class="card-title">Benchmarking data</div>
        <div class="card-desc">When we use your data to improve our benchmarking engine, it is fully anonymised and aggregated. We never contribute data sets with fewer than 5 organisations — making re-identification statistically impossible.</div>
        <ul class="checklist">
          <li>No PII in benchmark contributions</li>
          <li>Minimum 5 org threshold enforced</li>
          <li>Aggregates only — never individual records</li>
        </ul>
      </div>
      <div class="security-card">
        <div class="card-title">Data minimisation</div>
        <div class="card-desc">We collect only what we need to provide the service. Features that don't require personal data use anonymised identifiers. We regularly review what we collect and delete data we no longer need.</div>
        <ul class="checklist">
          <li>Collect only what's necessary</li>
          <li>Regular data audits</li>
          <li>Automated deletion after retention period</li>
        </ul>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-label">Shared responsibility</div>
    <h2>What we handle vs what you handle</h2>
    <p class="section-sub">Security is a shared responsibility. Here is a clear breakdown of who is responsible for what.</p>
    <div class="responsibility-grid">
      <div class="resp-card">
        <div class="resp-title">Paply is responsible for</div>
        <ul class="resp-list">
          <li>Platform infrastructure security</li>
          <li>Database encryption and access controls</li>
          <li>Secure authentication system</li>
          <li>Penetration testing and vulnerability management</li>
          <li>Sub-processor security and compliance</li>
          <li>Incident detection and response</li>
          <li>UK GDPR compliance as data processor</li>
          <li>Regular security reviews</li>
        </ul>
      </div>
      <div class="resp-card">
        <div class="resp-title">You are responsible for</div>
        <ul class="resp-list">
          <li>Keeping your account credentials secure</li>
          <li>Managing user access within your organisation</li>
          <li>Deactivating accounts for leavers promptly</li>
          <li>Ensuring employees are informed about data use</li>
          <li>Maintaining your own GDPR compliance as data controller</li>
          <li>Reporting suspected security incidents to us</li>
          <li>Keeping contact email addresses current</li>
        </ul>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-label">Incident response</div>
    <h2>What happens if something goes wrong</h2>
    <p class="section-sub">We have a documented incident response process. In the event of a data breach:</p>
    <div class="security-grid">
      <div class="security-card">
        <div class="card-icon icon-coral">⚡</div>
        <div class="card-title">Within 24 hours</div>
        <div class="card-desc">We contain the incident, assess the scope, and begin our investigation. Internal incident log created. Key personnel notified immediately.</div>
      </div>
      <div class="security-card">
        <div class="card-icon icon-amber">📋</div>
        <div class="card-title">Within 72 hours</div>
        <div class="card-desc">If the breach is likely to result in a risk to individuals, we notify the ICO within 72 hours as required by UK GDPR — regardless of whether the investigation is complete.</div>
      </div>
      <div class="security-card">
        <div class="card-icon icon-green">📧</div>
        <div class="card-title">Customer notification</div>
        <div class="card-desc">We notify affected customers without undue delay. Notifications include: what happened, what data was affected, what we have done, and what you should do.</div>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="disclosure-box">
      <h3>Found a security issue?</h3>
      <p>We welcome responsible disclosure of security vulnerabilities. If you discover a potential security issue in Paply, please contact us before disclosing it publicly. We will investigate promptly and work with you to address it.</p>
      <p>Email us at <a href="mailto:hello@paply.io">hello@paply.io</a> with a description of the issue and steps to reproduce. We commit to acknowledging your report within 48 hours and keeping you updated on our progress.</p>
      <p style="margin-bottom:0;">We do not currently offer a bug bounty programme, but we deeply appreciate responsible disclosure and will acknowledge your contribution.</p>
    </div>
  </div>

</div>

<footer>
  <div class="foot-logo"><div class="foot-icon">P.</div><span class="foot-name">Paply</span></div>
  <div class="foot-links"><a href="/">Home</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/security">Security</a></div>
  <div class="foot-copy">© 2026 Paply Ltd · Registered in England &amp; Wales</div>
</footer>
`;

export default function SecurityPage() {
  return (
    <div className="legal-page">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div dangerouslySetInnerHTML={{ __html: BODY_HTML }} />
    </div>
  );
}
