const express = require("express");
const router = express.Router();
const pdfService = require("../services/pdfService");
const emailService = require("../services/emailService");

router.post("/generate", async (req, res) => {
  try {
    const { companyInfo, customerInfo, invoiceInfo, items } = req.body;

    const pdfBuffer = await pdfService.generateInvoice(companyInfo, customerInfo, invoiceInfo, items);

    if (customerInfo.email) {
      await emailService.sendInvoiceEmail(customerInfo.email, invoiceInfo.number, pdfBuffer);
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=${invoiceInfo.number}.pdf`);
    res.send(Buffer.from(pdfBuffer));
  } catch (err) {
    console.error("Error generating invoice:", err);
    res.status(500).json({ error: "Failed to generate invoice" });
  }
});

module.exports = router;
