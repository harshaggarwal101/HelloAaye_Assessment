import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporter = null;

export const isEmailConfigured = () =>
  Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);

const getTransporter = () => {
  if (!isEmailConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return transporter;
};

const sendEmailSafe = async ({ to, subject, text, html }) => {
  if (!isEmailConfigured() || !to) {
    return { sent: false, reason: "SMTP not configured" };
  }

  try {
    const client = getTransporter();
    await client.sendMail({
      from: env.smtp.from,
      to,
      subject,
      text,
      html,
    });
    return { sent: true };
  } catch (error) {
    console.error("Email send failed:", error.message);
    return { sent: false, reason: error.message };
  }
};

export const sendInquiryAcknowledgementEmail = async (inquiry) => {
  return sendEmailSafe({
    to: inquiry.email,
    subject: `We received your inquiry (${inquiry.referenceId}) — FlowCRM`,
    text: `Hi ${inquiry.fullName},\n\nThank you for contacting FlowCRM regarding ${inquiry.companyName}. Your reference ID is ${inquiry.referenceId}.\n\nOur team will review your request and follow up shortly.\n\nBest regards,\nFlowCRM Team`,
  });
};

export const sendSalesNewInquiryEmail = async (inquiry) => {
  if (!env.smtp.salesEmail) {
    return { sent: false, reason: "SALES_NOTIFICATION_EMAIL not configured" };
  }

  return sendEmailSafe({
    to: env.smtp.salesEmail,
    subject: `[New Lead: ${inquiry.priority}] ${inquiry.companyName} (${inquiry.referenceId})`,
    text: `New inquiry received:\n\nReference: ${inquiry.referenceId}\nName: ${inquiry.fullName}\nCompany: ${inquiry.companyName}\nEmail: ${inquiry.email}\nPhone: ${inquiry.phone}\nCountry: ${inquiry.country}\nIndustry: ${inquiry.industry}\nSize: ${inquiry.companySize}\nScore: ${inquiry.leadScore}/100 (${inquiry.priority})\n\nMessage:\n${inquiry.message}`,
  });
};

export const sendLeadAssignmentEmail = async (assignee, inquiry) => {
  if (!assignee?.preferences?.emailNotifications) {
    return { sent: false, reason: "Recipient disabled email notifications" };
  }

  return sendEmailSafe({
    to: assignee.email,
    subject: `Lead Assigned: ${inquiry.companyName} (${inquiry.referenceId})`,
    text: `Hi ${assignee.name},\n\nYou have been assigned lead ${inquiry.fullName} (${inquiry.companyName}, Ref: ${inquiry.referenceId}).\nLead Score: ${inquiry.leadScore}/100 (${inquiry.priority}).\n\nPlease log in to FlowCRM to review and schedule a follow-up.`,
  });
};
