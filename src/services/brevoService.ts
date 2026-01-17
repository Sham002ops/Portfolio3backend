import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { ContactFormData } from '../types';

dotenv.config();

// ✅ Create reusable transporter using Brevo SMTP
const transporter = nodemailer.createTransport({
  host: process.env.BREVO_SMTP_HOST || 'smtp-relay.brevo.com',
  port: parseInt(process.env.BREVO_SMTP_PORT || '587'),
  secure: false, // Use TLS
  auth: {
    user: process.env.BREVO_SMTP_USER,
    pass: process.env.BREVO_SMTP_PASSWORD,
  },
});

// Verify connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Brevo SMTP connection error:', error.message);
    console.error('   Check your credentials in .env file');
  } else {
    console.log('✅ Brevo is ready to send emails');
    console.log(`   Using sender: ${process.env.BREVO_FROM_EMAIL}`);
  }
});

// ============================================
// CONTACT FORM EMAILS
// ============================================

// 1. Send email to OWNER (project request notification)
export const sendOwnerNotificationEmail = async (
  formData: ContactFormData
) => {
  const formattedDate = new Date().toLocaleString('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const mailOptions = {
    from: `${process.env.BREVO_FROM_NAME || 'Portfolio'} <${process.env.BREVO_FROM_EMAIL}>`,
    to: process.env.OWNER_EMAIL!,
    subject: `🚀 New Project Request from ${formData.name}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; color: #333; }
          .container { max-width: 650px; margin: 0 auto; padding: 20px; background: #f5f5f5; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: white; padding: 30px; border-radius: 0 0 10px 10px; }
          .info-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          .info-table td { padding: 12px 0; border-bottom: 1px solid #eee; }
          .info-table td:first-child { font-weight: 600; width: 150px; color: #555; }
          .message-box { background: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 13px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;"> New Project Request</h1>
          </div>
          <div class="content">
            <h2 style="color: #333; margin-top: 0;">Client Details</h2>
            <table class="info-table">
              <tr><td>Name:</td><td><strong>${formData.name}</strong></td></tr>
              <tr><td>Email:</td><td><a href="mailto:${formData.email}">${formData.email}</a></td></tr>
              ${formData.phone ? `<tr><td>Phone:</td><td><a href="tel:${formData.phone}">${formData.phone}</a></td></tr>` : ''}
              ${formData.company ? `<tr><td>Company:</td><td>${formData.company}</td></tr>` : ''}
              ${formData.budget ? `<tr><td>Budget:</td><td>${formData.budget}</td></tr>` : ''}
            </table>

            <div class="message-box">
              <strong style="color: #667eea;">Message:</strong>
              <p style="margin: 10px 0 0 0; line-height: 1.6;">${formData.message.replace(/\n/g, '<br/>')}</p>
            </div>

            <p style="color: #888; font-size: 14px; margin-top: 30px;">
              📅 Received: ${formattedDate}
            </p>
          </div>
          <div class="footer">
            <p>Reply directly to this email to contact ${formData.name}</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `New Project Request from ${formData.name}\n\n` +
      `Name: ${formData.name}\n` +
      `Email: ${formData.email}\n` +
      (formData.phone ? `Phone: ${formData.phone}\n` : '') +
      (formData.company ? `Company: ${formData.company}\n` : '') +
      (formData.budget ? `Budget: ${formData.budget}\n` : '') +
      `\nMessage:\n${formData.message}\n\n` +
      `---\nReceived: ${formattedDate}`,
    replyTo: formData.email, // ✅ Client can reply directly
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Owner notification sent: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Owner notification error:', error);
    throw error;
  }
};

// 2. Send THANK YOU email to CLIENT
export const sendClientThankYouEmail = async (
  formData: ContactFormData
) => {
  const mailOptions = {
    from: `${process.env.OWNER_NAME || 'Sham'} <${process.env.BREVO_FROM_EMAIL}>`,
    to: formData.email,
    subject: `Thanks for reaching out, ${formData.name}! 👋`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; color: #333; }
          .container { max-width: 600px; margin: 0 auto; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center; }
          .header h1 { color: white; margin: 0; font-size: 2rem; }
          .content { padding: 40px 30px; background: white; }
          .summary-box { background: #f8f9fa; padding: 25px; border-radius: 12px; margin: 25px 0; }
          .summary-box h3 { margin: 0 0 15px 0; color: #1f1f1f; }
          .summary-box p { margin: 8px 0; color: #555; }
          .next-steps { background: #fff9e6; padding: 20px; border-left: 4px solid #ffc107; margin: 25px 0; border-radius: 5px; }
          .button { display: inline-block; padding: 15px 40px; background: #667eea; color: white; text-decoration: none; border-radius: 8px; margin-top: 20px; font-weight: 600; }
          .footer { text-align: center; padding: 30px 20px; color: #666; font-size: 13px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Thanks for reaching out! 🎉</h1>
          </div>
          <div class="content">
            <p style="font-size: 1.1em; color: #333; line-height: 1.6;">
              Hi <strong>${formData.name}</strong>,
            </p>
            <p style="color: #666; line-height: 1.6;">
              Thanks for sharing your project details with me. I'm excited to learn more about what you're building!
            </p>

            <div class="summary-box">
              <h3>📋 What I received:</h3>
              ${formData.phone ? `<p><strong>Phone:</strong> ${formData.phone}</p>` : ''}
              ${formData.company ? `<p><strong>Company:</strong> ${formData.company}</p>` : ''}
              ${formData.budget ? `<p><strong>Budget:</strong> ${formData.budget}</p>` : ''}
              <p style="margin-top: 15px;"><strong>Your Message:</strong><br/>${formData.message.replace(/\n/g, '<br/>')}</p>
            </div>

            <div class="next-steps">
              <h3 style="margin: 0 0 10px 0; color: #333;">⏭️ Next Steps</h3>
              <p style="margin: 0; line-height: 1.6;">
                I'll review your requirements and get back to you within <strong>24 hours</strong> with:
              </p>
              <ul style="margin: 10px 0 0 0; padding-left: 20px; line-height: 1.7;">
                <li>Initial project scope & approach</li>
                <li>Suggested call times for detailed discussion</li>
                <li>Relevant portfolio examples</li>
              </ul>
            </div>

            <p style="color: #666; font-size: 0.95em; line-height: 1.6; margin-top: 30px;">
              Looking forward to working together!<br/><br/>
              Best regards,<br/>
              <strong>${process.env.OWNER_NAME || 'Sham'}</strong><br/>
              <span style="color: #999;">Full-Stack Developer & Healthcare Tech Specialist</span>
            </p>
          </div>
          <div class="footer">
            <p style="margin: 0;">© ${new Date().getFullYear()} ${process.env.OWNER_NAME}. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Hi ${formData.name},\n\n` +
      `Thanks for reaching out and sharing your project details.\n\n` +
      `What I received:\n` +
      (formData.phone ? `- Phone: ${formData.phone}\n` : '') +
      (formData.company ? `- Company: ${formData.company}\n` : '') +
      (formData.budget ? `- Budget: ${formData.budget}\n` : '') +
      `\nYour message: ${formData.message}\n\n` +
      `Next Steps:\n` +
      `I'll review this and get back to you within 24 hours with initial scope, suggested call times, and relevant examples.\n\n` +
      `Best,\n${process.env.OWNER_NAME || 'Sham'}`,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Client thank-you email sent to ${formData.email}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Client thank-you email error:', error);
    throw error;
  }
};

// ✅ Export transporter
export default transporter;
