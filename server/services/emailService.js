import nodemailer from "nodemailer";

/**
 * Configure Nodemailer Transporter using Gmail SMTP
 * Uses Gmail App Password (NOT your regular Gmail login password)
 */
const createTransporter = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  return nodemailer.createTransport({
    service: "gmail",
    host: "smtp.gmail.com",
    port: 465,
    secure: true, // Use SSL/TLS
    auth: {
      user: user,
      pass: pass,
    },
  });
};

/**
 * Sends a 6-digit verification code email with responsive HTML template
 * @param {string} to - Recipient email address
 * @param {string} otp - 6-digit OTP code
 * @returns {Promise<object>}
 */
export const sendOtpEmail = async (to, otp) => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  // Local fallback: If credentials are not set yet, log to console
  if (!user || !pass || user.includes("your_email")) {
    console.log("\n========================================");
    console.log("📧 [Shop Genie Email OTP Service - Local Mode]");
    console.log(`📩 Recipient Email  : ${to}`);
    console.log(`🔑 Verification Code: ${otp}`);
    console.log("⏱️  Valid For        : 5 minutes");
    console.log("💡 Set EMAIL_USER & EMAIL_PASS in server/.env for real delivery");
    console.log("========================================\n");

    return {
      success: true,
      delivered: false,
      message: "Credentials missing in .env. Logged OTP to terminal console.",
    };
  }

  const transporter = createTransporter();

  const htmlTemplate = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your Shop Genie Verification Code</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #1e293b; }
        .container { max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; }
        .header { background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 32px 24px; text-align: center; }
        .logo { font-size: 26px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px; }
        .logo span { color: #ff5a14; }
        .content { padding: 36px 32px; text-align: center; }
        .title { font-size: 22px; font-weight: 700; color: #0f172a; margin-top: 0; margin-bottom: 12px; }
        .subtitle { font-size: 15px; color: #64748b; line-height: 1.5; margin-bottom: 28px; }
        .otp-box { background: #fff7f2; border: 2px dashed #ff5a14; border-radius: 12px; padding: 18px 24px; display: inline-block; margin-bottom: 24px; }
        .otp-code { font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #ff5a14; font-family: 'Courier New', Courier, monospace; margin: 0; }
        .expiry-badge { display: inline-flex; align-items: center; background: #fee2e2; color: #991b1b; font-size: 13px; font-weight: 600; padding: 6px 14px; border-radius: 999px; margin-bottom: 20px; }
        .footer { background: #f8fafc; padding: 20px 32px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; line-height: 1.6; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">Shop <span>Genie.</span></div>
        </div>
        <div class="content">
          <h2 class="title">Verify Your Email Address</h2>
          <p class="subtitle">Use the verification code below to complete your registration with Shop Genie.</p>
          
          <div class="otp-box">
            <h1 class="otp-code">${otp}</h1>
          </div>
          
          <div>
            <span class="expiry-badge">⏱️ Valid for 5 minutes only</span>
          </div>

          <p style="font-size: 13px; color: #64748b; margin-top: 20px;">
            If you did not request this code, you can safely ignore this email. Never share this OTP with anyone.
          </p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} Shop Genie Inc. All rights reserved.<br>
          This is an automated security message. Please do not reply.
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"Shop Genie Security" <${user}>`,
    to: to,
    subject: `Your Verification Code: ${otp} (Shop Genie)`,
    text: `Your Shop Genie verification code is: ${otp}. It will expire in 5 minutes. Do not share this code with anyone.`,
    html: htmlTemplate,
  };

  const info = await transporter.sendMail(mailOptions);
  console.log(`✅ [Nodemailer] OTP email sent successfully to ${to}. MessageId: ${info.messageId}`);
  return { success: true, delivered: true, messageId: info.messageId };
};

/**
 * Sends an instant Welcome & Account Creation notification email
 * When this arrives in user's Gmail, their smartphone Gmail app rings/notifies immediately!
 * @param {string} to - Recipient email address
 * @param {string} name - User's full name
 * @returns {Promise<object>}
 */
export const sendWelcomeNotificationEmail = async (to, name) => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass || user.includes("your_email")) {
    console.log("\n========================================");
    console.log("📧 [Shop Genie Welcome Notification - Local Mode]");
    console.log(`📩 Recipient Email  : ${to}`);
    console.log(`👤 User Name        : ${name}`);
    console.log("⏱️  Time             : " + new Date().toLocaleTimeString());
    console.log("💡 Set EMAIL_USER & EMAIL_PASS in server/.env for real phone notifications");
    console.log("========================================\n");
    return { success: true, delivered: false };
  }

  const transporter = createTransporter();

  const htmlTemplate = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Welcome to Shop Genie!</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #1e293b; }
        .container { max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; }
        .header { background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 32px 24px; text-align: center; }
        .logo { font-size: 26px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px; }
        .logo span { color: #ff5a14; }
        .content { padding: 36px 32px; text-align: center; }
        .title { font-size: 22px; font-weight: 700; color: #0f172a; margin-top: 0; margin-bottom: 12px; }
        .subtitle { font-size: 15px; color: #64748b; line-height: 1.6; margin-bottom: 24px; }
        .action-box { background: #fff7f2; border: 1px solid #ffd9bd; border-radius: 12px; padding: 18px 24px; margin-bottom: 24px; text-align: left; }
        .action-box h4 { margin: 0 0 6px; color: #ff5a14; font-size: 14px; }
        .action-box p { margin: 0; color: #475569; font-size: 13px; line-height: 1.5; }
        .cta-btn { display: inline-block; background: #ff5a14; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 15px; padding: 14px 28px; border-radius: 999px; margin-top: 10px; }
        .footer { background: #f8fafc; padding: 20px 32px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">Shop <span>Genie.</span></div>
        </div>
        <div class="content">
          <h2 class="title">Welcome to Shop Genie, ${name}! 🎉</h2>
          <p class="subtitle">Your account has been created successfully. You can now track orders, get smart AI product recommendations, and enjoy express checkout.</p>
          <div class="action-box">
            <h4>🔒 Security Notification</h4>
            <p>New account registered with <b>${to}</b> on ${new Date().toLocaleDateString("en-IN")}. If this wasn't you, please secure your email account immediately.</p>
          </div>
          <a href="${process.env.CLIENT_URL || "http://localhost:5173"}" class="cta-btn">Start Shopping Now</a>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} Shop Genie Inc. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;

  const info = await transporter.sendMail({
    from: `"Shop Genie" <${user}>`,
    to: to,
    subject: `🎉 Welcome to Shop Genie, ${name}! Your account is ready`,
    text: `Welcome to Shop Genie, ${name}! Your account has been created successfully with ${to}.`,
    html: htmlTemplate,
  });

  console.log(`✅ [Nodemailer] Welcome email sent to ${to}. MessageId: ${info.messageId}`);
  return { success: true, delivered: true, messageId: info.messageId };
};
