import { sendEmail } from "./sendEmail.js";

interface IApplicationCorrectionEmail {
  email: string;
  applicationNumber: string;
  correctionMessage: string;
  correctionUrl: string;
}

export const sendStudentApplicationCorrectionEmail = async ({
  email,
  applicationNumber,
  correctionMessage,
  correctionUrl,
}: IApplicationCorrectionEmail) => {
  await sendEmail({
    to: email,
    subject: `Action Required: Application ${applicationNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <title>Application Correction Required</title>
      </head>
      <body style="margin:0;padding:20px;font-family:Arial,sans-serif;background:#f4f4f4;">
        <div style="max-width:600px;margin:20px auto;background:#fff;border-radius:10px;overflow:hidden;">
          <div style="background:#2563eb;padding:20px;text-align:center;">
            <h1 style="color:#fff;margin:0;">Edu Core</h1>
          </div>

          <div style="padding:30px;color:#333;">
            <h2>Correction Required</h2>

            <p>Your admission application requires some corrections.</p>

            <p><strong>Application Number:</strong> ${applicationNumber}</p>

            <div style="background:#f3f4f6;padding:18px;border-left:4px solid #2563eb;border-radius:5px;margin:20px 0;">
              <strong>Message from the Administration:</strong>
              <p style="white-space:pre-line;">${correctionMessage}</p>
            </div>

            <p>Please open the link below to verify your email, review your application and submit the required corrections.</p>

            <div style="text-align:center;margin:30px 0;">
              <a href="${correctionUrl}"
                style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;padding:14px 25px;border-radius:6px;font-weight:bold;">
                Correct My Application
              </a>
            </div>

            <p style="font-size:13px;color:#777;">
              If you did not submit this application, please contact the institution.
            </p>
          </div>

          <div style="background:#f8f9fa;padding:15px;text-align:center;color:#777;font-size:12px;">
            © Edu Core Project. All rights reserved.
          </div>
        </div>
      </body>
      </html>
    `,
  });
};
