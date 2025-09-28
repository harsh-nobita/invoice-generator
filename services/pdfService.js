const { PDFDocument, rgb, StandardFonts } = require("pdf-lib");
const fs = require("fs");
const path = require("path");

async function generateInvoice(companyInfo, customerInfo, invoiceInfo, items) {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([600, 900]);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  let y = 850;
  const fontSize = 12;

  // --- Header: Company Info ---
  if (companyInfo.logoPath) {
    try {
      const logoBytes = fs.readFileSync(path.resolve(companyInfo.logoPath));
      const logoImage = await pdfDoc.embedPng(logoBytes);
      page.drawImage(logoImage, { x: 50, y: y - 50, width: 100, height: 50 });
    } catch (err) {
      console.warn("Logo not found or invalid format");
    }
  }

  page.drawText(companyInfo.name || "Company Name", { x: 200, y, size: 18, font: boldFont, color: rgb(0,0,0) });
  y -= 25;
  page.drawText(companyInfo.address || "", { x: 200, y, size: fontSize, font });
  y -= 15;
  page.drawText(`Email: ${companyInfo.email || ""} | Phone: ${companyInfo.phone || ""}`, { x: 200, y, size: fontSize, font });

  // --- Invoice info ---
  y -= 40;
  page.drawText("INVOICE", { x: 50, y, size: 20, font: boldFont });
  y -= 20;
  page.drawText(`Invoice #: ${invoiceInfo.number}`, { x: 50, y, size: fontSize, font });
  page.drawText(`Date: ${invoiceInfo.date}`, { x: 200, y, size: fontSize, font });
  page.drawText(`Due Date: ${invoiceInfo.dueDate || "-"}`, { x: 350, y, size: fontSize, font });

  // --- Customer info ---
  y -= 40;
  page.drawText(`Bill To:`, { x: 50, y, size: fontSize, font: boldFont });
  y -= 15;
  page.drawText(customerInfo.name || "", { x: 50, y, size: fontSize, font });
  page.drawText(customerInfo.address || "", { x: 50, y: y - 15, size: fontSize, font });
  page.drawText(`Email: ${customerInfo.email || ""}`, { x: 50, y: y - 30, size: fontSize, font });

  y -= 60;

  // --- Table Header ---
  const tableX = 50;
  const colWidths = [200, 60, 80, 80];
  page.drawText("Description", { x: tableX, y, size: fontSize, font: boldFont });
  page.drawText("Qty", { x: tableX + colWidths[0], y, size: fontSize, font: boldFont });
  page.drawText("Rate", { x: tableX + colWidths[0] + colWidths[1], y, size: fontSize, font: boldFont });
  page.drawText("Total", { x: tableX + colWidths[0] + colWidths[1] + colWidths[2], y, size: fontSize, font: boldFont });
  y -= 15;

  // --- Table Items ---
  let grandTotal = 0;
  items.forEach(item => {
    const name = item.name || "";
    const qty = Number(item.qty) || 0;
    const rate = Number(item.rate) || 0;
    const total = qty * rate;
    grandTotal += total;

    page.drawText(name.toString(), { x: tableX, y, size: fontSize, font });
    page.drawText(qty.toString(), { x: tableX + colWidths[0], y, size: fontSize, font });
    page.drawText(rate.toFixed(2), { x: tableX + colWidths[0] + colWidths[1], y, size: fontSize, font });
    page.drawText(total.toFixed(2), { x: tableX + colWidths[0] + colWidths[1] + colWidths[2], y, size: fontSize, font });
    y -= 20;
  });

  y -= 10;
  page.drawText(`Grand Total: ${grandTotal.toFixed(2)}`, { x: tableX + colWidths[0] + colWidths[1], y, size: fontSize + 2, font: boldFont });

  // --- Footer ---
  y -= 50;
  page.drawText(companyInfo.terms || "Thank you for your business!", { x: tableX, y, size: fontSize, font });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

module.exports = { generateInvoice };
