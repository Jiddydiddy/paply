import { Resend } from "resend";

// Passing undefined is fine — Resend will simply fail on send, which we catch
export const resend = new Resend(process.env.RESEND_API_KEY ?? "re_placeholder");

const FROM = process.env.RESEND_FROM_EMAIL ?? "hello@paply.co.uk";

export async function sendWelcomeEmail(to: string, orgName: string) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: "Welcome to Paply — your financial OS for people",
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 560px; margin: 0 auto; color: #1a1a1a;">
        <h1 style="color: #FF4D3D;">Welcome to Paply</h1>
        <p>Hi there,</p>
        <p>Your organisation <strong>${orgName}</strong> is set up and ready to go.</p>
        <p>Complete your onboarding to connect payroll, import your team, and unlock your financial dashboard.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/onboarding/company"
           style="display:inline-block;background:#FF4D3D;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600;">
          Continue setup
        </a>
        <p style="color:#666;font-size:13px;margin-top:32px;">Paply · London, UK</p>
      </div>
    `,
  });
}

export async function sendOnboardingCompleteEmail(to: string, orgName: string) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: "You're live on Paply",
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 560px; margin: 0 auto; color: #1a1a1a;">
        <h1 style="color: #00E27A;">You're live</h1>
        <p>Congratulations — <strong>${orgName}</strong> is now fully set up on Paply.</p>
        <p>Your dashboard is ready. You can now run payroll, view cost trends, and benchmark salaries.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard"
           style="display:inline-block;background:#FF4D3D;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600;">
          Go to dashboard
        </a>
      </div>
    `,
  });
}

export async function sendPayslipNotificationEmail(
  to: string,
  firstName: string,
  payDate: string
) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: `Your payslip for ${payDate} is ready`,
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 560px; margin: 0 auto; color: #1a1a1a;">
        <h2>Hi ${firstName},</h2>
        <p>Your payslip for <strong>${payDate}</strong> has been processed.</p>
        <p>You can view it in your employee portal.</p>
      </div>
    `,
  });
}

export async function sendEmployeeInviteEmail(
  to: string,
  firstName: string,
  orgName: string,
  inviteUrl: string
) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: `${orgName} has invited you to Paply`,
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 560px; margin: 0 auto; color: #1a1a1a;">
        <div style="margin-bottom: 24px;">
          <div style="display:inline-flex; align-items:center; justify-content:center; width:36px; height:36px; background:#FF4D3D; border-radius:9px; margin-bottom:16px;">
            <span style="color:white; font-weight:800; font-size:18px;">P</span>
          </div>
        </div>
        <h1 style="font-size:24px; font-weight:700; margin:0 0 8px;">Hi ${firstName},</h1>
        <p style="color:#444; line-height:1.6; margin:0 0 16px;">
          <strong>${orgName}</strong> has set up Paply for your team — a platform where you can view your payslips,
          manage salary sacrifice, and access your benefits in one place.
        </p>
        <p style="color:#444; line-height:1.6; margin:0 0 28px;">
          Click below to set your password and access your account. This link expires in 7 days.
        </p>
        <a href="${inviteUrl}"
           style="display:inline-block;background:#FF4D3D;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px;">
          Set up my account →
        </a>
        <hr style="border:none;border-top:1px solid #eee; margin: 36px 0;" />
        <p style="color:#999; font-size:12px; line-height:1.5;">
          If you weren't expecting this email, you can ignore it — no account will be created unless you click the link above.<br/>
          Paply · London, UK · <a href="${process.env.NEXT_PUBLIC_APP_URL}/privacy" style="color:#999;">Privacy Policy</a>
        </p>
      </div>
    `,
  });
}

export async function sendPaymentFailedEmail(to: string, orgName: string) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: "Action required: payment failed",
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 560px; margin: 0 auto; color: #1a1a1a;">
        <h2 style="color: #FF4D3D;">Payment failed</h2>
        <p>Hi — we couldn't process the latest payment for <strong>${orgName}</strong>.</p>
        <p>Please update your payment method to keep your account active.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/settings/billing"
           style="display:inline-block;background:#FF4D3D;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600;">
          Update payment method
        </a>
      </div>
    `,
  });
}
