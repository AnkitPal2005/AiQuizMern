import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

const template = (subject, content) => `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<style>
  body{font-family:'Segoe UI',sans-serif;background:#f1f5f9;margin:0;padding:20px}
  .c{max-width:560px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.08)}
  .h{background:linear-gradient(135deg,#0f172a,#312e81);padding:32px;text-align:center}
  .h h1{color:#fff;margin:0;font-size:1.5rem;font-weight:800}
  .h p{color:rgba(255,255,255,.6);margin:4px 0 0;font-size:.85rem}
  .b{padding:32px;color:#1e293b;line-height:1.6}
  .btn{display:inline-block;background:#6366f1;color:#fff!important;padding:12px 32px;border-radius:10px;text-decoration:none;font-weight:700;margin:16px 0}
  .f{background:#f8fafc;padding:20px 32px;text-align:center;color:#94a3b8;font-size:.78rem;border-top:1px solid #e2e8f0}
</style></head>
<body><div class="c">
  <div class="h"><h1>⚡ QuizAI</h1><p>Powered by Groq AI</p></div>
  <div class="b"><h2 style="margin-top:0">${subject}</h2>${content}</div>
  <div class="f">© ${new Date().getFullYear()} QuizAI. If you didn't request this, ignore this email.</div>
</div></body></html>`;

export const sendEmail = async (to, subject, html) => {
  await transporter.sendMail({
    from: `"QuizAI" <${process.env.EMAIL_USER}>`,
    to, subject,
    html: template(subject, html)
  });
};

export const sendPasswordReset = (to, resetUrl) =>
  sendEmail(to, 'Reset Your Password',
    `<p>Click the button below to reset your password. This link expires in 1 hour.</p>
     <a href="${resetUrl}" class="btn">Reset Password</a>
     <p style="color:#94a3b8;font-size:.85rem">If you didn't request this, ignore this email.</p>`);

export const sendWelcome = (to, name) =>
  sendEmail(to, `Welcome to QuizAI, ${name}!`,
    `<p>Hi <strong>${name}</strong>,</p>
     <p>Welcome to QuizAI! Start your learning journey with AI-powered quizzes and coding challenges.</p>
     <a href="${process.env.CLIENT_URL}" class="btn">Get Started</a>`);
