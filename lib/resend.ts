import { Resend } from "resend";

// Passing undefined is fine — Resend will simply fail on send, which we catch
export const resend = new Resend(process.env.RESEND_API_KEY ?? "re_placeholder");

const FROM = process.env.RESEND_FROM_EMAIL ?? "noreply@paply.io";

export async function sendWelcomeEmail(to: string, orgName: string) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: "Welcome to Paply — finally know what your people cost",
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
  const privacyUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? "https://paply.io"}/privacy`;
  return resend.emails.send({
    from: FROM,
    to,
    subject: `${orgName} has invited you to Paply`,
    html: `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${orgName} has invited you to Paply</title>
  </head>
  <body style="margin:0; padding:0; background:#F4F3EF; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#F4F3EF; padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:560px; background:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 1px 3px rgba(0,0,0,0.04);">
            <tr>
              <td style="padding:32px 32px 0;">
                <div style="display:inline-block; width:36px; height:36px; background:#FF4D3D; border-radius:9px; text-align:center; line-height:36px;">
                  <span style="color:white; font-weight:800; font-size:18px;">P</span>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 32px 8px;">
                <h1 style="font-size:24px; font-weight:700; margin:0; color:#081B50; line-height:1.25;">
                  Hi ${firstName},
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 32px 0;">
                <p style="color:#444; font-size:15px; line-height:1.65; margin:0 0 16px;">
                  <strong>${orgName}</strong> has set up Paply for their team and you're invited to access your personal dashboard.
                </p>
                <p style="color:#444; font-size:15px; line-height:1.65; margin:0 0 16px;">
                  Paply is where you can see your pay, benefits, recognition points, and more — all in one place.
                </p>
                <p style="color:#444; font-size:15px; line-height:1.65; margin:0 0 24px;">
                  Click the button below to set up your account:
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:0 32px 8px;" align="left">
                <a href="${inviteUrl}" style="display:inline-block; background:#FF4D3D; color:#ffffff; padding:14px 28px; border-radius:10px; text-decoration:none; font-weight:600; font-size:15px;">
                  Accept invitation →
                </a>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 32px 0;">
                <p style="color:#444; font-size:14px; line-height:1.6; margin:0 0 10px;"><strong>A few things waiting for you:</strong></p>
                <ul style="color:#555; font-size:14px; line-height:1.7; margin:0 0 24px; padding-left:20px;">
                  <li>Your next payday and estimated payout</li>
                  <li>Your benefits and perks</li>
                  <li>Recognition from your team</li>
                </ul>
              </td>
            </tr>
            <tr>
              <td style="padding:0 32px 32px;">
                <p style="color:#444; font-size:15px; line-height:1.6; margin:0 0 4px;">See you on the other side,</p>
                <p style="color:#081B50; font-size:15px; line-height:1.6; margin:0; font-weight:600;">Jack and the Paply team</p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px 24px; border-top:1px solid #eee;">
                <p style="color:#999; font-size:12px; line-height:1.5; margin:0;">
                  If you weren't expecting this email, you can safely ignore it.<br />
                  Paply · London, UK · <a href="${privacyUrl}" style="color:#999;">Privacy Policy</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
    `,
  });
}

export async function sendPensionApprovalEmail(
  to: string,
  firstName: string,
  newPct: number,
  salarySacrifice: boolean,
  effectiveDate: string
) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: "Your pension change is approved",
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 560px; margin: 0 auto; color: #1a1a1a;">
        <h1 style="color: #00E27A;">Pension change approved</h1>
        <p>Hi ${firstName},</p>
        <p>Good news — your pension contribution has been approved at <strong>${newPct}%</strong>${salarySacrifice ? " via <strong>salary sacrifice</strong>" : ""}.</p>
        <p>This takes effect from <strong>${effectiveDate}</strong> and will show on your next payslip.</p>
        ${
          salarySacrifice
            ? `<p style="background:#eef9f3;border-left:3px solid #00E27A;padding:12px 16px;border-radius:6px;">Because you're on salary sacrifice, you'll also save National Insurance on these contributions automatically.</p>`
            : ""
        }
        <p style="margin-top:24px;">Any questions — just reply to this email.</p>
      </div>
    `,
  });
}

export async function sendEWAApprovalEmail(
  to: string,
  firstName: string,
  amount: number,
  payDate: string
) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: "Your wage access request is approved",
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 560px; margin: 0 auto; color: #1a1a1a;">
        <h1 style="color: #00E27A;">£${amount.toFixed(2)} on its way</h1>
        <p>Hi ${firstName},</p>
        <p>Your Earned Wage Access request for <strong>£${amount.toFixed(2)}</strong> has been approved.</p>
        <p>The amount (plus a small transaction fee) will be deducted from your <strong>${payDate}</strong> payslip.</p>
        <p style="background:#fff4f3;border-left:3px solid #FF4D3D;padding:12px 16px;border-radius:6px;margin-top:16px;">
          Need to talk about finances? <a href="${process.env.NEXT_PUBLIC_APP_URL ?? "https://paply.io"}/employee/wellbeing" style="color:#FF4D3D;">Olive is here to help</a> — free and confidential.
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
