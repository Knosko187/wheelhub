// Email utility using Resend (preferred) or SendGrid

export async function sendVerificationEmail(
  email: string,
  verificationLink: string
) {
  if (process.env.RESEND_API_KEY) {
    return sendWithResend(email, verificationLink);
  } else if (process.env.SENDGRID_API_KEY) {
    return sendWithSendGrid(email, verificationLink);
  } else {
    console.warn("No email provider configured");
    return { success: false, error: "No email provider" };
  }
}

async function sendWithResend(email: string, verificationLink: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: "WheelHub <noreply@wheelhub.com>",
      to: email,
      subject: "E-Mail-Verifizierung - WheelHub",
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: Arial, sans-serif; background-color: #0a0a0a; color: #fafafa; padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto; background-color: #1a1a1a; padding: 30px; border-radius: 8px;">
              <h1 style="color: #fafafa; margin-bottom: 20px;">Willkommen bei WheelHub!</h1>
              <p style="color: #a0a0a0; line-height: 1.6;">
                Bitte klicke auf den folgenden Link, um deine E-Mail-Adresse zu verifizieren:
              </p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${verificationLink}" style="display: inline-block; background-color: #fafafa; color: #0a0a0a; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">
                  E-Mail verifizieren
                </a>
              </div>
              <p style="color: #a0a0a0; font-size: 12px; margin-top: 30px;">
                Falls du dich nicht registriert hast, ignoriere diese E-Mail.
              </p>
            </div>
          </body>
        </html>
      `,
    }),
  });

  const data = await res.json();
  return { success: res.ok, data, error: res.ok ? null : data };
}

async function sendWithSendGrid(email: string, verificationLink: string) {
  const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`,
    },
    body: JSON.stringify({
      from: { email: "noreply@wheelhub.com", name: "WheelHub" },
      personalizations: [
        {
          to: [{ email }],
          subject: "E-Mail-Verifizierung - WheelHub",
        },
      ],
      content: [
        {
          type: "text/html",
          value: `
            <!DOCTYPE html>
            <html>
              <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
              </head>
              <body style="font-family: Arial, sans-serif; background-color: #0a0a0a; color: #fafafa; padding: 20px;">
                <div style="max-width: 600px; margin: 0 auto; background-color: #1a1a1a; padding: 30px; border-radius: 8px;">
                  <h1 style="color: #fafafa; margin-bottom: 20px;">Willkommen bei WheelHub!</h1>
                  <p style="color: #a0a0a0; line-height: 1.6;">
                    Bitte klicke auf den folgenden Link, um deine E-Mail-Adresse zu verifizieren:
                  </p>
                  <div style="text-align: center; margin: 30px 0;">
                    <a href="${verificationLink}" style="display: inline-block; background-color: #fafafa; color: #0a0a0a; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">
                      E-Mail verifizieren
                    </a>
                  </div>
                  <p style="color: #a0a0a0; font-size: 12px; margin-top: 30px;">
                    Falls du dich nicht registriert hast, ignoriere diese E-Mail.
                  </p>
                </div>
              </body>
            </html>
          `,
        },
      ],
    }),
  });

  return { success: res.ok, error: res.ok ? null : await res.text() };
}
