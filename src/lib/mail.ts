import nodemailer from "nodemailer";

const SENDER_NAME = "Bratas Svetainė";

function requiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export async function sendFormMail({
  to,
  subject,
  replyTo,
  rows,
}: {
  to: string;
  subject: string;
  replyTo: string;
  rows: { label: string; value: string }[];
}) {
  const user = requiredEnv("SMTP_USER");
  const transporter = nodemailer.createTransport({
    host: requiredEnv("SMTP_HOST"),
    port: Number(requiredEnv("SMTP_PORT")),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user,
      pass: requiredEnv("SMTP_PASS"),
    },
  });

  const text = rows.map((row) => `${row.label}: ${row.value}`).join("\n");
  const html = `<div style="font-family:Arial,sans-serif;color:#111;line-height:1.45">
  <h1 style="font-size:18px;margin:0 0 16px">${escapeHtml(subject)}</h1>
  <table style="border-collapse:collapse;width:100%;max-width:560px">
    ${rows
      .map(
        (row) => `<tr>
      <th style="text-align:left;vertical-align:top;padding:8px 12px;border-bottom:1px solid #eee;width:160px;color:#555">${escapeHtml(row.label)}</th>
      <td style="padding:8px 12px;border-bottom:1px solid #eee;white-space:pre-wrap">${escapeHtml(row.value)}</td>
    </tr>`,
      )
      .join("")}
  </table>
</div>`;

  await transporter.sendMail({
    from: { name: SENDER_NAME, address: user },
    to,
    replyTo,
    subject,
    text,
    html,
  });
}
