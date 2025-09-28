const nodemailer = require("nodemailer");

async function sendInvoiceEmail(toEmail, invoiceNumber, pdfBuffer) {
  // Configure your SMTP/email account
  const transporter = nodemailer.createTransport({
    service: "gmail", // or your email provider
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS // use App Password if using Gmail
    }
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: toEmail,
    subject: `Invoice #${invoiceNumber}`,
    text: `Dear Customer,\n\nPlease find your invoice attached.\n\nThanks!`,
    attachments: [
      {
        filename: `${invoiceNumber}.pdf`,
        content: pdfBuffer
      }
    ]
  };

  const info = await transporter.sendMail(mailOptions);
  console.log("Email sent:", info.messageId);
}

module.exports = { sendInvoiceEmail };
