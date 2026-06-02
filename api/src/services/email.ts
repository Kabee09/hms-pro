import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendEmail(to: string, subject: string, html: string) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log(`📧 Email skipped (no SMTP config): ${subject} → ${to}`);
    return;
  }
  try {
    await transporter.sendMail({
      from: `"HMS Pro" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`📧 Email sent: ${subject} → ${to}`);
  } catch (err) {
    console.error('Email error:', err);
  }
}

export function appointmentConfirmationEmail(patientName: string, doctorName: string, dateTime: string) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #1d4ed8; padding: 24px; border-radius: 8px 8px 0 0;">
        <h1 style="color: white; margin: 0;">HMS Pro</h1>
        <p style="color: #bfdbfe; margin: 4px 0 0;">Hospital Management System</p>
      </div>
      <div style="padding: 24px; background: white; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
        <h2 style="color: #1f2937;">Appointment Confirmed ✅</h2>
        <p style="color: #4b5563;">Dear <strong>${patientName}</strong>,</p>
        <p style="color: #4b5563;">Your appointment has been successfully booked.</p>
        <div style="background: #f3f4f6; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <p style="margin: 4px 0; color: #1f2937;"><strong>Doctor:</strong> ${doctorName}</p>
          <p style="margin: 4px 0; color: #1f2937;"><strong>Date & Time:</strong> ${dateTime}</p>
        </div>
        <p style="color: #4b5563;">Please arrive 10 minutes early. If you need to cancel, please do so at least 24 hours in advance.</p>
        <p style="color: #6b7280; font-size: 14px; margin-top: 24px;">HMS Pro — Your Health, Our Priority</p>
      </div>
    </div>
  `;
}

export function invoiceEmail(patientName: string, amount: string, invoiceId: number) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #1d4ed8; padding: 24px; border-radius: 8px 8px 0 0;">
        <h1 style="color: white; margin: 0;">HMS Pro</h1>
      </div>
      <div style="padding: 24px; background: white; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
        <h2 style="color: #1f2937;">New Invoice #${invoiceId} 🧾</h2>
        <p style="color: #4b5563;">Dear <strong>${patientName}</strong>,</p>
        <p style="color: #4b5563;">A new invoice has been generated for your recent visit.</p>
        <div style="background: #f3f4f6; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <p style="margin: 4px 0; color: #1f2937;"><strong>Amount Due:</strong> $${amount}</p>
        </div>
        <p style="color: #6b7280; font-size: 14px;">HMS Pro — Your Health, Our Priority</p>
      </div>
    </div>
  `;
}

export function prescriptionEmail(patientName: string, doctorName: string, items: any[]) {
  const itemsList = items.map(i => `<li>${i.name} — ${i.dosage}, ${i.frequency} for ${i.duration}</li>`).join('');
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #1d4ed8; padding: 24px; border-radius: 8px 8px 0 0;">
        <h1 style="color: white; margin: 0;">HMS Pro</h1>
      </div>
      <div style="padding: 24px; background: white; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
        <h2 style="color: #1f2937;">New Prescription 💊</h2>
        <p style="color: #4b5563;">Dear <strong>${patientName}</strong>,</p>
        <p style="color: #4b5563;">Dr. ${doctorName} has issued a new prescription for you.</p>
        <ul style="color: #4b5563;">${itemsList}</ul>
        <p style="color: #6b7280; font-size: 14px;">HMS Pro — Your Health, Our Priority</p>
      </div>
    </div>
  `;
}
